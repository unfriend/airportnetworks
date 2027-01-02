# The headset runs

The running page for what the bench headsets measure (plan row RP; the owner's answer of 10 December 2026: measurements
once, in `docs/headset-runs.md`). From 14 December 2026 every headset run is written up here, and nowhere else: a new part
at the end, numbered on from the last one. The plan's rows and `docs/now.md`'s step lines name the part instead of
copying its numbers.

The earlier pages are frozen as of 14 December 2026 and stay where they are, since detail files, specs and code cite them
by part and by line: `docs/headset-runs-2026-12-03.md` (3 and 4 December), `docs/headset-runs-2026-12-06.md`,
`docs/headset-runs-2026-12-07.md` and `docs/headset-runs-2026-12-08.md` (8 to 14 December, parts 1 to 73; the last,
part 73, is WebGPU in a headset session on q3x and q2s). The numbering goes on here: part 74 is the first, below, and
**the next part is 157**.

A part says: its headset or headsets by name (q3x, q3u, q2s, q2c; a number is compared only with its own device's
baseline), the release (`networks-vN`) and the overlay or branch if any, the jobs' ids, what was measured, the numbers,
and what they found; anything only a person in the headset can judge is said as untested. A Quest 2 result is noted, never
a finding to fix. How to run and read the jobs: `tools/bench/SPEC.md` and `docs/agents/testing.md`, "The headset bench".

Part 156 measures *The one that got away* as released, with its lighter load: 88 to 90 pictures a second at 90 Hz in every chapter, slowest second 77; an opening from a fresh page is calm (one step over 12 ms, 16 to 19 before), but two of five had 8 s at 13 to 23 near the end (open, as in *The stowaway* and *One ordinary morning*).

Part 157 measures twelve 3D stories whole on networks-v406, at 120 Hz: 112 to 119 pictures a second, the slowest the last chapter of *The one that got away* (105). Set beside it, the software estimate of `tools/story/cost.mjs` has next to nothing in common with the headset.

Part 158 measures networks-v407: old and new in turn on one page are the same in the four heaviest stretches (10.3 to 11.3 ms); the two small new films run at 114 and 107 pictures a second, *Four seats for oxygen* 84 at its haemoglobin.

Part 159 finds what made the haemoglobin of *Four seats for oxygen* slow (11.6 to 16.8 ms: a crowd drawn behind the haze) and mends it: 8.3 to 10 ms.
Part 153 measures the cat's final mesh and how its fur is shared out on q3u: one cat at half a metre 108 pictures a second over a heavy story, five at 1.3 m 104, five at 0.7 m all in view 83 with single seconds lower; the headset's GPU stays on level 2 and the story alone keeps it 80 % busy.
Part 151 measures *One ordinary morning* before its merge, on q3u at 120 Hz: 117 pictures a second over the whole story, no five seconds under 114; but its very first opening falls to 17 to 42 in its worst second while the loading card shows (open).
Part 150 measures *All the way in 3* as released on q3x: 90 Hz in all twelve chapters in AR and VR, GPU at most 85 %; the very first opening 23.7 s with never under 72 frames in a second (it was 64), later ones 12.8 s (worst second 70 and 71 of 72).
Part 149 measures *All the way in 3* with all five parts of its last round joined on q3x: 90 Hz in all twelve chapters in AR and VR, GPU at most 84 %; later openings 12.7 s and calm; in the very first opening one graphics program takes 0.3 s near the end (worst second 64 of 90), sent back.
Part 148 measures the living ovary as released on q3x: 90 Hz in all eight chapters in AR and VR, GPU at most 88 % (the desk was at 98); first opening 28.8 s, later ones 10.5 s.
Part 147 measures the living ovary with every part of its last round joined on q3x: 90 Hz in seven of eight chapters in AR and VR, the hall mended (GPU 98 to 84 %); only the desk with the microtome (story 173 to 188 s) is tight, 84 a second in VR at 97 % GPU.
Part 146 measures *All the way in 3* with the first three parts of its last round joined (sky and city, cell, nucleus and helix) on q3x: 90 Hz in all twelve chapters in AR and VR, GPU 43 to 85 %; the very first opening has one second with 69 of 90.
Part 145 measures the living ovary's new loading on q3x: the first opening 30 s with a worst second of 74 of 90 (it was 63), later ones with no frame over 42 ms (it was 121); the whole story as in part 144 but for its long single frames, which are gone in VR.
Part 144 measures the joined second pass of *The living ovary* on q3x: 90 Hz held in all eight chapters in AR and in the VR picture, tight in chapter 3 (GPU 98 to 99 % at its most); the very first opening 26 s with 71 late frames, later ones 11 s with 22 to 30 late and 44 of 72 in the worst second.

Part 143 measures the second full pass of *All the way in 3* in five steps on q3x: the opening from 25 s with 54 late frames to 20 s with 44 when no graphics program is kept, from there to 13 s with 2 to 4 late (never under 69 of 72) when they are; the whole fall holds 90 Hz in AR and VR, GPU 42 to 82 %.

Part 142 measures the first whole version of *The living ovary* on q3x: 90 Hz held in all eight chapters, the opening falls to 10 frames in its worst second at 72 Hz.

Part 141 measures the released *All the way in 3* (networks-v403) on q3x: jumps and explore mode hold 72 and 90 Hz; its very first opening, no graphics program kept, got worse (one halt of 1.3 s); each of its 41 programs costs the headset 35 to 152 ms once, 3.7 s in all.

Part 140 measures the whole *All the way in 3* with everything joined (evening light, new lobules, the cell's round window, the new wall of cells, the free text) on q3x: 90 Hz held in AR and VR, GPU 43 to 81 % (most 86); jumps and explore mode never under 89 frames a second at 90 Hz; a first opening with no graphics programs kept still halts, 8 new pictures in its worst second.

Part 139 measures *All the way in 3* with the land, the town and the park in one evening light on q3x: 90 Hz held in AR and VR, GPU 43 to 82 %; the city now costs about 15 points more GPU (72 and 76 %) for its painted ground and the clouds one falls through, and is no longer one of the cheap chapters.

Part 138 measures *All the way in 3* with the park, the nucleus and the DNA made anew on q3x (90 Hz held in AR and VR, GPU 40 to 81 %), and finds what makes its first opening late: with the graphics programs kept by the browser a mended opening has 0 to 7 late frames instead of 7 to 32; with none kept, linking about 42 programs halts the picture for about 3 s, which the page cannot cure.

Part 137 measures *All the way in 3* with the mended belly and cell and a program half the size on q3x: 90 Hz held in AR and VR, GPU 39 to 76 %; a first opening with the files on the headset keeps the floor of 72, one that also fetches them falls to 54 in its worst second (31 before).

Part 136 measures *All the way in 3* with every scene real for the first time on q3x (90 Hz held in AR and VR, GPU 41 to 76 %; the very first opening falls to 31 frames in its worst second), and the living network after its merge.

Part 135 measures the first end-to-end version of *All the way in 3* with seven real scenes (park, picnic, person, organs, cell, nucleus, DNA; the Earth, river, city, lobules and cells still stand-in shapes) and, on its own branch, the opening made in short slices, both on q3x (trials on networks-v402, 22 December, 18:00 to 19:38 UTC; plan row A3): 90 Hz held in all twelve chapters in AR and with the VR picture, the GPU at most 79 % (it was 89 %), jumps and explore mode never under 88 frames in a second; **the sliced opening** has 3 to 5 late frames instead of 52 to 56, its worst second 86 to 88 frames at 90 Hz and 69 to 71 at 72 Hz.

Part 134 measures *All the way in 3* with its first real scenes (the picnic, the person, the DNA; the rest still stand-in shapes) against the owner's floor of 72 frames a second at all times, on q3x (a trial of `dive3` `fb21bc18` on networks-v402, 90 and 72 Hz, 22 December, 15:33 to 15:47 UTC; plan row A3): the whole fall holds 90 Hz in all twelve chapters in AR and with the VR picture, explore mode and the chapter jumps hold the floor but for single late frames at the jumps into the cell and the nucleus; **opening the story does not** (29 frames in its worst second, one frame of 189 ms).

Part 133 measures what each material, cut and triangle of *All the way in 3* costs on q3x (`dive3` `410fe81c`, 90 Hz, 22 December, 08:50 to 09:14 UTC; plan row A3): shading about a third cheaper than planned (0.006 ms an operation and layer), triangles five times dearer (1.5 ms for 100,000), a cut 1.5 to 2.8 ms; the cell and the nucleus are what fills the two dear chapters.

Part 132 measures the base of *All the way in 3* (`dive3`, stand-in shapes) for the first time on q3x (networks-v402, `e865f9c1`, 90 Hz, 22 December, 08:00 to 08:28 UTC; plan row A3): 90 Hz held in all twelve chapters, in AR and with the VR picture; GPU 35 to 65 %, but 80 to 82 % in *Inside one cell* and *The nucleus*; it opens in 4992 ms with one step of 189 ms; the cut face of the nucleus is speckled, the mitochondria's cuts are badly filled, a small black hole sits at the zoom's centre over land, city and park.

Part 131 measures the picnic's glass and size switches on q3x (networks-v402, picnic `6ab7ad52`, AR, 90 Hz; 21 December, 22:28 to 22:44 UTC; stage 2b of the plan for *All the way in* at the Cloud Forest fidelity; the Cloud Forest test scene, plan row CF): three glass rounds at the near view (skin alone, `picnic.glass` 3, against none: +5.8 % GPU, 0.64 ms; skin and shirt, 2, against 3: +4.3 %, 0.48 ms; 2 against none: +9.8 %, 1.09 ms) and two size rounds at the fixed view (0.35 saves 5.1 %, 0.57 ms; 0.1 saves 15.8 %, 1.76 ms, with the near tree left out). The plan's marks are met: the glass adds at most 1.5 ms, GPU stays at 74.3 % or less against 90 %, no glass-on frame is over 25 ms (the longest is 24.6 ms, narrowly) and the worst stretch misses 0.3 a second. Whether the glass shows faceting or blobbing is not judged; the pictures show a few small sorting faults and some haze at glass 2, and nothing was worn.

Part 130 measures `dive2`, the copy of *All the way in* with a noise texture and a fill probe, on q3x (networks-v402, `dive2` `b7251b07`, AR unless said, 90 Hz and 72 Hz; 21 December, 22:05 to 22:29 UTC; stage 2a of the same plan; plan row CF): the copy equals `dive` within the noise in 11 of 12 chapters of a whole run (only the city, chapter 3, reads worse: p95 15.33 against 14.56 to 14.76 ms, one run, a flag). The noise texture saves at least 1.66 ms in the city at t 40 (a floor, the old arm sat at 98 %; about 2.9 ms by busy time) and meets its 0.8 ms mark, but only 0.20 ms at t 100 (mark 0.5 ms, not met) and costs 0.53 ms more in the VR picture at t 126 (mark 1.0 ms saved, not met, wrong sign). The fill probe is outside the cover model's 30 % at all three values (0.26 ms against 1.5; 5.03 against 2.9; at least 10.1 against 6.9): the layer is cheaper than modelled and the shading dearer, 1.8 to 3.5 times.

Part 129 measures *All the way in* (`dive`) afresh on q3x (networks-v402, dive `d854925a`, 21 December, 19:51 to 20:47 UTC; stage 1 of the plan for the Cloud Forest fidelity; the Cloud Forest test scene, plan row CF): at 90 Hz in AR it holds (two whole runs: 11.17 and 11.19 ms, 0.19 and 0.36 missed a second, GPU 82 %), as does the VR picture (11.21 ms, 0.29 a second, 84 %), with the city and skin to liver at 90 % GPU and the worst 5 s slices at 98 % and 93 to 96 %; it does not hold 120 Hz (5.44 missed a second, GPU 91 %) and holds 72 Hz with room (74.5 %). The automatic quality stepped down to 72 Hz four times (the start, the city, skin to liver into the lobules, the helix); the first job of that kind slipped and ran at 120 Hz (`g4d7`, a repeated `--with` replaces) and was sent again. At 120 Hz the city costs about 6.3 ms of GPU (estimated, the arm saturated), the body 1.0, 3.3 and 4.0 ms at t 93, 100 and 107, the rooms' floors 0, 1.7 and 2.4 ms, the nucleus 0.47 ms, the liver and chromatin about 0.5 ms or less; what is not the story's is 3.4 ms (the plan had 3.6). The budget has one OVER (chapter 2's triangles, +2.4k), and the cold open took 6.5 s to load and 5.8 s to build against the plan's 3.0 s mark; checked afterwards, this is no regression: part 120's own whole run opened in 6.0 s and part 130's `dive2` in 2.6 s, so a cold open varies between about 2.6 and 6.0 s. Stage 1's exit test is met; nothing was looked at by a person.

Part 128 measures the picnic after the far park's tidy-up on q3x (networks-v402, picnic `e796d03b`, AR, 120 Hz; 21 December, 18:52 to 18:56 UTC; the Cloud Forest test scene, plan row CF): after the owner's *Accept it, tidy up* took `picnic.far` 2 to 4 out again, two A/B rounds of far 1 against far 0 give the park 9.2 % GPU (0.76 ms) at the fixed view and 8.0 % (0.66 ms) near, against part 122's 9.0 % (0.75 ms), within the 1 % the rule set before the run, so today's park costs what it did before the variants. It is still over its 0.55 ms mark, as accepted. Compared across jobs 45 minutes apart (a hint only), the variants' extra shader paths may have cost far 1 itself about 0.5 to 1 %. Untested: the panel's grip in the picnic worn.

Part 127 measures the picnic's far park in four values on q3x (networks-v402, picnic `7f3850c5`, AR, 120 Hz; 21 December, 18:01 to about 18:20 UTC; the Cloud Forest test scene, plan row CF): of the owner's three new values of `picnic.far` (2 fewer triangles, 3 the light at the vertices, 4 both), 2 saves nothing for 9.4k fewer triangles an eye (-0.1 %, within the spread), 3 saves 1.9 % at the fixed view and 1.5 % near (0.16 and 0.12 ms) and 4 1.7 % (0.14 ms), none worse by the frame rule, and no value meets the 0.55 ms mark (3 costs 7.9 % and 4 8.0 % against far 0, over 6.6 %). The headset pictures show 3's backlit crown rims dimmer and the crowns flatter, so the default stays 1; far 1 with this build costs 9.7 %, 0.7 % above part 122's 9.0 %. Most of the park's cost seems to come with covering about 40 % of each eye at all, so the mark looks out of reach without covering less of the view (an inference from two points). Untested: the look worn, and 2 and 4 walked.

Part 126 measures networks-v401's chapter card painted in one frame and sent the next (`engine.split` 1 against 0; the Cloud Forest test scene, plan row CF) on q3x (21 December, 14:13 to 14:38 UTC, AR, Sharp text on, picnic at 90 Hz and airports at 120 Hz): four A/B rounds across real chapter changes, each within its spread by the bench's lines, but the split missed more frames in all four rounds, worse by the rule in each (pooled 0.15 a second against 0.014; the fourth round's rates tiny, 0.04 against 0.03), p95 and mean unchanged, and the only frames over 30 ms (three, 40 to 47 ms in the 11 s picnic round) were in the split-on arm, so by the rule set before the run the split loses; the whole runs with it on pass the picnic's 90 Hz marks and are no worse than part 123's airports run; it disagrees with the paused control of part 125; putting the default back to 0 is put to the owner.

Part 125 measures the chapter card in a paused story on q3x (networks-v400, AR, Sharp text on, picnic at 90 Hz and airports at 120 Hz; 21 December, 13:04 to 13:09 UTC; the Cloud Forest test scene, plan row CF; the owner's *Control, then build*): ten conditions in eight rounds each; only drawing and uploading in one frame costs (airports 8.1 ms of excess over six frames with 7 of 8 rounds missing a frame, against 1.4 ms and none when the card is sent the next frame; the upload before the render 9.2; the mipmaps off 8.6), the paint, the upload, Sharp text's copy and the mesh alone are cheap; the rule set before the run gave fix1, built as networks-v401; the paused picnic showed the lump in one round of eight, so airports carries the decision.

Part 124 measures the chapter card's paint on q3x (networks-v400, three.js r187, AR, Sharp text on, picnic at 90 Hz and airports at 120 Hz; 21 December, about 12:10 to 12:25 UTC; the Cloud Forest test scene, plan row CF; the owner's *Time the panel draw*; one Sonnet measuring agent, 0.20M tokens): the paint's JS is 0.3 to 2.4 ms and a whole chapter change about 3 to 5 ms of JS, so the paint is not the long frame; the excess is outside the page's JS, about 10 to 13 ms over two frames at the change in the picnic (13.2, 13.0 and 10.6 in three of four changes; 2.1 in the fourth) and 8.4 to 10.1 ms in airports (four of four), which the data do not split between the panel's GPU work and the scene (in the picnic the invalid runs with no scene drawn show no excess, in airports three of four changes keep 6 to 8 ms); the 36 to 44 ms frame did not reproduce (whether it belongs to the seek is open, leaning against for the whole runs); four of the agent's jobs, a trace and one step were invalid (its restore removed `renderer.render`), redone as two valid jobs; untested: everything worn, and the GPU side of every job (the Quest has no GPU timer); a fix is put to the owner (paint now and send the next frame, no mesh upload under Sharp text's layer), with a control measurement first.

Part 123 measures networks-v399's chapter card in strips (`engine.strips` 1 against 0; the Cloud Forest test scene, plan row CF) on q3x (21 December, 11:24 to 11:41 UTC, AR, Sharp text on): four A/B rounds across chapter changes in the picnic and airports, each within its spread, but pooled the strips missed about 57 % more frames and had the longest frame in three of four, so by the rule set before the run they lose; they halve the bytes uploaded (22.0 MB a picnic run against 39.7), so the chapter's long frame is the whole paint, not the upload; networks-v400 puts the default back to the old way.

Part 122 measures the picnic test scene after stage B's fix round (*On the blanket*, plan row CF) on q3u while q3x was out of reach, then on q3x (21 December, 08:52 to 10:55 UTC, networks-v398, picnic `e796d03b`, AR): on q3x the whole GPU load falls a little (65 % against 66 to 67 % at 90 Hz), each feature costs less (the far park 9 % at 120 Hz, about 0.75 ms, still over its 0.55 ms mark; the grass 3 %; the look 5.2 and 6.2 %), the 90 Hz marks hold but for one 36 ms frame at a chapter's start (the engine's panel upload, networks-v399's subject); the skin's new draw order saves nothing measurable; q3u reads the same. Untested until worn: stereo, glints, shimmer, banding, comfort.

Part 121 measures the picnic test scene's stage B (the fine person and the trees, *On the blanket*, plan row CF) on q3x (21 December, 07:10 to 07:45 UTC, networks-v398, picnic `e855f0d8`, AR): it passes the 90 Hz marks the owner allowed (GPU 66 to 67 %, 0.05 to 0.09 missed a second, p95 under 11.9 ms, no frame over 25 ms; stage A's 40 ms chapter-start frame did not come); it costs about 7 % more GPU than stage A (157.9k triangles an eye), so 120 Hz misses about one frame a second; the far park is over its feature mark (10.3 % at 120 Hz, about 0.86 ms); in AR the trees now read as trees. The panel's whole-card upload at each chapter change is the engine's, every story's. Untested until worn: stereo, glints, shimmer, the trees against the room, comfort.

Part 120 measures the picnic test scene's stage A (*On the blanket*, key `picnic`, plan row CF) on q3x (20 December, 23:16 UTC to 21 December, 01:19 UTC, networks-v398, AR) against the old story's picnic moment: the scene draws 128k triangles an eye against 47k and costs less GPU (78 % against 83.5 % at 120 Hz, which it holds; 59 to 61 % at 90 Hz; 47 % at 72 Hz); the look's extras cost 5 to 7 %, the far park most (6 %); the build is 676 ms cold; one frame of about 40 ms in each 90 Hz whole run fails the "no frame over 25 ms" mark by one frame (suspect: the panel card's repaint); the person reads as a mannequin (stage B's work). Untested until worn: stereo, glints, shimmer, the trees against the room, comfort.

Part 119 measures networks-v397 on q3x (20 December, 19:57 to 20:08 UTC, AR, 120 Hz): the protein template's crowd no longer keeps the detail of the moment it jumped from (MOLC's thresholds rise only when a molecule was turned away; found by row 5's seeking step, plan row MR2). The three stories it reaches, played whole: starter-protein 8.37 ms, 0.52 missed a second; starter-zoom 8.38 ms, 0.70; drawlab 9.69 ms, 11.6 (its own 9.67 to 9.76 ms and 10.8 to 12.0 in part 85): it holds. Bench mode had switched itself off on both headsets at about 19:45 UTC (twelve hours on) and was put on again through the cable helpers.

Part 118 measures `hello`, the example story rebuilt on the template (the second modularity review's row 4, plan row MR2), on q3x and q3u (20 December, 17:00 to 17:08 UTC, networks-v396, AR, 120 Hz): the headsets' own three after-an-update jobs after the packages-only push (`78e31d1`), and the story played whole on each headset (`bench.mjs whole hello`). Explore holds the frame on both (8.34 and 8.33 ms, 0 missed); the whole story holds the mean (8.40 and 8.41 ms) but misses about one frame a second, about twice the two review examples of part 116, with script time 1.6 to 1.9 ms a frame against their 1.0 to 1.6; q3u had three single long frames (51, 39 and 31 ms), q3x none over 25 ms. Noted, not a fault to fix in an example story.

Part 117 reads v396's short run on q3x and q3u (20 December, 13:28 to 13:36 UTC, networks-v396, AR, 120 Hz): a story that fails to start no longer locks the shell (the second modularity review's row 2, plan row MR2). Both headsets took the release by themselves about three minutes after the push and posted their six-part short run; every job done, every story opened, `errs` 0. Like for like it holds: q3x's 21 stories 8.357 ms against 8.360 at v393 (its last short run), q3u's 22 stories 8.355 against 8.340 at v395; the missed frames single stalls that move between stories. No story was ended by the new watch for a story that fails while it is built.

Part 116 measures the two review examples, `exring` (A ring of neighbours) and `exhubs` (Hubs), on q3x and q3u (20 December, 08:37 to 08:46 UTC, networks-v395, AR, 120 Hz): the headsets' own four after-an-update jobs after the two packages-only pushes (`c462386`, `bc82240`), and each story played whole on each headset (`bench.mjs whole`, four jobs, all ending in explore mode). Both hold the frame rate on both devices: a mean of 8.36 to 8.38 ms against the 8.33 ms period, 0.46 to 0.79 missed frames a second, longest frames 26 and 27 ms on q3x (one each, just after the story opened) and 19 and 18 ms on q3u, GPU 41 and 42 % for `exring`, 53 and 54 % for `exhubs`; in explore 8.33 to 8.38 ms with 0 to 6 missed frames in 10 s. No baseline exists for either story, so the numbers say what they are, not that anything improved. Untested: anything worn and a shared room; unheard: both voices.

Part 115 measures v395 on q3x (19 December, 12:49 to 13:32 UTC; the measuring agent's report came back empty, so the part was written from the saved records): all thirteen kinds of studio item fill the registry of kinds from their own files and the item card is built through it (plan row MR, group C, row 12, step 3b, the last release of the group); only `stories/studio.js` changed among the app's files, so the page did not reload and no short run was posted. Eight jobs, all done, on the page the cable helper opened at 11:55:51 (53 to 92 minutes old): airports whole, the studio-edit plan three times, the data network plan three times, airports whole again. Against v392's three studio-edit runs on a page of like age (66 to 77 minutes against 60 to 71) there is no rise beyond the band set before the run (0.1 ms in the mean of three, 0.2 ms in script time): the whole plan 9.016 against 8.941 ms (+0.075), script 4.144 against 4.116 (+0.028), missed 183 against 172; but the eight editing steps each read +0.09 to +0.17 ms higher in the mean (three of them above all three of v392's runs; script +0.02 to +0.10 ms), each inside a step's noise and all of one sign, so a cost of the order of 0.1 ms in editing mode from the registry's two steps (v394 and v395) is possible and not shown. Against v394's three runs on the same page at 8 to 21 minutes old everything reads higher (the whole plan +0.184 ms, script +0.244 ms, the viewing steps and airports with it), which is the page's age and says nothing about the release: airports' script time on this page read 1.174 ms at 2 minutes, 1.342 at 40, 1.351 at 54 and 1.406 at 92 minutes, so after about an hour a page's age is what counts (this corrects part 114's "two kinds of fresh page", true only of the first minutes). The data network plan three times is within 0.023 ms in every step's mean of v393's and v394's (missed 12, 12 and 12 against 13, 10, 4 and 7, 10, 6). Owed: one like-for-like round, the studio-edit plan three times on a young page beside v394's three; until then v395 holds by the measure set for it and a small cost in editing mode is not ruled out. The owner, asked the same afternoon whether to run that round (by dialog, about 14:10 UTC): *Leave it*; the round is not run and the lean stays noted.

Part 114 measures v394 on q3x (19 December, 09:51 to 12:42 UTC): the studio's screens, link cards and data networks answer through a registry of kinds, each kind's own file filling its entry (plan row MR, group C, row 12, step 3a); only `stories/studio.js` changed among the app's files, so the shell kept v393's id and the headset posted no short run. Four things in order. The data network plan was taken three times at v393 first (09:51 to 10:06; one try was refused because the checkout already held v394's studio build, and was sent again with `--any-fp`). A first try at v394 (10:10 to 10:52) **stopped**: airports whole was done, then the studio-edit plan failed at step 12, edit select, "timed out after 60 s", the retry could not open the studio ("no frame was drawn") and the next job was lost; the headset's own frame lines end at 10:19:33, 3 s into the step, the page's script went on and counted no error, the headset cooled from 42 to 27 C, the cable helper's reopen failed at 11:08, the owner found it normal at about 11:13, and a second reopen at 11:55:50 brought it back in bench mode. Headless, the bench's own code ran the real plan on v394 and on v393 alike (AR and VR, controllers and two tracked hands) with no error, and a read of the diff finds nothing that can throw or loop for the bench's scene: **the stop was the headset's, not the release's, as far as the records can show; what stopped the frames is not known** (the Quest's own logs for 10:19 to 10:23 could say). A second try on the reopened page (11:57 to 12:42), all eight jobs done, none failed: **v394 holds.** The studio-edit plan's frame-weighted mean over its twelve measured steps is 8.747, 8.844 and 8.906 ms against v392's 8.875, 9.004 and 8.945 (the means of three 8.832 against 8.941), script time 3.780, 3.937 and 3.985 ms against 3.990, 4.209 and 4.149 (3.901 against 4.116), missed frames 150, 158 and 179 against 185, 168 and 163; edit select, the step that stopped the first try, ran three times (7, 7 and 5 missed). The data network plan's eight measured steps are within 0.010 ms in the mean and 0.040 ms in script time of v393's three runs, 0 to 7 missed frames a step against 0 to 8, the picks, the card carried, Back and the budget as before. **Two kinds of fresh page**: the second try's page was opened by the cable helper, the earlier new pages had reloaded themselves for an update; its first airports run reads 1.174 ms of script against 1.263 to 1.332 on the six new pages that reloaded (mean 1.297) and 1.156 and 1.135 on v384's helper-opened page, so a page the helper opens reads about 0.12 ms lower, and v394's lower studio figures (0.1 ms in the mean, 0.2 ms in script time) are the page's, not the release's: the reading is no rise, and a release measured on a reopened page is compared only with another reopened page. The records also show that the first try's "fresh" airports run (1.412 ms) was on a page 52 minutes old that had played the studio, and that the first airports runs of v390 and v392 were on pages 56 and 60 minutes old (a studio-only release does not reload the page). Airports whole: reopened and fresh 8.388 ms, 0.768 missed a second, script 1.174 ms, after the six studio and data network runs 8.395, 0.900, 1.342 (the step inside the page +0.168 ms). q3x 40 C, CPU and GPU 65 to 67 C, thermal 0; nothing was looked at by a person, and the grip's size limits for screens, link cards and data networks, and carrying them by hand, need a worn headset.

Part 113 measures v393 on q3x (19 December, 09:10 to 09:48 UTC): the headset menu's Circles tab lists the people again (squeezed down to "and 3 more" since v371; the menu is drawn only while it is open, never in these runs), and camera mode with the preview camera and a phone's AR become inner closures of the shared-room code (plan row MR, group C, row 11, step 3; in a headset neither unit's step runs on a frame). Read in the two page states of part 111: airports whole on the fresh page (1 min 37 s old when asked, taken after two parts of the short run had ended), then, after all six parts of the short run (its studio step ended 09:22:23), ppicell whole (15 min 45 s) and airports whole (32 min 58 s). **v393 holds in both states**: fresh airports 8.400 ms between frames (frame-weighted), 0.853 missed a second, script 1.302 ms against the seven fresh runs before (mean 8.397, 0.902, 1.305); after the studio ppicell 8.420, 1.350, 2.383 against the five before (8.425, 1.481, 2.399) and airports 8.406, 1.053, 1.290 against the seven before (8.404, 0.976, 1.384); the mean is within 0.02 ms everywhere. **On this page the step from fresh to after the studio is not there**: airports' script time 1.302 and 1.290 ms (-0.012; higher in 2 chapters of ten, lower in 7, equal in 1) where v390, v391 and v392 had +0.076, +0.062 and +0.053, so the reading of parts 110 to 112, that the studio's first visit on a page lifts the other stories' script time, holds on three pages of four and is not a rule; it stays a reading. The short run after v393: 8.366 ms, 0.633 missed a second (76, the most of any short run listed; one explore step, ppicell's, missed 20 frames in 5 s), script 1.453 ms; its studio step 8.57 ms, 20 missed, script 3.33 ms. q3x 40 C at the start and the end, thermal 0.

Part 112 measures v392 on q3x (19 December, 08:36 to 09:04 UTC): the studio's kinds' names and plurals, twenty-three lists of kinds, the groups' needs and prefab's tables are derived from the one description of the studio's records (plan row MR, group C, row 12, step 1b); only `stories/studio.js` changed among the app's files, so the shell kept v391's id and the headset posted no short run, and the page's state was exactly that of part 110's v390 runs. Five jobs in v390's order, at the same page ages within seven seconds: airports whole on the fresh page (1 min 10 s old), the studio-edit plan three times (7, 13 and 18 minutes), airports whole again (23 minutes). **v392 holds, measured like for like.** The plan's frame-weighted mean over its twelve measured steps is 8.875, 9.004 and 8.945 ms against v390's 8.960, 8.950 and 8.987 (the means of three 8.941 against 8.966, -0.025 ms), script time 3.990, 4.209 and 4.149 ms against 4.078, 4.100 and 4.139 (4.116 against 4.105, +0.011 ms), missed frames 185, 168 and 163 against 226, 186 and 202; no step's three runs lie above all of v390's three. **The step watched since part 110 is back down:** edit select missed 9, 10 and 1 frames against v390's 26, 32 and 24 (v388's 8 and 3), its worst frames 26.74, 21.82 and 19.35 ms against 29.75, 54.41 and 26.34, so v390's excess was that page's and not the release's. v392's three runs spread wider than v390's (0.129 ms in the mean against 0.037, 0.219 ms in script time against 0.061), the first, the studio's first visit on the page, being the lowest in both (the records do not say why), so one studio-edit run cannot read 0.1 ms and the comparison is of three runs' means. Airports whole: fresh 8.390 ms, 0.789 missed a second, script 1.325 ms (v390 8.411, 1.111, 1.330; v391 8.394, 0.853, 1.263), after the three studio runs 8.408, 1.058, 1.378 (v390 8.406, 0.989, 1.406); the step inside the page is +0.053 ms of script (higher in nine of the ten chapters), as at v390 (+0.076) and v391 (+0.062). q3x 40 C, CPU and GPU 62 to 64 C, thermal 0; nothing was looked at by a person and nothing new needs trying in a headset.

Part 111 measures v391 on q3x (19 December, 07:25 to 08:27 UTC): the PC's trackers become the body of an inner closure of the shared-room code (plan row MR, group C, row 11, step 2; the unit's lines are only indented and the trackers' pump and draw are called every frame through the same function objects as before). It is the first release read in two page states, as part 110 set out: airports whole on the fresh page (1 min 09 s after the release first showed, taken one second after the short run's first part had ended), then ppicell whole, airports whole and ppicell whole again after the studio had been played on the page, with the headset's own short run (six parts) beside them. **v391 holds in both states**: fresh airports 8.394 ms between frames (frame-weighted), 0.853 missed a second, script 1.263 ms against the five fresh runs before (mean 8.400, 0.934, 1.309); after the studio ppicell 8.420, 1.380, 2.313 and 8.416, 1.305, 2.285 against the three before (8.430, 1.573, 2.466) and airports 8.401, 0.974, 1.325 against the five before (8.403, 0.960, 1.397); the mean is within 0.02 ms everywhere and script time is under every earlier run of its state. Inside this page the step from fresh to after the studio is there again (airports script 1.263 then 1.325 ms, +0.062, higher in all ten chapters; v390 +0.076), but the page as a whole reads lower than the pages before it (script 0.05 to 0.07 ms under in airports, 0.15 to 0.18 under in ppicell), so the level drifts from page to page by about that much in both directions and the night's climb did not go on; the records do not say why. The short run after v391: 8.365 ms, 0.483 missed a second, script 1.461, its studio step 8.48 ms with 16 missed, no trend.

Part 110 measures v390 on q3x (19 December, 06:51 to 07:19 UTC): what a studio scene's file holds is described once (`tools/studio/engine/records.js`), and the studio's limits, layout lists, save order, file and Undo scrubs and room keys are derived from it (plan row MR, group C, row 12, step 1a); only `stories/studio.js` changed among the app's files, so the shell kept v389's id and the headset posted no short run. Five jobs on one page: whole airports on the fresh page (1 min 07 s old), the studio-edit plan three times (7, 13 and 18 minutes), whole airports again (23 minutes), against v388's two studio-edit runs of part 108 and v385 to v389's airports runs. **v390 holds, as far as a rise goes**: the studio-edit plan's frame-weighted mean over its twelve measured steps is 8.960, 8.950 and 8.987 ms against v388's 9.091 and 8.995, script 4.078, 4.100 and 4.139 ms against 4.317 and 4.204, missed 226, 186 and 202 against 244 and 171; the three-run mean of every step is below both v388 runs in ten of twelve steps in mean and in all twelve in script time, and above both in none. One step stands out in missed frames only: edit select missed 26, 32 and 24 frames against 8 and 3 (worst frames 29.75, 54.41 and 26.34 ms against 26.22 and 21.45), with its mean and script time not above; the records show no cause, and it is watched at the studio's next release. The two sets of studio-edit runs were taken in different page states (v388's on a page 41 and 47 minutes old that had played the developer plan, v390's on a page 7 to 18 minutes old that had played only airports), so the comparison reads only as no rise. Whole airports on the fresh page reads 8.411 ms, 1.111 missed a second (211, the most of 15 airports runs) and script 1.330 ms; the same page 23 minutes later, after three studio-edit runs, reads script 1.406 ms (+0.076, higher in all ten chapters), while at v389 the pair with no studio visit between read 1.302 and 1.302 ms and ppicell read 2.298 before the short run's studio step and 2.491 after it: read together with v388's 1.332 and 1.313 then 1.425, this narrows the night's creep of about 0.07 ms to the studio's first visit on a page (a reading, not a proved cause; nothing in the app is known to be at fault, and a reload takes the level down). From here each release is read in two page states, never mixed: a first airports run on the fresh page (1.277, 1.306, 1.332, 1.302, 1.330 ms at v385, v386, v388, v389, v390) and runs after the studio has been visited on the page (1.347, 1.398, 1.410, 1.425, 1.406 ms at v385, v387, v387, v388, v390). q3x 40 C at the start and the end, CPU and GPU 62 to 66 C, thermal 0.

Part 109 measures v389 on q3x (19 December, 05:56 to 06:43 UTC): talk and the room's live sound become the body of an inner closure of the shared-room code (plan row MR, group C, row 11, step 1; the unit's lines are only indented and nothing runs per frame that did not before), against v385 to v388 of part 108 and part 107. Four jobs on one page, the first on the fresh page (airports whole 1 min 05 s after the release first showed, ppicell whole at 7 min, airports whole at 24 min, ppicell whole at 31 min), and the headset's own short run. **v389 holds**: the frame-weighted mean between frames is within 0.02 ms of the like runs before (airports whole 8.404 ms on the fresh page, 0.974 missed a second, script 1.302 ms, against v388's fresh 8.393, 0.900, 1.332; ppicell whole 8.424, 1.366, 2.298 at 7 minutes and 8.434, 1.624, 2.491 at 31 minutes, against v385's 8.422, 1.378, 2.395 and 8.427, 1.526, 2.442). The fresh pages' step-up through the night did not go on (the first airports run's script time on each fresh page 1.277, 1.306, 1.332, 1.302 ms at v385, v386, v388, v389), and airports' script time did not move between 1 and 25 minutes on this page (1.302 and 1.302). ppicell's second run on a page reads higher than its first at every release that has two (script +0.052, +0.047 and +0.193 ms; missed a second 1.055 to 1.218, 1.378 to 1.526, 1.366 to 1.624), at v389 in all nine chapters' script time; the records cannot tell the page's age from a second opening of the story or from the airports run between, and the diagnosis of the night's creep goes into a later part. The short run after v389 is 8.365 ms, 0.458 missed a second, script 1.430, no trend beside the five before. Heat: 40 C, CPU and GPU 62 to 65 C, thermal 0. Nothing was looked at by a person.

Part 108 measures v386, v387 and v388 on q3x (19 December, 02:43 to 05:52 UTC; q3u for one read) after v385's baseline of part 107: v386 repairs the saved places' load order, v387 and v388 are the first two steps of the studio as a page (the studio tells the shell how it behaves in a shared room, then declares its own info and what opens the Stories screen); none changes anything that runs on a frame. A read-only script job (counts only) on both Quest 3s before and after v386 found no saved place paired with an area (q3x stores none, q3u stores 5 of version 4, listed 5 before and after), so the fault v386 repairs was not live on either headset and the repair itself is untested on a real area-paired place. The frame-weighted mean between frames stays within 0.02 ms of v385 in every like pair (airports whole 8.397 at v386, 8.406 and 8.402 at v387, 8.393 and 8.405 at v388 against 8.391 and 8.391; ppicell whole at v387 8.428 against 8.422 and 8.427; the developer plan 8.408 and 8.407 at v387 and 8.412 at v388 against 8.399 and 8.406), so v386, v387 and v388 hold. The script time of the whole airports run climbs through the night: 1.156 and 1.135 ms at v384, 1.277 and 1.271 at v385 (page 3 and 8 minutes old), 1.347 at 1 h 44, 1.306 at v386, 1.398 and 1.410 at v387 (55 and 83 minutes), 1.332 and 1.313 at v388 (2 min 37 s and 8 min 50 s) and 1.425 on the same page an hour old; on one page nothing shows between 3 and 9 minutes (v385 1.277 and 1.271, v388 1.332 and 1.313) and the rise is over an hour (v388 +0.09 to +0.11 ms, higher in all ten chapters), so a part of the creep is the page's age, not a release; the first runs on fresh pages still step up (1.277, 1.306, 1.332) and that is not explained (the browser was never restarted through the night; a diagnosis is running and goes into a later part). Missed frames a second are noisy (0.90, 0.99, 0.96 inside v388; about 0.75 to about 0.95 across the night) and the studio's scene row cannot carry a verdict alone (17 and 29 missed at v384, 24 and 32 at v385, 34 and 52 at v387, 52 at v388). The studio-edit plan ran twice at v388 (244 and 171 missed over its twelve measured steps, about 0.1 ms less a step in the second) as the figures the studio's next release is measured against. From v388 on, the first job on a release's fresh page is the whole airports run, and a fresh page is compared only with a fresh page. Heat: q3x 40 to 42 C, CPU and GPU 61 to 66 C, thermal 0. Nothing was looked at by a person.

Part 107 measures v385, the shell's headset session code cut into three parts by concern (nothing to see), on q3x (19 December, 00:56 to 02:34 UTC) against a baseline taken the evening before at v384 (18 December 23:08 to 19 December 00:45 UTC): seven runs each, plus one more whole airports run 1 h 47 min after the release. The frame-weighted mean is within 0.02 ms in all three pairs (airports whole +0.007, ppicell whole +0.018, the developer plan +0.004 ms); missed frames a second are a little higher in every pair (+0.07, +0.32, +0.05; airports' three v385 runs, 0.81, 0.84 and 0.93, are above every earlier whole airports run in this page, 0.57 to 0.78); script time is +0.13, +0.26 and +0.04 ms against the baseline, but the v384 baseline lies under the earlier releases' runs of the same chapters and v385's airports chapters are those of v374 to v380 to within 0.07 ms. The reading: nothing per frame (the developer plan shows no step), a difference inside the sessions' own drift; v385 holds, the missed frames and script time are watched in the runs of v386 to v388. Automatic quality at 90 Hz (one run each): level 0 throughout, the rate's steps only. Untested: a worn headset.

Part 106 runs the plan `together` on q3x and q3u at v384 (18 December, 19:42 UTC), both pages emptied before it: the room's calibration by hand takes both spots again on both headsets (mark a at about 1.0 s, mark b at about 3.0 s, no fallback), and the room keeps in step as in parts 82 and 104 (50 of 50 and 38 of 38 steps, 16 of 16 sync points, frame time in hello 8.35 and 8.34 ms).

Part 105 is the owner's worn trial of v383 (18 December, about 16:30 UTC): *"everything felt good"*; the recorded run (135 s, two stories) shows no error and, at 120 Hz, the same frame and script times as the owner's worn runs of 28 November (Network theory 8.3 to 8.8 ms a frame, script 1.88 ms); three things differ and none is shown to be the review's (one story's open 3.46 s against 2.3 to 2.6, much of the session at 72 Hz with automatic quality on, a three.js warning at a room join).

Part 104 runs the plan `together` on q3x and q3u at v383 (18 December, 16:12 UTC): the shared room keeps in step after the review's releases (16 of 16 sync points; story times within 0.18 s; frame time in hello 8.35 and 8.34 ms, as in part 82), and the room's calibration by hand falls back to the bench's spots on both headsets, new since v382 or v383.

Part 103 reads q3u's own thermal report, pasted by the owner (18 December, about 10:55 UTC): the CPU 87 C and GPU 86.9 C the helper showed all day were old cached readings (current: 68.9 and 66.5 C, emptied), and what parts 100 to 102 call *skin* (60 to 67 C) is a board sensor beside the chip; the surface estimate read 39.6 C. No reboot needed; the helper now reads the current list and names the surface.

Part 102 runs the plan `room-faults` again on q3x and q3u at v383 (18 December, 10:31 UTC): every check passes as in part 100 (the busy studio obeyed 2 ms after busy ended and, busy for good, 30,027 ms after its wait), and on both headsets every line of the room's log has a number that only rises, the update order's lines among them with the id as `order`; the relay's own copy cannot be read from the cloud and was not seen.

Part 101 watches q3u through v382 and v383 for 90 minutes (18 December, 07:49 to 09:20 UTC; no job of ours): its page emptied two minutes after its last job three times and stayed in its AR session with nothing drawn for 12, 2 and 13 minutes; both long runs began from the emptied page by themselves; the skin reading fell 3 to 5 C within about three minutes (60 to 62 C emptied, 65 to 67 C running, 65 C idle in bliss-xp); q3u's CPU reading stood at 87 C in every line and is not live; q3x was away and an open sent to it failed.

Part 100 runs the plan `room-faults` on q3x and q3u in one bench room (no release, networks-v381, plan row MR, row 6; 18 December, 06:20 to 06:24 UTC): a busy studio obeyed the room's update order 3 ms after busy ended and, busy for good, 30,018 ms after its own wait; a throwing hook of an extra and a throwing call of the room into the extras each wrote exactly one line `extra hook failed` (25 and 11 throws); every check passed on both headsets and neither reloaded. Busy is pretended and the reload stood in for by a test hook.

Part 99 brings the repaired bench to q3x by one reload and proves a second change inside `extras/bench/` reaches it by itself (no release, networks-v381, plan row MR; 18 December, UTC): the hand reload at 01:55:40 gave `bench@ce42ede538065581` (column `ce42ede5` four rows in a row, release column unchanged), its short run measures as v381's (mean of means 8.364 against 8.365 ms, mean 95th percentile 9.082 against 9.123, no step beyond 0.85 ms in the 95th percentile), and the second change (pushed 02:03:22) arrived 3 min 02 s later, by one reload at idle after the ten-minute guard, one short run, no second reload in 12 minutes; the words *not reloaded yet* were not seen in a row.

Part 98 measures v381, the headset bench moved into its own folder among the extras (`extras/bench/`), on q3x (plan row MR; 17 to 18 December, UTC): the headset came back in bench mode by itself 4 min 04 s after the push (the long run's running part lost at the reload, no step failed), its first short run has one step beyond part 91's spread (cdk5 +0.16 ms in the mean, 15 missed frames, a 47.08 ms frame), the bench read on the real headset loaded once from `extras/bench/bench.js`; **fault found: a change inside the bench's folder alone (commit 4a96c32, no release) did not reach the headset** (the `bench` column stayed `82f19f40` while the site served `64c74221`, in 55 looks over 20 minutes and still after an hour, no short run posted); the developer plan twice (205 of 205 steps ok each, 67 rows, errs 0, no row beyond the spread: mean of means 8.393 and 8.389 ms, missed frames 454 and 418) equals parts 91 and 97, the studio's script time half-way back from part 97's rise (edit idle 4.01 against 4.15 and 3.96 ms), both runs measured with the bench before the comment lines.

Part 97 measures v380, the takes and the performance run moved into their own folders among the extras (`extras/takes/`, `extras/perfrun/`), on q3x (plan row MR; 17 December, UTC): the headset came by itself 6 min 11 s after the push (once the routine part that began after the push had ended), the short run posted once and has no step beyond part 91's spread (nmd's 39.65 ms frame of v379 gone; studio 95th percentile +0.54 ms), the tools read on the real headset as designed (listed, dev, loaded, one cached fetch each of the new addresses, the old addresses 404, `HOST.perfRun.rec` present), and the developer plan twice and the whole airports story twice equal part 91's baselines in verdicts (205 of 205 steps ok) and rows (67), within the spread in frame time (the studio's rows about 0.1 ms slower with 0.1 to 0.2 ms more script) and in draws and triangles, with 3 fewer textures and programs alive in every row: the bench measures the same through the recorder in its new place.

Part 96 measures v379, the developer notebook moved into its own folder among the extras (`extras/notebook/notes.js`), on q3x (plan row MR; 17 December, UTC): the headset came to the release by itself 3 min 53 s after the push, after its routine long run (cjnn) had finished all 40 steps, nothing sent, and posted its short run at once, once, which is v378's within the spread (no 95th percentile change beyond 0.52 ms, the studio's scene step down to 9.71 ms; nmd +0.12 ms in the mean with one 39.65 ms frame; proteins back to 0 missed frames and a 10.1 ms worst frame); the notebook reads as designed on the real headset: listed, `dev`, loaded (fingerprint d2c7025589812cea), `HOST.notes` the same object by `mods.load` and `extras.tool`, one cached fetch of `extras/notebook/notes.js?v=233e525c6b22a6df`, the old root address 404, no run log running on the bench page (the spec's rule), and no automatic run log on the relay that began after the push.

Part 95 measures v378, the settings table (`HOST.settings`), on q3x (plan row MR; 17 December, UTC): the headset came to the release by itself 2 min 40 s after the push (the bench page in front throughout, nothing sent), posted its short run at once, once, which is v377's within the spread (largest 95th percentile change cdk5 -0.41 ms; one step beyond 0.11 ms in the mean, proteins +0.16 ms, a single 67.9 ms frame; the studio's scene step 10.23 ms against 10.41); the table read right on the real headset: 47 rows, the device defaults, 20 reset rows, the three moves restoring their words, developer mode on kept; the one `disagree` entry (`voice`) is the script pairing it with the headset's own narration getter.
Part 94 measures v377, the extras' slot learning developer tools, on q3x (plan row MR; 17 December, UTC): the headset's own short run for v377 posted by itself, once (after the page, silent since 20:05, was brought back by one adb open), beside v376's (24 steps; no step beyond part 91's spread in the 95th percentile, largest +0.31 ms cdk5; the studio's scene step 10.41 ms against 10.57, the same as v376), the extras read on the real headset (the ships listed, loaded from the app's root as `?v=<fingerprint>` through the service worker's cache, holding the right stick and A, not flying; `fps()` an object; `tool()` and `HOST.mods.load()` give `null` for an unknown name), and `info.building()` seen true after seeks in endo, micro, ovary (info.v 1) and drawlab (info.v 0), always agreeing with the old expression in 13,358 frames.
Part 93 measures v376, the one loader, on q3x (plan row MR; 17 December, UTC): the headset's own short run beside v375's (24 steps; no step beyond part 91's spread: largest mean change +0.10 ms, largest 95th percentile change +0.69 ms in the studio's scene step), the loader's `flight`, `bodies` and `out` resolving on the real headset, each file fetched from the app's root as `?v=<fingerprint>` and answered by the service worker's cache (a replay by script, since the page's resource buffer was full), `info.building()` and the old expression never true and never disagreeing in a fresh open of airports (info.v 1) or ppicell (info.v 0; so its true case is still unseen), and the whole airports story with automatic quality on at 90 Hz (mean 11.25 ms, missed 0.12 a second; no quality lines in the result).
Part 92 measures v375 on q3x (plan row MR, the shell reads a story through a declared hook; 17 December, UTC) against part 91's v374 baselines: the whole airports story twice (mean 8.38 and 8.38 ms, missed 0.59 and 0.59 a second, GPU 76 % both) and the whole ppicell story twice (8.40 and 8.40 ms, 0.97 and 1.02 a second, GPU 70 % both); means and script time are inside the baselines' spread or a hair under it, missed frames are lower than the baselines in both stories, and the only figure that is worse is ppicell's longest frame (61 and 56 ms against 50 and 50), with chapter 1's first run holding 6 frames over 25 ms; the jobs run with automatic quality off, so they do not show how `info.building()` steers it.
Part 91 measures the baselines for group B of the modularity and code review (plan row MR, networks-v374) on q3x (17 December, UTC): the whole airports story twice (mean 8.39 and 8.38 ms, missed 0.78 and 0.63 a second, GPU 76 % both), the whole ppicell story twice (8.41 and 8.41 ms, 1.18 and 1.17 a second, GPU 70 %) and `run dev` twice (67 measured rows, mean 8.39 ms both, p95 9.22 ms both); the spread between each pair is in the part.
Part 90 measures v373 on q3x (plan row XM, extras as modules; 17 December, UTC): the whole pass story twice against v371's run of the same morning and v368's, within every mark (mean 8.40 and 8.39 ms against 8.40 and 8.42, missed 0.84 and 0.70 a second against 0.78 and 1.12, script time within 0.1 ms in every chapter); the first run's 6 frames over 25 ms came to 3 in the second, as v368's, so chance; a read-only probe found the spaceships extra listed and loaded in the headset session, owning the right stick's double click and A, not flying; flying, the controls, the sounds and the goggles starting an extra are untested on a headset.
Part 89 measures v371 and v372 on q3x (plan rows PB, RL, PL, OL and QC; 17 December, UTC): the whole pass story on v371 and the whole qubits story on v372 are within every mark against v368's r187 runs (pass mean 8.40 ms against 8.41, missed 0.78 a second against 0.95; qubits mean 8.37 against 8.39 and 8.37, missed 0.49 against 0.76 and 0.46; script time 0.1 to 0.25 ms lower in each pass chapter, qubits chapter 4 +0.28 ms is the mode finder's work); occlusion on q3x came back granted after a sleep of about 45 s and of about 375 s (the sleep key put it to sleep; the broadcasts did not), renewed, 0 errors, never gave up, so the owner's occlusion failures are not explained by waking from sleep; the panel back and its first-frame upload are untested on a headset.
Part 88 reads QR codes from q3u's passthrough camera in AR (plan row QR, networks-v370, no release; 16 December, UTC): `BarcodeDetector` is present but has no QR service, so jsQR in a Worker; 38 ms from capture to answer at 640 px (jsQR 14 ms), 144 ms at 1,280; five reads a second cost the AR view about +0.2 to 0.3 ms a frame and 3 to 4 more missed frames a second; `captureTime` is on the XR clock; no lens or pose data; a print page and `qr-range.js` wait for the owner's range test.
Part 87 measures the flip, v370 (plan row TJ, stage 1, step 10, networks-v370) on q3x, with q3u's own short run (16 December, UTC): both Quest 3s came up on r187 with no switch set, every report rev 187 with GL errors 0 and no fallback, pictures as v365's r187 look (8 VR and 5 AR pairs), airports and tutorial whole within gate 2's marks (missed frames a second +0.15 to +0.34), dive chapter 7 +0.41 ms as listed, the switch back to r128 works; q3x's short run part 4 failed on our own reload.
Part 86 measures v369 (plan row TJ, stage 1, step 9, networks-v369) on q3x and q3u (16 December, UTC): programs built after a story opens are at most r128's in every story on r187 (endo, starter-protein, zoom, tutorial 0; no OVER), starter-protein draws r128's crowd (chapter 3 11 draws and 383.4k triangles, uploads +0.2 %), every frame-time row is within the marks on both headsets (dive +0.79 missed frames a second on q3x, listed as the owner chose), pictures alike.
Part 85 measures every story whole on r187 against r128 (plan row TJ, stage 1, step 8, networks-v368) on q3x and q3u (16 December, UTC): frame time passes in 26 of 28 stories on q3x and 28 of 28 on q3u, cellstress and drawlab (over the missed-frames mark in single runs) pass an A B B A re-run, pictures alike (robots differ only where the live robots stand); finding: r187 compiles shaders mid-story (endo +8, starter-protein +4, zoom +4, tutorial +3 programs, r128 0), being fixed for v369, and starter-protein draws half the triangles in chapter 3.
Part 84 measures v367 and v368 (plan row TJ, stage 1, step 9, networks-v368) on q3x and q3u (16 December, UTC): the studio's tags are drawn right on r187 on both (gone, not smaller), the standard material is as bright as r128's (within 0.1 %), the eye order `'object'` saves nothing that counts (dive -0.12 ms on q3x, -0.34 on q3u, inside the spread; kept `'eye'`), gate 2's unread rows pass (H1, H2; hello's difference is a cadence one), the budgets agree but for r187's own program count (tutorial +3, OVER by one); dive's missed frames on q3x (+0.93) stay for the owner at the flip.
Part 83 measures gate 2, r128 against r187 as they are (plan row TJ, stage 1, step 7, networks-v366) on q3x and q3u (15 to 16 December, UTC): frame times alike in W, S and AR (means within 0.07 ms), GL errors 0, pictures alike, no 4 % darkening seen; by the letter H5 fails in dive's missed frames (+0.93 a second) and the heavy hello stretch (+2.9), H3 has one OVER (tutorial programs, probably the measuring); foveation and the session rows were not read, so part 84 (v367 and v368) reads them.
Part 82 measures the shared rooms with r187 beside r128 (plan row TJ, stage 1, step 6, networks-v366, no release) on q3x and q3u (15 December, UTC): no finding; together 50/50 and 38/38 steps, presenter 59/59 and 54/54 (as part 69), 16/16 and 23/23 sync points met, `rooms` on r187 33/33 and 37/37, no fallback, no page or THREE errors; name signs and bodies not visible in the pictures (untested).
Part 81 measures the studio on r187 beside r128 (plan row TJ, stage 1, step 5, networks-v366) on q3x and q3u (15 December, UTC): every edit step passes, frame times alike (edit segments within 0 to 0.3 ms), the data network flat at 8.33 ms, 0 repairs, GL errors 0; finding: the studio's editing tags are garbled on r187 on both headsets (a fix is being built, v367).
Part 80 measures the stories' own code on r187's names (plan row TJ, stage 1, step 4, networks-v365 with the package-only push) on q3x and q3u (15 December, UTC): the tutorial's nodes are as bright on r187 as on r128, lbi runs on r187 without errors, GL errors 0 everywhere and no 4 % darkening seen in these eight views, r128 unchanged; Dive is still +0.7 ms on r187 (known).
Part 79 measures the shell and the shared engine on r187's own calls (plan row TJ, stage 1, step 3, networks-v365) on q3x and q3u (15 December, UTC): crowds' balls are drawn again, the tutorial's guide is drawn, GL 1281 and 1282 are gone, compat repairs 8 -> 5; Dive is still +0.6 to 0.8 ms on r187.
Part 78 measures the first r187 look (plan row TJ, stage 1, step 2, networks-v364) on q3x and q3u (the morning of 15 December, UTC): frame times match r128 except Dive (+0.7 ms); Protein crowds draws no balls (GL error 1282); r187's own depth did not switch on mid session; Sharp text not answered.

Part 77 measures the three.js move's probes (plan row TJ, slice 0) on q3x and q3u at once (late evening of 14 December, UTC): nothing r187 needs costs frame time, the classic layer and sharp-text quads work, and r187's own depth sensing hides the seven test posts and cuts the scene's edges in hard steps.

Part 76 measures the aging ovary's cold open before and after the typed shape builder on q3x and q3u at once (20:14 to 20:33 UTC): the worst frame falls from 36 to 59 ms to 22 to 25 ms, the 6 s run is gone in 5 of 6 tries, the early frames stay.

Part 75 measures three.js r187's WebGPURenderer on real WebGPU against its WebGLRenderer on q3x and q3u at once (19:25 to 19:47 UTC): WebGPU runs in AR but costs more, 4 to 5 % fewer frames at 200 cubes; r187's WebGLRenderer stays the choice.

Part 74 traces the aging ovary's cold-open stall on q3x and q3u at once (about 17:54 to 18:17 UTC): only a first opening stalls, about 6 s in, most likely the section set's slice-built objects.

## 151. One ordinary morning: the state for the merge (branch `exposomenew`, q3u, plan row EX)

On **q3u** (Quest 3, not worn, GPU level 2) on 24 December 2026, by the main conversation: overlays of the branch on networks-v404, AR, occlusion off, the display at **120 Hz** (8.33 ms a picture), so harder than the 90 Hz of parts 142 to 150 and on the other Quest 3: not to be laid beside them. No run in VR and none at 90 Hz. The last overlay, `a7583873`, is the merged story, byte for byte.

**The whole story**, final build (`20261224-191720-4op0`, 51,561 pictures): mean 8.51 ms (117 a second), weakest five seconds 8.77 ms (114), GPU mean 75 %, longest picture 48 ms, five over 25 ms.

| Chapter | mean ms | late, of 120 a second | 95 % under, ms | longest ms |
| --- | ---: | ---: | ---: | ---: |
| 1 morning | 8.53 | 150 | 12.4 | 46 |
| 2 shelves | 8.51 | 114 | 11.7 | 19 |
| 3 one molecule | 8.50 | 100 | 10.7 | 27 |
| 4 your genes | 8.55 | 124 | 11.3 | 24 |
| 5 two strangers | 8.52 | 119 | 12.1 | 23 |
| 6 threads | 8.44 | 63 | 10.8 | 21 |
| 7 blood | 8.48 | 112 | 11.4 | 22 |
| 8 the web | 8.49 | 126 | 11.6 | 21 |
| 9 ozone | 8.54 | 133 | 12.2 | 48 |
| 10 Europe | 8.48 | 159 | 13.0 | 21 |
| 11 dew | 8.63 | 213 | 13.7 | 35 |

- 1,413 pictures of 51,561 (2.7 %) came a beat late at 120 Hz. The few long ones stand at other moments in every run (the longest seen in five whole runs: 70 ms, one second at 67 pictures); recorded one by one (`-185716-nx75` and others) they carry 2 to 3 ms of our script and no upload. One stays: 25 to 35 ms as explore mode opens and both panels are drawn anew.

**The opening**, same jobs, pictures a second as the helper on the laptop counts them:

| Job | build | load | mean | worst second |
| --- | --- | ---: | ---: | ---: |
| `20261224-140036-un9w` | `59b5cbd2`, new to the headset | 14.7 s | 74 | **18** |
| `20261224-145120-fqfh` | `aee0ecd5`, new | 13.8 s | 95 | **42** |
| `20261224-175108-wv9v` | `33b77a9d`, new | 16.6 s | 61 | **17** |
| `20261224-181728-d202` | `61fec2fb`, programs kept | 8.8 s | 118 | 110 |
| `20261224-183358-m858` | `69406b71`, programs kept | 9.1 s | 113 | 71 |

- **Open: a very first opening does not hold 72.** The loading card stands still for moments while the graphics programs are made. *The living ovary* and *All the way in 3* had the same and mended it with short programs asked for one at a time (parts 145 and 150); this story has not had that round.
- The headset's own pictures (`-191718-zixt`) show the text panel free at 42, 44, 316 and 449 s, where before the wall or the web stood through it.
- Untested: worn (comfort, stereo, letter size), controllers, VR, two people in a room, the wall's edge against a real room. Unheard: voice and sounds.

## 150. All the way in 3: the state for the release (branch `dive3-five`, q3x, plan row A3)

On q3x (Quest 3, not worn, GPU level 2) on 24 December 2026, 16:33 to 16:46 UTC, by the main conversation; a trial copy of `5050043e` on networks-v404, its program texts salted (nothing kept); settings as in part 143. New since part 149: the liver's wet skin, the lobules' side walls, the ribs' cut ends, the evening sky, shorter program texts, and the code review's six findings.

| | part 149 (`b807baa3`) | now (`5050043e`) |
| --- | ---: | ---: |
| first opening, 90 Hz (`20261224-163304-wd8f`) | 24.0 s, 41 late, longest 303 ms at 19.8 s, worst second 64 of 90 | 23.7 s, 43 late, longest 200 ms at 4.5 s, worst second 72 |
| kept, 72 Hz (`-163305-dc5o`, `-163307-b9v9`) | 12.7 and 12.6 s; 4 and 3 late; longest 49 and 27 ms; worst second 70 and 71 | 12.8 s both; 3 and 2 late; longest 28 and 36 ms; worst second 71 and 70 |
| jumps, explore mode (90 Hz) | at most 5 late in 27 s, never under 87 | at most 4 late, longest 23 ms, never under 87 |

**The whole fall at 90 Hz**, AR `20261224-163309-e2c9`, VR `-163311-ybny`: missed at most 13 (AR, chapter 11) and 12 (VR) a chapter; five frames over 25 ms: 60 ms in chapter 1 (at 0:10, AR), two in chapter 11 (at about 3:47, AR, the longer 54 ms) and two of at most 27 ms in chapter 2 (VR); not traced, none at these places in part 149. GPU % (mean / most), AR then VR: 1 42/52, 46/56; 2 60/64, 64/67; 3 68/84, 73/83; 4 66/75, 66/73; 5 76/77, 78/80; 6 47/61, 73/80; 7 59/72, 73/77; 8 58/69, 67/71; 9 72/74, 82/84; 10 76/84, 80/85; 11 63/73, 75/85; 12 50/52, 62/64.

- **The long halt at the end of the first opening is gone**: that program (the lobules' columns) no longer shows among the longest. The longest are now 189, 168, 146 and 146 ms, each alone in its second.
- Lobules and liver are a little cheaper than in part 149 (chapter 7: 72 for 82 % in AR, 77 for 84 in VR).
- Changed after this measurement and not measured again: a few loose rings of fine tube beside the cell's nucleus left out (`c0ffe36c`), so a little less to draw; and the city's landmarks are sorted in shorter pieces while the story loads (`df2adeeb`: the longest piece of its build 5 ms on the cloud machine, up to 10 before), which can only shorten a halt of the opening.
- **Only a person in the headset can judge**: comfort, stereo, the grooves between lobules at Z -1.6 to -2.3 (the picture tool finds a fine shimmer there), the day coming and going in the opening overhead, the sound.

## 149. All the way in 3: the last round joined, all five parts (branch `dive3-five`, q3x, plan row A3)

On q3x (Quest 3, not worn, GPU level 2) on 24 December 2026, 15:13 to 15:27 UTC, by the main conversation; a trial copy of `b807baa3` with networks-v404 merged in, its program texts salted (nothing kept); settings as in part 143. New since part 146: the way through the belly, the liver and its lobules.

| | part 146 (`e7010aa9`, not salted) | now (`b807baa3`) |
| --- | ---: | ---: |
| first opening, 90 Hz (`20261224-151312-od59`) | 22.6 s, 40 late, longest 197 ms at 6.2 s, worst second 69 of 90 | 24.0 s, 41 late, longest 303 ms at 19.8 s, worst second 64 |
| kept, 72 Hz (`-151314-gyu9`, `-151316-78ic`) | 12.8 and 13.1 s; 0 and 5 late; longest 19 and 38 ms; worst second 72 and 68 | 12.7 and 12.6 s; 4 and 3 late; longest 49 and 27 ms; worst second 70 and 71 |
| jumps, explore mode (90 Hz) | at most 5 late in 26 s, longest 30 ms, never under 87 | at most 5 late in 27 s, longest 27 ms, never under 87 |

**The whole fall at 90 Hz**, AR `20261224-151317-6u06`, VR `-151319-mmsp`: missed at most 6 (AR) and 12 (VR) a chapter; two frames over 25 ms, both VR (25 ms in chapter 4, 40 ms in chapter 10). GPU % (mean / most), AR then VR: 1 43/54, 47/58; 2 62/66, 64/68; 3 68/82, 72/82; 4 67/77, 67/75; 5 76/77, 78/80; 6 49/71, 79/84; 7 68/82, 80/84; 8 61/71, 70/74; 9 75/82, 82/84; 10 76/82, 80/84; 11 62/73, 73/83; 12 50/52, 62/64.

- **The floor of 72 and the goal of 90 hold through the whole story**, the jumps and explore mode, with everything in.
- **The first opening has one long halt**: the last graphics program asked for (at 19.5 s) took 291 ms to make; the next longest took 203 and 169, the others at most 134. That one second shows 64 of 90. The kept openings show 70 and 71 of 72 in their worst second. Sent back to be made shorter.
- The headset's own pictures (AR, twelve): as on the computer, panel, ladder and ruler free in all of them.

## 148. The living ovary: the state for the release (branch `ovary2-open`, q3x, plan row LO)

On q3x (Quest 3, not worn, GPU level 2) on 24 December 2026, 13:50 to 14:05 UTC, by the main conversation; a trial copy of `6d8530fb` on networks-v404, its program texts salted (nothing kept); settings as in part 144. New since part 147: the desk cheaper, the hand-overs ending in nothing, the pair of ovaries apart, seven lines of text, the narration off by default. After it only a number in the text and its spoken line, and the ovary of twenty's place on the page, changed.

| | part 147 (`df2be0c3`) | now (`6d8530fb`) |
| --- | ---: | ---: |
| first opening, no program kept, 90 Hz (`20261224-135019-w9ou`) | 29.1 s, 59 late, longest 156 ms, worst second 74 | 28.8 s, 53 late, longest 151 ms at 1.0 s, worst second 72 |
| kept, 72 Hz (`-135020-53rm`, `-135022-oe17`) | 10.4 and 10.2 s; 11 and 6 late; longest 42 and 36 ms; worst second 69 and 71 | 10.6 and 10.5 s; 8 and 11 late; longest 35 and 36 ms, both at 0.5 s; worst second 69 and 69 |
| jumps, explore mode (90 Hz) | at most 3 late, 27.5 ms, never under 87 | at most 3 late, 27 ms, never under 88 |

**The whole story at 90 Hz**, AR `20261224-135024-z9o9`, VR `-135025-v1bl`:

| Chapter | missed AR / VR | longest ms AR / VR | GPU % AR mean / most | GPU % VR mean / most |
| --- | ---: | ---: | ---: | ---: |
| 1 the egg | 1 / 3 | 23 / 24 | 81 / 86 | 82 / 86 |
| 2 the store | 2 / 10 | 22 / 47 | 79 / 87 | 82 / 91 |
| 3 one month | 17 / 12 | 44 / 28 | 84 / 87 | 83 / 86 |
| 4 255 people | 4 / 4 | 27 / 27 | 48 / 84 | 79 / 84 |
| 5 a thin slice | 4 / 15 | 26 / 53 | 81 / 86 | 84 / 88 |
| 6 two readers | 0 / 3 | 15 / 23 | 70 / 85 | 77 / 88 |
| 7 fifty years | 2 / 1 | 23 / 23 | 80 / 85 | 83 / 85 |
| 8 side by side | 7 / 6 | 44 / 33 | 79 / 85 | 82 / 86 |

- **90 Hz held in every chapter, AR and VR**: at most 7 frames missed in any five seconds (over 88 a second). The desk (story 173 to 188 s) fell from 98 to 88 % GPU at its most.
- What is left: four single frames of 44 to 53 ms in the two whole runs together, about one a chapter at most, where the shell sends new panel and subtitle pictures or a set is drawn for the first time (not traced); the first second of an opening (69 of 72, once 150 ms at the very first).

## 147. The living ovary: the last round joined (branch `ovary2-open`, q3x, plan row LO)

On q3x (Quest 3, not worn, GPU level 2) on 24 December 2026, 12:47 to 13:02 UTC, by the main conversation; a trial copy of `df2be0c3`, its program texts salted (nothing kept); settings as in part 144. The state: loading (part 145), the place with its veil and bottles, the stained page, the ovary with its scars, the egg with its hall and the ending, all joined.

| | part 145 (`1026e05a`) | now (`df2be0c3`) |
| --- | ---: | ---: |
| first opening, no program kept, 90 Hz (`20261224-124731-cfxp`) | 29.9 s, 54 late, longest 152 ms, worst second 74 | 29.1 s, 59 late, longest 156 ms at 4.2 s, worst second 74 |
| kept, 72 Hz (`-124733-z3ls`, `-124734-wq1p`) | 10.5 and 10.7 s; 7 and 8 late; longest 42 and 38 ms; worst second 68 and 70 | 10.4 and 10.2 s; 11 and 6 late; longest 42 and 36 ms; worst second 69 and 71 |
| jumps, explore mode (90 Hz) | at most 2 late, never under 88; the slides' hall once at 72 | at most 3 late, 27.5 ms, never under 87 |

**The whole story at 90 Hz**, AR `20261224-124736-vg8w`, VR `-124738-y3tk`:

| Chapter | missed AR / VR | longest ms AR / VR | GPU % AR mean / most | GPU % VR mean / most |
| --- | ---: | ---: | ---: | ---: |
| 1 the egg | 3 / 4 | 23 / 26 | 81 / 84 | 82 / 86 |
| 2 the store | 7 / 11 | 25 / 45 | 79 / 87 | 82 / 91 |
| 3 one month | 14 / 11 | 46 / 26 | 83 / 85 | 83 / 86 |
| 4 255 people | 3 / 3 | 24 / 23 | 47 / 82 | 79 / 83 |
| 5 a thin slice | 8 / 34 | 25 / 26 | 84 / 97 | 87 / 98 |
| 6 two readers | 6 / 4 | 26 / 23 | 69 / 85 | 77 / 85 |
| 7 fifty years | 12 / 8 | 54 / 26 | 78 / 84 | 82 / 85 |
| 8 side by side | 7 / 6 | 44 / 23 | 78 / 85 | 82 / 85 |

- **The hall (story 95 to 100 s) is mended**: 26 and 28 missed in five seconds at 98 to 99 % GPU before, now 11 (one frame of 46 ms and its followers) and 6 at 82 to 84 %. The software timing had said 45 % less there; `cost.mjs` had not seen it.
- **The desk (story about 173 to 188 s) is the tight place now**: 86 to 98 % GPU, in VR 14 frames missed in each of two windows of five seconds (84 a second), in AR 3 and 4. Over the floor of 72, under the goal of 90; sent back.
- Three single long frames (AR 46 ms as the hall comes in, AR 54 ms as the ovary of twenty comes in, VR 45 ms near story 75 s): something made for the first time there; sent back with it.
- The headset's own pictures (nine, AR): the scars, the stained page, the slides, the young ovary beside the old one look as on the computer; labels stand over the scene.

## 146. All the way in 3: three of the last round's five parts (branch `dive3-five`, q3x, plan row A3)

On q3x (Quest 3, not worn, GPU level 2) on 24 December 2026, 11:48 to 12:00 UTC, by the main conversation; a trial copy of `e7010aa9` (`dive3` `e9897420`; its program texts not salted, though most had changed); settings as in part 143. In it: the Earth's night side, the city and the meadow; the cell; the nucleus with chromosome 4, the chromatin and the helix. Not in it: the belly and the liver's lobules.

| | now (`e7010aa9`) |
| --- | ---: |
| first opening, 90 Hz (`20261224-114834-0b02`) | 22.6 s, 40 late, longest 197 ms at 6.2 s, worst second 69 of 90 |
| kept, 72 Hz (`-114836-digs`, `-114838-4bjh`) | 12.8 and 13.1 s; 0 and 5 late; longest 19 and 38 ms; worst second 72 and 68 |
| jumps, explore mode (90 Hz) | at most 5 late in 26 s, longest 30 ms, never under 87 |

**The whole fall at 90 Hz**, AR `20261224-114840-q8ep`, VR `-114841-hsgr`: missed at most 8 (AR) and 12 (VR) a chapter, one frame over 25 ms (28 ms, chapter 7, VR). GPU % (mean / most), AR then VR: 1 43/54, 45/49; 2 61/66, 64/68; 3 69/83, 73/82; 4 65/76, 66/75; 5 76/78, 78/80; 6 69/77, 70/83; 7 52/55, 75/82; 8 52/68, 77/84; 9 77/84, 83/85; 10 77/83, 80/84; 11 64/73, 76/84; 12 51/53, 63/66.

## 145. The living ovary: the loading made calm (branch `ovary2-open`, q3x, plan row LO)

On q3x (Quest 3, not worn, 42 to 43 C, GPU level 2) on 24 December 2026, 09:51 to 10:08 UTC, by the main conversation; a trial copy of `1026e05a` (`ovary3d` `58cbe157`, its program texts salted; nothing pushed); settings, *late* and *no program kept* as in part 144. After the push of 09:35 UTC q3x's page did not ask again by itself for ten minutes; `send open --to adb` brought it back at once.

| | part 144 (`d349a7e8`) | now (`1026e05a`) |
| --- | ---: | ---: |
| first opening, no program kept, 90 Hz (`20261224-095047-lptg`) | 26.4 s, 71 late, longest 192 ms, worst second 63 | 29.9 s, 54 late, longest 152 ms at 11.2 s, worst second 74 |
| kept, 72 Hz (`-095049-ald3`, `-095050-swhe`) | 11.4 and 10.5 s; 30 and 22 late; longest 98 and 121 ms; worst second 44 | 10.5 and 10.7 s; 7 and 8 late; longest 42 and 38 ms, both at 0.5 s; worst second 68 and 70 |
| jumps, explore mode (90 Hz) | at most 3 late; the slides' hall once at 75 | at most 2 late, 26 ms, never under 88; the slides' hall once at 72 (1 late) |

What changed: files fetched, unpacked and decoded in a Worker, the story's program read away from the page's thread, the egg and the hall built in small pieces, shorter programs asked for one after another with calm frames between them, every label made during the load.

**The whole story at 90 Hz**, AR `20261224-095052-yc3z`, VR `-095054-ujs7`:

| Chapter | missed AR / VR | longest ms AR / VR | GPU % AR mean / most | GPU % VR mean / most |
| --- | ---: | ---: | ---: | ---: |
| 1 the egg | 2 / 1 | 28 / 24 | 82 / 86 | 82 / 85 |
| 2 the store | 8 / 6 | 46 / 22 | 78 / 91 | 81 / 92 |
| 3 one month | 40 / 42 | 25 / 26 | 88 / 98 | 89 / 98 |
| 4 255 people | 3 / 3 | 27 / 27 | 58 / 85 | 78 / 91 |
| 5 a thin slice | 4 / 15 | 26 / 25 | 77 / 94 | 82 / 98 |
| 6 two readers | 1 / 2 | 26 / 22 | 61 / 72 | 72 / 80 |
| 7 fifty years | 4 / 2 | 22 / 22 | 66 / 76 | 75 / 83 |
| 8 side by side | 5 / 3 | 26 / 34 | 65 / 83 | 73 / 84 |

The long frames of part 144 (VR 67 ms at 175 s, 35 at 208 s, 34.5 at 42 s; AR 52 at 229 s) did not come back; one new one of 46 ms in AR in the store (31 to 36 s) and one of 34 ms in VR near the end. **The scenes hold 72 everywhere and 90 but for the same five seconds** at about 100 s, coming into the hall of the follicle (26 and 28 refreshes missed): that scene is with its builder. **A later opening is still just short of 72** in its first second. Not measured: worn, a second person in the room.

## 144. The living ovary, its second pass joined (branch `ovary2-open`, q3x, plan row LO)

On q3x (Quest 3, not worn, 41 to 42 C, GPU level 2) on 24 December 2026, 07:04 to 07:18 UTC, by the main conversation; a trial copy of `d349a7e8` (`ovary3d` `301ee083`; nothing pushed); settings, *late* and *no program kept* as in part 143. The VR picture is an AR session drawn as VR (the story's own `XR.clear` set by the job).

**The opening**

| | no program kept, 90 Hz (`20261224-070235-uchz`) | kept, 72 Hz (`-070237-7s2t`, `-070239-jxw0`) |
| --- | ---: | ---: |
| the story opens | 26.4 s, 71 late, longest 192 ms at 12.6 s, worst second 63 of 90 | 11.4 and 10.5 s; 30 and 22 late; longest 98 and 121 ms at 1.0 s; worst second 44 of 72 |
| the first seconds after it | 1 late, 22 ms | 0 late |

The story asks for 41 programs, each 11 to 179 ms of the driver's time in one frame, 3.2 s in all. In the kept openings the long frames all lie in the first 5 s, the longest in the first second: unpacking and the first shapes, not programs.

Jumps at 90 Hz: at most 3 late, longest 26 ms, never under 85. Explore mode: at most 1 late (22 ms), the hall of slides once at 75, the other scenes 88 to 90.

**The whole story at 90 Hz**, AR `20261224-070241-lxf8`, VR `-070243-52hy`:

| Chapter | missed AR / VR | longest ms AR / VR | GPU % AR mean / most | GPU % VR mean / most |
| --- | ---: | ---: | ---: | ---: |
| 1 the egg | 1 / 0 | 22 / 13 | 81 / 87 | 83 / 86 |
| 2 the store | 3 / 5 | 22 / 35 | 78 / 85 | 81 / 90 |
| 3 one month | 36 / 38 | 25 / 25 | 89 / 99 | 88 / 98 |
| 4 255 people | 6 / 9 | 27 / 67 | 54 / 82 | 80 / 94 |
| 5 a thin slice | 7 / 22 | 52 / 35 | 80 / 93 | 85 / 97 |
| 6 two readers | 1 / 2 | 22 / 26 | 63 / 77 | 74 / 83 |
| 7 fifty years | 6 / 3 | 29 / 23 | 68 / 77 | 75 / 83 |
| 8 side by side | 4 / 2 | 26 / 23 | 67 / 83 | 75 / 83 |

**The scenes hold 72 everywhere and 90 but for one stretch:** about 100 s in, as you come into the hall of the follicle, five seconds miss 24 to 25 refreshes (mean 11.7 to 11.8 ms), in AR and VR alike. **The opening does not hold 72.** Both go back to the builder, with the four single frames over 33 ms (VR 175 s, 208 s and 42 s, AR 229 s). Not measured: worn, a second person in the room.

## 143. All the way in 3, its second full pass: the opening made calm, and the whole fall (branch `dive3-five`, q3x, plan row A3)

On q3x (Quest 3, not worn, 41 to 42 C, GPU level 2) on 24 December 2026, 00:22 to 05:15 UTC, by the main conversation; trial copies of the branch `dive3-five` (nothing pushed), AR unless said; settings and *late* as in part 136. *No program kept* means a copy whose shader texts carry a new word, so that the browser has to link every program again, as on a headset that opens the story for the first time.

**The opening, step by step**

| State | no program kept, 90 Hz | kept, 72 Hz |
| --- | --- | --- |
| `a2820a09`: every scene new, 33 programs, one asked for after the other (`20261224-002223-5yx3`, `-002225-j88e`) | 25.3 s, 54 late, longest 154 ms, worst second 69 | 11.4 s, 4 late, 71 |
| `42779249`: pictures and buffers in small pieces (`-011452-5pmo`, `-011454-7242`) | 21.3 s, 45 late, 142 ms, 72 | 12.4 s, 18 late, 83 ms, 60 |
| `fb3e1d5b`: the three shortest programs first, so that the story knows whether they are kept (`-025727-oxib`, `-025729-ejgp`, `-025731-wbwv`, `-025733-mdik`) | (20 of 32 still kept) 13.2 s, 16 late, 127 ms, 74 | 12.0, 11.7, 11.6 s; 5, 3, 0 late; 68, 71, 72 |
| `ed21c4bd` (`-031430-ihri`, `-031432-38c4`, `-031434-211b`) | 20.4 s, 43 late, 149 ms, 73 | 11.7, 12.2 s; longest 29, 59 ms; 71, 69 |
| `aa94f27b`: everything joined, the new cell too (`-045628-fht4`, `-045630-ldks`, `-045632-6ftm`) | 20.4 s, 44 late, 217 ms at 4 s, 70 | 13.0, 13.2 s; 2, 4 late; longest 27, 38 ms; 71, 69 |

The released version (part 141) had one halt of 1,330 ms and one new picture in its worst second. What is left is the linking itself: of about 9.3 s of program time nearly 8 are the link (`-031839-ae5v`), which a page cannot split.

**The whole fall at 90 Hz**, `aa94f27b`: AR `20261224-045633-1ig8`, VR `-045635-bxiq`. All twelve chapters hold 90 Hz in both; missed refreshes 0 to 12 a chapter; one frame over 25 ms (51 ms at 64.7 s, AR). `ed21c4bd` (`-031435-u0y9`, `-031437-sdeo`) had three (49 to 60 ms), elsewhere: the browser's garbage collection is the likely cause (50 to 97 KB a frame, 9 to 17 of them the story's own).

| Chapter | GPU % AR mean / most | GPU % VR mean / most |
| --- | ---: | ---: |
| 1 the Earth | 42 / 46 | 46 / 54 |
| 2 a river | 60 / 64 | 63 / 66 |
| 3 the city | 68 / 83 | 73 / 81 |
| 4 a park | 66 / 76 | 68 / 74 |
| 5 the skin | 78 / 79 | 79 / 80 |
| 6 the liver | 72 / 79 | 70 / 82 |
| 7 lobules | 54 / 64 | 76 / 83 |
| 8 cells | 52 / 53 | 75 / 80 |
| 9 one cell | 73 / 80 | 82 / 84 |
| 10 the nucleus | 81 / 84 | 82 / 85 |
| 11 chromatin | 68 / 76 | 78 / 85 |
| 12 the helix | 52 / 54 | 65 / 71 |

Jumps at 90 Hz: at most 7 late (chapter 4), never under 85. Explore mode: out to the Earth 4 late (22 ms), in to the helix 3 late with one frame of 63 ms. Not measured: worn, a second person in the room.

## 142. The living ovary, its first run on a headset (rough version joined, q3x, plan row LO)

On q3x (Quest 3, not worn, 41 to 42 C, GPU level 2) on 23 December 2026, 23:40 to 23:50 UTC, by the main conversation; a trial copy of the branch `the-aging-ovary` at `b5b2555f` with `dev` merged (`ovary3d` `8e4f55ea`, networks-v403), AR; settings and *late* as in part 136.

| | 72 Hz (`20261223-234035-2ozn`) | 90 Hz (`-234037-8hhh`) |
| --- | ---: | ---: |
| the story opens | 15.1 s, **141 late**, longest **235 ms**, 10 new pictures in the worst second | 8.1 s, 66 late, longest 193 ms, 21 in the worst second |
| the first seconds after it | 0 late | 1 late, 22 ms |
| eight jumps | at most 1 late (28 ms), never under 71 | at most 1 late (24 ms), never under 89 |
| explore mode, its six scenes | 0 late, 72 | at most 2 late (27 ms), never under 88 |

The whole story at 90 Hz (`20261223-234039-vb1c`), GPU mean / most in percent at level 2:

| Chapter | mean ms | missed | longest ms | GPU |
| --- | ---: | ---: | ---: | ---: |
| 1 the egg | 11.13 | 3 | 19 | 75 / 85 |
| 2 the store | 11.12 | 3 | 19 | 68 / 79 |
| 3 one month | 11.19 | 14 | 24 | 81 / 93 |
| 4 255 people | 11.12 | 2 | 22 | 50 / 84 |
| 5 a thin slice | 11.11 | 1 | 21 | 65 / 85 |
| 6 two readers | 11.12 | 2 | 19 | 57 / 85 |
| 7 fifty years | 11.12 | 5 | 40 | 57 / 65 |
| 8 side by side | 11.11 | 0 | 14 | 46 / 50 |

**The scenes hold 90 Hz as they are; the opening does not hold 72.** Its build steps and the first use of its programs and data run long; it needs the small steps All the way in 3 loads in. Chapter 3 (the hall inside the follicle) is the dearest. Not measured: the VR picture, a worn headset, a second person.

## 141. All the way in 3 as released: its first opening, and what each graphics program costs (networks-v403, q3x, plan row A3)

On q3x (Quest 3, not worn, 42 C, GPU level 2) on 23 December 2026, 20:50 to 20:58 UTC, by the main conversation; the test site's own version (`dive3` `e9897420`), no trial copy; settings and *late* as in part 136.

| | 72 Hz (`20261223-204915-2q5v`) | 90 Hz (`-204917-oe3c`) |
| --- | ---: | ---: |
| the very first opening | no program kept: 15.1 s, 33 late, longest **1,330 ms**, 1 new picture in the worst second | programs kept: 13 s, 4 late, longest 22 ms, never under 87 |
| the first seconds after it | 0 late | 0 late |
| twelve jumps | at most 1 late, never under 72 | at most 3 late (23 ms), never under 88 |
| explore mode, out and in | 0 late, 72 | at most 1 late, never under 89 |

**The mended first opening made the bad case worse.** Part 140 (the old shell) had 441 ms and 8 pictures there. The package asks for one program a page frame while the loading card stands still; the headset needs about 90 ms for each, so the requests pile up into one halt.

**What each program costs** (`-205525-o1wm`: every program of the open story linked again with a line of its own in its text, one after the other, waited for): 53 programs, 4.0 s; the story's own 41 take 3.7 s, 35 to 152 ms each, 90 on average; three.js's small ones 16 to 24 ms. The dearest: the DNA's spools (152) and links (142), the lobules' field (132), the city's houses (131), the cell's skin (129), the nucleus's ground (122), the park's ground (121). The cost goes with the length of the vertex text (12,000 to 16,000 letters in the dear ones) more than with the fragment's.

What follows for the second pass: ask for one program, wait until it is there and a few quiet frames have passed, then for the next; merge programs that differ by little (the ground has four, the air two, the reader two), about 25 instead of 41. A page in WebGL cannot link a program without a halt; only fewer and shorter ones, apart from each other, help. Untested: worn; how the still loading card feels.

## 140. All the way in 3, everything joined (networks-v402, q3x, plan row A3)

On q3x (Quest 3, not worn, 40 to 42 C, GPU level 2 throughout) on 23 December 2026, 19:57 to 20:22 UTC, by the main conversation; settings and *late* as in part 136. Branch `dive3-four` at `6ec0100fa` (fingerprint `e9897420`, a trial overlay): the evening light of part 139 with the new lobules, the cell's round window, the wall of liver cells made anew, the text panel, ruler and ladder kept free, and the package's half of the mended first opening (its shell half comes with networks-v403 and is not in these numbers); 18.8 MB of data, 117.6 MB of pictures on the card.

**90 Hz holds in all twelve chapters**, each run twice. AR (`20261223-195739-a99r`, `-201154-66ij`): 12 missed refreshes in 142 s and 28 in 205 s; the longest frames 39 and 48 ms. VR picture (`-195741-3csm`, `-201153-pgj0`): 29 missed in 176 s and 19 in 176 s; the longest 100 and 42 ms. The 100 ms frame came at 189.5 s (*The nucleus*) in the first VR run only; the other three runs have nothing over 24 ms within 2 s of it, except the first AR run, 39 ms at 186.8 s. Each run has one to three single frames of 38 to 48 ms, each time at other places, so they do not belong to a scene; what makes them is not known.

| chapter | AR GPU % mean (most) | VR GPU % mean (most) |
| --- | ---: | ---: |
| 1 The Earth | 43 (57) | 47 (60) |
| 2 A river in Europe | 63 (66) | 66 (69) |
| 3 The city | **72 (84)** | **77 (83)** |
| 4 A park, one person | 66 (77) | 67 (76) |
| 5 Through the skin | **78 (78)** | **81 (82)** |
| 6 The liver | 74 (80) | 75 (78) |
| 7 Lobules | 54 (62) | 66 (68) |
| 8 Among the cells | 51 (53) | 71 (76) |
| 9 Inside one cell | 65 (68) | 71 (77) |
| 10 The nucleus | 66 (75) | 72 (85) |
| 11 Chromatin | 67 (76) | **78 (86)** |
| 12 The double helix | 47 (51) | 59 (64) |

(The first run of each; the second is within 4 points.) Against part 139 the liver costs 5 to 8 points more, and in VR what stands round the wearer costs 6 to 8 points more from the lobules to the helix.

**The jumps and explore mode.** At 72 Hz (`-195735-uzfj`) at most 1 late a jump, never under 72; explore mode never under 71. At 90 Hz (`-201105-hnk2`) at most 2 late a jump, never under 89; explore mode never under 89.

**The first opening**, with the old shell: with none of its programs kept 15.2 s, 17 late frames, but the longest 441 ms and 8 new pictures in the worst second; with them kept (90 Hz) 11.9 s, 3 late, the longest 49 ms, never under 86. The halts are now in one stretch near the end of the load, as meant.

Two jobs of the first round failed or ran on the wrong copy for a moment: another session put up its own trial copy while the 90 Hz job (`-195737-9p3t`) was being taken, and the headset opened the site's version once; the job was asked again.

The headset's pictures agree with the computer's; the text is free in every one of them. Untested: worn, stereo, shimmer, how near the ladder of sizes feels, a first opening with networks-v403.

## 139. All the way in 3 with the land, town and park in one evening light (networks-v402, q3x, plan row A3)

On q3x (Quest 3, not worn, 41 to 42 C, GPU level 2 throughout) on 23 December 2026, 16:59 to 17:12 UTC, by the main conversation; settings and *late* as in part 136. Branch `dive3-fall` at `3ff20196d` (fingerprint `023b04e9`, a trial overlay, nothing pushed): 19.0 MB of data, 118 MB of pictures on the card. The lobules, the cell and what surrounds the viewer from the cell down are still the old ones.

**90 Hz holds in all twelve chapters.** AR (`20261223-165901-vstc`): 12 missed refreshes in the 142 s looked at, the longest frame 41 ms (Chromatin), all others under 23. VR picture (`-165903-ouk9`): 10 missed in 181 s, the longest 23 ms.

| chapter | AR GPU % mean (most) | VR GPU % mean (most) |
| --- | ---: | ---: |
| 1 The Earth | 43 (57) | 47 (60) |
| 2 A river in Europe | 63 (66) | 67 (69) |
| 3 The city | **72 (84)** | **76 (82)** |
| 4 A park, one person | 66 (77) | 67 (76) |
| 5 Through the skin | **78 (78)** | **81 (82)** |
| 6 The liver | 69 (80) | 67 (78) |
| 7 Lobules | 58 (59) | 60 (63) |
| 8 Among the cells | 56 (56) | 63 (67) |
| 9 Inside one cell | 63 (64) | 67 (73) |
| 10 The nucleus | 65 (74) | 70 (83) |
| 11 Chromatin | 66 (75) | 73 (83) |
| 12 The double helix | 48 (51) | 51 (54) |

Against part 138 the outdoors costs more: the river 11 to 12 points, the city 15 to 16, the park 3; the rest is as it was. The jumps: at most 1 late at 72 Hz, never under 72 (`-165858-7ia1`), at most 2 at 90 Hz, never under 88 (`-165859-oftm`); explore mode at most 1 late, never under 71 at 72 Hz and 89 at 90. The first opening is still the old one: 18.4 s, 65 late, longest 139 ms, 21 frames in the worst second with none of its programs kept (72 Hz); 10.8 s, 7 late, longest 49 ms, never under 84 with them kept (90 Hz).

The headset's pictures show the red town in its ring, the clouds and the golden gap as in the computer's; seen from the seat the clouds nearest below are drawn out towards the viewer, less than in the computer's wide pictures. An earlier try at 16:39 UTC measured nothing: the relay holds 64 MB of trial copies for all sessions together and refused this one, and the bench then refused the jobs, since the site's version was not the one they expected. Untested: worn, stereo, shimmer, how falling through the clouds feels.

## 138. All the way in 3 with the park, nucleus and DNA made anew, and what makes its first opening late (networks-v402, q3x, plan row A3)

**The whole fall**, on q3x (Quest 3, not worn, 41 to 43 C, GPU level 2 throughout) on 23 December 2026, 13:26 to 13:39 UTC, by the main conversation; settings and *late* as in part 136. Branch `dive3-fall` at `aec07e16a` (fingerprint `9a8c7c21`, a trial overlay, nothing pushed): `main.js` 369 KB, 17.3 MB of data, 118 MB of pictures on the card. **90 Hz holds in all twelve chapters.** AR (`20261223-132611-vv4q`): 9 missed refreshes in the 144 s looked at, the longest frame 23 ms. VR picture (`-132613-yybb`): 18 missed in 177 s, two frames over 25 ms, one of them 57 ms in the first chapter.

| chapter | AR GPU % mean (most) | VR GPU % mean (most) |
| --- | ---: | ---: |
| 1 The Earth | 40 (47) | 44 (52) |
| 2 A river in Europe | 52 (53) | 55 (57) |
| 3 The city | 57 (69) | 60 (68) |
| 4 A park, one person | 63 (78) | 64 (74) |
| 5 Through the skin | **79 (81)** | **81 (83)** |
| 6 The liver | 69 (82) | 68 (79) |
| 7 Lobules | 58 (60) | 61 (63) |
| 8 Among the cells | 57 (64) | 64 (67) |
| 9 Inside one cell | 64 (65) | 68 (73) |
| 10 The nucleus | 61 (69) | 70 (83) |
| 11 Chromatin | 67 (75) | 74 (84) |
| 12 The double helix | 48 (51) | 51 (55) |

The jumps: at most 2 late, 28 ms, never under 71 at 72 Hz (`-132608-yhme`) and 89 at 90 Hz (`-132609-5dqm`); explore mode out to the Earth and in to the helix 0 late in both. **The first opening** of this version, with none of its programs kept by the browser: 19.5 s, 59 late frames, longest 143 ms, 20 frames in the worst second (72 Hz); right after it, at 90 Hz with the files and programs there, 10.4 s, 11 late, longest 44 ms, never under 80.

**What makes the first opening late**, 10:41 to 13:10 UTC, by a workflow (one agent to find, one to mend, one to review; 0.82M tokens): 28 probe runs before the mend and about 16 pairs after it, on `fd337a5a0` and the branch `dive3-first`. The network is not the main cause. In order of cost, before the mend:

- the graphics programs, when the browser keeps none of them: each of the story's own programs halts the frames 60 to 100 ms when it is linked, about 42 of them; the headset's browser has no parallel shader compile, and linking in a Worker halted the frames as long;
- the story's program text compiled on the page's own thread (35 to 48 ms), then the ruler's 52 words painted at once (about 38 ms);
- room for a picture sent with smaller copies made of nothing (about 26 ms each); the driver's log asked for (up to 40 ms a program); the first frame with the loading card's last words (20 to 27 ms); memory collections (16 to 69 ms; not curable from the page, only rarer).

| case (72 Hz unless said) | before: late, longest, worst second | after |
| --- | --- | --- |
| programs kept, files over the net | 7 to 32, 47 ms, 63 to 69 | 0 to 7, 34 ms, 68 to 71 |
| the same at 90 Hz | 16, 39 ms, 84 | 4 and 11, 25 ms, 87 and 88 |
| no program kept | 66, 108 ms, 34 (8 s under 68) | 46 and 47, 108 ms, 13 and 14 (4 s under 68) |

After the mend the halts for the programs come in one stretch near the end of the load, while the loading card stands still in the room. **The floor of 72 is therefore not kept while the story loads**, and with no program kept not nearly; once the story runs it is. Only the package's half of the mend ran on the headset; the shell's half (the program compiled aside, the still card) was put there by a probe and needs a release. Untested: how the still card feels worn.

## 137. All the way in 3 with the mended belly and cell and a program half the size (networks-v402, q3x, plan row A3)

On q3x (Quest 3, not worn, 42 C, GPU level 2 throughout) on 23 December 2026, 10:20 to 10:33 UTC, by the main conversation. Settings and *late* as in part 136. Branch `dive3-fall` at `fd337a5a0` (fingerprint `fe465f6c`, a trial overlay, nothing pushed): `main.js` 342 KB instead of 792, 17.3 MB of data.

**The whole fall holds 90 Hz in all twelve chapters.** AR (`20261223-102032-bt0s`): 8 missed refreshes in the 142 s looked at, the longest frame 24 ms. VR picture (`-102034-n0m5`): 10 missed in 176 s, the longest 23 ms.

| chapter | AR GPU % mean (most) | VR GPU % mean (most) |
| --- | ---: | ---: |
| 1 The Earth | 39 (44) | 43 (51) |
| 2 A river in Europe | 52 (54) | 53 (56) |
| 3 The city | 58 (67) | 60 (67) |
| 4 A park, one person | 58 (74) | 58 (70) |
| 5 Through the skin | **75 (78)** | **76 (80)** |
| 6 The liver | 65 (73) | 64 (72) |
| 7 Lobules | 58 (59) | 63 (69) |
| 8 Among the cells | 57 (64) | 63 (67) |
| 9 Inside one cell | 64 (64) | 67 (74) |
| 10 The nucleus | 60 (61) | 64 (65) |
| 11 Chromatin | 55 (61) | 57 (62) |
| 12 The double helix | 47 (50) | 52 (55) |

**The first opening is better and still under the floor** while the files come over the net:

| stretch | 72 Hz (`-102029-miv1`), the files fetched for the first time | 90 Hz (`-102030-ieo6`), the files on the headset |
| --- | --- | --- |
| the opening: seconds | 13.5 (15.5) | 9.8 (9.6) |
| late frames, longest | **27, 90 ms** (56, 110) | 5, 37 ms (13, 45) |
| fewest frames in a second | **54** (31) | 85 (84) |
| each of twelve jumps | at most 1 late, 28 ms, never under 72 | at most 2 late, 32 ms, never under 88 |
| explore mode out to the Earth and in to the helix, 53 s | 0 late, 72 | 1 late, 34 ms, never under 88 |

In brackets part 136. With the files on the headset the opening keeps 72 (and 85 of 90); what is left are the frames while 17 MB arrive, longest 90 ms, 7.3 s in. The cause is looked for next.

## 136. All the way in 3 with the real tissue, belly and cell in one fall, and the living network after its merge (networks-v402, q3x, plan row A3)

On q3x (Quest 3, not worn, 41 to 42 C, GPU level 2 throughout) on 23 December 2026, 08:54 to 09:11 UTC, by the main conversation. `occl=off,auto=false,fps=false,fov=story`, eye 1680 x 1760; *late* as in part 134: more than 20.8 ms since the frame before.

**All the way in 3** is branch `dive3-fall` at `cb1abbf84` (fingerprint `36e8e5da`, a trial overlay, nothing pushed): every scene is a real one for the first time; the mended belly and cell, the smaller program and the new Earth, land, park, nucleus and DNA are not in it yet. **It holds 90 Hz in all twelve chapters.** AR (`20261223-085443-w4nn`): 11.12 ms, 8 missed refreshes in 142 s looked at, the longest frame 22 ms. VR picture (`-085445-dool`): 11.12 ms, 12 missed in 176 s, one frame of 43 ms in the first five seconds.

| chapter | AR GPU % mean (most) | VR GPU % mean (most) | part 135, AR |
| --- | ---: | ---: | ---: |
| 1 The Earth | 41 (49) | 43 (49) | 35 |
| 2 A river in Europe | 52 (54) | 53 (55) | 36 |
| 3 The city | 57 (67) | 58 (66) | 39 |
| 4 A park, one person | 59 (73) | 57 (68) | 56 |
| 5 Through the skin | **72 (74)** | **76 (79)** | 68 |
| 6 The liver | 67 (76) | 64 (73) | 57 |
| 7 Lobules | 58 (60) | 63 (68) | 55 |
| 8 Among the cells | 60 (66) | 63 (66) | 55 |
| 9 Inside one cell | 67 (68) | 71 (72) | 63 |
| 10 The nucleus | 65 (71) | 66 (70) | 61 |
| 11 Chromatin | 56 (62) | 58 (63) | 44 |
| 12 The double helix | 47 (51) | 52 (56) | 47 |

**Every frame between the stretches**, the story opened as for the first time (`HOST.loaded.dive3` deleted):

| stretch | 72 Hz (`-085439-g7l7`), the files fetched for the first time | 90 Hz (`-085441-pboq`), the files on the headset |
| --- | --- | --- |
| the opening: seconds | 15.5 | 9.6 |
| late frames, longest | **56, 110 ms** | 13, 45 ms |
| fewest frames in a second | **31** (about 11 s in) | 84 |
| each of twelve jumps | at most 1 late, 29 ms, never under 71 | at most 2 late, 22 ms, never under 88 |
| explore mode out to the Earth and in to the helix, 53 s | 0 late, 71 or more | 0 late, 89 or more |

So the fall, the jumps and explore mode keep the floor of 72; **the first opening does not**: the script has grown to 792 KB, and a run that also fetches its 17 MB is the worst seen since the load is sliced. The program half as big (branch `dive3-slim`) is measured next, both ways.

**The living network** (`airports3d`, fingerprint `86463c5b`, from the test site after its merge into `dev`; `-085403-kb4g`): the whole story at 90 Hz, 11.14 ms, 48 missed refreshes in 143 s, 16 of them in one stop of 167 ms at 44 s (*Edges*; one run, no cause looked for), two more frames over 25 ms (26 and 33 ms), GPU 78 %.

**Not measured or seen:** occlusion on, a real VR session, anything worn.

## 135. All the way in 3 end to end with seven real scenes, and its opening in short slices (trials on networks-v402, q3x, plan row A3)

On q3x (Quest 3, not worn, charging, 40 to 42 C, GPU level 2 throughout) on 22 December 2026. Two trial overlays, nothing pushed: `dive3-open` `61fb35ba6` (fingerprint `1fdeb9ce`, 18:00 to 18:16 UTC, run by an agent that had not built it) and `dive3-all` `cfd3ac43f` (fingerprint `a7a95e30`, 19:27 to 19:38 UTC, the main conversation). `occl=off,auto=false,fps=false,fov=story`, eye 1680 x 1760; *late* as in part 134: more than 20.8 ms since the frame before.

**The whole fall holds 90 Hz with the seven real scenes** (`dive3-all`). AR (`20261222-192714-qwls`): 11.12 ms, 17 late frames in 142 s looked at, the longest 37 ms in the first ten seconds. VR picture (`-192718-9in1`): 11.12 ms, 18 in 171 s, single frames of 34 to 35 ms at 76, 127 and 160 s, no cause looked for.

| chapter | scenes | AR GPU % mean (most) | VR GPU % mean (most) | part 134, AR |
| --- | --- | ---: | ---: | ---: |
| 1 The Earth | stand-in | 35 (36) | 37 (38) | 35 |
| 2 A river in Europe | stand-in | 36 (38) | 38 (39) | 37 |
| 3 The city | stand-in | 39 (42) | 41 (43) | 40 |
| 4 A park, one person | park, picnic, person real | 56 (71) | 54 (67) | 45 |
| 5 Through the skin | person, organs real | **68 (77)** | **75 (77)** | 53 |
| 6 The liver | organs real | 57 (64) | 61 (66) | 52 |
| 7 Lobules | stand-in | 55 (65) | 55 (65) | 58 |
| 8 Among the cells | stand-in | 55 (56) | 59 (61) | 61 |
| 9 Inside one cell | real | 63 (76) | 72 (79) | 82 |
| 10 The nucleus | real (its first version) | 61 (77) | 60 (75) | 79 |
| 11 Chromatin | real | 44 (52) | 46 (50) | 49 |
| 12 The double helix | real | 47 (50) | 49 (53) | 46 |

The cell and the nucleus are lighter than their stand-ins were (the cell's floor is now drawn last, so it is no longer shaded and then covered); *Through the skin* is the dearest chapter now.

**Between the stretches at 90 Hz** (`-192716-1m3o`; this version still has the old loader): the opening 61 late, longest 111 ms, 43 frames in its worst second (6.8 s); every jump at most 1 late, longest 36 ms (chapter 3), never under 88 frames in a second; explore mode out to the Earth and in to the helix (53 s) 0 late, 89 or more; back into the story 1, 22 ms.

**The opening in short slices** (`dive3-open`; `20261222-180050-6wgh`, `-180253-7rai`, `-180453-styy` at 90 Hz, `-180652-thrt`, `-180848-l5p1` at 72 Hz):

| stretch | before (part 134), 90 / 72 Hz | 90 Hz, three runs | 72 Hz, two runs |
| --- | --- | --- | --- |
| the opening: late frames | 52 / 56 | 3, 3, 3 | 5, 3 |
| longest frame, ms | 189 / 106 | 36, 30, 31 | 34, 31 |
| fewest frames in a second | 29 / 34 | 87, 88, 86 | **69, 71** |
| jump to chapter 10: late, fewest | 3, 86 / 1, 71 | 2 to 3, 85 to 86 | 1 to 2, 71 |

The load works about 4 ms after each frame, the files are unpacked in a Worker, at most about 1 MB goes to the card a frame, one shader is asked for a frame and never waited for, and everything is drawn once unseen before it shows. The builder's own runs give the same picture (2 to 4 late, 29 to 34 ms). The opening takes 7.6 s at 90 Hz and 8.6 s at 72 Hz, 1.0 and 2.5 s longer. What is left: one frame of about 30 ms early in the opening (the browser needs 22 to 26 ms to take in the 900 KB script; the shell closes the old story and starts the new one in the same go), so at 72 Hz the floor is still missed by one to three frames in the worst second.

**Void numbers:** between 16:42 and 16:55 UTC a probe of the opening's builder had overwritten the page's draw call; any q3x number from those minutes is worthless. The page was reloaded once by the main conversation.

**Not measured or seen:** the real Earth, city, lobules and cells (more triangles and pictures than their stand-ins), the sliced opening with every real scene in it, a real VR session, anything worn (comfort, stereo, shimmer, the cuts in both eyes, sound), occlusion, a truly cold opening.

## 134. All the way in 3 with its first real scenes, against 72 frames a second at all times (a trial on networks-v402, q3x, plan row A3)

Measured by the main conversation on q3x (Quest 3, OculusBrowser 158, not worn, charging from 9 to 21 %, 45 C, GPU level 2 throughout) on 22 December 2026, 15:33 to 15:47 UTC. The package is branch `dive3-join` (`03b7390a1`, fingerprint `fb21bc18`), served as a trial overlay, not pushed: the mended base, the real picnic, person and DNA; Earth, city, park, organs, tissue, cell and nucleus are still stand-ins. `occl=off,auto=false,fps=false,fov=story`, eye 1680 x 1760. The *VR picture* is an AR session with an opaque backdrop (`dive3.asvr` 1).

**The floor.** The owner, 22 December: at least 72 frames a second at all times. So besides the whole-story run there is a new count of every frame where that run does not look (`dive3-floor`: the story opening from another story, a jump into each chapter, explore mode out to the Earth and in to the helix, and back). A frame is *late* when more than 20.8 ms pass since the one before (one and a half frames at 72 Hz).

**The whole fall holds 90 Hz.** AR (`20261222-152757-bfoh`): 11.11 ms, 0.03 missed a second, one frame of 41 ms in the first seconds. VR picture (`-152802-owup`): 11.12 ms, 0.05 missed a second, longest 34 ms at 69 s (chapter 4).

| chapter | scenes | AR GPU % mean (most) | VR GPU % mean (most) | part 132, AR |
| --- | --- | ---: | ---: | ---: |
| 1 The Earth | stand-in | 35 (36) | 38 (38) | 35 |
| 2 A river in Europe | stand-in | 37 (37) | 38 (39) | 36 |
| 3 The city | stand-in | 40 (43) | 40 (43) | 39 |
| 4 A park, one person | picnic real | 45 (53) | 45 (52) | 39 |
| 5 Through the skin | person real | 53 (54) | 55 (57) | 42 |
| 6 The liver | stand-in | 52 (55) | 50 (54) | 52 |
| 7 Lobules | stand-in | 58 (61) | 58 (62) | 54 |
| 8 Among the cells | stand-in | 61 (79) | 71 (84) | 59 |
| 9 Inside one cell | stand-in | **82 (86)** | **86 (89)** | 80 |
| 10 The nucleus | stand-in | **79 (88)** | **80 (89)** | 80 |
| 11 Chromatin | real | 49 (69) | 47 (52) | 62 |
| 12 The double helix | real | 46 (49) | 50 (53) | 43 |

The real chromatin (up to 115,000 triangles an eye by the test's count) costs less than its stand-in did, and much less than the test's cost line says (6.5 ms over an empty eye; about 2 ms measured in the mean). The line is on the safe side for scenes of many small lit triangles; the cell and the nucleus stay the ones to watch.

**Between the stretches** (`-152758-7lva` at 90 Hz, `-152800-acjn` at 72 Hz):

| stretch | 90 Hz: late, longest ms, fewest frames in a second | 72 Hz: the same |
| --- | --- | --- |
| **the story opens (6.6 and 6.1 s)** | **52, 189, 29** | **56, 106, 34** |
| the first 3 s after | 0, 12, 90 | 0, 15, 72 |
| jump to chapter 9 | 2, 33, 88 | 1, 34, 71 |
| jump to chapter 10 | 3, 22, 86 | 1, 32, 71 |
| the other ten jumps | at most 1, 22, 89 | at most 1, 27, 71 |
| explore mode opens | 1, 22, 90 | 1, 28, 71 |
| explore, all sizes out and in (53 s) | 0, 20, 89 | 0, 17, 72 |
| back into the story | 0, 20, 90 | 0, 15, 72 |

**Why the opening is slow** (`-154652-ujxz`, `-154614-w19c`): the scenes are made in slices of 24 to 32 ms, one a shown frame, so about a second shows 33 frames; besides, single lumps of 147 ms while the models are fetched and 177 ms at the twelfth of thirteen scenes, and three frames of about 40 ms just after the last step. Being mended (short slices paced by the headset's frames, the unpacking off the main thread, shaders linked without waiting).

**From the headset's own pictures** (13 AR, 7 VR): the picnic, the glass belly and the helix read well; the ladder of sizes at the right is too faint and small to read in a headset (known, being mended); the amber line near the middle is the bench's own.

**Not measured or seen**: a real VR session, anything worn (comfort, stereo, shimmer, the cuts in both eyes, sound), occlusion, a truly cold opening (the browser had the shell cached), the scenes still to come.

**A slip:** the first two runs were sent from the wrong checkout and refused by the page (`-152327-jjmf`, `-152328-jloq`, then `-152453-1osd`, `-152455-4prv`): a trial's jobs must be sent from the trial's own worktree.

## 133. All the way in 3, what each material, each cut and each triangle costs (networks-v402, q3x, plan row A3)

One Sonnet agent ran the prepared test pictures (`bench/plans/dive3-gate.json`; what each shows: `packages/dive3/src/notes/G.md`) on q3x on 22 December 2026, 08:50 to 09:14 UTC, not worn, AR, 90 Hz asked, GPU clock level 2 throughout, dive3 `410fe81c`. Twice (jobs `20261222-085137-wlf1`, `-085929-mj0d`; they agree within 0.03 ms). Cost = the test's GPU share less the empty eye's, of 11.11 ms.

| test | operations | layers | GPU % | measured ms | the plan's ms | verdict |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| empty eye (the panel alone) | 0 | 0 | 31.0 | 3.44 in all | 3.4 to 3.6 | floor |
| dry | 102 | 1 | 38.0 | 0.78 | 1.24 | pass |
| gloss | 165 | 1 | 40.9 | 1.10 | 1.84 | pass |
| leaf | 102 | 1 | 36.5 | 0.62 | 1.24 | pass |
| wet | 216 | 1 | 42.0 | 1.23 | 2.33 | pass |
| lacquer | 183 | 1 | 40.4 | 1.05 | 2.01 | pass |
| water | 158 | 1 | 38.9 | 0.88 | 1.78 | pass |
| haze | 43 | 1 | 33.0 | 0.22 | 0.67 | pass |
| glass | 105 | 1 | 35.0 | 0.44 | 1.87 | pass |
| lamps (20,000) | 15 | 1.48 | 33.5 | 0.27 | 0.60 | pass |
| cut loaves, near | 258 | 1.32 | 73.6 | 4.73 | 3.85 | pass |
| the same uncut | 209 | 0.48 | 48.5 | 1.93 | 1.34 | **over, +44 %** |
| cut loaves, far | 258 | 1.32 | 73.8 | 4.75 | 3.85 | pass |
| the same uncut | 209 | 0.48 | 48.2 | 1.91 | 1.34 | **over, +42 %** |
| cut loaves seen along | 258 | 2.13 | 54.7 | 2.62 | 5.88 | pass |
| the same uncut | 209 | 0.70 | 41.4 | 1.15 | 1.68 | pass |
| 150,040 triangles in 22 draws | 152 | 0.51 | 57.2 | 2.90 | 1.32 | **over, 2.2 times**; p95 11.8 ms, none missed |
| a plain layer of 300 operations | 300 | 1 | 48.3 | 1.91 | 3.11 | pass |

**The cost line to plan with from here** (it replaces 0.26 a layer, 0.0095 an operation, 0.3 for 100,000 triangles, 0.6 a see-through layer):
- **0.006 ms an operation and layer**, nothing for the layer itself, nothing extra for see-through;
- **1.5 ms for 100,000 triangles** (worked out by subtraction, 0.75 to 1.6: the largest single cost of a rich scene, five times the plan's);
- a cut costs 2.8 ms near and far, 1.5 ms seen along (every pixel of a cut thing is drawn, also the hidden ones); add 1.3 ms of margin to the line above for near and far cuts.

So detail belongs in the surface (grain, colour, baked light), not in more triangles, and the chapters with cuts have the least room.

**What costs most in the two dear chapters** (`-091212-2a7p`, `-090608-d7pe`; one level off at a time, there and back): *Inside one cell* at t 170 stands at 82.0 %: the cell 2.14 ms, the lobule's cells round it 1.00, the nucleus 0.59, chromatin 0. *The nucleus* at t 195 at 84 %: the nucleus 3.1 ms, the cell 2.0, chromatin 0.55, lobule and helix 0. The t 195 base may lack the part `cells`: switching a part off by `dive3.off` never brings it back (a fault in `diveOff`, `packages/dive3/src/sets/dive.js`); not repeated, the owner packed the headsets.

**Opening**, twice after `hello`: 2.70 to 2.96 s, building 1.91 to 2.13 s; one step of 182 and 179 ms (*Building the scenes: 4 of 13*; the rule is 100), the next 79 to 83.

**The pictures, both eyes side by side**: the cut faces are filled and level in both eyes, no speckle or holes; a thin broken dark line inside the light rim of some; gloss hardly shines and lacquer reads as soft patches; lamps show a regular lattice. Judged by eye, no depth measured.

**Not measured**: anything worn, a true first opening with full-size data, a clean t 195.

## 132. All the way in 3, its base with stand-in shapes, the first run on a headset (networks-v402, q3x, plan row A3)

One Sonnet agent measured on q3x (Quest 3, OculusBrowser 158, not worn) on 22 December 2026 from 08:00 to about 08:28 UTC. The story is `dive3`, package fingerprint `e865f9c1`, dev `df30891da`: the camera's fall, the shared places, the light with its ten materials and the filled cut faces are real; every scene is still a plain stand-in shape. 90 Hz asked (`--with hz=90`), eye 1680 x 1760, fixed view, occlusion off, automatic quality off, three.js r187 with 0 repairs. The *VR picture* is an AR session with `dive3.asvr` 1 (an opaque backdrop), not a VR session. The target per chapter: GPU at most 85 %, p95 at most 12.5 ms, at most 0.5 missed frames a second.

**It holds 90 Hz in every chapter, in AR and with the VR picture.** AR (job `20261222-080058-5rsa`): 11.12 ms, 0.05 missed a second, longest frame 46 ms. VR picture (`-080108-b35y`): 11.11 ms, 0.02 missed a second, longest 22 ms. 0 GL errors in the AR run's report. The GPU clock level was 2 in every chapter of both.

| chapter | AR p95 ms | AR missed/s | AR GPU % | VR p95 ms | VR missed/s | VR GPU % |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 The Earth | 11.97 | 0 | 35 | 12.14 | 0 | 37 |
| 2 A river in Europe | 11.98 | 0 | 36 | 12.19 | 0.13 | 38 |
| 3 The city | 12.01 | 0 | 39 | 11.93 | 0.07 | 41 |
| 4 A park, one person | 11.97 | 0.05 | 39 | 11.99 | 0 | 41 |
| 5 Through the skin | 11.87 | 0.05 | 42 | 12.14 | 0.07 | 43 |
| 6 The liver | 12.11 | 0.10 | 52 | 11.88 | 0 | 51 |
| 7 Lobules | 11.94 | 0.20 | 54 | 11.89 | 0 | 56 |
| 8 Among the cells | 11.87 | 0 | 59 | 11.90 | 0 | 61 |
| 9 Inside one cell | 11.89 | 0.07 | **80** | 11.93 | 0 | **82** |
| 10 The nucleus | 11.94 | 0.05 | **80** | 11.86 | 0 | **80** |
| 11 Chromatin | 11.88 | 0 | 62 | 11.86 | 0 | 65 |
| 12 The double helix | 11.95 | 0.05 | 43 | 12.13 | 0 | 46 |

Chapters 9 and 10 are the ones to watch: 80 to 82 % **with stand-ins**. The real models there have about 3 to 5 points to spend unless something else is made cheaper.

**Draws and triangles an eye** (`-081621-6pfa`, 14 moments): 10 to 17 draws, 19,000 to 123,000 triangles (most at t 170); the story's limits are 22 and 150,000.

**Opening** (the headset's own after-update job, `-080058-iztt`): 4992 ms, of which building 2979 ms in 385 steps; the longest step 189 ms, then 107, 96, 96 and 89 ms, all *Building the scenes* (the rule is 100). JS heap 94 to 105 MB.

**Faults in the headset's own pictures** (`-080109-usb3`, `-080111-iy8w`, screenshots `-082526-bd70`, `-082631-4nk9`, `-082736-txb9`):
1. The cut face of the nucleus's envelope is full of speckled, feathery noise at t 195 and 220, in AR, in the VR picture and in the headset's own screenshot; gone with `dive3.off` nucleus (`-081622-yxts`). It looks like two surfaces at nearly the same depth (inferred). The picture review had found the same edge in software drawing.
2. The mitochondria's cut faces at t 170 are not cleanly filled: dark holes inside the outline, pale spikes past some bodies.
3. A small ragged black hole at the zoom's focus at t 25, 38, 55 and 64.
4. In the VR picture the ladder is faint and tiny, and the scale bar's label has nothing behind it on bright ground.
5. Smaller: a dithered ring near the focus at t 55, a dim city at t 38; the contract named three switches (`dive3.strip`, `.grain`, `.cap`) the code does not read.

**Not measured or seen**: whether the cuts match in both eyes (the pictures are the left eye's), a real VR session, anything worn (comfort, grip, sound), occlusion against the cuts' own depth, the full-size data (the committed files are small stand-ins). Six screenshot jobs failed while a page job still ran; waiting 35 s after each seek mended that. Nothing was cancelled. Next: the probes (`dive3-gate`, `dive3-fall`, `dive3-fall-vr`), then the same run after the fix round.

## 131. The picnic's glass and size on q3x (picnic 6ab7ad52 on networks-v402, AR, 90 Hz): the glass adds 0.64 ms (skin alone) to 1.09 ms (skin and shirt) at the near view and meets every mark; the size saves 0.57 ms at 0.35 and 1.76 ms at 0.1 (stage 2b of the plan for All the way in; the Cloud Forest test scene, plan row CF)

**Why.** This is stage 2b of the plan for *All the way in* at the Cloud Forest fidelity
(`docs/history/cloud-forest-dive-plan-2026-12-21.md`, section 6, row 2b). The picnic stands in for the skin-to-liver band: its
person's skin (and shirt) turn to glass with a rim, a baked liver and ribs show inside, and a carved window sits under the
right ribs. The builder added two bench switches, both off by default (`picnic.glass` 0 to 3, `picnic.size` 1, 0.35, 0.1; the
picnic's fingerprint `6ab7ad52`; merged to `dev` as `e3adc737`, after the `dive2` merge `a1917313`, and pushed at 21:58 UTC). Glass 0 is today's
opaque person; glass 1 (not measured here) keeps an opaque shirt over the organs; glass 2 makes the skin and the shirt glass;
glass 3 makes the skin alone glass and leaves the shirt out. The owner's question 2 asks for the skin alone and the skin with
the shirt, so the three rounds are 0 against 3, 3 against 2 and 0 against 2. The size switch scales the scene about a point
1.2 m ahead of and 0.7 m below the eyes (the person 1.7 m at 1, 0.6 m at 0.35, 0.2 m at 0.1). The marks are the plan's: the
glass adds at most 1.5 ms at the near view, GPU at most 90 % at 90 Hz with the glass on, no frame over 25 ms, the picnic's
near-view mark of at most 10 missed frames in 900, and no faceting or blobbing at either end of the sweep. The size has no
mark of its own; the sweep is read for what it saves.

**When and what ran.** q3x (Quest 3, OculusBrowser 158), networks-v402, picnic `6ab7ad52`, three.js r187, AR, 90 Hz
(`hz=90,auto=false`); 21 December, 22:28 to about 22:44 UTC. One Sonnet measuring agent; all jobs done, none failed, no
cancel. Every A/B round: `--t 8`, ABBAABBA, 10 s a stretch; settle 4 s for the glass (the glass is fetched, linked and
uploaded in the settle) and 2 s for the size; every stretch settled. The glass rounds at the near view, the size rounds at the
fixed view. Readouts: the measuring agent's scratchpad (`m2b/<id>.txt`), checked against the agent's report line by line.

| job | what it was | when (UTC) |
|---|---|---|
| `20261221-222833-cy07` | the pictures plan: glass 0, 3 and 2 near, then size 1, 0.35 and 0.1 fixed (six pictures) | 22:28 |
| `20261221-223228-njb7` | A/B `picnic.glass` 0 against 3, near | 22:32 |
| `20261221-223507-wvl7` | A/B `picnic.glass` 3 against 2, near | 22:35 |
| `20261221-223743-9z9g` | A/B `picnic.glass` 0 against 2, near | 22:37 |
| `20261221-224015-ixn3` | A/B `picnic.size` 1 against 0.35, fixed | 22:40 |
| `20261221-224239-eezw` | A/B `picnic.size` 1 against 0.1, fixed | 22:42 |

### The glass at the near view

GPU ms is the GPU % difference times 11.11 ms (a refresh at 90 Hz). No arm is saturated, so these are true readings.

| job | A | B | missed a second A / B | GPU A / B % | B - A % | GPU ms | spread A / B % | mean A / B ms | p95 A / B ms | longest A / B ms | tris k A / B | calls an eye A / B |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `njb7` | glass 0 | glass 3 | 0.03 / 0.03 | 64.6 / 70.4 | +5.8 | +0.64 | 0.5 / 0.3 | 11.11 / 11.11 | 11.73 / 11.65 | 18.8 / 17.6 | 154.4 / 166.2 | 11 / 13 |
| `wvl7` | glass 3 | glass 2 | 0 / 0.03 | 69.7 / 74.0 | +4.3 | +0.48 | 1 / 0.1 | 11.11 / 11.11 | 11.64 / 11.89 | 12.8 / 24.6 | 166.2 / 175.1 | 13 / 14 |
| `9z9g` | glass 0 | glass 2 | 0.08 / 0 | 64.6 / 74.3 | +9.8 | +1.09 | 0.7 / 0.7 | 11.12 / 11.11 | 11.59 / 11.64 | 39.2 / 12.5 | 154.4 / 175.1 | 11 / 14 |

The bench's verdicts: GPU busy higher with the glass by more than either arm's spread in all three rounds; missed frames,
script and mean frame time within the spread in all three. The two steps add up: 0.64 ms (0 to 3) plus 0.48 ms (3 to 2) is
1.12 ms, against 1.09 ms measured directly (0 to 2). So the skin's glass costs 0.64 ms and the shirt's layer on top of it a
further 0.48 ms; the glass adds triangles (12k for the skin alone, 21k with the shirt) and two or three more draw calls an eye.

### The size at the fixed view

| job | A | B | missed a second A / B | GPU A / B % | B - A % | GPU ms saved | spread A / B % | mean A / B ms | p95 A / B ms | longest A / B ms | tris k A / B |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `ixn3` | size 1 | size 0.35 | 0 / 0.1 | 64.9 / 59.7 | -5.1 | 0.57 | 0.5 / 0.5 | 11.11 / 11.12 | 11.92 / 11.84 | 16.1 / 32.0 | 154.4 / 154.4 |
| `eezw` | size 1 | size 0.1 | 0.1 / 0.05 | 64.8 / 49.0 | -15.8 | 1.76 | 0.5 / 0 | 11.12 / 11.12 | 11.84 / 11.79 | 43.6 / 18.8 | 154.4 / 148.2 |

GPU busy is lower with the smaller scene by more than either arm's spread in both rounds; script, mean frame time and p95 are
unchanged and missed frames are within the spread. At 0.1 the near tree is left out of the draw (its crown would come
within 0.35 m of the seat's head), which is the 6.2k triangles' difference. The saving is the GPU's alone: the scene covers
fewer pixels, the frame rate does not change. The near view at 0.1 was not taken.

### The marks

- **The glass adds at most 1.5 ms at the near view: met.** 0.64 ms (skin alone), 1.09 ms (skin and shirt), 0.48 ms for the
  shirt's layer over the skin's.
- **GPU at most 90 % at 90 Hz with the glass on: met.** 70.4 % with glass 3 and 74.0 to 74.3 % with glass 2; no arm is near 90 %.
- **No frame over 25 ms with the glass on: met, narrowly.** The longest glass-on frames per arm were 17.6, 24.6 (glass 2, one
  stretch of `wvl7`) and 12.5 ms. The glass-off arms had stray long frames of 39.2 (`9z9g`, stretch 4), 43.6 (size 1, `eezw`) and
  32 ms (size 0.35, `ixn3`), so a lone frame of 30 to 45 ms turned up in three of the five jobs, always in an arm without the
  glass (none in a glass-on arm); 24.6 ms is inside the mark by 0.4 ms and no more than that.
- **The picnic's near-view mark, at most 10 missed in 900: met.** The worst stretch missed 0.3 a second (about 3 in 900, glass 0 in
  `9z9g`); the glass arms 0 to 0.1 a second.
- **Whether the first stretch was long: no.** The first glass-0 stretch's longest frame was 12.2, 12.8 and 14.7 ms in the three glass
  jobs; the first glass-on stretch's, 12.4, 12.5 and 12.4 ms, with no missed frames. The fetch, link and upload landed in the
  4 s settle.
- **No faceting or blobbing at either end of the sweep: not judged.** Only a person in the headset can say; the measuring agent's
  reading of the pictures is below.
- **Size: no marks.** It saves 0.57 ms at 0.35 and 1.76 ms at 0.1.

### The pictures

Six bench pictures were taken in AR (1024 x 1073) by the pictures job `cy07`: glass 0, 3 and 2 at the near view and size 1, 0.35
and 0.1 at the fixed view, each three seconds after its switch; with a contact sheet of the six and crops of the window and of
the miniature at 2 times. The pictures are posted to the logbook; the paths in the scratch folder are not kept. What the
measuring agent saw, with its own eyes, not as a verdict:

- Glass 0: the person in a pale shirt, opaque, nothing inside.
- Glass 3 (skin alone): white-lilac ribs as tubes with cartilage ends, the breastbone and a reddish-brown baked liver under
  the right ribs; the skin a faint milky shell with a lighter rim round the arms and head; the shorts and jumper opaque, dark
  grey-blue. The organs read clearly, the ribs as a cage. The ribs look rounded at this size; at 2 times there is slight angular
  shading on the curved top ribs, but the sides cannot be counted.
- Glass 2 (skin and shirt): the same with a second faint layer over the chest and arms; the ribs and liver a little hazier and
  greyer, the shirt's rim a pale outline over the shoulder and a light band over the ribs. The organs still read, less crisply
  than at 3. The shirt layer gives soft grey lumps over the left arm and lap.
- The window: a small rectangular carved slab under the right ribs, about a finger wide, with pale cream cut walls and a dark
  textured floor; sharp at glass 3, a little softer at glass 2; no gap or shimmer round it.
- Sorting faults inside one layer: a few small places where the glass looks stacked in the wrong order (a darker patch near the
  left elbow at glass 2, torn-looking light patches on the right thigh and along the right arm edge, smaller at glass 3). Not
  obvious at a glance.
- Size 0.35: the whole scene reads as a toy, with the blanket check, basket and person intact and the grass thinner (the whole
  blanket about 480 pixels wide in the 1024 picture). Size 0.1: the blanket is about 80 pixels wide and the person a few
  blurred pixels, a blue-white shape with dark hair.

The brown label strip in the pictures is the bench's own tag, not the scene.

### What it means for stop A

- **The glass fits the near view.** The skin alone costs 0.64 ms and the skin with the shirt 1.09 ms, inside the plan's 1.5 ms,
  with GPU at 74.3 % at most. The plan's share for the skin-to-liver band was 6.4 ms with glass at most 1.5 ms: the picnic's
  figures say the glass itself can be afforded here, but the picnic is a lighter scene than the band (64.6 % GPU without the
  glass, against 90 % as the chapter average for skin to liver in part 129); the glass is not proved on top of `dive`'s body, only on top of the
  picnic's.
- **Skin alone is the cheaper way and the clearer one**: 0.45 ms less than skin with the shirt, and in the agent's reading the
  organs read more crisply. The shirt's layer is the part to cut first if the band runs short.
- **The size sweep's saving is real but small**: 0.57 ms at 0.35, 1.76 ms at 0.1, GPU only. At 0.1 the person is a few pixels,
  so the saving is mostly the pixels that are no longer covered, and it says nothing about the shape or the look.
- **A lone long frame turns up in this scene**: 32 to 44 ms in three of the five jobs, in arms without the glass; no
  glass-on arm had one over 25 ms (the longest 24.6 ms), so the mark is read with that in mind (part 129 saw one-off
  hitches in its whole runs too).
- `glass.bin` (0.43 MB) is still in the picnic's file list (the builder's finding F5); take it out of the list or load it only in
  developer or bench mode before any release.

**Untested.** Nothing here was worn. Whether the glass shows faceting, blobbing or wrong sorting, how the haze at glass 2 and
the rim read, how the miniature at 0.35 and 0.1 looks in a headset (the person's size, the stereo depth, the comfort) and the
near view at size 0.1 can only be judged by a person in the headset. The pictures were looked at by the measuring agent only.
The GPU % is the headset's own VrApi reading (no GPU timer), so each saving is a GPU-percentage difference times the refresh.

**Cost.** One of five Sonnet agents in `wf_44b5f6a4-cbd` (the measuring of parts 130 and 131, the writing of parts 129 to 131 and their proofread): 0.82M tokens together.

---

## 130. `dive2`, the copy of All the way in with a noise texture and a fill probe, on q3x (networks-v402, dive2 b7251b07, AR): the copy equals dive in 11 of 12 chapters; the noise saves at least 1.66 ms in the city, 0.20 ms in the skin and costs 0.53 ms in VR; the fill probe lands outside the cover model's 30 % at all three values (stage 2a of the plan for All the way in; the Cloud Forest test scene, plan row CF)

**Why.** This is stage 2a of the plan for *All the way in* at the Cloud Forest fidelity
(`docs/history/cloud-forest-dive-plan-2026-12-21.md`, section 6, row 2a, and section 5, the cover model). The builder made
`dive2`, a copy of `dive` under its own key (fingerprint `b7251b07`), with two bench switches: `dive2.noise` (a noise texture
in place of the hashed noise in 27 shaders) and `dive2.fill` (an opaque layer over each whole eye at 0, 500 and 2,000
operations a pixel, to test the cover model); merged to `dev` as `a1917313` (with the picnic's glass merge `e3adc737` after it), pushed at 21:58 UTC. The plan's
marks: the copy equals `dive` within the noise on q3x; the noise texture saves at least 0.8 ms at t 40 (the city), at least
0.5 ms at t 100 (the body) and at least 1.0 ms at t 126 in the VR picture, with the pictures equal; the fill probe lands
within 30 % of the cover model (the layer 1.5 ms, 500 operations 2.9 ms, 2,000 operations 6.9 ms, from 0.0027 ms an operation
over a whole eye). If the noise saves under 0.5 ms, the plan lets cut faces over the whole view give way to a dark medium
plus carved geometry.

**When and what ran.** q3x (Quest 3, OculusBrowser 158), networks-v402, `dive2` `b7251b07`, three.js r187, AR unless said;
21 December, 22:05 to about 22:29 UTC (about 22 minutes of bench). One Sonnet measuring agent; all eight jobs done, none
failed, no resend, no cancel. The whole run at 90 Hz; the noise rounds at 90 Hz; the fill rounds at 72 Hz (13.89 ms a
refresh), so the layer's cost reads clear of the 90 Hz floor. Every A/B round: ABBAABBA, 10 s a stretch, settle 3 s (the noise
switch makes its texture and relinks 27 programs in the settle, which is not recorded); every stretch settled. The fill
rounds used `dive2.off` set to the 80-character everything string (matched by substring) so only the probe and the scale
ring are drawn. Readouts: the measuring agent's scratchpad (`m2a/j/<id>.txt`, the whole run's record `i9xg.json`, the
chapter comparison `cmp.txt`), checked against the agent's report.

| job | what it was | when (UTC) |
|---|---|---|
| `20261221-220557-i9xg` | whole `dive2`, 90 Hz, AR | 22:05 |
| `20261221-221050-8ud5` | A/B `dive2.noise` 0 against 1, t 40 (the city), AR | 22:10 |
| `20261221-221320-83l0` | A/B `dive2.noise` 0 against 1, t 100 (skin to liver), AR | 22:13 |
| `20261221-221548-5m1k` | A/B `dive2.noise` 0 against 1, t 126, the VR picture (`dive2.asvr 1`, a run plan) | 22:15 |
| `20261221-221813-5xu4` | A/B `dive2.fill` 0 against 1 (the layer, 0 operations), t 100, 72 Hz | 22:18 |
| `20261221-222038-c2zv` | A/B `dive2.fill` 0 against 2 (500 operations), t 100, 72 Hz | 22:20 |
| `20261221-222303-m6b6` | A/B `dive2.fill` 0 against 3 (2,000 operations), t 100, 72 Hz | 22:23 |
| `20261221-222529-sec2` | the pictures: t 40 and t 100, noise 0 and 1 (four pictures) | 22:25 |

### The copy against dive: the whole run

Chapter figures as in part 129 (the engine's twelve chapters, the highest p95 of a chapter's 5 s slices, the headset's own GPU
reading), `dive2` run `i9xg` against `dive`'s two runs `x9p3` / `3t7d`; "in" means inside the range of `dive`'s two runs (GPU
within 1 % counts).

| chapter | mean ms dive2 / dive | p95 ms dive2 / dive | missed a second dive2 / dive | GPU % dive2 / dive | against dive's range |
|---|---:|---:|---:|---:|---|
| 1 | 11.12 / 11.14, 11.11 | 12.02 / 12.07, 11.95 | 0.07 / 0.33, 0 | 52 / 51, 52 | in |
| 2 | 11.36 / 11.31, 11.35 | 14.31 / 14.38, 14.76 | 0.40 / 0.40, 0.47 | 81 / 81, 81 | mean 0.01 over, p95 below (better) |
| 3 | 11.48 / 11.44, 11.43 | 15.33 / 14.56, 14.76 | 0.80 / 0.47, 0.53 | 90 / 90, 90 | **worse**: mean 0.04, p95 0.57 over the range's top, missed 0.80 against 0.47 to 0.53 |
| 4 | 11.12 / 11.12, 11.12 | 11.99 / 11.89, 11.90 | 0.10 / 0.15, 0.05 | 83 / 82, 83 | p95 0.09 over, the rest in |
| 5 | 11.11 / 11.12, 11.12 | 11.80 / 11.84, 11.84 | 0.00 / 0.07, 0.07 | 84 / 83, 83 | just below (better) |
| 6 | 11.20 / 11.41, 11.18 | 12.18 / 12.37, 12.13 | 0.80 / 2.20, 0.60 | 90 / 90, 90 | in |
| 7 | 11.13 / 11.13, 11.12 | 11.82 / 11.82, 11.91 | 0.10 / 0.15, 0.10 | 84 / 83, 84 | in |
| 8 | 11.13 / 11.13, 11.11 | 11.81 / 11.97, 11.94 | 0.13 / 0.13, 0 | 83 / 82, 82 | p95 below (better) |
| 9 | 11.12 / 11.12, 11.12 | 11.70 / 11.93, 11.98 | 0.07 / 0.07, 0.07 | 83 / 83, 83 | p95 below (better) |
| 10 | 11.13 / 11.13, 11.13 | 11.74 / 12.04, 12.06 | 0.15 / 0.15, 0.25 | 88 / 88, 88 | p95 below (better) |
| 11 | 11.15 / 11.17, 11.14 | 11.95 / 12.46, 11.98 | 0.30 / 0.35, 0.10 | 87 / 87, 87 | p95 below (better) |
| 12 | 11.12 / 11.13, 11.13 | 12.02 / 12.03, 11.84 | 0.05 / 0.15, 0.10 | 77 / 77, 77 | just below (better) |

Whole run: mean 11.17 ms, 0.23 missed a second, GPU 82 %, longest 44 ms (43.9 ms at story s 114.8, chapter 6, the same place
as `dive` run 1's 333 ms frame; `dive` run 2 had none), one frame over 25 ms. `dive`: 11.19 / 0.36 / 82 % / 333 ms / 2 and
11.17 / 0.19 / 82 % / 22.4 ms / 0. (The 0.23 is the run's own figure; the chapter table's missed frames, weighted by each
chapter's seconds, give 0.23 too, and their plain average 0.25.) The slices with
5 or more missed frames: story s 40.8 (8), 108.7 (7) and 114.8 (5), the same places as `dive`'s.

So the copy equals `dive` within the noise in 11 of 12 chapters, and every GPU % is inside. **Chapter 3 (the city) alone is worse
by the rule**: p95 15.33 against 14.56 to 14.76 ms and 0.80 missed a second against 0.47 to 0.53. `dive`'s own two runs differ
by 0.2 ms in p95 there and `dive2` has one run, so this is a flag, not proof; a second `dive2` run would settle it (not run).

### The noise texture, 0 against 1

GPU ms is the GPU % difference times 11.11 ms. At t 40 arm A is saturated at 98 %, so its saving is a floor.

| job | view | missed a second A / B | GPU A / B % | B - A % | GPU ms saved | spread A / B % | mean A / B ms | p95 A / B ms | longest A / B ms | calls, tris k |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `8ud5` | t 40, city, AR | 0.13 / 0.03 | 98 / 83.1 | -14.9 | at least 1.66 (floor) | 0.2 / 0.1 | 12.42 / 11.11 | 14.77 / 11.87 | 18.7 / 21.3 | 14 and 15.5, equal |
| `83l0` | t 100, skin, AR | 0.08 / 0.05 | 88 / 86.1 | -1.8 | 0.20 | 0.1 / 0.9 | 11.12 / 11.11 | 11.88 / 11.90 | 34.8 / 17 | 16 and 43.4, equal |
| `5m1k` | t 126, VR picture | 0 / 0 | 81 / 85.8 | +4.8 | -0.53 (noise 1 costs more) | 0 / 1.8 | 11.11 / 11.11 | 11.60 / 11.52 | 13.2 / 12.7 | 19 and 34.6, equal |

The bench's verdicts: at t 40, GPU busy 14.9 % less with noise 1 and mean frame time 1.31 ms faster, both more than the
spreads (script 0.09 ms more, missed frames within the spread); by busy time (GPU % times the mean frame) arm A is 12.17 ms
and B 9.23 ms, a saving of about 2.9 ms, which is the better estimate where A is saturated. At t 100, GPU busy 1.8 % less
with noise 1, more than the spreads; script, mean and missed frames within them; this arm A is not saturated, so 0.20 ms is a
true reading. At t 126 in VR, GPU busy 4.8 % *more* with noise 1, more than the spreads; the calls and triangles are equal in
both arms; the cause was not looked into. One frame over 25 ms in all three rounds: 34.8 ms in an arm-A stretch at t 100 (the
arm with no relink pending). The relink falls in the settle, which is not recorded, so a hitch at the switch cannot be told
from these; inside a measured stretch none showed.

### The fill probe against the cover model, at 72 Hz

Arm A is fill 0 every time: GPU 26 % (spread 0), mean 13.89 ms, p95 about 14.5 ms, which is 3.6 ms of GPU that is not the story's
(26 % of 13.89 ms; stage 1's figure at 120 Hz was 3.4 ms, part 129). The cost is the GPU % difference times 13.89 ms.

| job | fill | GPU B % | B - A % | cost ms | model ms | measured against model | mean B ms | p95 B ms | longest A / B ms |
|---|---|---:|---:|---:|---:|---|---:|---:|---:|
| `5xu4` | 1 (the layer, 0 operations) | 27.9 | +1.9 | 0.26 | 1.5 | 0.17 times: far outside 30 % | 13.89 | 14.47 | 15.7 / 18.6 |
| `c2zv` | 2 (500 operations) | 62.2 | +36.2 | 5.03 | 2.9 | +73 %: outside | 13.90 | 14.53 | 43.1 / 37.6 |
| `m6b6` | 3 (2,000 operations) | 98.9, saturated | +72.9 | at least 10.1 (floor); about 13.8 by busy time | 6.9 | at least +47 %: outside | 17.63 | 19.47 | 16.5 / 37.5 |

At fill 3 the headset cannot hold 72 Hz: 568 frames a stretch against 724, mean 17.63 ms (3.74 ms a frame slower than A), so
the GPU % is capped and 10.1 ms is a floor; the busy-time figure is 0.989 x 17.63 - 3.6 = about 13.8 ms. At fill 1 and 2 the
mean frame time is within the spread; the bench's script line shows 0.12 ms more with fill 2 and 0.04 ms with fill 3. Single
frames over 25 ms: fill 2 stretches 2 (B, 36.4), 5 (A, 43.1) and 7 (B, 37.6) and fill 3 stretch 7 (B, 37.5); none in fill 1.

The shading alone, from the differences between modes (the layer's own cost taken out):

| step | extra operations | extra ms | ms an operation | the model's 0.0027 |
|---|---:|---:|---:|---|
| fill 2 less fill 1 | 500 | 4.77 | 0.0095 | 3.5 times |
| fill 3 less fill 1 | 2,000 | at least 9.87 (about 13.5 by busy time) | 0.0049 (0.0068) | 1.8 to 2.5 times |
| fill 3 less fill 2 | 1,500 | at least 5.1 (about 8.8) | 0.0034 (0.0059) | 1.3 to 2.2 times |

So the cost an operation is not constant: it is higher at 500 operations than across the next 1,500 (and the 2,000 figure is a
floor). The model's 0.0027 ms an operation is low by 1.8 to 3.5 times, and its 1.5 ms for the layer is high by about 5.8 times
(0.26 ms measured).

### The marks

- **The copy equals `dive` within noise: met except chapter 3.** 11 of 12 chapters and every GPU %; the city's p95 and missed
  frames are worse than `dive`'s two runs (flag, one run).
- **The noise saves at least 0.8 ms at t 40: met.** At least 1.66 ms (a floor), about 2.9 ms by busy time.
- **The noise saves at least 0.5 ms at t 100: not met.** 0.20 ms (a true reading).
- **The noise saves at least 1.0 ms at t 126 in VR: not met, and the sign is wrong.** Noise 1 costs 0.53 ms more.
- **The pictures equal: not judged.** The agent finds no difference in brightness and the shapes the same (below); whether the
  speckle and the skin's grain are good enough is for a person in the headset.
- **The fill probe within 30 % of the cover model: not met at any value.** The layer 0.26 ms against 1.5 ms; 500 operations 5.03
  ms against 2.9 ms (+73 %); 2,000 operations at least 10.1 ms against 6.9 ms (at least +47 %).

### The pictures

Four bench pictures in AR (job `sec2`, fixed view, three seconds after each switch, 1024 x 1073): t 40 noise 0, t 40 noise 1, t
100 noise 0, t 100 noise 1; a 2 by 2 contact sheet and 2 times enlarged crops of the city's lights and of the skin's cut face
with the red cell. The pictures are posted to the logbook; the paths in the scratch folder are not kept. What the measuring
agent saw, with its own eyes, not as a verdict:

- t 40: the same patch shapes in the same places. With noise 1 the speckle inside the lit city has a different pattern, fewer
  sharp bright pinpoints, a little softer and more even. No banding and no visible tiling repeat. The brightness is the same
  (the crop's mean grey 14.42 against 14.44 %, the whole picture 7.56 against 7.58 %).
- t 100: very close. Only the fine edge detail of the fat-cell outlines and the skin's grain differs, the outlines slightly
  softer with noise 1; no banding; the brightness the same (34.22 against 34.19 %).
- The whole-picture difference is 1.6 % (t 40) and 1.5 % (t 100) by root-mean-square error.

### What it means for stop A

- **The noise texture pays where the city is saturated and nowhere else.** At the city (t 40) it saves 1.66 ms or more, enough
  to take the busiest band off the 98 % ceiling; at the skin (t 100) 0.20 ms, under the plan's 0.5 ms; in VR at t 126 it costs
  0.53 ms. By the plan's own rule, a saving under 0.5 ms at t 100 means cut faces over the whole view give way to a dark
  medium plus carved geometry; the mark that triggers it is the 0.20 ms there. Whether to offer the noise texture to `dive` is
  the stop's question; the figures say it helps the city only, and the VR reading goes the wrong way for a cause not found.
- **The cover model is wrong in both terms.** A full-eye layer costs about 0.26 ms, not 1.5 ms; shading costs 1.8 to 3.5 times
  more an operation than the model's 0.0027 ms, and not evenly (more at 500 operations than over the next 1,500). The plan's
  rule of at most about 400 operations a pixel over 30 % of an eye, its 1.5 ms for a whole-eye layer and its 7.4 ms
  cross-check were set on the model and are to be recalculated from these figures before they are used.
- **The 3.6 ms that is not the story's** is 3.6 ms at 72 Hz here (3.4 ms at 120 Hz in part 129): it stands at about 3.5 ms.
- **The copy can stand in for `dive`**, with the city's p95 flagged; a second `dive2` run before any city judgement would
  settle whether the flag is real.

**Untested.** Nothing here was worn. The pictures were looked at by the measuring agent only: whether the noise texture's
speckle, grain, banding or tiling are good enough in a headset, and how the fill layer looks, can only be judged by a person in
the headset. The GPU % is the headset's own VrApi reading (no GPU timer), so each saving is a GPU-percentage difference times the
refresh; saturated arms give floors. The VR picture is the same story with `dive2.asvr 1` in AR, not a worn VR session.

**Cost.** One of five Sonnet agents in `wf_44b5f6a4-cbd` (the measuring of parts 130 and 131, the writing of parts 129 to 131 and their proofread): 0.82M tokens together.

---

## 129. All the way in (`dive`) measured afresh on q3x (networks-v402, dive `d854925a`, AR and the VR picture): 90 Hz holds with about 82 % GPU, the city and skin to liver sit at 90 %, 3.4 ms is not the story's, the build takes 5.8 s (the Cloud Forest test scene, plan row CF)

**Why.** This is stage 1 of the plan for *All the way in* at the Cloud Forest fidelity (`docs/history/cloud-forest-dive-plan-2026-12-21.md`,
section 6, row 1; the study's experiment 0). Nothing is built. Every later stage is judged against what `dive` costs today,
so `dive` is measured again on q3x, in the picnic's way: whole runs by chapter, the levels one at a time with `dive.off`,
everything off to read what is not the story's, a null round for the noise, and a budget for every chapter. The plan's exit
test: a table of every band at 90 Hz in AR and VR with each heavy band split by level, and the 3.6 ms (a VR figure from
before r187) measured again. The owner's answers of 21 December settle the rest: VR and AR show the same tissue, 90 Hz the
target in both, and a scene that misses 90 Hz may settle at 72 Hz, so a run with the automatic quality on shows how often
the story steps down.

**When and what ran.** q3x (Quest 3, OculusBrowser 158), networks-v402, `dive` `d854925a`, three.js r187, AR, fixed view, Sharp
text on (the layer); 21 December, the whole runs from 19:51 to 20:47 UTC (the A/B and budget jobs were queued at 20:00:54 to
20:01:30; the whole runs of 19:51 to 20:17 ran first and `2rce` started at 20:42, so the A/B and budget jobs fall between
20:17 and 20:42, which is inferred, not recorded). One Sonnet measuring agent; no cancel; no job failed. One slip: the first `--with hz=90 --with auto=true` job
(`g4d7`) ran at 120 Hz with the automatic quality on, because a repeated `--with` replaces the earlier one (the form is
`--with hz=90,auto=true`). It was sent again once, correctly (`2rce`), and `g4d7` is kept as a bonus (below). Every A/B round used
`dive.off`, AR, 120 Hz, the fixed view, a settle of 2 s and 10 s stretches; the rounds at t 93, 100 and 107 were ABBA (4
stretches, 2 an arm), the others ABBAABBA (8 stretches, 4 an arm). Readouts: the measuring agent's scratchpad
(`measure/<id>.txt`, and the whole runs' records as `<key>.json`); the by-chapter tables below were read from the records
(`table.mjs`) and checked against the agent's report.

| job | what it was | when (UTC) |
|---|---|---|
| `20261221-195111-x9p3` | whole story, 90 Hz, AR, run 1 (a cold open: load 6517 ms, build 5785 ms) | 19:51 to 19:55 |
| `20261221-195113-3t7d` | whole story, 90 Hz, AR, run 2 | 19:55 to 20:00 |
| `20261221-195115-di8m` | whole story, 120 Hz, AR | 20:00 to 20:04 |
| `20261221-195117-btmp` | whole story, 72 Hz, AR | 20:04 to 20:09 |
| `20261221-195119-g4d7` | whole story, the slip: automatic quality on, started at 120 Hz | 20:09 to 20:13 |
| `20261221-195121-xr31` | whole story, 90 Hz, the VR picture (`dive.asvr 1`, a run plan) | 20:13 to 20:17 |
| `20261221-201828-2rce` | whole story, `hz=90,auto=true` (queued 20:18:28; the bench took it at 20:42) | 20:42 to 20:47 |
| `20261221-200056-13jc` | A/B `dive.off`, city off, t 40 | queued 20:00:56 |
| `20261221-200102-mrp6`, `20261221-200103-0wdk`, `20261221-200105-g5qn` | A/B body, liver, rooms' floors (`faces`) off, t 93 | queued 20:01:02 to 20:01:05 |
| `20261221-200107-0ep8`, `20261221-200109-pqbo`, `20261221-200111-nhau` | A/B body, liver, `faces` off, t 100 | queued 20:01:07 to 20:01:11 |
| `20261221-200112-z3sp`, `20261221-200114-cdsv`, `20261221-200116-hjo9` | A/B body, liver, `faces` off, t 107 | queued 20:01:12 to 20:01:16 |
| `20261221-200058-s79o` | A/B nucleus off, t 175 | queued 20:00:58 |
| `20261221-200100-wkqu` | A/B chromatin off, t 205 | queued 20:01:00 |
| `20261221-200054-8dai` | A/B `rooms` off, t 126, the VR picture | queued 20:00:54 |
| `20261221-200118-29ez` | null A/B (nothing against nothing), t 100 | queued 20:01:18 |
| `20261221-200130-im72` | everything off, AR, t 100 | queued 20:01:30 |
| `20261221-200129-356b` | everything off, the VR picture, t 126 | queued 20:01:29 |
| `20261221-200120-surg` | the budget job (`budget dive`, against `quest-3.json`, baseline networks-v313) | queued 20:01:20 |

A first try of the VR rooms and everything-off in one run plan was refused by the relay (a switch value may be at most 80
characters), and nothing was posted. The VR A/B rounds are run plans that open the story, set `dive.asvr 1` and run the
`ab` step (`measure/abvr-rooms.json`, `abvr-all.json`). The "everything off" string is the 80 characters that fit
(`dive.off` matches by substring): `globeregioncityparkpicnicbodyliverlobulecellnucleuschromatinhelixroomsfacesbg`. The
set `scale` (the plain ring, the stars, the labels and the panel) is not switchable and stays drawn.

### The whole story by chapter

The chapters are the engine's twelve, counted from 1; the measured slices are 5 s of every 6.2 s of story time, so the
story seconds are the first slice's start to the last slice's end. "p95" is the highest p95 of that chapter's slices;
"longest" is the longest frame; "GPU %" is the headset's own VrApi reading over the chapter's slices. Missed frames are
refreshes with no new frame, a second.

**90 Hz in AR, two runs** (`x9p3` / `3t7d`; the cell is run 1 / run 2):

| chapter | story s | mean ms | p95 ms | missed a second | longest ms | GPU % |
|---|---|---:|---:|---:|---:|---:|
| 1 | 3.6 to 22 | 11.14 / 11.11 | 12.07 / 11.95 | 0.33 / 0.00 | 41.6 / 13.3 | 51 / 52 |
| 2 | 22 to 41 | 11.31 / 11.35 | 14.38 / 14.76 | 0.40 / 0.47 | 22.1 / 21.6 | 81 / 81 |
| 3 | 41 to 59 | 11.44 / 11.43 | 14.56 / 14.76 | 0.47 / 0.53 | 22.2 / 22.0 | 90 / 90 |
| 4 | 59 to 84 | 11.12 / 11.12 | 11.89 / 11.90 | 0.15 / 0.05 | 22.6 / 21.9 | 82 / 83 |
| 5 | 84 to 102 | 11.12 / 11.12 | 11.84 / 11.84 | 0.07 / 0.07 | 22.9 / 21.5 | 83 / 83 |
| 6 | 102 to 121 | 11.41 / 11.18 | 12.37 / 12.13 | 2.20 / 0.60 | 333.0 / 20.0 | 90 / 90 |
| 7 | 121 to 145 | 11.13 / 11.12 | 11.82 / 11.91 | 0.15 / 0.10 | 22.3 / 22.4 | 83 / 84 |
| 8 | 145 to 164 | 11.13 / 11.11 | 11.97 / 11.94 | 0.13 / 0.00 | 22.4 / 12.7 | 82 / 82 |
| 9 | 164 to 183 | 11.12 / 11.12 | 11.93 / 11.98 | 0.07 / 0.07 | 22.0 / 21.8 | 83 / 83 |
| 10 | 183 to 207 | 11.13 / 11.13 | 12.04 / 12.06 | 0.15 / 0.25 | 21.6 / 22.3 | 88 / 88 |
| 11 | 207 to 232 | 11.17 / 11.14 | 12.46 / 11.98 | 0.35 / 0.10 | 22.3 / 19.4 | 87 / 87 |
| 12 | 232 to 255 | 11.13 / 11.13 | 12.03 / 11.84 | 0.15 / 0.10 | 22.1 / 22.4 | 77 / 77 |

Whole run: mean 11.19 / 11.17 ms, 0.36 / 0.19 missed a second, GPU 82 % both (81.7 and 82.0 read from the records),
longest 333 / 22.4 ms, frames over 25 ms 2 / 0. Run 1's two long frames: 41.6 ms at story s 9.8 and a 333 ms frame at
s 114.7 (the slice of 29 missed frames); run 2 has neither, so they are one-off hitches, not the story's. The chapters
that stand out are 3 (the city, s 41 to 59) and 6 (skin to liver, s 102 to 121), both at 90 % GPU with chapter 3's p95 at
14.6 to 14.8 ms and chapter 2's at 14.4 to 14.8 ms (the approach to the city). The slices with 4 or more missed frames
(1 % of the 450 frames is 4.5) are mostly the same in both runs: the city's start (s 34.5 and 40.7: 6 and 4 in run 1; 7 and 6 in
run 2) and s 108.5 (4 and 5); run 1 adds s 9.8 (4), s 114.7 (29, the 333 ms frame) and s 213.2 (5). Chapters 1 and 12 have most room (51 to 52 % and 77 %).

**120 Hz in AR** (`di8m`):

| chapter | story s | mean ms | p95 ms | missed a second | longest ms | GPU % |
|---|---|---:|---:|---:|---:|---:|
| 1 | 3.6 to 22 | 8.36 | 9.20 | 0.47 | 16.9 | 69 |
| 2 | 22 to 41 | 9.38 | 14.94 | 13.20 | 18.0 | 87 |
| 3 | 41 to 59 | 10.18 | 15.36 | 19.20 | 18.4 | 97 |
| 4 | 59 to 84 | 8.45 | 9.74 | 1.40 | 17.8 | 87 |
| 5 | 84 to 102 | 9.06 | 12.50 | 2.80 | 17.6 | 95 |
| 6 | 102 to 121 | 10.20 | 13.68 | 10.80 | 17.9 | 97 |
| 7 | 121 to 145 | 9.31 | 13.12 | 4.75 | 19.5 | 93 |
| 8 | 145 to 164 | 8.65 | 10.95 | 1.60 | 17.7 | 96 |
| 9 | 164 to 183 | 8.46 | 10.54 | 0.93 | 17.0 | 89 |
| 10 | 183 to 207 | 10.31 | 13.36 | 5.60 | 17.6 | 98 |
| 11 | 207 to 232 | 9.82 | 13.48 | 6.25 | 17.1 | 97 |
| 12 | 232 to 255 | 8.40 | 9.40 | 1.00 | 18.3 | 84 |

Whole run: mean 9.16 ms, 5.44 missed a second, GPU 91 %, longest 19.5 ms, none over 25 ms. `dive` does not hold 120 Hz:
the worst slices are the city's start (211 missed in s 40.9 to 46.9, 191 before it; chapter 3 at 97 % GPU), skin to liver
(chapter 6: 10.8 a second) and chapters 10 and 11 (98 and 97 %). The Earth (chapter 1) nearly holds it (0.47 a second, 69 %).
This is information only; 120 Hz is where the levels' costs are read below.

**72 Hz in AR** (`btmp`):

| chapter | story s | mean ms | p95 ms | missed a second | longest ms | GPU % |
|---|---|---:|---:|---:|---:|---:|
| 1 | 3.6 to 22 | 13.88 | 14.83 | 0.00 | 16.5 | 42 |
| 2 | 22 to 41 | 13.90 | 15.02 | 0.07 | 21.0 | 69 |
| 3 | 41 to 59 | 13.89 | 14.85 | 0.00 | 16.3 | 84 |
| 4 | 59 to 84 | 13.89 | 14.75 | 0.00 | 19.3 | 72 |
| 5 | 84 to 102 | 13.89 | 14.77 | 0.07 | 23.8 | 81 |
| 6 | 102 to 121 | 13.90 | 14.81 | 0.07 | 22.9 | 82 |
| 7 | 121 to 145 | 13.90 | 14.91 | 0.00 | 20.4 | 77 |
| 8 | 145 to 164 | 13.89 | 14.74 | 0.00 | 16.0 | 82 |
| 9 | 164 to 183 | 13.90 | 15.08 | 0.07 | 21.2 | 74 |
| 10 | 183 to 207 | 13.90 | 14.84 | 0.00 | 19.5 | 83 |
| 11 | 207 to 232 | 13.89 | 14.74 | 0.00 | 16.7 | 82 |
| 12 | 232 to 255 | 13.90 | 14.83 | 0.05 | 27.5 | 64 |

Whole run: mean 13.89 ms, 0.02 missed a second, GPU 74.5 %, longest 27.5 ms (one frame over 25 ms, at story s 250.4, in
chapter 12). It holds 72 Hz with room: the busiest chapter is 84 % GPU.

**The VR picture at 90 Hz** (`xr31`, `dive.asvr 1`):

| chapter | story s | mean ms | p95 ms | missed a second | longest ms | GPU % |
|---|---|---:|---:|---:|---:|---:|
| 1 | 3.6 to 22 | 11.11 | 11.91 | 0.00 | 13.5 | 51 |
| 2 | 22 to 41 | 11.33 | 14.24 | 0.27 | 19.1 | 81 |
| 3 | 41 to 59 | 11.40 | 14.70 | 0.27 | 21.2 | 90 |
| 4 | 59 to 84 | 11.12 | 11.89 | 0.10 | 21.3 | 83 |
| 5 | 84 to 102 | 11.16 | 12.07 | 0.47 | 51.0 | 84 |
| 6 | 102 to 121 | 11.13 | 11.89 | 0.13 | 20.0 | 90 |
| 7 | 121 to 145 | 11.52 | 14.98 | 0.90 | 20.3 | 90 |
| 8 | 145 to 164 | 11.16 | 12.17 | 0.47 | 20.8 | 92 |
| 9 | 164 to 183 | 11.12 | 12.09 | 0.00 | 14.0 | 85 |
| 10 | 183 to 207 | 11.15 | 12.00 | 0.25 | 21.9 | 92 |
| 11 | 207 to 232 | 11.17 | 12.37 | 0.30 | 19.9 | 88 |
| 12 | 232 to 255 | 11.14 | 12.23 | 0.20 | 23.6 | 82 |

Whole run: mean 11.21 ms, 0.29 missed a second, GPU 84.4 %, longest 51.1 ms (at s 96.5, chapter 5, the only frame over
25 ms). The worst slice is at s 139.5 (13 missed, chapter 7). Both pictures hold 90 Hz. The VR picture needs about 2 points
more GPU over the whole run, and chapters 7 to 10 read 2 to 10 points higher than AR's (chapter 8: 92 against 82 %; chapter 7:
90 against 83 to 84; chapter 10: 92 against 88; chapter 9: 85 against 83).

### The automatic quality

The users' defaults are 90 Hz with the automatic quality on (`tools/bench/SPEC.md` 6.4). Two runs:

**`2rce`, correct form (`hz=90,auto=true`).** Mean 11.52 ms, 0.13 missed a second, GPU 81.5 %, longest 22.6 ms, none over 25 ms.
It stepped down to 72 Hz and back four times; the slices' means tell it (11.11 ms is 90 Hz, 13.89 ms is 72 Hz):
1. at the start: the first slice (s 3.6) is at 72 Hz (13.89), the s 9.8 slice is 12.07 ms (the step back), and it is at 90 Hz
   from s 15.9;
2. in the city: s 34.6 11.82 ms, s 40.8 13.42 ms, s 46.9 11.42 ms, back at 90 Hz from s 53;
3. skin to liver and the lobules: s 108.7 12.14 ms, s 114.8 and 121.0 at 13.89 ms, back at 90 Hz at s 127.2;
4. the helix: s 213.6 13.0 ms, s 219.8 13.89 ms, s 226.0 11.91 ms, back at 90 Hz at s 232.1.
Everything else sat at 90 Hz. Chapter means: ch1 12.24, ch3 11.91, ch6 12.29, ch7 11.72, ch11 12.38 ms; the others
11.11 to 11.13 ms, except chapter 2 at 11.33 ms (the same 11.31 to 11.35 as in the fixed 90 Hz runs). The missed frames stay low (the most in a slice is 5, at s 34.6). So with the defaults the story gives up 90 Hz at the
city, at the skin to liver and into the lobules, and at the helix, the places the fixed 90 Hz runs call heaviest (GPU 87 to
90 %). One caution: this job found the story already open (`was` true) and began after a seek to s 2.1, so its first step
down is not shown to follow the build. The plan's note (a story that builds for over 1.2 s may begin chapter 2 at 72 Hz) is
not tested by it. Only the first job (`x9p3`) saw a cold open.

**`g4d7`, the slip (automatic quality on, started at 120 Hz).** It ran at 120 Hz (8.4 ms) to s 28, at 72 Hz from s 34 to
s 108 and from s 195 to the end, and bounced between 120 and 72 Hz from s 115 to s 190. Each step up to 120 Hz cost many
missed frames in a 5 s slice: 152 at s 46.6, 300 at s 126.9, 276 at s 163.8 and 238 at s 188.5. Whole: mean 11.53 ms, 5.14
missed a second, GPU 80.9 %, none over 25 ms. Starting the automatic quality from 120 Hz is far rougher than from 90 Hz.
This is not how a user's headset starts (its default is 90 Hz), so it is a side finding only.

### The levels' costs

A/B rounds of `dive.off`, AR, 120 Hz, the fixed view; A has everything drawn, B has the level off. "Level cost" is B's
GPU busy taken from A's. Where the percentages alone read it (A below about 97 %), it is the percent times 0.083 ms
(1 % of 8.33 ms); where A is saturated (97 to 99 % at 120 Hz) the percentage understates the cost, and the cost in GPU
ms is the agent's own estimate from the mean frame time and the percent (GPU % times mean ms of A, minus the same of B), so
read those as estimates (est.), not measurements. The tool has no GPU timer.

| level, t | job | A mean ms / GPU % | B mean ms / GPU % | level cost, GPU ms | the tool's line on GPU busy |
|---|---|---:|---:|---:|---|
| city, t 40 | `13jc` | 13.21 / 98.8 | 8.36 / 80.7 | about 6.3 (est.) | B 18.1 % less busy, more than either spread (0.4 %, 0.6 %) |
| body, t 93 | `mrp6` | 8.38 / 95.9 | 8.34 / 84.0 | 1.0 | B 11.9 % less busy, more than either spread (0.6 %, 0 %) |
| liver, t 93 | `0wdk` | 8.34 / 96.2 | 8.34 / 96.0 | 0 | within the spread (0.4 %, 0 %): no difference shown |
| `faces`, t 93 | `g5qn` | 8.35 / 96.4 | 8.39 / 95.7 | 0 | within the spread (0.6 %, 0.8 %): no difference shown |
| body, t 100 | `0ep8` | 10.45 / 98.0 | 8.37 / 83.3 | about 3.3 (est.) | B 14.8 % less busy, more than either spread (0 %, 0.5 %) |
| liver, t 100 | `pqbo` | 10.42 / 98.1 | 10.27 / 98.0 | about 0.15 (est.) | B 0.1 % less busy, more than either spread (0 %, 0 %) |
| `faces`, t 100 | `nhau` | 10.49 / 98.0 | 8.84 / 96.9 | about 1.7 (est.) | B 1.2 % less busy, more than either spread (0 %, 0.5 %) |
| body, t 107 | `z3sp` | 11.24 / 98.3 | 8.34 / 84.7 | about 4.0 (est.) | B 13.6 % less busy, more than either spread (0.4 %, 0.4 %) |
| liver, t 107 | `cdsv` | 11.23 / 98.7 | 10.82 / 98.1 | about 0.4 to 0.5 (est.) | B 0.6 % less busy, more than either spread (0.5 %, 0.2 %) |
| `faces`, t 107 | `hjo9` | 11.24 / 98.6 | 8.88 / 97.2 | about 2.4 (est.) | B 1.4 % less busy, more than either spread (0.7 %, 0.6 %) |
| nucleus, t 175 | `s79o` | 8.35 / 85.7 | 8.36 / 80.1 | 0.47 | B 5.6 % less busy, more than either spread (0.4 %, 0.2 %) |
| chromatin, t 205 | `wkqu` | 9.55 / 98.0 | 9.06 / 97.6 | about 0.5 (est., from the mean frame) | within the spread (0.2 %, 1 %): no difference shown |
| `rooms`, t 126, VR picture | `8dai` | 8.80 / 96.8 | 8.58 / 97.1 | about 0.2 (floor; both arms saturated) | within the spread (0.4 %, 0.5 %): no difference shown |

Other lines of the tool:
- City: missed frames, B misses 59.18 fewer a second (A 59.53, B 0.35), more than either spread (2.48, 0.7); mean frame
  time 4.85 ms faster with the city off. A at 13.21 ms is a frame every 1.6 refreshes, so A does not hold 120 Hz there.
- Body: at t 100 B misses 3.23 fewer a second (3.48 against 0.25), at t 107 10.35 fewer (10.5 against 0.15), both more than
  either spread (1.36, 0.1 and 2.77, 0.1); at t 93 0.3 fewer (more than the spread of 0.2, 0.2). Mean frame time 0.04, 2.08
  and 2.9 ms faster at t 93, 100 and 107.
- `faces`: at t 107 B misses 5.33 fewer a second, more than either spread (2.18, 0.37); mean frame time 1.64 ms (t 100) and
  2.36 ms (t 107) faster, and B takes 0.12 and 0.1 ms more script a frame (more than the spread). At t 100 the missed
  frames are within the spread (1.5, 0.94).
- Liver: mean frame time 0.14 and 0.41 ms faster at t 100 and 107; missed frames within the spread.
- Nucleus: B takes 0.13 ms less script a frame; missed frames and mean frame time within the spread.
- Chromatin: mean frame time 0.5 ms faster with it off (more than the spreads 0.02, 0.12), but "B misses 2.45 more frames a
  second, more than either arm's spread (0.8, 1.72)" (A 0.6, B 3.04). Odd: B is faster on the mean yet misses more. Not
  explained; the GPU line shows no difference, so the chromatin's cost is small and this round does not pin it.
- `rooms` (VR): B misses 1.4 fewer a second (4.56 against 3.17), more than either spread (1.1, 0.33); mean frame time 0.22
  ms faster; calls 19 against 16, triangles 34.6k against 25.4k an eye. Both arms are at 97 %, so 0.2 ms is a floor.

Triangles an eye with everything drawn: 65.1k at t 93, 43.4k at t 100, 48.2k at t 107; `body` takes 20.5k, 16.7k and 16.7k of
them away.

**Reading.**
- The city is the biggest single level (about 6.3 ms of GPU by the estimate, 59.5 missed frames a second with it on at
  120 Hz); the body (skin) next, and it grows with the descent: 1.0, 3.3, 4.0 ms at t 93, 100, 107.
- The rooms' floors (`faces`) are nothing at t 93 and then 1.7 and 2.4 ms at t 100 and 107, where the floors come into
  view. The liver set is cheap in these views (0, 0.15, 0.4 to 0.5 ms).
- The nucleus costs 0.47 ms and the chromatin about 0.5 ms; the VR rooms at least 0.2 ms.
- A saturated A arm cannot show a cost above its frame budget in percent, which is why the largest levels are estimates.
  A sanity check on the city: 6.3 ms plus the 3.4 ms below is 9.7 ms, and at 90 Hz the chapter's 90 % of 11.11 ms is 10.0 ms.

**The noise floor** (`29ez`, nothing against nothing, t 100, ABBAABBA): missed frames 4.40 against 4.17 a second (spreads 1.14
and 1.09), GPU 98.2 against 98.3 % (0.6, 0.4), script 1.70 against 1.70 ms, mean frame time 10.52 against 10.51 ms (0.04,
0.04); all four of the tool's lines say within the spread, no difference shown. So at this view the noise is about 0.5 %
GPU (0.04 ms), 0.04 ms on the mean frame and about 1 missed frame a second. The B stretches of several rounds had single long
frames: 42.8 ms (city, stretch 6), 46 ms (`rooms`, stretch 6), 46.3 ms (`faces` at t 93, stretch 2); the nucleus round's 52.9 ms
frame was in an A stretch. None moved a mean or a verdict.

### What is not the story's

With every set, `rooms`, `faces` and the background off:

| view | job | A mean ms / GPU % | B mean ms / GPU % | B script ms | the tool's line on GPU busy |
|---|---|---:|---:|---:|---|
| AR, t 100 | `im72` | 10.52 / 98.2 | 8.34 / 41 | 1.38 (A 1.70) | B 57.2 % less busy, more than either spread (0.2 %, 0) |
| VR picture, t 126 | `356b` | 8.84 / 97.2 | 8.34 / 41 | 1.38 (A 1.94) | B 56.1 % less busy, more than either spread (0.9 %, 0.1 %) |

41 % of an 8.34 ms frame is **3.4 ms** of GPU, the same in AR and VR, with a script of 1.38 ms a frame. The plan carried 3.6
ms (a VR figure from before r187); it is now 3.4 ms. It is only what `dive.off` can switch: the plain ring, the stars, the
labels, the panel and the shell stay, so the 3.4 ms includes them. The story's own share at 90 Hz is then about 90 % of 11.11
ms (10.0 ms) minus 3.4, about **6.6 ms** (the plan's 6.4 ms with the old 3.6; my arithmetic). At t 100 in AR the story's
share is about 10.3 minus 3.4, 6.9 ms, with A saturated (est.). In VR at t 126 it is at least 8.6 minus 3.4, 5.2 ms (saturated).

### The budget

`20261221-200120-surg`, read against `tools/bench/budgets/quest-3.json` (baseline networks-v313, fingerprint `2db9d662`; the
fingerprint has changed since, now `d854925a`):

| chapter | calls an eye | baseline | tris k | baseline | flag |
|---|---:|---:|---:|---:|---|
| 1 | 12 | 12 | 23.5 | 23.5 | ok |
| 2 | 13 | 13 | 18.7 | 16.3 | OVER (triangles, +2.4k) |
| 3 | 14 | 13 | 16.4 | 15.7 | ok |
| 4 | 16 | 15 | 30.4 | 30.2 | ok |
| 5 | 19 | 18 | 65.8 | 65.6 | ok |
| 6 | 16 | 16 | 43.3 | 46.3 | ok |
| 7 | 15 | 18 | 23.9 | 34.1 | ok |
| 8 | 10 | 11 | 0.2 | 4.2 | ok |
| 9 | 12 | 13 | 3.2 | 7.2 | ok |
| 10 | 20 | 21 | 35.8 | 39.8 | ok |
| 11 | 21 | 21 | 20.3 | 21.2 | ok |
| 12 | 18 | 18 | 37.6 | 38.6 | ok |
| explore | 18 | 17 | 37.6 | 37.6 | ok |

- The only OVER flag is chapter 2's triangles. The points: about 8.7k in chapters 2 to 5, 37.5k in chapter 10, 32.3k in chapter 11.
- Uploads for the run: 143,104 KB against the baseline's 139,400 (+3,704 KB, within the 25 % rule); 11,008 KB a chapter in
  every chapter. Two kinds, both from the panel's canvas through `texSubImage2D`: 1024 x 1200, 26 calls, 124,800 KB, and 1024 x
  176, 26 calls, 18,304 KB. 46 textures and 101 geometries alive at the end; the job reads 0 programs (the baseline 1).
- Load 6517 ms and build 5785 ms, from the open step of `x9p3` (`was` false: a cold open; the later jobs found the story
  open, and the budget job did too). The plan's build mark is 3.0 s on q3x, with "dive builds in 2.9 s and loads in 3.4 s
  (HR120)". Part 120 did measure load 3421 ms and build 2894 ms (networks-v398, 20 December). Today's cold open is
  about twice that, 2.8 s over the mark. **This is a finding to check, not explained here:** it is one cold open, not a
  repeat; the release differs (networks-v402 against v398); nothing was run to say whether it is the headset's state, the
  page, the build or a change in `dive`. The plan's build mark of 3.0 s is exceeded by `dive` itself.
  **Checked afterwards (the main conversation, 21 December, about 22:50 UTC, from the job records alone): no regression.**
  Part 120's own whole run of `dive` (`20261220-231630-j24n`, networks-v398) opened with load 6828 ms and build 6024 ms,
  and part 130's whole run of `dive2` (`20261221-220557-i9xg`, networks-v402, the same sets) with load 3132 ms and build
  2602 ms. A cold open of this story on q3x varies between about 2.6 and 6.0 s, on either release; the 2.9 s the plan's
  mark was set on is one of the short ones. Why it varies (the files' cache, the programs' cache, the page's age) is not
  known; the build mark is to be read over several cold opens.

### What it means for the plan

Stage 1's exit test asks for a table of every band at 90 Hz in AR and VR, each heavy band split by level, and the 3.6 ms
measured again. All three are in this part. The band table is read from the 5 s slices of the whole runs, with a band's
span as the plan's hand-over seconds give it (Earth and river 3.6 to 34, city 34 to 57, park and person 57 to 80, skin to
liver 80 to 110, lobules to cells 110 to 145.5, inside one cell 145.5 to 185, nucleus to chromatin 185 to 208, helix and
explore 208 to 255); it is my reading of the slices, not a bench figure. Each cell is missed frames a second over the band's
slices, the highest GPU % of one slice (the mean in brackets), and the longest frame.

| band | AR run 1 (`x9p3`) | AR run 2 (`3t7d`) | VR picture (`xr31`) |
|---|---|---|---|
| Earth and river | 0.20; 79 (61) %; 41.6 ms | 0.00; 80 (61) %; 13.3 ms | 0.00; 79 (61) %; 13.5 ms |
| City | 0.65; 98 (89) %; 22.2 ms | 0.75; 98 (90) %; 22.0 ms | 0.40; 98 (90) %; 21.2 ms |
| Park and person | 0.15; 83 (83) %; 22.6 ms | 0.05; 83 (83) %; 21.9 ms | 0.10; 83 (83) %; 21.3 ms |
| Skin to liver | 0.20; 95 (87) %; 23.0 ms | 0.28; 96 (87) %; 21.5 ms | 0.36; 93 (87) %; 51.1 ms |
| Lobules to cells | 1.07; 92 (83) %; 333 ms | 0.20; 93 (84) %; 22.4 ms | 0.72; 94 (88) %; 20.3 ms |
| Inside one cell | 0.10; 84 (83) %; 22.4 ms | 0.03; 85 (83) %; 21.8 ms | 0.23; 97 (89) %; 21.6 ms |
| Nucleus to chromatin | 0.15; 94 (89) %; 21.6 ms | 0.25; 94 (89) %; 22.3 ms | 0.25; 96 (92) %; 21.9 ms |
| Helix and explore | 0.29; 93 (82) %; 22.3 ms | 0.11; 94 (81) %; 22.4 ms | 0.26; 95 (84) %; 23.6 ms |

The heavy bands split by level, in GPU ms at 120 Hz (the table above; est. where A was saturated):

| band | levels and their cost |
|---|---|
| City | city set about 6.3 ms (est.) |
| Skin to liver | body 1.0 (t 93), 3.3 (t 100), 4.0 (t 107); liver 0, 0.15, 0.4 to 0.5; `faces` 0, 1.7, 2.4 (est. from t 100) |
| Lobules to cells (VR) | `rooms` about 0.2 floor; cells and lobules not split (not asked) |
| Nucleus to chromatin | nucleus 0.47; chromatin about 0.5 (the round's missed frames disagree) |

**Verdict.** The exit test is met: every band is in the table in AR (two runs) and the VR picture, the heavy bands are split
by level, and the 3.6 ms is measured again as 3.4 ms.

**The bands over the marks at 90 Hz.** The plan's marks for a whole story: every 5 s slice at most 1 % missed (4.5 of 450
frames), GPU busy at most 90 %, and no frame over 25 ms after the first 2 s. Read as a whole, `dive` holds 90 Hz in both
pictures today: AR 11.17 to 11.19 ms with 0.19 to 0.36 missed a second and about 82 % GPU on average, the VR picture 11.21
ms, 0.29 a second and 84 %. The bands over the marks are the **city and skin to liver, at 90 % GPU** (chapters 3 and 6, at the 90 %
mark as chapter averages; their worst slices read 98 % and 93 to 96 %), and in the VR picture chapters 7, 8 and 10 also read 90 to
92 %. At slice level some are over the 1 % line (4.5 frames): the city's start (6 and 7 missed, s 34.5 to 40.7), s 108.5
(5 missed in run 2), s 96.5, 127 and 139.5 in the VR picture (7, 5 and 13) and s 213 (5 in run 1 and in the VR picture). Frames over 25 ms: run 1 had two (41.6 ms at s 9.8, 333 ms at s 114.7), the
VR picture one (51 ms at s 96.5), run 2 none; a hitch in one run is not the story's, but by the mark as written those runs
are not clean. At 72 Hz it holds with room (84 % at most, 0.02 missed a second); at 120 Hz it does not (5.44 a second).

**What it gives stage 2 and the later stages:**
- The city (about 6.3 ms) and the body (3.3 to 4.0 ms) are the two levels where the noise texture and the glass must be
  judged; stage 2a's noise test reads at t 40 and t 100, the two views measured here.
- `dive` itself is over the budget's chapter 2 triangles (+2.4k), and this cold open (5.8 s) is over the build mark of
  3.0 s; but its cold open varies between about 2.6 and 6.0 s on q3x (checked afterwards, above), so the mark is to be
  read over several cold opens, not one.
- With the 3.4 ms not the story's, a scene's own share at 90 Hz is about 6.6 ms at the busiest bands; the plan's table of
  shares (up to 6.4 ms) is set a little under it.
- The automatic quality gives up 90 Hz at four places in the whole story, and the step-ups from 120 Hz are rough: where
  the default is 90 Hz that does not arise.

**Untested.** Nothing here was looked at by a person: each whole run took one bench picture and nobody looked at them, and
nothing was worn. Everything is a frame-time reading in a headset with no GPU timer (the GPU % is the headset's
own VrApi), the A/B GPU ms of saturated arms are estimates, and how any of it looks or feels is untested; the VR picture is
the same story with `dive.asvr 1` in AR, not a worn VR session.

**Cost.** The measuring was one of seven agents in `wf_00d4ee2f-97b` (1.29M tokens together, with stage 2's two builders, two reviews and two fix rounds); this write-up one of five Sonnet agents in `wf_44b5f6a4-cbd` (0.82M together).

## 128. The picnic after the far park's tidy-up on q3x (picnic e796d03b on networks-v402, AR, 120 Hz): today's park costs what it did (the Cloud Forest test scene, plan row CF)

**Why.** After part 127 the owner chose *Accept it, tidy up*: `picnic.far` 2 to 4 were taken back out (merge `872d4248`,
pushed 18:48 UTC; the picnic's files and fingerprint `e796d03b` as before the far park work, as in part 122). This run checks
that today's park (far 1) costs what it did before the variants. The rule, set before the run: far 1 against far 0 within
1 % of part 122's 9.0 % at the fixed view holds; more than 1 % above it is a regression to look into.

**When and what ran.** q3x, networks-v402 with picnic `e796d03b`, three.js r187, AR, 120 Hz, 21 December 18:52 to about
18:56 UTC, read by the main conversation; nothing failed, no cancel. Two A/B rounds, ABBAABBA, 10 s a stretch, settle 2 s,
A = far 1, B = far 0; every stretch settled. The readouts: `ab-<id>.txt` in the session's scratchpad (`picnic-tidy/m/`).

| job | view | GPU A / B % | B - A % | ms | spread A / B % | missed a second A / B | p95 A / B ms | longest A / B ms | tris k A / B | calls A / B |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `20261221-185212-luhp` | fixed, t 8 | 83.2 / 74 | -9.2 | 0.76 | 0.3 / 0.2 | 0 / 0.18 | 9.16 / 9.2 | 11.7 / 17.3 | 154.4 / 118 | 13 / 12 |
| `20261221-185214-jjnx` | near, t 22 | 82.9 / 74.9 | -8 | 0.66 | 0.4 / 0.4 | 0.1 / 0 | 9.23 / 9.19 | 19.1 / 12.1 | 154.4 / 118 | 13 / 12 |

The bench's verdicts: GPU busy lower with far 0 by more than either arm's spread in both rounds; missed frames and mean
frame time within the spread in both; script 0.09 ms less with far 0 at the fixed view (more than the spread), within it
at the near view. No frame over 20 ms.

**Verdict.** It holds: today's park costs 9.2 % (0.76 ms) at the fixed view against part 122's 9.0 % (0.75 ms), within the
1 % the rule set, and 8.0 % (0.66 ms) at the near view. It is still over its 0.55 ms mark, as the owner accepted.

**Reading** (across jobs about 45 minutes apart on the same device, so a hint, not a verdict). With the variants' build,
far 1 measured 84.7 % fixed and 84 % near, and far 0 75 % (part 127); now 83.2 % and 82.9 %, and far 0 74 to 74.9 %. Far 1
against far 0 was 9.7 % fixed and about 9.0 % near then, 9.2 % and 8.0 % now. So the variants' extra shader paths may have
cost far 1 itself about 0.5 to 1 % (0.04 to 0.08 ms; review finding RF2), and against today's clean far 1 the light at the
vertices (7.9 % fixed, 7.5 % near in part 127) would have saved only about 1.3 % and 0.5 % (0.11 and 0.04 ms).

**Untested.** The panel's grip in the picnic worn (the smoke step now grips the panel in a life-size story; the grip
itself unchanged).

**Cost.** Read by the main conversation, no agent; the tidy-up and the smoke reds' workflow (`wf_da578612-6a8`) 0.48M tokens.

## 127. The picnic's far park in four values on q3x (picnic 7f3850c5 on networks-v402, AR, 120 Hz): fewer triangles save nothing, the light at the vertices 0.12 to 0.16 ms, no value meets the mark (the Cloud Forest test scene, plan row CF)

**Why.** The far park (the near trees, the tree line and the ground past 8 m) cost about 0.75 ms on q3x in part 122
(9.0 % GPU at 120 Hz, about 6.6 % GPU being its mark of 0.55 ms). The owner's *Cheaper far park* was built as three new
values of the bench switch `picnic.far` and pushed at 17:57 UTC (package only, picnic `7f3850c5`; the picnic's README,
"The far park's variants"). 1 is today's park and stays the default until this run says otherwise; 0 draws no park.
- **2**: fewer triangles: the 8,660 park triangles that face away from every head within 4 m of the seat and the 731 lawn
  triangles behind the tree line are left out (145.6k against 155.0k triangles an eye, headless).
- **3**: the light at the vertices: the park's and lawn's light is worked out in the vertex stage and the pixel stage
  blends four toned levels (about 170 operations a pixel down to about 30 by the builder's count); the same triangles as 1.
- **4**: 2 and 3 together.

2 and 4 are the seat's and the room's values only: walked more than 4 m from the seat, a near tree's crown shows open from
its far side, so they are never the default without an answer for walking. Only 1 or 3 may be the default.

The rule, written at 18:02 UTC before any result was read (`rule.md` in the measuring agent's scratchpad):
- Feature cost is GPU busy of far v minus GPU busy of far 0 at 120 Hz, 1 % being about 0.083 ms; the mark is at most 6.6 %
  (0.55 ms).
- A value saves against far 1 when its GPU busy is lower by more than either arm's stretch-to-stretch spread (the tool's
  verdict line) and it is not worse by the frame rule: missed frames a second up by more than a quarter, or p95 up by 0.5 ms
  or more.
- Far 1's own cost with this build is compared with part 122's 9.0 % (0.75 ms): more than 1 % above it would say far 3's
  extra shader paths cost far 1 itself (review finding RF2).
- 3 becomes the default when it saves against 1 in both views and its headset pictures show no banding or visible change
  in the crowns and the tree line; whether it meets the mark is said either way.

**When and what ran.** q3x (Quest 3, OculusBrowser 158), networks-v402, picnic `7f3850c5`, three.js r187, AR, 21 December,
the jobs from 18:01 to about 18:20 UTC (the first, the budget job, taken at 18:01:11; the last, the pictures, ended at about
18:20); one Sonnet reading agent; nothing failed or rerun, no cancel. Each A/B round is ABBAABBA, 10 s a stretch, settle 2 s
(8 stretches, 4 an arm) at 120 Hz. The readouts are in the measuring agent's scratchpad, `ab-<id>.txt` and `show-<id>.txt`.

| job | what it measured |
|---|---|
| `20261221-180111-w9sa` | the budget job (`budget picnic`, far 1 by default) |
| `20261221-180113-j7qf` | A/B far 1 / 0, fixed view, t 8 |
| `20261221-180115-v8ep` | A/B far 1 / 2, fixed view, t 8 |
| `20261221-180117-qef1` | A/B far 1 / 3, fixed view, t 8 |
| `20261221-180119-0wda` | A/B far 1 / 4, fixed view, t 8 |
| `20261221-180120-oixy` | A/B far 3 / 0, fixed view, t 8 |
| `20261221-180122-2uef` | A/B far 4 / 0, fixed view, t 8 |
| `20261221-180124-y6al` | A/B far 1 / 3, near view, t 22 |
| `20261221-180126-2voo` | A/B far 3 / 0, near view, t 22 |
| `20261221-180127-kqyc` | ten pictures (far 0 to 4, fixed t 8 and near t 22), 1024 px |

**The A/B rounds.** B - A in ms is the percent times 0.083. Spread is the largest minus the smallest of the four stretches
of an arm. Every stretch settled; mean frame time was 8.33 to 8.38 ms in every stretch of every job.

| job | A against B | view | GPU % A | GPU % B | B - A % | B - A ms | spread A / B (%) | missed a second A / B | p95 ms A / B | longest ms A / B | tris k A / B | calls A / B |
|---|---|---|---:|---:|---:|---:|---|---|---|---|---|---|
| `j7qf` | 1 / 0 | fixed t 8 | 84.7 | 75 | -9.7 | -0.81 | 0.8 / 0.1 | 0.13 / 0.15 | 9.3 / 9.22 | 19.7 / 33.8 | 154.4 / 118 | 13 / 12 |
| `v8ep` | 1 / 2 | fixed t 8 | 84.7 | 84.6 | -0.1 | -0.008 | 0.6 / 0.7 | 0.43 / 0.05 | 9.28 / 9.24 | 45.9 / 13.5 | 154.4 / 145 | 13 / 13 |
| `qef1` | 1 / 3 | fixed t 8 | 84.9 | 83 | -1.9 | -0.16 | 0.3 / 0.1 | 0 / 0.13 | 9.23 / 9.2 | 12.1 / 21.1 | 154.4 / 154.4 | 13 / 13 |
| `0wda` | 1 / 4 | fixed t 8 | 84.7 | 83 | -1.7 | -0.14 | 0.5 / 0 | 0.03 / 0.08 | 9.21 / 9.18 | 15.9 / 18.7 | 154.4 / 145 | 13 / 13 |
| `oixy` | 3 / 0 | fixed t 8 | 82.9 | 75 | -7.9 | -0.66 | 0.3 / 0 | 0.25 / 0 | 9.25 / 9.22 | 20.9 / 10.9 | 154.4 / 118 | 13 / 12 |
| `2uef` | 4 / 0 | fixed t 8 | 83 | 75 | -8 | -0.66 | 0 / 0 | 0.1 / 0.05 | 9.23 / 9.17 | 24.2 / 13.2 | 145 / 118 | 13 / 12 |
| `y6al` | 1 / 3 | near t 22 | 84 | 82.4 | -1.5 | -0.12 | 0.2 / 0.7 | 0.13 / 0.03 | 9.23 / 9.18 | 16.4 / 20.5 | 154.4 / 154.4 | 13 / 13 |
| `2voo` | 3 / 0 | near t 22 | 82.5 | 75 | -7.5 | -0.62 | 0.2 / 0.1 | 0 / 0.08 | 9.21 / 9.2 | 10.9 / 18.7 | 154.4 / 118 | 13 / 12 |

The bench's lines: GPU busy is lower in B by more than either arm's spread in `j7qf`, `qef1`, `0wda`, `oixy`, `2uef`,
`y6al` and `2voo`; within the spread in `v8ep`. Missed frames and mean frame time are within the spread, no difference
shown, in all eight (the tool has no p95 line; p95 differs by 0.09 ms at most); script time is within the spread except in
the three rounds of far 3 or far 4 against far 0 (`oixy`, `2uef`, `2voo`; in `j7qf`, far 1 against 0, it is within), where B
takes 0.05 to 0.06 ms less. Per-stretch GPU: far 0 about 75 %, far 1 about 84 to 85 %, far 2 about 84.2 to 85 %,
far 3 about 82.1 to 83 %, far 4 about 83 %.

**The pictures.** Job `20261221-180127-kqyc`, 120 Hz, left eye, 1024 x 1073: ten pictures, far 0 to 4 each at the fixed view
(t 8) and the near view (t 22), in pairs in that order (pictures 1 and 2 far 0, 3 and 4 far 1, 5 and 6 far 2, 7 and 8 far 3,
9 and 10 far 4). They are in the measuring agent's scratchpad, `pics/bench-20261221-180127-kqyc-pic-1.jpg` to `pic-10.jpg`,
with a contact sheet (`sheet-q3x.jpg`) and full-resolution crops of far 1 against far 3, `crop13-fixed.jpg` and
`crop13-near.jpg`. All ten show the park (lawn, blanket, person, basket, bottle, panel and subtitles); none is a loading card.
The sky is black because the capture leaves out the passthrough. The agent looked at the sheet and the crops, not each
picture full size.
- Far 0 has no park at all: black above the lawn, no trees, no tree line. Far 1 adds the big trees, the tree line and a lit
  hillside.
- Far 3 against far 1 (the crops): close, but far 3 dims the backlit crown rims and the crowns look flatter and a little
  darker; the soft bright-to-dark gradient on the right crown and the near hillside is more even and the yellow-green
  highlight on the left crown less intense. A visible change, though no banding and no colour shift beyond that.
- Far 2 and far 4 show nothing missing (no gap in the park, lawn or tree line) at the contact sheet's scale; not checked
  in crops.

**Long frames.** Three single frames over 25 ms: 33.8 ms in the far 0 arm of `j7qf` (stretch 2), and 40.7 and 45.9 ms in the
far 1 arm of `v8ep` (stretches 1 and 4). Each came in a still stretch with the mean and p95 unaffected, as part 122's 47.1 ms;
the cause is unknown. Every other stretch's longest was 10 to 24.2 ms.

**The budget job.** `20261221-180111-w9sa` (far 1): 13 calls and 154.4k triangles an eye in chapters 2, 3 and explore
(chapter 1: 3 calls, none); build 888 ms against part 122's 835 ms. The open said *already open*, so the first open's load is
not caught. Uploads 44 MB (11 MB a chapter, the cards' canvas 1024 x 1200 the top one); no programs built. It ran at 90 Hz
(the setting before; the budget job does not set 120 Hz): fps 119.6 in VrApi, GPU 74 %, 42 C.

**Verdict, by the rule.**
- Far 1 with this build costs 9.7 % (0.81 ms) against part 122's 9.0 %. That is up 0.7 %, under the 1 % the rule set, so it
  is not shown that far 3's shader paths cost far 1; it is also within far 1's own spread of 0.8 % in that job.
- 2 saves nothing (-0.1 %, within the spread) for 9.4k fewer triangles an eye.
- 3 saves 1.9 % fixed and 1.5 % near (0.16 and 0.12 ms), more than either arm's spread. It is not worse by the frame rule:
  pooled over its two rounds against 1 it missed 0.075 frames a second against far 1's 0.0625 (from the stretches: 0.6 and 0.5
  missed a second summed over 8 stretches each), up 20 %, under a quarter (from the rounded table values, 0.08 against 0.065,
  23 %); p95 not up.
- 4 saves 1.7 % (0.14 ms), the same as 3 within the spreads.
- Against 0, 3 costs 7.9 % fixed and 7.5 % near (0.66 and 0.62 ms), and 4 costs 8.0 % (0.66 ms). Both are over the 6.6 %
  mark, so no value meets the mark.
- The default stays 1: the rule asked of 3 no visible change, and the headset pictures show its rims dimmer.

**Reading.**
- Cutting 9.4k triangles an eye saved nothing measurable, and the shader's length is about a fifth of the far park's cost.
- A straight line through the two points (about 170 and about 30 operations a pixel by the builder's count; 9.7 % and
  7.9 %) puts a park with no shader work at about 7.5 %, about 0.62 ms. That is an inference from two points, not a
  measurement.
- So most of the cost seems to come with covering about 40 % of each eye at all (rasterising, depth tests, and four samples
  a pixel written into tile memory), and the 0.55 ms mark looks out of reach without covering less of the view.
- The design reading's split (about 0.45 to 0.5 ms of fragment shading, 0.2 to 0.25 ms of triangles) did not hold.

**Untested.** The look worn (the dimmer crown rims of 3 and 4 are seen only in the capture); 2 and 4 walked; the first open's
load; 90 Hz was not run, since the feature marks are read at 120 Hz.

**Cost.** The design, build, review and fix workflow (`wf_c354c4c8-f23`) 1.15M tokens, seven agents; this reading 0.11M; the
write-up: see the plan row.

## 126. networks-v401's card sent a frame after its paint (`engine.split` 1 against 0) on q3x: the split loses by the missed-frame rule (the Cloud Forest test scene, plan row CF)

**Why.** Part 125's control pointed at drawing and uploading the chapter card in one frame; networks-v401 paints it in the
change frame and sends it to the GPU in the next (`engine.split`, default 1; 0 is the old way; merge `43f0bad6`, pushed 14:06
UTC). The control was a paused story, so the owner's order (*Control, then build*) put an A/B across real chapter changes
last. The rule for the verdict, stated before the run (the same as part 123's): worse means missed frames up by more than a
quarter, or p95 up by 0.5 ms or more; the default stays 1 if it wins or shows no harm.

**When and what ran.** q3x, networks-v401 (already on it at 14:12 UTC, no reload), three.js r187, AR, Sharp text on (the layer),
21 December 14:13 to about 14:38 UTC; one Sonnet measuring agent; no routine plan of its own held q3x; no cancel, nothing
failed or rerun. Each A/B round is 24 stretches of 6 s (12 an arm), settle 3 s, A = split 1, B = split 0. The readouts are in
the measuring agent's scratchpad, `ab-<id>.txt` and `whole-<id>.txt`.

| job | what it measured |
|---|---|
| `20261221-141334-x599` | A/B `engine.split` 1 / 0, picnic from t 11 playing across the chapter change at 16 s, 90 Hz |
| `20261221-141336-q3f8` | the same from t 27 across the change at 32 s, 90 Hz |
| `20261221-141338-7a0p` | the same in airports from t 12 across the change at 16.8 s, 120 Hz |
| `20261221-141339-uaha` | the same in airports from t 34 across the change at 38.8 s, 120 Hz |
| `20261221-141341-rewo`, `20261221-141343-t6p9` | picnic whole at 90 Hz, split on |
| `20261221-141345-ky7o` | airports whole at 120 Hz, split on |

**The A/B rounds.**

| round | arm | missed a second | mean ms | p95 ms | longest ms | GPU % |
|---|---|---:|---:|---:|---:|---:|
| picnic 90 Hz, 11 s (`x599`) | A | 0.18 | 11.13 | 11.72 | 46.7 | 64.9 |
| | B | 0.01 | 11.11 | 11.69 | 19.7 | 64.7 |
| picnic 90 Hz, 27 s (`q3f8`) | A | 0.04 | 11.11 | 11.91 | 20.9 | 65 |
| | B | 0.03 | 11.11 | 11.88 | 21.5 | 65 |
| airports 120 Hz, 12 s (`7a0p`) | A | 0.21 | 8.35 | 9.02 | 26.3 | 47.1 |
| | B | 0.01 | 8.34 | 9.00 | 16.6 | 47.2 |
| airports 120 Hz, 34 s (`uaha`) | A | 0.17 | 8.34 | 9.02 | 19.4 | 48.6 |
| | B | 0.00 | 8.33 | 9.01 | 11.1 | 48.8 |

The bench's own lines read, in all four rounds, missed frames *within the spread* (A and B: 0.83 and 0.17, 0.49 and 0.17, 0.67
and 0.17, 0.67 and 0), *no difference shown*; GPU busy, script time and mean frame time the same. The p95 gaps are 0.03 ms or
less. By the rule set before the run (missed frames a second up by more than a quarter, or p95 up by 0.5 ms or more) the split comes out worse
in all four rounds: clearly in the picnic at 11 s and airports at 12 s and 34 s; in the picnic at 27 s only by tiny rates (0.041 against 0.028). Pooled over the four rounds (48 stretches an arm, equal weights):
A missed 0.15 a second, B 0.014 (picnic alone 0.11 against 0.02, airports alone 0.19 against 0.007; from the per-stretch rows); p95 and mean unchanged.
Stretches over 30 ms: A 3 of 48 (stretches 4, 16 and 20 of `x599`: 40.3, 40.7 and 46.7 ms), B none; over 20 ms: A 5, B 1
(the 21.5 ms of `q3f8`; the 19.7 of `x599` is under the line). Frames of 40 ms and more came only with the split on.

**Whole runs, split on** (5 s slices).

| run | job | measured | mean ms | missed a second | longest ms | GPU % | over 25 ms |
|---|---|---|---:|---:|---:|---:|---:|
| picnic 90 Hz, run 1 | `rewo` | 40 s | 11.11 | 0.05 | 18 | 65 | 0 |
| picnic 90 Hz, run 2 | `t6p9` | 40 s | 11.12 | 0.08 | 19 | 65 | 0 |
| airports 120 Hz | `ky7o` | 190 s | 8.36 | 0.46 | 19 | 77 | 0 |

Picnic against the 90 Hz pass marks: 2 to 3 frames missed in 40 s (within the 4 in 900 frames), GPU 65 % (under 90 %), none
over 25 ms; the whole-run readout has no p95 (the A/B's 11.7 to 11.9 ms is under 12.1). The weakest picnic slice: run 2's
chapter 1 (4 s on), 0.2 a second, its worst 5 s 3 missed; run 1's chapter 3 (34 s on), 0.13. Airports against part 123's whole
run (strips on, `ybs5`): mean 8.36 against 8.38 ms, missed 0.46 against 0.67 a second, longest 19 against 39 ms, over 25 ms none
against two, GPU 77 % both; the weakest chapter is chapter 8 (169 s on) in both, 1.3 a second, GPU 82 %, its worst 5 s 8
missed.

**Reading.**
- Across real chapter changes the split gives no gain on missed frames or p95 and the rule's worse case is met on missed frames:
  it shows as an occasional single long frame, only in the split-on arm. By the rule stated before the run the split loses.
- This disagrees with the control (part 125), where sending the card the next frame was cheaper (airports 1.4 against 8.1 ms
  over six frames). The control forced the work in a paused story; in a playing one the frame after the change also carries the
  new chapter's scene, so the send may land on a frame already full. That is a guess, not measured.
- The whole runs are better than part 123's, but they sample 5 s slices and may not have landed on a chapter change; they do
  not contradict the A/B.
- For the default: the split does not earn `engine.split` 1. Putting it back to 0 (as v400 did for the strips) is the
  builder's step and is put to the owner; the switch and its code would stay for trials.
- Not shown: why the control and the real changes differ; the whole-run readout has no p95 and not the moment of its longest
  frame.

**Untested.** Everything worn (how the card looks and feels, with Sharp text off); the GPU side (no GPU timer on the Quest);
nothing heard.

## 125. The chapter card's control on q3x (networks-v400, paused picnic and airports, AR): only drawing and uploading in one frame costs (the Cloud Forest test scene, plan row CF)

**Why.** Part 124 found the paint's JS cheap and the excess at a chapter change outside the page's JS, and put three fixes to
the owner with a control first. The owner, 21 December about 13:02 UTC by dialog, *Control, then build*: a control
measurement on q3x, then the fix it points to built behind a bench switch (networks-v401), without asking again unless the
control cleared the card or was unclear. The rule for the decision, set before the run: cleared (no condition costs more
than the no-work round), fix3 (no mesh upload under Sharp text's layer), fix1 (paint now, send the next frame), fix1 plus
fix2, or unclear.

**When and what ran.** q3x, networks-v400, three.js r187, AR, Sharp text on, 21 December about 13:04 to 13:09 UTC
(workflow `wf_3603dd53-253`, one Sonnet control agent); script `C2.js` (the first, `C.js`, changed: the gl wraps and the frame
callback's start now inside the try, each card's mipmap flag restored to its saved value). In a paused story (picnic at t 12,
airports at t 24; no fades, no set built) it forces today's card work, and parts of it, in the story's own frame, eight rounds
a condition, and records every frame's gap (six frames from the change; excess = the sum of the gaps minus six times the
median).

| job | what it did |
|---|---|
| `20261221-130440-r5kh` | the picnic, 90 Hz, median gap 11 ms |
| `20261221-130652-gg55` | airports, 120 Hz, median gap 8.4 ms |

**The ten conditions** (excess over six frames, median ms; in brackets the rounds that missed a frame, of 8).

| condition | what it forced | picnic | airports |
|---|---|---:|---:|
| none | nothing | 2.2 (0) | 0.9 (0) |
| change | paint, whole-card upload, mipmaps in one frame (today) | 3.3 (1) | 8.1 (7) |
| early | the upload before the render | 2.9 (0) | 9.2 (4) |
| split1 | paint now, sent the next frame | 2.6 (0) | 1.4 (0) |
| split1noMesh | the same, no mesh upload | 2.9 (0) | 2.3 (0) |
| split3 | sent in three frames | 2.1 (0) | 1.6 (0) |
| raster | the paint alone | 2.5 (0) | 2.5 (0) |
| layer | Sharp text's copy alone | 1.8 (0) | 1.1 (0) |
| mesh | the mesh upload alone | 1.4 (0) | 0.7 (0) |
| noMip | the mipmaps off | 3.5 (0) | 8.6 (6) |

Sharp text's layer was live in both. The lump of *change* sits in the frame after the change (the sum of that frame's gap, 5.7
ms mean in airports; in the picnic round 1 alone, 12.1 ms). The *noMip* toggle re-ran `texStorage2D`: it reallocated the
texture, so it is not a clean test of the mipmaps.

**Decision.** By the rule set before the run: fix1, paint now and send the next frame (airports 1.4 ms and no missed round
against 8.1 and 7 of 8; the early upload does no better than today, 9.2). Mesh upload alone, the layer alone, the paint alone
and the mipmaps are all cheap, so fix3 is not needed. Built as networks-v401 (part 126 measures it).

**Reading.**
- Only drawing and uploading in one frame is costly, and in airports (120 Hz) it is the whole of the lump.
- Caveat: the paused picnic did not reproduce the lump: *change* missed one round in eight (12.1 ms), the other seven near the
  no-work round. The control therefore supports the fix by airports alone; the picnic neither shows nor rules it out.
- The real changes (part 124: airports +8.4 to 10.1 over two frames, picnic +10.6 to 13.2) are larger than the paused ones for
  the picnic: a playing story holds more at the change than the control forces.

**Untested.** Everything worn; the GPU side (no GPU timer on the Quest); how the card looks sent a frame late; chapter changes
of a playing story (part 126).

## 124. The chapter card's paint timed on q3x (networks-v400, picnic and airports, AR): the paint is not the long frame (the Cloud Forest test scene, plan row CF)

**Why.** Part 123's strips lost: they halved the bytes uploaded at a chapter change and the long frame stayed, so the whole
paint of the 1024 x 1200 card was the next suspect, untimed on the headset. The owner, 21 December about 12:10 UTC by dialog,
*Time the panel draw*: one Sonnet measuring agent times the whole paint, the upload and the chapter frame on q3x in the
picnic and airports (bench script steps and a trace, no code change), then a fix is proposed.

**When and what ran.** q3x, networks-v400 (the default back to `engine.strips` 0), three.js r187, AR, Sharp text on (the
layer), the picnic at 90 Hz and airports at 120 Hz, 21 December about 12:10 to 12:25 UTC; the measuring agent 0.20M tokens
(196k, 54 tool uses, 17 minutes), about 14 jobs against about eight planned, because of its slip (below). The numbers here are
the ones the checks recomputed from the raw readouts.

| job | what it did |
|---|---|
| `20261221-121025-m58l` | probe: what a script step can reach |
| `20261221-121227-3n1t` | forced paints of the picnic's cards (script `A.js`) |
| `20261221-121233-27br` | airports chapter times |
| `20261221-121458-1jlf` | frame recorder; its first step valid, the second invalid |
| `-121500-kqow`, `-121625-vsuw`, `-121627-q7yv`, `-121829-3umz`, trace `-121839-18jc` | invalid frame data (below) |
| `20261221-122212-olr3` | picnic frames across four chapter changes, valid |
| `20261221-122214-v7qt` | airports frames across four chapter changes, valid |
| `20261221-122404-e43w`, trace `-122413-roci` | picnic across the third chapter's start, 10 s, with a trace |

**The paint in the real change** (ms; first run / repeat; `olr3` picnic, `v7qt` airports; the paint is the JS call time of
`panelPaint`, the upload column is the main card's `texSubImage2D` call with its mipmap; the foot's upload reached 0.7 ms once
in the picnic and is not in the column).

| story | chapter change | paint main | foot paint | upload call | frame gaps around it (median) |
|---|---|---:|---:|---:|---|
| picnic | here to close (16 s) | 1.6 / 0.6 | 0.5 / 0.3 | 0.3 / 0.2 | 15.8 + 19.4, and 13.8 + 19.0 (11.0) |
| picnic | close to made (32 s) | 1.9 / 0.8 | 0.3 / 0.5 | 0.2 / 0.2 | 15.3 + 19.7, and 13.9 + 10.4 (11.0) |
| airports | title to nodes (16.8 s) | 1.8 / 0.8 | 0.2 / 0.2 | 0.3 / 0.1 | 12.2 + 14.7, and 10.8 + 15.6 (8.4) |
| airports | nodes to edges (38.8 s) | 2.3 / 0.9 | 0.3 / 0.2 | 0.1 / 0.3 | 12.2 + 13.0, and 11.4 + 14.7 (8.4) |

Excess over two frames (the pair of gaps minus twice the median): picnic +13.2, +10.6, +13.0, +2.1 (in the table's order: each change's first run, then its repeat); airports +10.1, +9.6, +8.4, +9.1. Over three
frames, because a late frame is followed by a short one: picnic +9.9, +9.5, +12.4, +0.5; airports +7.2, +7.4, +6.7, +7.5.
The render's JS at the change frame is 1.6 to 2.3 ms in the picnic (median 0.8) and 1.2 to 1.5 in airports (median 0.6). The
two Sharp-text copies cost 0 to 0.1 ms of JS each. Whole change in JS: about 3 to 5 ms in the picnic, 2.5 to 4.5 in airports.

**The forced paints** (`3n1t`, the picnic paused at each card; ms, median / worst; cold means the text memo and the font cache
emptied first, 3 samples; warm 10; the foot 2 cold and 6 warm).

| card (story time) | main cold | main warm | foot warm | main upload call |
|---|---:|---:|---:|---:|
| 1 s | 1.3 / 1.3 | 0.5 / 1.1 | 0.4 / 0.5 | 0.2 / 0.3 |
| 15 s | 0.9 / 1.0 | 0.4 / 0.7 | 0.3 / 0.5 | 0.3 / 0.7 |
| 17 s | 0.8 / 0.8 | 0.4 / 0.8 | 0.2 / 0.3 | 0.2 / 0.3 |
| 31 s | 0.8 / 0.9 | 0.4 / 0.6 | 0.2 / 0.4 | 0.2 / 0.3 |
| 33 s | 0.9 / 1.2 | 0.6 / 0.8 | 0.2 / 0.2 | 0.2 / 0.2 |
| 47 s | 0.9 / 1.0 | 0.4 / 0.7 | 0.2 / 0.3 | 0.2 / 0.3 |

The foot cold 0.3 to 0.5 ms; a whole warm `panelTick` paint 0.6 to 0.7 ms and its upload 0.3 to 0.4; `gl.finish()` 0 to 0.2 ms.
Airports' forced paints were not run.

**What the numbers include and do not.** The paint and upload times are the JS call times. Chrome records canvas draw commands
and rasterises them later in its GPU process, and the copy and the mipmaps of 1.2 megapixels run on the GPU asynchronously: none
of that is in them. The frame gaps come from a second `requestAnimationFrame` callback on the XR session, which runs after the
story's own work, so the gap that ends at the paint frame includes that frame's own JS (about 3 to 5 ms in the picnic, 2.3 to 4
in airports) and the excess outside the JS sits mostly in the gap after it (gap-after-only excess, in the table's order: picnic +8.4, +7.9, +8.7,
-0.6; airports +6.3, +7.2, +4.6, +6.3). So about 60 to 70 % of the excess is outside the page's JS, not all of it. The wrappers
may add a little to the frames.

**The measuring agent's slip.** Its first frame recorder put the renderer's `render` back with `delete`; in r187 `render` is an
own property of the renderer, so the restore removed it and the page drew no scene (the error log: "GL.renderer.render is not
a function" 901 times in `3umz`). The checks confirmed these invalid by their render median of 0.1 ms (against 0.8 in the
picnic and 0.6 in airports in the valid runs): `kqow`, `vsuw`, `q7yv`, `3umz` with its trace `18jc`, and the second step of
`1jlf`. Their panel-call times are fine; their frame gaps and the trace are not. The agent reloaded the page (`send reload`),
restored with `rr.render = original` and redid the measurements as `olr3` and `v7qt`; the tables use only valid runs. (The
original recorder was overwritten, so the `delete` is the agent's account, consistent with the evidence.)

**The invalid runs as a by-product (no scene drawn, the panel still painted and uploaded; from the checks).** Excess over two
frames at the same four changes (in time order): picnic (`vsuw`, median 11.2) +1.1, -2.5, -1.4, -0.6, so none; airports (`q7yv`, median 8.4)
+6.4, +6.7, +7.7, +2.1, against +8.4 to +10.1 with the scene. So the scene adds about 10 to 13 ms in the picnic and about 2 to 3
in airports: in the picnic the panel's work alone gives nothing, in airports three of four changes keep 6 to 8 ms of it. Not a clean control:
the render threw inside the story's frame (so anything after it was skipped) and the frame is much cheaper on the GPU; and the
valid changes did two whole-card uploads about 1 ms apart where the invalid ones did one. Also in `vsuw` (step 3, no chapter
change): four frames of 19.0 to 20.2 ms after a card upload (two after a foot-only 1024 x 176 upload, two after a whole-card
one), so an upload frame alone can give a 19 ms frame there; no valid run has a foot-only upload frame.

**The trace** (`20261221-122413-roci`, of `e43w`: the picnic across the third chapter's start, 10 s, 90 Hz; the measured
stretch mean 11.14 ms, p95 12.18, worst 22.3, 2 missed; a whole-10-s aggregate, so it cannot place one frame, and no control
trace without a change was run). The page's main thread 50.1 % busy, script 2.3 ms a frame (p95 3); its self time mostly
`ScopedBlockingCallWithBaseSyncPrimitives` 1966 ms (of it 1614 ms the GPU fence handle and 351 ms `SubmitLayers` waiting on the
GPU, so about 82 % is waiting on the GPU fence), `FunctionCall` 1809 ms, `UpdatePresentationFrameState` 126 ms, `OnFrame` 121 ms,
`SubmitLayers` 85 ms. The GPU process's main thread 12.8 % busy: 45 canvas rasters in 10 s (`DoEndRasterCHROMIUM::Flush` 9.1 ms,
`DoBeginRaster` 5.2, deserialising 3.9; about 0.4 ms each) and `DoCopySubTextureCHROMIUM` 3.9 ms over about 42 runs (the count partly cut off in the readout). That is the
command thread's CPU, not the GPU's own time. The headset's VrApi GPU busy was 65 %, little room to absorb a lump.

**Reading.**
- The paint's JS (0.3 to 2.4 ms) is not the long frame, against an 8.3 ms frame at 120 Hz and 11.1 ms at 90 Hz.
- The excess at a change is real in the valid runs and mostly outside the page's JS; the likely place is GPU or compositor
  work in the change frame and the next (the canvas raster, the whole-card copy with its mipmaps, the Sharp layer's copy). Which
  of them is largest is not measured: the Quest has no GPU timer.
- Reading A (the excess is the panel's GPU work, not the chapter's scene change): **open**. For: in airports three of four changes keep 6 to 8 ms of the excess without the scene; an upload frame alone gave 19 ms frames
  in `vsuw`. Against: in the picnic the no-scene runs show no excess at the same changes, the panel work was not identical, ordinary
  whole-card uploads away from a change (about 8 to 10 in 5 s) mostly gave no excess in the valid runs (19 ms frames after
  3 of about 25 in one stretch of `olr3`), and a 34.1 ms frame in `v7qt` (step 5) came with no panel event in the 40 ms before it. A fair reading: the panel upload can cost a frame, in the
  picnic scene and panel together cost more, and the data cannot say whose share is whose.
- Reading B (the 36 to 44 ms frames of parts 120 to 123 belong to the seek and settle moment, not the chapter change):
  **open, leaning against for the whole runs**. The agent's 26.4 and 34.1 ms frames were not 0.4 to 0.7 s after a seek: they
  were that long after its script started, about 2.7 to 4 s after the seek (and the 26.4 is from an invalid run). Part 122's
  whole run had a 36 ms frame at chapter 2's start without any mid-run seek; but every A/B stretch of parts 121 to 123 holds
  both a seek and a change, and in `6dkt` only 4 of 16 stretches over the change had a frame over 20 ms, so the long frame is
  intermittent and not tied to the change alone. The 36 to 44 ms frame did not reproduce in any valid run here.
- Not shown: which GPU step is largest; whether new words (new glyphs for Skia) cost more than a repaint of the same card; the
  hidden page's own work at a chapter; a no-change control for the trace.
- The checks' sharper reading of the design: a fade frame (a band copy, a full mipmap chain and a whole layer copy) costs under
  1 ms over baseline, and the home's background card uploads cost nothing measurable, so the mipmaps and the layer's copies
  are cheap; what only the change frame has is the whole raster consumed in the same frame, and three.js's upload placed
  inside the eye render. The v271 bench's home measurement (drawn and uploaded in one frame missed a frame every time; in different
  frames on time) says the same. An estimate, not a measurement.

**What was put to the owner.** Fix ideas, ranked as the design reading ranks them (none built; costs in tokens with review,
fix round and an A/B on q3x):
1. A control measurement first (about 0.15 to 0.2M, one Sonnet agent, two jobs of about 3 minutes; script `C.js` and plans
   `pc-picnic.json`, `pc-airports.json` written and run once against a mock page, not on a headset): in a paused story it forces
   today's card work and each part of it inside the story's own frame (none, change, early, split1, split1noMesh, split3, raster,
   layer, mesh, noMip), eight rounds, and compares with the real changes in the same metric.
2. Paint now, send next frame (engine only, about 8 to 12 lines in the panel code, `engine.split` bench switch, about 0.8M): the
   whole paint stays in frame N, the mesh upload goes with `initTexture` before the render in N+1, Sharp text's copy waits to N+2.
3. No mesh upload while Sharp text's layer covers the card (about 0.3M more with 2, about 0.85M alone; engine and Sharp text's
   part; with a catch-up when the layer stops covering, for Sharp text off, the menu's Story tab mirror, pictures and a failed layer).
4. An upload before the render in the same frame (about 0.6 to 0.75M), only if the control's *early* does as well as *split1*.
5. Pre-painting the next chapter's card in idle frames (the agent's first idea; about 1.0 to 1.1M, 80 to 150 lines), only if 2 leaves
   a measured lump; delaying the layer's copy a frame or two (small gain, free inside 2); skipping or deferring the mipmaps
   (small gain, about 0.2 to 0.4 ms a whole paint).
6. Not to build: a CPU canvas for the cards (`willReadFrequently`, measured worse in the ovary, 83 and 95 missed frames) and a
   worker with an `OffscreenCanvas` (does not touch the GPU lump).

**Untested.** Everything worn: how the card looks and feels, and with Sharp text off after any fix. The GPU side of every job
(no GPU timer on the Quest: every GPU-side millisecond above is an estimate); airports' forced paints; the control; a trace
without a change; the 36 to 44 ms frame's cause.

## 123. The chapter card in strips (networks-v399, `engine.strips` 1 against 0) on q3x: the strips lose by the missed-frame rule (the Cloud Forest test scene, plan row CF)

**Why.** Part 121 traced a long frame at a chapter's start to the engine: at every chapter change every story repaints its
main panel card whole and uploads it (1024 x 1200, with its mipmaps) in one frame. The owner, 21 December about 07:45 UTC by
dialog, *After the fix round*: put the repaint off a frame and send the card in three or four strips, behind a bench switch,
A/B on q3x with the picnic and one other story. Built as networks-v399 (one Opus builder, 0.11M tokens; reviewed by two
Sonnet reviewers and a verifier, 0.33M, five low findings; all five fixed, 0.26M; merge `7b98ea5e`, pushed 11:12 UTC, shell
399, `FORMAT` unchanged): `engine.strips` 1 (the default in v399) puts the chapter's whole paint off a frame, sends the
card in four 1024 x 300 strips a frame apart and makes the mipmaps once after the last; Sharp text's layer copy waits until
the frame after the last strip, the foot's with it; 0 is the old way, byte for byte. The rule for the verdict, stated
before the run (the hover A/B's of 6 December): worse means missed frames up by more than a quarter, or p95 up by
0.5 ms or more.

**When and what ran.** q3x, networks-v399 (it did not reload by itself; one `send reload` at 11:21 UTC brought it), three.js
r187, AR, Sharp text on (the layer), 21 December 11:24 to 11:41 UTC. q3u took v399 by itself and ran its own short run
after it (`20261221-111521-rc3q` to `-111524-cjr7`, six jobs, all done).

| job | what it measured |
|---|---|
| `20261221-112430-6dkt` | A/B `engine.strips` 1 / 0, picnic from t 13 playing across the chapter change at 16 s, 90 Hz, 6 s stretches, no settle, sixteen stretches |
| `20261221-112432-p48e` | the same from t 29 across the change at 32 s, 90 Hz |
| `20261221-112433-r1s8` | the same in airports from t 36 across *edges*, 120 Hz |
| `20261221-112435-q1vr` | the picnic from t 13 again, at 120 Hz |
| `20261221-112437-flr0` | picnic budget with the strips on |
| `20261221-112439-zneq`, `20261221-112441-lzfb` | picnic whole at 90 Hz, strips on |
| `20261221-112442-ybs5` | airports whole at 120 Hz, strips on |

**The A/B rounds** (A strips on, B the old way; each a mean of eight stretches an arm).

| round | missed a second A / B | p95 ms A / B | longest ms A / B | GPU % A / B | the bench's verdict |
|---|---:|---:|---:|---:|---|
| picnic t 13, 90 Hz | 0.19 / 0.02 | 12.05 / 12.06 | 43.8 / 21.4 | 64.9 / 65 | within the spread |
| picnic t 29, 90 Hz | 0 / 0.04 | 11.80 / 11.81 | 13.1 / 21.1 | 65 / 65 | within the spread |
| airports t 36, 120 Hz | 0.75 / 0.25 | 9.17 / 9.12 | 38.8 / 17.1 | 48.6 / 48.5 | within the spread |
| picnic t 13, 120 Hz | 1.08 / 0.98 | 9.57 / 9.51 | 22.6 / 17.9 | 83.4 / 83.6 | within the spread |

Pooled over the four rounds the strips missed 2.02 frames a second against 1.29 (about 57 % more) and had the longest frame
in three of the four; p95 within 0.06 ms; GPU busy the same. No round's difference is outside its arms' spread, but by the
rule stated before the run the strips are worse.

**Budget with the strips on** (`20261221-112437-flr0`): uploads 22.0 MB a run against 39.7 MB at v398 (part 122): 1024 x 300
twelve times (four a chapter), one whole 1024 x 1200 (the first paint), the foot 1024 x 176 four times; 5.5 MB a chapter
against 11 MB. The strips did what they were built to do to the bytes.

**Whole runs with the strips on.** Picnic at 90 Hz: mean 11.12 and 11.11 ms, 0.08 and 0 missed a second, longest 25 and 14 ms,
GPU 65 %, one frame of 25 ms in the first run (chapter 3, t 41 s, 2 missed); at v398 the same runs had one 36 ms frame at
chapter 2's start (part 122). Airports at 120 Hz: mean 8.38 ms, 0.67 missed a second, GPU 77 %, longest 39 ms, 2 over 25 ms;
part 91's baseline on q3x (v374) 8.39 and 8.38 ms, 0.78 and 0.63 missed a second, GPU 76 %.

**What they found.**
- The strips halve the bytes uploaded at a chapter change but do not take the long frames away: frames of 39 and 44 ms came with them on, in airports and the picnic, and missed frames were higher in three rounds of four. By the rule set before the run they lose.
- So the long frame at a chapter's start is not the upload's size. What is left in that frame is the whole paint of the 1024 x 1200 card on the canvas (text, its fonts and measures; 6 to 14 ms headless in the builder's harness), which the strips only move a frame later. It is the next suspect; nobody has timed the paint on the headset yet.
- networks-v400 puts the default back to the old way (`engine.strips` 0); the switch, its code and the smoke case stay for later trials. Its push and the headset's taking it are a step of their own.
- Untested until worn: how a card coming in by strips looks with Sharp text off; comfort.

## 122. The picnic test scene after stage B's fix round, on q3u and then q3x (networks-v398, picnic e796d03b, AR, the Cloud Forest test scene, plan row CF)

**Why.** Stage B's review (part 121) found 32 things, none refuted; one fix round took them all with part 121's numbers
(`wf_5cce47af-fa4`: two Opus builders, the person and generator, the shaders, trees and tests, then an integrator; 0.67M
tokens). It drew the skin after the cloth and hair behind a new switch `picnic.order` (1 new, 0 old), dropped skin hidden in
the wool, moved the park's smooth terms to the vertex stage and ran the park and grass at half precision, cut each grass
blade from five triangles to three (48,000 to 28,800), packed the park's vertices from 64 to 28 bytes, drew the park before
the ground, gave the crowns rounder outlines and finer clumps where they face the seat, sloped the sun gap's cliff, calmed
the tartan's moire, and sculpted the hip's hem, the hand on the shirt, the wool pressed under the body, toes, knees, folds,
hair locks, the shorts' cuffs and the buttons' holes. Merged as `6a12734a`, pushed to `dev` at 08:52 UTC (package
fingerprint `e796d03b`; no new `VERSION`). Headless: 154,958 triangles, 11 draws, 11 programs, 7 textures, `scene.bin`
3.57 MB, load 384 ms in 58 steps, the longest 43 ms.

**q3x out of reach.** Bench mode had switched itself off on both Quest 3s after its twelve hours (about 07:45 UTC).
`send open --to adb` brought q3u back at once. On q3x the adb helper answered `device offline` on and off (09:01 an open
failed with it; its looks went 4 to 7 minutes stale); its page came back at phase *enter* with no session, the helper's look
said *NOT in front: only the system shell*, an `enter` press *did not reach the page*, and two `devshot` jobs sent no
picture (09:05 and 09:26 UTC). It needs a person at the headset (the browser in front, the cable or adb). So q3u, a Quest 3
too, measured the fix round first; its only stage B number of its own is its after-an-update explore job, and its switch
rounds are compared with q3x's stage B only loosely, as a different device. q3x came back at about 10:15 UTC (the owner:
*should be back*), and the same fifteen jobs ran on it from 10:20 to 10:55 UTC: its numbers, below the q3u ones, are the
verdicts by the rule.

**When and what ran.** q3u only, networks-v398, three.js r187, AR, 21 December 08:52 to 09:35 UTC. Job ids are the bench
ids (`bench.mjs show <id>`).

| job | what it measured |
|---|---|
| `20261221-085225-gbdw` | q3u's own after-an-update job (`e796d03b`) |
| `20261221-091125-ieln` | picnic budget (`budget picnic`) |
| `20261221-091127-i4l2`, `20261221-091128-xrm2` | picnic whole at 90 Hz, fixed and near |
| `20261221-091130-7d19`, `20261221-091132-bwkx` | picnic whole at 120 Hz, fixed and near |
| `20261221-091133-db73` | picnic whole at 72 Hz, fixed |
| `20261221-091135-h6e6`, `20261221-091137-1l6r` | picnic null A/B at 90 Hz: t 8 fixed, t 22 near (the pass marks' runs) |
| `20261221-091139-0su2`, `20261221-091140-t0g5`, `20261221-091142-5r0q` | A/B at t 8, fixed, 120 Hz: look, far, grass 1/0 |
| `20261221-091144-rioy` | A/B at t 22, near, 120 Hz: look |
| `20261221-091145-fekt`, `20261221-091147-icb3` | A/B on the new `picnic.order` 1/0 at 120 Hz: t 22 near, t 8 fixed |
| `20261221-091149-bx5h` | seven pictures, 1024 px, left eye (stage A's moments) |

**Whole runs** (q3x's stage B of part 121 in brackets: another device).

| run | mean ms | missed a second | longest ms | GPU % | over 25 ms |
|---|---:|---:|---:|---:|---:|
| 90 Hz fixed `20261221-091127-i4l2` | 11.11 | 0 (0.05) | 14 (23) | 66 (66) | 0 (0) |
| 90 Hz near `20261221-091128-xrm2` | 11.11 | 0 (0.09) | 13 (20) | 66 (67) | 0 (0) |
| 120 Hz fixed `20261221-091130-7d19` | 8.37 | 0.55 (1.05) | 17 (17) | 83 (84) | 0 |
| 120 Hz near `20261221-091132-bwkx` | 8.34 | 0.14 (0.82) | 18 (17) | 84 (83) | 0 |
| 72 Hz fixed `20261221-091133-db73` | 13.89 | 0 (0) | 17 (18) | 52 (52) | 0 |

The weakest chapter is chapter 1 (4 s on, the sets' fade-in) in every run: at 120 Hz 1 and 0.33 missed a second.

**Null rounds at 90 Hz.** `20261221-091135-h6e6` (t 8 fixed): GPU 66.2 / 66 %, mean 11.11 / 11.11 ms, p95 11.75 / 11.91 ms,
missed 0 / 0 a second, longest 13.5 / 16.3 ms. `20261221-091137-1l6r` (t 22 near): GPU 66 / 66 %, p95 11.75 / 11.73 ms,
missed 0.03 / 0 a second, longest 19.6 / 13.4 ms.

**Budget.** `20261221-091125-ieln`: chapters 2, 3 and explore draw 13 calls and 154.4k triangles an eye (stage B 157.9k on
q3x). Uploads 39.7 MB, all panel canvases: 1024 x 1200 seven times (33.6 MB), 1024 x 176 eight times (5.6 MB), 1024 x 128
once; 11 MB in each of chapters 2, 3 and explore. The engine's whole-card upload at a chapter change (part 121) is being
built away as the owner chose, behind the switch `engine.strips`.

**The A/B switch rounds** (120 Hz; GPU busy saved by switching the feature off; 1 % is about 0.083 ms at 120 Hz; q3x's stage B
in brackets, another device).

| switch | job | GPU busy difference | rough ms | triangles off | stage B (q3x) |
|---|---|---:|---:|---|---:|
| look full / plain, t 8 fixed | `20261221-091139-0su2` | 4.4 % | 0.37 | | 7 % |
| far 1 / 0, t 8 fixed | `20261221-091140-t0g5` | 7.8 % | 0.65 | 118.0k, 1 call fewer | 10.3 % |
| grass 1 / 0, t 8 fixed | `20261221-091142-5r0q` | 2.2 % | 0.18 | 125.6k | 4 % |
| look full / plain, t 22 near | `20261221-091144-rioy` | 6.0 % | 0.50 | | 6.5 % |
| order 1 / 0, t 22 near | `20261221-091145-fekt` | -0.6 % (the old order a little less busy) | about 0 | | new |
| order 1 / 0, t 8 fixed | `20261221-091147-icb3` | +0.5 % (the new order a little less busy) | about 0 | | new |

The skin drawn after the cloth and hair saves nothing that this headset can see (the review had guessed 0.3 to 0.6 ms):
the two rounds disagree in sign within the noise. It is harmless and stays on.

The headsets' own after-an-update jobs on q3u: stage B (`20261221-070922-rbkn`) explore 1200 frames, mean 8.36 ms, p95 9.24
ms, 3 missed, worst 22 ms; now (`20261221-085225-gbdw`) 1203 frames, mean 8.33 ms, p95 9.36 ms, 0 missed, worst 10.1 ms;
its first open of `e796d03b` (cold) load 1453 ms, build 833 ms; the whole runs' opens load 843 ms, build 408 ms.

One single long frame: 32.6 ms in the near look round's plain arm at 120 Hz (stretch 3); none over 20 ms at 90 Hz.

**On q3x** (10:20 to 10:55 UTC; the same jobs in the same order: `20261221-102015-slw6` budget, `-102016-se85` and
`-102018-8hck` whole at 90 Hz fixed and near, `-102020-8zk9` and `-102022-m6kn` at 120 Hz, `-102023-779u` at 72 Hz,
`-102025-kfm3` and `-102027-3nlm` the null rounds at 90 Hz, `-102028-annp`, `-102030-my2e`, `-102032-pyrk`, `-102034-k0wp`
look, far, grass and look near, `-102035-muyn` and `-102037-mviw` the order rounds, `-102039-hv07` the pictures). Stage B on
q3x (part 121) in brackets: the same device.

| run | mean ms | missed a second | longest ms | GPU % | over 25 ms |
|---|---:|---:|---:|---:|---:|
| 90 Hz fixed `20261221-102016-se85` | 11.12 | 0.14 (0.05) | **36** (23) | 65 (66) | **1** (0) |
| 90 Hz near `20261221-102018-8hck` | 11.11 | 0 (0.09) | 14 (20) | 65 (67) | 0 (0) |
| 120 Hz fixed `20261221-102020-8zk9` | 8.39 | 0.77 (1.05) | 17 (17) | 83 (84) | 0 |
| 120 Hz near `20261221-102022-m6kn` | 8.35 | 0.27 (0.82) | 17 (17) | 83 (83) | 0 |
| 72 Hz fixed `20261221-102023-779u` | 13.89 | 0 (0) | 15 (18) | 50 (52) | 0 |

The 36 ms frame came in chapter 2 of the fixed 90 Hz run, at its start (18 s on: 3 missed in that slice): the chapter
change, where the engine repaints and uploads the whole panel card in one frame (part 121). Null rounds at 90 Hz:
`20261221-102025-kfm3` (t 8 fixed) GPU 64.7 / 64.6 %, p95 11.95 / 11.99 ms, missed 0 / 0.13 a second, longest 14.5 / **47.1** ms
(one frame in a still stretch, cause unknown, as stage B's 54 and 56 ms frames); `20261221-102027-3nlm` (t 22 near) GPU 64.7 /
64.5 %, p95 11.93 / 11.89 ms, 0 missed, longest 16 / 13.3 ms. Budget `20261221-102015-slw6`: 13 calls and 154.4k triangles an
eye, uploads 39.7 MB as on q3u. The first open of `e796d03b` (`20261221-102016-se85`, after the page came back) load 1671 ms,
build 835 ms (stage B's first open 449 ms: the fix round cut the load jobs into more, shorter calls, each waiting for a frame).

| switch (120 Hz) | job | GPU busy difference | rough ms | stage B (q3x) |
|---|---|---:|---:|---:|
| look full / plain, t 8 fixed | `20261221-102028-annp` | 5.2 % | 0.43 | 7 % (0.58) |
| far 1 / 0, t 8 fixed | `20261221-102030-my2e` | 9.0 % | 0.75 | 10.3 % (0.86) |
| grass 1 / 0, t 8 fixed | `20261221-102032-pyrk` | 3.0 % | 0.25 | 4 % (0.33) |
| look full / plain, t 22 near | `20261221-102034-k0wp` | 6.2 % | 0.52 | 6.5 % (0.54) |
| order 1 / 0, t 22 near | `20261221-102035-muyn` | +0.6 % (the new order a little less busy) | about 0 | new |
| order 1 / 0, t 8 fixed | `20261221-102037-mviw` | 0 % | 0 | new |

Single long frames at 120 Hz: 24 to 37 ms, one in each of five rounds' stretches, in either arm.

**The pass marks on q3x** (design, section 5; the verdicts).

| test | result | met |
|---|---|---|
| 90 Hz, fixed view, two runs: at most 4 missed in 900, p95 at most 12.1 ms, GPU at most 90 % | `20261221-102025-kfm3`: 0 and 0.13 a second, p95 11.95 and 11.99 ms, GPU 65 % | met (one 47 ms frame) |
| 90 Hz, near view: at most 10 missed in 900 | `20261221-102027-3nlm` 0 and 0; `20261221-102018-8hck` 0 | met |
| Whole run at 90 Hz: no frame over 25 ms after the first 2 s | `20261221-102016-se85` 36 ms at the start of chapter 2; `20261221-102018-8hck` 14 ms | **not met by one frame** (the chapter change; stage B's two runs met it) |
| Full look minus plain at most 1.0 ms fixed, 1.5 ms near | about 0.43 ms fixed, 0.52 ms near | met |
| Each feature at most 5 % GPU at 90 Hz (about 0.55 ms) | far park 9 % at 120 Hz, about 0.75 ms; grass 0.25 ms | **far park not met** (by about 0.2 ms); grass met |
| Build at most 1.0 s | 835 ms on the first open | met (closer than stage B's 449 ms) |
| Look and worn checks | the owner's, from the sheets and then worn | untested |

The pictures (`20261221-102039-hv07`) show the same as q3u's.

**The pass marks** (design, section 5; on q3u).

| test | result | met |
|---|---|---|
| 90 Hz, fixed view, two runs: at most 4 missed in 900, p95 at most 12.1 ms, GPU at most 90 % | `20261221-091135-h6e6`: 0 and 0 a second, p95 11.75 and 11.91 ms, GPU 66 % | met |
| 90 Hz, near view: at most 10 missed in 900 | `20261221-091137-1l6r` 0.03 and 0 a second; `20261221-091128-xrm2` 0 | met |
| Whole run at 90 Hz: no frame over 25 ms after the first 2 s | longest 14 and 13 ms | met |
| Full look minus plain at most 1.0 ms fixed, 1.5 ms near | about 0.37 ms fixed, 0.50 ms near | met |
| Each feature at most 5 % GPU at 90 Hz (about 0.55 ms) | far park 7.8 % at 120 Hz, about 0.65 ms; grass 0.18 ms | **far park not met** (by about 0.1 ms, on q3u); grass met |
| Build at most 1.0 s | 408 ms warm, 833 ms on the first open after the update | met |
| Look and worn checks | the owner's, from the sheets and then worn | untested |

**The pictures** (`20261221-091149-bx5h`; t 8, 22 and 41 fixed, t 8 and 22 near, explore's Look tab near, t 8 inside). In AR
the left hand rests on the shirt, the shirt's folds read, the trees and the tree line stand against the room as at stage B;
the "inside" view puts the camera in a leg (the bench's view, not a fault).

**What they found.**
- On q3x the fix round lowers the scene's whole GPU load a little: 65 % against 66 to 67 % at 90 Hz, 50 % against 52 % at 72 Hz, 83 % at 120 Hz as before, with fewer missed frames there (0.27 to 0.77 a second against 0.82 to 1.05). q3u gives the same picture (66 %, 83 to 84 %, 52 %).
- Each feature costs less: on q3x the far park 9 % at 120 Hz (about 0.75 ms, against 0.86), the grass 3 % (0.25 ms, with 40 % fewer blade triangles), the look's extras 5.2 % fixed and 6.2 % near; q3u reads 7.8, 2.2, 4.4 and 6 %. The far park is still over its 0.55 ms mark, by about 0.2 ms on q3x.
- The 90 Hz marks hold but for one: a 36 ms frame at a chapter's start in one of the two whole runs. That is the engine's whole-card panel upload at a chapter change (part 121), which the next release, networks-v399, puts into strips behind the switch `engine.strips`; its A/B on q3x follows.
- The new draw order of the skin saves nothing measurable on either headset; it is harmless and stays on.
- The first open after the update builds in about 835 ms on both headsets (stage B about 440 ms): more, shorter load calls, each waiting for a frame; still under the 1.0 s mark.
- q3x was out of reach for about an hour and a half (bench mode off at twelve hours, then its cable link dropping); the owner brought it back.
- Untested until worn: stereo, glints, shimmer (the hair's locks, the button holes, the tartan's far edge, the finer tree line), mediump banding in the grass and park, the wool under the hand and heels, the trees against the real room, comfort.

## 121. The picnic test scene, stage B (the fine person and the trees), on q3x at 90 Hz (networks-v398, picnic e855f0d8, AR, the Cloud Forest test scene, plan row CF)

**Why.** The owner chose stage B on 21 December (about 05:50 UTC, by dialog): build it now; it may spend the headroom and settle
at 90 Hz; and give the near and far trees real shape and light, keeping the whole park in AR. Two builders made it in
parallel (the person sculpted by the offline generator: face, ears, hands with nails, feet with toes, clothes' folds, placket and
buttons, the hair's flow, painted tint and roughness; the trees: near trunks with root flare and limbs, crowns of lumpy leaf
clumps, a three-row tree line, sway), and an integrator merged them, trimming the generator's skin, cloth and blanket budgets
to stay under 160k triangles (commit `09be8d05`, package fingerprint `e855f0d8`). No new `VERSION`: the page was
networks-v398 throughout. The pass marks are design section 5's at 90 Hz.

**When and what ran.** q3x only, networks-v398, three.js r187, AR, the headset lying on a table, 21 December 07:10 to 07:45 UTC.
Job ids are the bench ids (`bench.mjs show <id>`).

| job | what it measured |
|---|---|
| `20261221-070918-786h`, `20261221-070922-rbkn` | the headsets' own after-an-update jobs on q3x and q3u (`e855f0d8`) |
| `20261221-071008-nyv4` | picnic budget (`budget picnic`) |
| `20261221-071010-way7`, `20261221-071011-asf8` | picnic whole at 90 Hz, fixed and near |
| `20261221-071013-974f`, `20261221-071015-dc42` | picnic whole at 120 Hz, fixed and near |
| `20261221-071017-o1i6` | picnic whole at 72 Hz, fixed |
| `20261221-071019-22c9`, `20261221-071021-dnph` | picnic null A/B at 90 Hz: t 8 fixed, t 22 near (the pass marks' runs) |
| `20261221-071022-p62i`, `20261221-071024-tzxo`, `20261221-071026-0yct` | A/B at t 8, fixed, 120 Hz: look, far, grass 1/0 |
| `20261221-071028-i4xe` | A/B at t 22, near, 120 Hz: look |
| `20261221-071029-rx0k` | seven pictures, 1024 px, left eye (stage A's moments) |

**Whole runs** (stage A's run of part 120 in brackets).

| run | mean ms | missed a second | longest ms | GPU % | over 25 ms |
|---|---:|---:|---:|---:|---:|
| 90 Hz fixed `20261221-071010-way7` | 11.12 | 0.05 (0.27) | 23 (38) | 66 (59 to 60) | 0 (1) |
| 90 Hz near `20261221-071011-asf8` | 11.12 | 0.09 (0 and 0.27) | 20 (40) | 67 (59 to 61) | 0 (1) |
| 120 Hz fixed `20261221-071013-974f` | 8.40 | 1.05 (0.67 to 0.73) | 17 | 84 (78) | 0 |
| 120 Hz near `20261221-071015-dc42` | 8.39 | 0.82 (0.43) | 17 | 83 (79) | 0 |
| 72 Hz fixed `20261221-071017-o1i6` | 13.89 | 0 (0) | 18 | 52 (47) | 0 |

At 120 Hz the weakest chapter is chapter 1 (4 s on, the sets' fade-in): 1.33 to 1.5 missed a second, 7 missed at t 4 s.
At 90 Hz the weakest are chapter 1 (0.17 a second) and chapter 2 near (18 s on, 0.33 a second).

**Null rounds at 90 Hz.** `20261221-071019-22c9` (t 8 fixed): GPU 66 / 66 %, mean 11.11 / 11.12 ms, p95 11.89 / 11.84 ms, missed
0 / 0.03 a second. `20261221-071021-dnph` (t 22 near): GPU 67 / 67 %, p95 11.59 / 11.55 ms, missed 0 / 0.03 a second.

**Budget.** `20261221-071008-nyv4`: chapters 2, 3 and explore draw 13 calls and 157.9k triangles an eye (stage A 128.3k).
Uploads 44.0 MB (stage A 28.7 MB), all panel canvases: 1024 x 1200 eight times (38.4 MB) and 1024 x 176 eight times (5.6 MB),
11 MB in each chapter. The cause, found headless by the trees builder in picnic and in `hello` alike: the engine's
`tools/engine/e6_panels.js` puts the chapter's key in the whole-repaint part of the panel's signature (`sigMain`, `sigFoot`),
so every chapter change in every story repaints and uploads the whole card and its foot in one frame.

**The A/B switch rounds** (120 Hz; GPU busy saved by switching the feature off; 1 % is about 0.083 ms at 120 Hz).

| switch | job | GPU busy difference | rough ms | triangles | stage A |
|---|---|---:|---:|---|---:|
| look full / plain, t 8 fixed | `20261221-071022-p62i` | 7 % | 0.58 | | 5 % |
| far 1 / 0, t 8 fixed | `20261221-071024-tzxo` | 10.3 % | 0.86 | 135.9k, 1 call fewer | 6 % |
| grass 1 / 0, t 8 fixed | `20261221-071026-0yct` | 4 % | 0.33 | 109.9k | 4 % |
| look full / plain, t 22 near | `20261221-071028-i4xe` | 6.5 % | 0.54 | | 6.8 % |

The headsets' own after-an-update jobs: q3x (`20261221-070918-786h`) load 1916 ms, build 449 ms, explore 1203 frames, mean 8.33 ms, p95 9.15 ms, 0 missed; q3u (`20261221-070922-rbkn`) load 1053 ms, build 425 ms, explore 1200 frames, mean 8.36 ms, p95 9.24 ms, 3 missed, worst 22 ms.

Two single long frames in the 120 Hz rounds: 56 ms in the grass round's arm with grass on, 54 ms in the near look round's
plain arm; cause unknown, none in the 90 Hz runs.

**The pass marks** (design, section 5).

| test | result | met |
|---|---|---|
| 90 Hz, fixed view, two runs: at most 4 missed in 900, p95 at most 12.1 ms, GPU at most 90 % | `20261221-071019-22c9`: 0 and 0.03 a second, p95 11.89 and 11.84 ms, GPU 66 % | met |
| 90 Hz, near view: at most 10 missed in 900 | `20261221-071021-dnph` 0 and 0.03 a second; `20261221-071011-asf8` 0.09 a second | met |
| Whole run at 90 Hz: no frame over 25 ms after the first 2 s | `20261221-071010-way7` longest 23 ms, `20261221-071011-asf8` 20 ms | met (stage A's 40 ms frame did not come) |
| Full look minus plain at most 1.0 ms fixed, 1.5 ms near | about 0.58 ms fixed, 0.54 ms near | met |
| Each feature at most 5 % GPU at 90 Hz (about 0.55 ms) | far park 10.3 % at 120 Hz, about 0.86 ms; grass 0.33 ms | **far park not met** (by about 0.3 ms); grass met |
| Build on q3x at most 1.0 s | `20261221-070918-786h` (the headset's own after-an-update job, the first open of `e855f0d8`): load 1916 ms, build 449 ms | met |
| Look and worn checks | the owner's, from the sheet and then worn | untested |

**The pictures** (`20261221-071029-rx0k`; t 8, 22 and 41 fixed, t 8 and 22 near, explore's Look tab near, t 8 inside). In AR
the near trees now read as trees: trunks, lit lumpy crowns with dark cores, against the room; the tree line is green and
shaped, no longer flat grey. The face reads with its sunglasses, nose and lips; the hands lie on the belly and the wool. The
"inside" view puts the camera in the basket and the legs (the bench's view, not a fault).

**What they found.**
- Stage B passes the 90 Hz marks the owner allowed: GPU 66 to 67 %, 0.05 to 0.09 missed a second, p95 under 11.9 ms, no frame over 25 ms.
- It costs about 7 % more GPU than stage A at every rate (157.9k triangles against 128.3k, heavier skin and park shaders); 120 Hz now misses about one frame a second, so the scene settles at 90 Hz, as allowed.
- The far park is the one feature over its mark: 10.3 % at 120 Hz (about 0.86 ms) against 6 % in stage A; the fix round's shader work is aimed at it.
- The look's extras stay about where they were (7 % fixed, 6.5 % near); the grass is unchanged (4 %).
- The panel's whole-card upload at each chapter change is the engine's, every story's; it waits for the owner.
- A review of stage B (three reviewers, each checked by a verifier) found 32 things, none refuted; one fix round takes them all with these numbers.
- Untested until worn: stereo, glints, shimmer on the fine forms (nails, the glasses' rims, the hairline, the tartan, the clump edges), the trees against the real room, the sway's comfort, whether the face reads as a person life size.

## 120. The picnic test scene, stage A, against the old story's picnic moment on q3x (networks-v398, picnic 13509196 and 164bc425, AR, the Cloud Forest test scene, plan row CF)

**Why.** Plan row CF asked whether one scene of ours can reach the Cloud Forest vivarium's fidelity in a headset. The test
scene is *On the blanket* (key `picnic`, Experiments; design `docs/history/cloud-forest-picnic-design-2026-12-20.md`), and
stage A is the person roughly sculpted at full triangle count, measured on q3x against `dive`'s picnic moment before the fine
face (design, section 5, "Measurement plan on q3x"). Two builders made it: package fingerprint `13509196` (commit `750030a8`,
the scene with the starter's placeholder timeline) and `164bc425` (commit `a4e2eb88`, the finished 48 s timeline). No new
`VERSION`: the page was networks-v398 throughout. The routine bench plans skip `picnic`.

**When and what ran.** q3x only (the page the bench had open), networks-v398, three.js r187, AR, the headset lying on a table.
Baseline (`dive`'s picnic moment): 20 December 23:16 to 21 December 00:40 UTC; `picnic` at `13509196`: 00:36 to 01:10 UTC;
`picnic` at `164bc425`: 01:14 to 01:19 UTC. Job ids are the bench ids (`bench.mjs show <id>`). Details of the dive
baseline: the first run's notes (the dive's 90 Hz round `20261220-231643-v3yf` was queued late, with `20261221-003654-ar5u`, the second round).

| job | what it measured |
|---|---|
| `20261220-231630-j24n` | dive whole (the baseline) |
| `20261220-231640-2mch`, `20261220-231642-7y89`, `20261220-231759-5188`, `20261220-231643-v3yf`, `20261221-003654-ar5u`, `20261220-231758-jt1h` | dive null A/B at t 69.5 and 71.7 (the noise floor and the old moment's cost) |
| `20261221-003641-uwba` | picnic budget (`budget picnic`) |
| `20261221-003642-38ze`, `20261221-003644-l6z1`, `20261221-003646-grh6` | picnic whole, fixed view, 120, 90 and 72 Hz (`13509196`) |
| `20261221-003647-xczp`, `20261221-003649-qj55`, `20261221-003650-8ngm`, `20261221-003652-fp5w` | picnic whole, near at 120, 90, 72 Hz, and inside at 72 Hz |
| `20261221-003655-7ik7`, `20261221-003657-t1l2`, `20261221-003659-b75w`, `20261221-003700-lu5o`, `20261221-003702-kecj`, `20261221-003703-1o7r`, `20261221-003705-ibz0`, `20261221-003707-0jcp` | A/B at t 8, fixed, 120 Hz: look, glint, tone, ao, sss, grass 1/0.5, grass 1/0, far |
| `20261221-003710-7ywb`, `20261221-003711-re5k` | A/B near, 120 Hz: look, detail |
| `20261221-003708-y3hf` | picnic null A/B at 90 Hz (the pass marks' two runs) |
| `20261221-011337-e48j` | the headsets' own after-an-update job (`164bc425`) |
| `20261221-011420-txuq`, `20261221-011422-d1u0` | picnic whole at `164bc425`: 120 Hz fixed, 90 Hz near |
| `20261221-011423-9xpq` | ten pictures, 1024 px, left eye |

**The baseline: dive at its picnic moment** (networks-v398).

| run | mean ms | p95 ms | missed a second | GPU % | draws and triangles an eye |
|---|---:|---:|---:|---:|---|
| whole dive `20261220-231630-j24n` (109 s measured) | 9.41 | | 6.1 | 91 | weakest chapter 6 (107 s on): 12.24 ms, 29.8 missed a second, GPU 96 %; 1 frame over 25 ms |
| t 69.5 fixed, 120 Hz `20261220-231640-2mch` | 8.36 | 9.48 / 9.22 | 0.3 / 0.05 | 83.8 / 83.3 | 19 calls, 47.2k |
| t 69.5 near, 120 Hz `20261220-231642-7y89` | | 9.42 / 9.3 | 0.28 / 0.2 | 82.5 | 17 calls, 45.3k |
| t 71.7 fixed, 120 Hz `20261220-231759-5188` | | 9.42 / 9.19 | 0.1 / 0.25 | 85.0 | 19 calls, 47k |
| t 69.5 fixed, 90 Hz `20261220-231643-v3yf`, `20261221-003654-ar5u` | 11.11 | 11.75 / 11.7 | 0.03 / 0.08 | 85.3 / 85.1 | |
| t 69.5 fixed, 72 Hz `20261220-231758-jt1h` | 13.9 | 14.37 | 0.07 / 0 | 69.4 | 19 calls, 47.2k |

Dive opens on q3x with load 3421 ms and build 2894 ms. In dive's moment the person is a speck in a wide park (Ferris wheel,
striped lawn); picnic's person fills the view life size.

**Picnic, whole runs** (`13509196` unless said; fixed view unless said).

| run | mean ms | missed a second | longest ms | GPU % | over 25 ms |
|---|---:|---:|---:|---:|---:|
| 120 Hz `20261221-003642-38ze` | 8.38 | 0.67 | 17 | 78 | 0 |
| 90 Hz `20261221-003644-l6z1` | 11.13 | 0.27 | 38 | 59 to 60 | 1 (38 ms) |
| 72 Hz `20261221-003646-grh6` | 13.89 | 0 | | 47 | 0 |
| near 120 Hz `20261221-003647-xczp` | 8.35 | 0.43 | | 79 | |
| near 90 Hz `20261221-003649-qj55` | 11.11 | 0 | | 59 | |
| near 72 Hz `20261221-003650-8ngm` | 13.89 | 0 | | 47 | |
| inside 72 Hz `20261221-003652-fp5w` | 13.89 | 0 | | 45 | |
| `164bc425`, 120 Hz fixed `20261221-011420-txuq` (47 s, 3 chapters) | 8.38 | 0.73 | 17 | 78 | 0 |
| `164bc425`, 90 Hz near `20261221-011422-d1u0` | 11.13 | 0.27 | 40 | 61 | 1 |

In `20261221-011420-txuq` the weakest chapter was chapter 1 (4 s on, the sets' fade-in), 0.83 missed a second; in `20261221-011422-d1u0` chapter 3 (32 s on),
0.6 missed a second, 4 missed at t 32 s. The null A/B at 90 Hz (`20261221-003708-y3hf`): GPU 59.2 / 59.3 %, mean 11.11 ms, p95 11.8 / 11.86 ms,
missed 0.03 / 0.08 a second.

**Budget and build.** `20261221-003641-uwba`: chapter 2 and explore draw 13 calls and 128.3k triangles an eye (the old moment: 17 to 19 calls,
45.3k to 47.2k); uploads 28.7 MB (the panel canvases), against hello 134 MB and dive 139 MB. The first open on q3x was cold:
load 1993 ms, build 676 ms; later opens build in 220 ms. The headsets' own after-an-update job `20261221-011337-e48j` (`164bc425`): load 691 ms,
build 258 ms, explore 1203 frames, mean 8.33 ms, p95 9.26 ms, 0 missed.

**The A/B switch rounds** (t 8, 120 Hz, fixed unless said; GPU busy saved by switching the feature off; 1 % is about 0.083 ms at
120 Hz and about 0.11 ms at 90 Hz).

| switch | job | GPU busy difference | rough ms | triangles |
|---|---|---:|---:|---|
| look full / plain | `20261221-003655-7ik7` | 5 % | 0.42 | |
| glint 1 / 0 | `20261221-003657-t1l2` | 2 % | 0.17 | |
| tone 1 / 0 | `20261221-003659-b75w` | 2.1 % | 0.17 | |
| ao 1 / 0 | `20261221-003700-lu5o` | none | 0 | |
| sss 1 / 0 | `20261221-003702-kecj` | none | 0 | |
| grass 1 / 0.5 | `20261221-003703-1o7r` | 2 % | 0.17 | 104.3k |
| grass 1 / 0 | `20261221-003705-ibz0` | 4 % | 0.33 | 80.3k |
| far 1 / 0 | `20261221-003707-0jcp` | 6 % | 0.5 | 121.5k |
| near: look full / plain | `20261221-003710-7ywb` | 6.8 % | 0.57 | |
| near: detail 1 / 0 | `20261221-003711-re5k` | none | 0 | |

**The pass marks** (design, section 5).

| test | result | met |
|---|---|---|
| 90 Hz, fixed view, two runs: at most 4 missed in 900, p95 at most 12.1 ms, GPU at most 90 % | `20261221-003708-y3hf`: 0.03 and 0.08 a second (under 1 in 900), p95 11.8 and 11.86 ms, GPU 59 % | met |
| 90 Hz, near view: at most 10 missed in 900 | `20261221-003649-qj55` 0 missed a second, `20261221-011422-d1u0` 0.27 a second | met |
| Inside view holds 72 Hz (noted, not a gate) | `20261221-003652-fp5w` 0 missed, GPU 45 % | met |
| Whole run at 90 Hz: no frame over 25 ms after the first 2 s | `20261221-003644-l6z1` (38 ms) and `20261221-011422-d1u0` (40 ms) each had one frame over 25 ms | **not met, by one frame in each run** |
| Build on q3x at most 1.0 s | 676 ms cold, 258 ms and 220 ms later | met |
| Full look minus plain at most 1.0 ms fixed, 1.5 ms near | about 0.42 ms fixed, about 0.57 ms near | met |
| Each feature at most 5 % GPU at 90 Hz (about 0.55 ms); full grass at most 1.2 ms | at 120 Hz: far 6 %, grass 1/0 4 %, the rest 2 % or less; at 90 Hz the same percentages are about 0.11 ms each | far is 6 % at 120 Hz, which is above 5 %, but the 5 % mark is read at 90 Hz and was not measured there: open; grass met |
| Look and worn checks | the owner's, from the sheet and then worn | untested |

The slice rule is about one frame in each of two 90 Hz runs, both of about 40 ms (38 and 40 ms), each at a chapter's start; none at
120 Hz or 72 Hz. The suspect is the panel card's repaint at the chapter change (the budget's uploads: a 1024 x 1200 canvas,
five times); not tested.

**The pictures** (`20261221-011423-9xpq`; picnic t 8, 22 and 41 fixed, t 8 and 22 near, explore's Look tab near, t 8 inside; dive t 69.5 and 71.7
fixed, 69.5 near). The blanket, the basket, the bottle, the grass and the sun's pool read well. The person reads as a
mannequin (stage A's rough sculpt: lips and nose too big, the sunglasses' rim jagged). In AR the park's tree line and the hills
are flat grey shapes against the room (black in the pictures), the near trees likewise.

**What they found.**
- The scene costs less GPU than the old story's moment while drawing more: 128k triangles an eye against 47k, GPU 78 % against 83.5 % at 120 Hz, 59 to 61 % against 85 % at 90 Hz, 47 % against 69 % at 72 Hz.
- It holds 120 Hz on q3x (8.38 ms, 0.67 missed a second), so the owner's choice of 72 Hz in heavy scenes is not needed for this scene.
- The look's extras cost about 5 to 7 % GPU at 120 Hz (0.42 ms fixed, 0.57 ms near); ao, sss and the near detail cost nothing the bench sees.
- The far park is the costliest single switch (6 %, about 0.5 ms) and looks weakest in AR: flat grey shapes against the room.
- The person reads as a mannequin; the fine face, hands and clothes are stage B's work.
- The build on q3x is 676 ms cold: it passes.
- At 90 Hz one hitch of about 40 ms in a run, at a chapter's start, fails the "no frame over 25 ms" mark by one frame (suspect above).
- Untested until worn: stereo, glints, the grass's shimmer, the trees against the real room, comfort.

## 119. The protein crowd after a jump, networks-v397, the three stories it reaches played whole on q3x (plan row MR2, after row 5)

**Why.** Row 5's new seeking step (the second modularity review, plan row MR2) found that `starter-protein`'s crowd could
keep the detail of the moment it jumped from (262 instances in the middle level against 263). The cause was in MOLC
(`tools/engine/e2_scene.js`), not in the camera: a level exactly full raised its threshold every sweep and fell back
later, and where that stopped depended on how fast the frames came. Since v397 a full level's threshold rises only in a
sweep that turned a molecule away (and the near level falls back only while its own triangles leave room). At rest a
crowd now keeps its near level full (100 molecules in starter-protein, against 81 to 90 before), so it draws a little
more. `engine.js` is a shell file: release networks-v397 (merge `afb458e1`, pushed 19:58 UTC). `node tools/engine/reach.mjs`:
drawlab, starter-protein and starter-zoom.

**When and what ran.** q3x (page `zxtw6v8v`), networks-v397, three.js r187, AR at 120 Hz, the headset lying on a table.
Bench mode had switched itself off on both Quest 3s at about 19:45 UTC, twelve hours after it was put on (the long run's
part 4 failed with *twelve hours passed*, `20261220-191013-eahv`, `-191015-ith1`); a devshot of q3x showed the shell's *Check
by eye* dialog in an AR session. `bench.mjs send open --to adb` (`20261220-195943-prz7`, `-200136-k3h2`) put both back on,
straight onto v397, at about 20:01 UTC; each then posted its own short run after the release. Ours went first:
`bench.mjs whole starter-protein starter-zoom drawlab --hs zxtw6v8v --pics 2`.

| story | job | played s | mean ms | missed a second | longest ms | over 25 ms | GPU % | weakest chapter's worst 5 s |
|---|---|---:|---:|---:|---:|---:|---:|---|
| starter-protein | `20261220-200307-8fzp` | 63 | 8.37 | 0.52 | 46 | 1 | 57 | t 18 s: 8.42 ms, 7 missed |
| starter-zoom | `20261220-200308-rd5g` | 82 | 8.38 | 0.70 | 32 | 1 | 50 | t 10 s: 8.49 ms, 12 missed |
| drawlab | `20261220-200308-m3uc` | 6 | 9.69 | 11.6 | 157 | 5 | 83 | t 4 s: 9.69 ms, 58 missed |

**What it shows.** The two starters hold the 120 Hz floor with about one missed frame every two seconds. drawlab is where
it always is: 9.67 and 9.76 ms and 10.8 to 12.0 missed a second in part 85's three.js rounds (networks-v368), against 9.69 and
11.6 now (it opens explore mode by itself after a few seconds, so one slice is measured). The fuller near level at rest
costs nothing the bench can see. The pictures (sheet `v397-whole-q3x.jpg`, five pictures, left eye) show the protein
crowd, the zoom starter and drawlab's hidden balls drawn as before. The headsets' own short runs after v397 (`20261220-2001*`,
`-2002*`): every part ended by 20:09 UTC was ok, the last three still running. Untested: the crowd's look while moving through it, and fades, in a worn headset.

## 118. The example story rebuilt on the template, played whole on q3x and q3u, with the headsets' own after-an-update jobs (networks-v396, q3x and q3u, plan row MR2, row 4)

**Why.** Row 4 of the second modularity review (plan row MR2; `docs/plan.md`, "Building rows 1 to 5") rebuilt `packages/hello`,
the example package, on the template: version 2.0.0, `needs` 350, its words in `text.json`, its network in `src/sets/data.js`,
the old hand-made panel file gone, and it moved from hidden to the Experiments set. A change to a story's sets or timeline is
run whole on the headset (`CLAUDE.md`, "The headsets"). The push (`78e31d1`, 16:51 UTC, packages only, no new `VERSION`)
reached the headsets through `hello`'s fingerprint (`d4f2eb39`).

**When and what ran.** Both Quest 3s (q3x page `zxtw6v8v`, q3u page `qt3r5nuh`), bench mode on, networks-v396, three.js r187
with 0 repairs.
- **The headsets' own after-an-update jobs** (*after an update: hello*, why *update: packages hello*; open, explore, wait 8 s,
  measure 10 s, a picture): q3u `20261220-170006-mn6h` (asked 17:00:06, taken 92.8 s later) and `20261220-170230-onzz`, q3x
  `20261220-170139-jp0o`. All done and ok.
- **The whole story**, posted by the main conversation once each headset was idle: q3x `20261220-170301-1pqa` (17:03:01, 104.2 s)
  and q3u `20261220-170559-50hq` (17:05:59, 104.6 s); each played from its first second to the end of the narration and into
  explore mode (`why` *mode explore*, 92 s played), a fixed view (the scene 1.27 m away, bearing 14 degrees). q3x's header says
  "AR at 90 Hz" as in part 116, while its frame statistics show 119 to 120 fps in the measured steps; q3u's says 120 Hz.

**The numbers.**

| Job | Headset | What | Mean ms | p95 ms | Missed | Longest ms | Over 25 ms | Script ms a frame | GPU % |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| `20261220-170139-jp0o` | q3x | explore, 10 s | 8.34 | 9.32 | 0 | - | - | - | 43 |
| `20261220-170006-mn6h` | q3u | explore, 10 s | 8.33 | 9.09 | 0 | - | - | - | 45 |
| `20261220-170230-onzz` | q3u | explore, 10 s | 8.33 | 9.00 | 0 | - | - | - | 46 |
| `20261220-170301-1pqa` | q3x | whole, 75 s measured (16 between) | 8.40 | 9.3 to 9.6 | 0.97 a second | 18 | 0 | 1.6 to 1.9 | 44 |
| `20261220-170559-50hq` | q3u | whole, 75 s measured (16 between) | 8.41 | 9.3 to 9.6 | 1.13 a second | 51 | 3 | 1.6 to 1.8 | 46 |

Chapter by chapter (mean ms, missed frames, longest frame; 20, 15, 25 and 15 measured seconds): q3x 8.38, 15, 17.8; 8.41, 15,
16.7; 8.40, 24, 17.6; 8.42, 19, 17.4. q3u 8.44, 33, 51.0; 8.39, 13, 18.6; 8.41, 28, 38.9; 8.39, 11, 24.7. q3u's three long
frames are single stalls: 51 ms in the slice at 16 s (chapter 1, 11 missed), 39 and 31 ms in the slices at 53 and 59 s (chapter
3). On q3x every slice the tool lists as bad has 5 to 10 missed frames and a longest frame of 16 to 18 ms: a steady small
miss, not a stall. The headset's own statistics for the whole job: 118.9 and 119.2 fps on average, CPU 36 and 38 %, 41 and 42
degrees.

**Against the two review examples** (part 116, the same tool, the same view, the same headsets, v395): `exring` and `exhubs`
whole ran at 8.36 to 8.38 ms with 0.46 to 0.79 missed frames a second, longest 18 to 27 ms, script 1.0 to 1.6 ms a frame.
`hello` is about 0.03 ms slower in the mean, misses about twice as often, and spends about 0.4 ms more script a frame. There is
no earlier whole run of `hello` (it was hidden before row 4), so this is its baseline.

**What it found.** The rebuilt example holds the frame in explore on both Quest 3s and in the mean of the whole story; its
whole story misses about one frame a second, more than the two examples, from a steady script cost rather than stalls on
q3x. Noted, not a fault to fix in an example story; if a story made from the same template shows the same script cost, the
template's per-frame work is worth a look (a line in `docs/plan.md`). **Untested**: how it looks and reads to a person in the
headset (the picture of the end, explore's panel and the ring, was fetched: `node tools/bench/bench.mjs pic
20261220-170301-1pqa`).

## 117. v396's short run: a story that fails to start no longer locks the shell (networks-v396, q3x and q3u, plan row MR2, row 2)

**Why.** networks-v396 (pushed 20 December 2026, 13:25 UTC, merge `998538a`) is the second modularity review's row 2:
`HOST.run` runs a story's factory in a try, a story that fails to start or while it is built is taken down and the Stories
screen (the home in a headset) says why, and a story hook's fault is said once (`docs/plan.md`, "Building rows 1 to 5").
Nothing in a frame should cost more: the new catches do work only when a hook throws, and the watch for a story failing while
it is built listens only while that story loads. So the headsets' own short run is the measure: does every story still open
and hold its frame time, and does the new watch end none of them.

**When and what ran.** Both Quest 3s (q3x page `zxtw6v8v`, q3u page `qt3r5nuh`), bench mode on, AR at 120 Hz in the jobs,
three.js r187 with 0 repairs. Both showed `| networks-v396 |` at 13:28 UTC, about three minutes after the push, and posted
the short run by themselves (*after a release: every story opened, explore measured 5 s*, why *update: shell 396*): q3x
`20261220-132818-mfpu`, `-99qs`, `-132819-f1ln`, `-132820-e2jb`, `-132821-6km2`, `-132821-tkz8`; q3u `20261220-132818-v834`,
`-132819-0dmp`, `-132819-4ejt`, `-132820-2nu6`, `-132821-9v6q`, `-132822-53ji`. All twelve done and ok, every open step ok,
no step error, `errs` 0 in every measured row; both idle again at 13:36 UTC. The long run follows by itself later (*not begun*
at 13:36).

**The numbers** (explore measured 5 s a story; each headset against its own last short run):

| | stories | mean of the means (ms) | same stories before | change | largest one-story change | missed frames | errors |
|---|---:|---:|---:|---:|---:|---:|---:|
| q3x, v396 against v393 (19 December, 09:11 UTC) | 21 | 8.357 | 8.360 | -0.002 | +0.09 | 40 against 56 | 0 |
| q3u, v396 against v395 (20 December, 07:13 UTC) | 22 | 8.355 | 8.340 | +0.016 | +0.09 | 37 against 13 | 0 |

The larger moves are single stalls in one 5-second window, and they change stories between runs: on q3x *dive* (worst 33 ms,
6 missed), *mutation* (42 ms, 7) and *spatial* (22 ms, 4) rose while *airports* (27 to 11 ms, 7 to 0 missed) and *pass* (40
to 10 ms, 7 to 0) fell; on q3u *nmd* (50 ms, 8 missed), *qubits* (23 ms, 5) and *tutorial* (19 ms, 3) rose while *mutation*
(38 to 10 ms, 6 to 0) fell. The p95s stay between 8.9 and 9.7 ms. q3u's short run at v395 was unusually quiet (13 missed); the
v396 count is in the range of q3x's.

**What it found.** v396 holds on both Quest 3s: no frame-time change beyond the spread, no page error, and every story opened
and measured, so the watch for a story failing while it is built ended none of them. **Untested**: a story that really fails,
picked from a worn headset's Stories screen (the reason on the cards, the next story taking over); only headless and in a
pretend headset (the smoke block *story fails to start*).

## 116. The two review examples played whole on q3x and q3u, with the headsets' own after-an-update jobs (networks-v395, q3x and q3u, AR, 120 Hz)

**Why.** The second modularity review (20 December 2026, plan row MR2: `docs/plan.md`, "The second modularity review") had
two agents each build an example story from the story template, following only `tools/packages/AUTHORING.md`; the owner
asked to see them in the end and allowed the test headsets ("feel free to use the test headsets, q3u and q3x should be
reachable and feel free to put them in bench mode"). Both went to `dev` as Experiments cards, packages only, so the release
stayed networks-v395 (shell 393): `packages/exring/` (*A ring of neighbours*, from the plain template) and
`packages/exhubs/` (*Hubs*, from the network template), in commit `c462386` (08:34 UTC) and, for a fix to *Hubs*, `bc82240`
(08:39 UTC). Neither story has a baseline: nothing was measured of them before, so the numbers below say what they are, not
that they improved. **There is no number to compare across the two headsets**: a number is compared only with its own
device's.

**When and what ran.** Both headsets were Quests 3 (q3x page `zxtw6v8v`, q3u page `qt3r5nuh`), bench mode switched on by
the main conversation, release `networks-v395`, three.js r187, 0 repairs, no page error in the after-an-update jobs (`errs` 0), no job failed, none
cancelled. Eight jobs in two kinds:

- **The headsets' own *after an update* jobs** (posted by each headset by itself after a packages-only push; `why: update:
  packages ...`): after `c462386`, q3x `20261220-083723-l35u` (asked 08:37:23, 61.1 s) and q3u `20261220-083709-cj4b` (08:37:09,
  60.6 s), each opening `exhubs` then `exring`, going to explore, waiting 8 s, measuring 10 s and taking a picture; after
  `bc82240`, q3x `20261220-084232-3b40` (08:42:32, 31.5 s) and q3u `20261220-084231-dbc3` (08:42:31, 30.5 s), `exhubs` only.
  All four done, every step ok.
- **The whole stories**, posted by the main conversation at 08:43:36 to 08:43:40 UTC with `bench.mjs whole <key> --pics n
  --hs <name>`: each story played from its start to the end of the narration and into explore mode, the job asking for 120
  Hz, occlusion off, no automatic rate, a fixed view (the scene 1.25 m away, bearing 14 degrees, placed once the headset lay still). The two jobs of a headset run one after the other (the second was taken 84.6 s and 86.7 s after it was asked, as the first ended, after 84.2 s and 86.4 s), the two headsets at once. All four ended in explore mode, done, four steps ok.

| Story | Headset | Job | Played | Measured | Mean ms | Missed a second | Longest ms | Over 25 ms | GPU % | Chapters |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `exring` | q3x | `20261220-084336-w3qg` | 67 s | 38 s | 8.38 | 0.79 | 26 | 1 | 41 | 3 |
| `exhubs` | q3x | `20261220-084337-f5k1` | 76 s | 39 s | 8.37 | 0.46 | 27 | 1 | 53 | 4 |
| `exring` | q3u | `20261220-084339-ntmu` | 74 s | 43 s | 8.36 | 0.47 | 19 | 0 | 42 | 3 |
| `exhubs` | q3u | `20261220-084340-5sa7` | 75 s | 39 s | 8.37 | 0.67 | 18 | 0 | 54 | 4 |

These are `bench.mjs whole --read` of the four records, read again for this part; they agree with the figures the main
conversation gave the owner. The budget at 120 Hz is 8.33 ms a frame, so a mean of 8.36 to 8.38 ms is the display's own
period, not a load. **Measured** is 5 s slices of the story at about a quarter to a third of its length: the other 28, 35,
30 and 35 seconds ("between") are seconds no slice covered, since each measure first settles, so a fault shorter than a
slice can fall there (`tools/bench/SPEC.md`, "What it does not measure"). The headset's own frame statistics (adb, VrApi)
for the whole job, in the same order: 118.9, 119.2, 119.5 and 118.6 fps on average, the lowest second 91, 100, 108 and 81 fps
(all in step 1, while the page and the story opened and the rate settled), CPU 35 to 37 %, 40 or 41 degrees, battery 100 %
on the charger.

**Chapter by chapter** (mean ms, missed frames, longest frame, in each chapter's measured seconds):

| Run | Chapter 1 | Chapter 2 | Chapter 3 | Chapter 4 |
|---|---|---|---|---|
| `exring` q3x | 8.40, 12 missed, 26.07 | 8.35, 3, 16.51 | 8.39, 15, 24.59 | none |
| `exhubs` q3x | 8.40, 10, 26.73 | 8.35, 2, 16.47 | 8.35, 1, 16.46 | 8.36, 5, 17.23 |
| `exring` q3u | 8.37, 10, 16.71 | 8.37, 6, 17.03 | 8.35, 4, 18.76 | none |
| `exhubs` q3u | 8.36, 4, 17.09 | 8.34, 1, 16.13 | 8.39, 5, 17.67 | 8.41, 16, 17.39 |

The slices the tool lists as bad (5 missed frames or more, or a mean past 8.6 ms): `exring` q3x at 8 s (6 missed, 26.07 ms,
the first slice, as the story opens), 22 s (6 missed) and 69 s (7 missed, 24.59 ms); `exhubs` q3x at 4 s (7 missed, 26.73
ms, the first slice); `exring` q3u at 4 s and 24 s (5 missed each); `exhubs` q3u at 44 s (5 missed), 71 s (mean 8.62 ms, 6
missed) and 73 s (6 missed). The two frames over 25 ms on q3x are each in the first measured slice of a run, after the
story had just opened; q3u had none. `exhubs`' last chapter on q3u is the one slice-group above the rest (95th percentile
12.68 ms against 9.1 to 9.6 ms elsewhere, 16 missed frames); the same chapter on q3x missed 5 and had a p95 of 9.45 ms.
One run each: noted, not explained.

**The after-an-update jobs, 10 s of explore each** (the headset opens the story fresh, waits 8 s, then measures):

| After | Headset | Story | Frames | Mean ms | p95 ms | Worst ms | Missed | Script ms | Drawn |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| `c462386` | q3x | `exhubs` | 1,198 | 8.38 | 9.17 | 35.11 | 6 | 0.88 | 102 k triangles, 637 lines, 5 calls |
| `c462386` | q3x | `exring` | 1,200 | 8.35 | 8.76 | 13.09 | 1 | 0.84 | 1,500 points, 4 calls |
| `c462386` | q3u | `exhubs` | 1,201 | 8.35 | 9.23 | 16.46 | 3 | 1.00 | 102 k triangles, 637 lines, 5 calls |
| `c462386` | q3u | `exring` | 1,202 | 8.33 | 9.17 | 12.45 | 0 | 0.96 | 1,500 points, 4 calls |
| `bc82240` | q3x | `exhubs` | 1,201 | 8.33 | 8.72 | 9.12 | 0 | 0.82 | 102 k triangles, 637 lines, 5 calls |
| `bc82240` | q3u | `exhubs` | 1,202 | 8.33 | 8.89 | 9.59 | 0 | 0.96 | 102 k triangles, 637 lines, 5 calls |

The one 35.11 ms frame (47.7 ms of stall in the record) is q3x's first `exhubs` explore after a fresh open at 08:37:23; the
same open after the fix (08:42:32) had none (worst frame 9.12 ms). `bc82240` changed only the last chapter's timeline, which
the explore measure does not reach, so the two runs of `exhubs` are one scene twice: 8.38 and 8.33 ms in the mean on q3x,
8.35 and 8.33 on q3u. Their pictures were fetched with the whole runs'.

**What was measured, and what was not.** Frame time (mean, 95th percentile, missed frames, longest frame), script time,
the headset's own GPU and CPU busy and temperature, for 38 to 43 seconds of each whole story and 10 seconds of explore.
Four or five pictures of each whole run (one a chapter, one at the end) were fetched and shown to the owner as a sheet; the
contact sheet is not part of the record. **Untested**: anything worn
(controllers, placement, comfort, how the scene sits in a room), a shared room (the shared Shortcuts slider and the shared
Links switch were not tried by two people). **Unheard**:
both voices, in both languages (the narration of both stories is synthetic and was not played to a person). The sound was
off in the jobs.

**Where the record differs from what was said before.** The header line of a whole job's record says "AR at 90 Hz"
(q3x, both stories), "120 Hz" (q3u, `exring`) and "72 Hz" (q3u, `exhubs`): the rate the page reported at the moment the job
opened it, before the headset's rate settled (the VrApi table's step 1 shows 94.5, 106, 118.5 and 99 fps, then about 119 to
120). The jobs asked for 120 Hz (`with.hz` 120) and every measured slice has a mean of 8.33 to 8.62 ms (all but one 8.47 or less). The summary given to the owner
said 120 Hz for all four; the figures agree with it from the second step on. Every other number in that summary
(mean, missed a second, longest frame, GPU %, played seconds, the four after-an-update jobs' means and misses) is the
record's.

## What they found

1. **Both stories hold 120 Hz on both Quests 3.** Whole, from the first chapter to explore: a mean of 8.36 to 8.38 ms
   against the 8.33 ms period, 0.46 to 0.79 missed frames a second, the headset's own 118.6 to 119.5 fps, GPU 41 to 54 %.
   `exhubs` costs the GPU about 12 points more than `exring` on both (53 and 54 % against 41 and 42 %: a network of 320
   nodes and 637 links, 102 k triangles, against 1,500 points), and its script time is about the same (0.8 to 1.0 ms).
2. **The longest frames are one or two a run.** 26 and 27 ms on q3x, each in the first measured slice just after the story
   opened, and 19 and 18 ms on q3u. One more 24.59 ms in `exring`'s last chapter on q3x. None is a cluster.
3. **The after-an-update jobs say the same in explore**: 8.33 to 8.38 ms, 0 to 6 missed frames in 10 s. The only large frame
   is the first `exhubs` explore on q3x after a fresh open (35.11 ms), not seen again.
4. **The fix to `exhubs`' last chapter (two pairs of sentences drawn on top of each other from 55 s) is not in these
   numbers.** It is a drawing fault of a panel's lines, not a frame-time fault; the build, `check.mjs --load` and the
   building agent had all passed it, and the main conversation saw it in a contact sheet. The whole runs were posted after
   the fix (08:43), so the last chapter of `exhubs` here is the fixed one.
5. **No baseline, no verdict on a rise.** These are the first measurements of two new stories. A later release that touches
   the shell or the engine can be read against them on the same device: q3x's and q3u's own rows above.
6. **The jobs ran cleanly.** Eight jobs, none cancelled, none failed, no page error in the after-an-update jobs, no re-run; q3x and q3u each took their
   two whole jobs in turn while the other headset ran its own.

## 115. v395 on q3x: the studio's registry of kinds for all thirteen kinds, on a page an hour old (networks-v395, q3x, plan row MR, group C, row 12, step 3b)

**The measuring agent's own report came back empty.** This part was written from the saved records of the eight jobs
(`/tmp/claude-0/s/554467395500/scratchpad/v395-q3x/`: each job's record as `.json` and `.md`, the tool's own summary rows,
the notes of the times, and the three small scripts the agent left, which only read), not from a report. Every figure
below is read from those records.

**Why.** v395 (pushed 19 December, 12:45:27 UTC) is step 3b of row 12 of the modularity and code review (plan row MR,
group C), the last release of the group. After v394 (part 114) all thirteen kinds of studio item fill the registry of
kinds (`tools/studio/engine/kinds.js`) from their own files, and the item card is built through it. Only
`stories/studio.js` changed among the app's files, so the shell kept its id (`9e79dcf2367aee46`, shell number 393, as at
v393 and v394), the page did not reload and the headset posted no short run. The studio's build is `8738d5a6` (v394's:
`14b0729d`; every studio-edit and data network record says it). The bench's studio scene, bliss-xp, holds objects, trigger
cubes, sounds, groups and sequences, so the registry's two steps (v394 and v395) now sit under every item the studio-edit
plan touches. The band stated before the run, for a rise to count: 0.1 ms in the mean of three, 0.2 ms in script time,
the whole studio-edit plan, against v392 (part 112), which has neither step, on a page of like age.

**When and what ran.** q3x only (a Quest 3, the bench's reference; every job `--hs q3x`), one job at a time of ours, none
cancelled, nothing else sent. q3x's row said `networks-v395` at 12:48:27 (3 min 00 s after the push; four looks in a row
by 12:49:29), and the page said v394 at the start of the run (12:46:46). The ids are shortened to their last four letters
where a table is tight. The times are the job's own (asked, taken, ended after its own duration). Every record says the
release it ran, three.js r187, AR at 120 Hz, depth sensing granted, no page error (`errs` 0) and no frame-loop error. The
page of all eight jobs is the one the cable helper opened at 11:55:51 UTC (boot stamp 1797681351496 ms in every record),
the page on which v394's second try ran (part 114, D); no job of v394's ran after 12:36. A page's age is counted from the
boot stamp to the moment the job was taken, as in part 114 (8 min 29 s for v394's first studio-edit run).

| Run | What | Job | Asked (UTC) | Taken | Ended | Page age | State |
|---|---|---|---|---|---|---|---|
| 1 | airports whole | 20261219-124940-1o8y | 12:49:40 | +0.4 s | 12:53:47 | 53 min 49 s | done |
| 2 | studio-edit plan, first | 20261219-125558-ssp4 | 12:55:58 | +0.5 s | 12:59:52 | 60 min 07 s | done, 35 steps ok |
| 3 | studio-edit plan, second | 20261219-130124-m8wc | 13:01:24 | +0.4 s | 13:05:18 | 65 min 33 s | done, 35 steps ok |
| 4 | studio-edit plan, third | 20261219-130646-af1r | 13:06:46 | +0.4 s | 13:10:42 | 70 min 55 s | done, 35 steps ok |
| 5 | data network plan, first | 20261219-131207-9foq | 13:12:07 | +0.4 s | 13:15:42 | 76 min 16 s | done, 33 steps ok |
| 6 | data network plan, second | 20261219-131729-7mrf | 13:17:29 | +0.5 s | 13:21:02 | 81 min 38 s | done, 33 steps ok |
| 7 | data network plan, third | 20261219-132250-5hm8 | 13:22:50 | +0.4 s | 13:26:24 | 86 min 59 s | done, 33 steps ok |
| 8 | airports whole | 20261219-132812-aetc | 13:28:12 | +0.4 s | 13:32:19 | 92 min 21 s | done |

All eight jobs ended done, every step ok, nothing re-run, no `--any-fp` needed. (The notes of the agent say each was
found ended a minute or two after the record's own end, 12:55:40 to 13:34:25; the table gives the record's times.) Whole
airports played 233 and 234 s and measured 190 s (42 and 43 s between chapters). Each studio-edit run has 35 steps, 12 of
them measured, 10 pictures, 49 items and 3 trigger cubes in reach (`reached` 49 and 3), the same object selected in every
run (`sstart`, the Startup swell, one press, as at v392 and v394), the grass strip carried, sized and put back, and all
three Undo steps ok each time (undo `[1, 0]`, the object back). Each data network run has 33 steps, 8 measured, 6
pictures, the test network of 2,000 nodes and 6,000 links. The studio opened in 1,081, 393 and 460 ms in the three
studio-edit runs and 387, 382 and 305 ms in the three data network runs.

**1. The studio-edit plan, step by step, nine runs (v392's three, v394's three, v395's three).** The same plan and
order as parts 112 and 114. Each cell is mean ms / 95th percentile ms / worst frame ms / missed frames / script ms a
frame / frames; a step's length is in the second column, so missed frames are comparable only between runs of one step.
v392's runs were on a page 66 to 77 min old (from its boot), v394's on this page 8 to 21 min old, v395's on this page 60
to 71 min old.

| Step | Seconds | v392, 1 (k6zn) | v392, 2 (q1hh) | v392, 3 (k0qr) | v394, 1 (eoee) | v394, 2 (9gcb) | v394, 3 (qb4e) | v395, 1 (ssp4) | v395, 2 (m8wc) | v395, 3 (af1r) |
|---|---:|---|---|---|---|---|---|---|---|---|
| viewing | 10 | 8.42 / 9.9 / 20.6 / 13 / 3.22 / 1198 | 8.45 / 9.99 / 16.76 / 23 / 3.54 / 1187 | 8.51 / 10.04 / 36.08 / 31 / 3.40 / 1179 | 8.36 / 9.35 / 15.03 / 5 / 3.09 / 1203 | 8.49 / 10.2 / 16.53 / 26 / 3.30 / 1179 | 8.47 / 10.34 / 16.05 / 29 / 3.26 / 1183 | 8.44 / 10.05 / 16.67 / 18 / 3.27 / 1187 | 8.43 / 9.97 / 16.9 / 20 / 3.51 / 1191 | 8.39 / 9.63 / 16.61 / 13 / 3.38 / 1193 |
| edit idle | 10 | 8.64 / 9.95 / 18.26 / 10 / 3.90 / 1158 | 9.01 / 10.28 / 12.18 / 0 / 4.30 / 1110 | 8.72 / 9.94 / 12.02 / 0 / 4.11 / 1148 | 8.5 / 9.77 / 18.85 / 13 / 3.65 / 1176 | 8.62 / 9.79 / 15.14 / 1 / 3.88 / 1161 | 8.79 / 10.1 / 13.02 / 1 / 4.01 / 1138 | 8.77 / 10 / 17.91 / 6 / 4.01 / 1140 | 9.03 / 10.44 / 12.57 / 1 / 4.31 / 1108 | 8.88 / 10.28 / 19.8 / 1 / 4.13 / 1126 |
| edit point | 10 | 9.09 / 10.66 / 18.76 / 10 / 4.33 / 1101 | 9.31 / 10.68 / 21.79 / 15 / 4.57 / 1074 | 9.22 / 10.7 / 13.6 / 5 / 4.53 / 1085 | 8.89 / 10.52 / 19.02 / 8 / 4.09 / 1125 | 9.08 / 10.57 / 15.02 / 3 / 4.31 / 1101 | 9.2 / 10.95 / 29.8 / 21 / 4.32 / 1087 | 9.2 / 10.79 / 26.11 / 11 / 4.46 / 1087 | 9.38 / 10.95 / 24.77 / 18 / 4.62 / 1066 | 9.32 / 10.83 / 14.1 / 2 / 4.54 / 1074 |
| edit select | 10 | 9.05 / 10.22 / 26.74 / 9 / 4.26 / 1106 | 9.29 / 10.48 / 21.82 / 10 / 4.54 / 1077 | 9.17 / 10.44 / 19.35 / 1 / 4.47 / 1092 | 8.84 / 10.06 / 28.46 / 7 / 4.03 / 1132 | 9.01 / 10.29 / 19.72 / 7 / 4.22 / 1111 | 9.08 / 10.36 / 20.09 / 5 / 4.26 / 1102 | 9.21 / 10.48 / 22.21 / 8 / 4.40 / 1086 | 9.3 / 10.71 / 30.72 / 10 / 4.51 / 1075 | 9.33 / 10.89 / 41.92 / 27 / 4.43 / 1072 |
| edit cycle | 20 | 9.36 / 11.08 / 39.05 / 54 / 4.57 / 2137 | 9.46 / 11.12 / 24.09 / 37 / 4.73 / 2115 | 9.39 / 11.07 / 25.18 / 38 / 4.67 / 2130 | 9.11 / 10.63 / 36.26 / 44 / 4.29 / 2196 | 9.19 / 10.7 / 24 / 38 / 4.40 / 2176 | 9.29 / 10.84 / 25.42 / 45 / 4.48 / 2153 | 9.52 / 11.21 / 31.78 / 55 / 4.69 / 2101 | 9.54 / 11.33 / 26.92 / 47 / 4.75 / 2097 | 9.43 / 11.04 / 26.32 / 40 / 4.64 / 2122 |
| edit cubes | 10 | 9.22 / 10.64 / 21.47 / 20 / 4.46 / 1085 | 9.49 / 11 / 21.64 / 21 / 4.72 / 1054 | 9.35 / 10.98 / 20.4 / 15 / 4.63 / 1071 | 9.04 / 10.56 / 19.67 / 11 / 4.21 / 1106 | 9.19 / 10.66 / 20.77 / 18 / 4.40 / 1089 | 9.29 / 10.61 / 23.2 / 17 / 4.47 / 1077 | 9.42 / 10.9 / 20.02 / 14 / 4.61 / 1062 | 9.57 / 11.34 / 21.35 / 19 / 4.75 / 1046 | 9.44 / 11 / 21.1 / 11 / 4.64 / 1060 |
| edit move | 10 | 9.22 / 10.55 / 21.47 / 11 / 4.52 / 1085 | 9.44 / 10.91 / 21.1 / 14 / 4.73 / 1060 | 9.38 / 10.85 / 24.19 / 15 / 4.69 / 1067 | 9.07 / 10.53 / 20.19 / 9 / 4.28 / 1103 | 9.2 / 10.63 / 20.4 / 9 / 4.46 / 1088 | 9.32 / 10.67 / 19.77 / 11 / 4.50 / 1073 | 9.47 / 10.93 / 20.37 / 10 / 4.68 / 1056 | 9.57 / 11.02 / 20.73 / 10 / 4.79 / 1046 | 9.52 / 10.98 / 20.17 / 13 / 4.77 / 1050 |
| edit size | 5 | 9.13 / 10.57 / 15.85 / 2 / 4.43 / 548 | 9.26 / 10.67 / 16.9 / 4 / 4.63 / 540 | 9.21 / 10.56 / 16.6 / 4 / 4.56 / 543 | 8.99 / 10.41 / 15.26 / 3 / 4.15 / 556 | 9.08 / 10.48 / 16.69 / 3 / 4.35 / 551 | 9.22 / 10.65 / 18.38 / 10 / 4.40 / 543 | 9.43 / 10.88 / 26.43 / 6 / 4.65 / 531 | 9.34 / 10.86 / 17.9 / 2 / 4.63 / 536 | 9.35 / 10.77 / 15.5 / 2 / 4.59 / 535 |
| edit panel | 5 | 9 / 10.23 / 24.56 / 5 / 4.21 / 556 | 9.04 / 10.44 / 14.61 / 3 / 4.36 / 553 | 9.04 / 10.37 / 15.43 / 3 / 4.36 / 553 | 8.83 / 10.21 / 19.54 / 8 / 3.89 / 567 | 8.95 / 10.55 / 20.14 / 5 / 4.10 / 559 | 9 / 10.3 / 14.24 / 3 / 4.19 / 556 | 9.09 / 10.29 / 12.98 / 2 / 4.32 / 551 | 9.13 / 10.46 / 14.73 / 4 / 4.38 / 548 | 9.13 / 10.57 / 15.99 / 3 / 4.36 / 548 |
| near edit idle | 10 | 8.38 / 9.45 / 22.36 / 8 / 3.19 / 1194 | 8.37 / 9.43 / 16.62 / 4 / 3.37 / 1195 | 8.37 / 9.4 / 15.41 / 5 / 3.35 / 1195 | 8.36 / 9.33 / 21.57 / 4 / 3.07 / 1197 | 8.39 / 9.58 / 17.65 / 8 / 3.14 / 1193 | 8.38 / 9.36 / 18.52 / 9 / 3.18 / 1194 | 8.38 / 9.31 / 16.21 / 5 / 3.19 / 1193 | 8.38 / 9.49 / 19.96 / 9 / 3.34 / 1194 | 8.41 / 9.95 / 20.12 / 16 / 3.26 / 1189 |
| near edit move | 10 | 8.49 / 9.95 / 19.52 / 28 / 3.50 / 1178 | 8.49 / 9.89 / 23.23 / 23 / 3.69 / 1178 | 8.49 / 9.96 / 24.91 / 27 / 3.71 / 1179 | 8.44 / 9.49 / 25.21 / 17 / 3.44 / 1186 | 8.5 / 9.92 / 20.7 / 24 / 3.50 / 1177 | 8.45 / 9.61 / 22.48 / 17 / 3.54 / 1184 | 8.48 / 9.63 / 18.92 / 23 / 3.56 / 1179 | 8.52 / 10.01 / 25.02 / 32 / 3.75 / 1174 | 8.49 / 10.41 / 24.99 / 27 / 3.65 / 1179 |
| viewing again | 10 | 8.4 / 9.84 / 16.53 / 15 / 3.32 / 1190 | 8.4 / 9.83 / 15.42 / 14 / 3.42 / 1194 | 8.45 / 10.07 / 16.76 / 19 / 3.39 / 1186 | 8.46 / 10.2 / 16.84 / 21 / 3.10 / 1194 | 8.41 / 9.92 / 16.96 / 16 / 3.24 / 1200 | 8.4 / 9.91 / 16.55 / 11 / 3.29 / 1192 | 8.43 / 9.86 / 37.65 / 16 / 3.26 / 1197 | 8.47 / 10.16 / 17.4 / 17 / 3.43 / 1193 | 8.5 / 10.49 / 19.61 / 31 / 3.38 / 1179 |

Totals over the twelve measured steps (frame-weighted; missed a second is over the 120 s):

| Run | Page age | Frames | Mean ms | Script ms | Missed |
|---|---|---:|---:|---:|---:|
| v392, 1 (k6zn) | 66 min 33 s | 13,536 | 8.875 | 3.990 | 185 (1.542 a second) |
| v392, 2 (q1hh) | 71 min 46 s | 13,337 | 9.004 | 4.209 | 168 (1.400) |
| v392, 3 (k0qr) | 76 min 59 s | 13,428 | 8.945 | 4.149 | 163 (1.358) |
| v394, 1 (eoee) | 8 min 29 s | 13,741 | 8.747 | 3.780 | 150 (1.250) |
| v394, 2 (9gcb) | 15 min 25 s | 13,585 | 8.844 | 3.937 | 158 (1.317) |
| v394, 3 (qb4e) | 21 min 07 s | 13,482 | 8.906 | 3.985 | 179 (1.492) |
| **v395, 1 (ssp4)** | 60 min 07 s | 13,370 | **8.985** | **4.078** | **174 (1.450)** |
| **v395, 2 (m8wc)** | 65 min 33 s | 13,274 | **9.055** | **4.221** | **189 (1.575)** |
| **v395, 3 (af1r)** | 70 min 55 s | 13,327 | **9.009** | **4.134** | **186 (1.550)** |
| v392, mean of three | | | 8.941 | 4.116 | 172.0 |
| v394, mean of three | | | 8.832 | 3.901 | 162.3 |
| v395, mean of three | | | 9.016 | 4.144 | 183.0 |
| v395 minus v392 | | | +0.075 | +0.028 | +11.0 |
| v395 minus v394 | | | +0.184 | +0.244 | +20.7 |
| spread inside v392 / v394 / v395 (largest minus smallest) | | | 0.129 / 0.159 / 0.070 | 0.219 / 0.205 / 0.143 | 22 / 29 / 15 |

The steps side by side (means of three; v395's three lie "inside", "below all three" or "above all three" of v392's in
the mean of the step, or "overlap" them):

| Step | Mean ms v392 | v394 | v395 | v395 minus v392 | v395 minus v394 | Script ms v392 | v394 | v395 | v395 minus v392 | Missed v392 | v394 | v395 | Spread v392 / v395 (mean) | Where v395 lies against v392 (mean) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|---|---|---|
| viewing | 8.460 | 8.440 | 8.420 | -0.040 | -0.020 | 3.387 | 3.217 | 3.387 | +0.000 | 13, 23, 31 | 5, 26, 29 | 18, 20, 13 | 0.09 / 0.05 | overlaps |
| edit idle | 8.790 | 8.637 | 8.893 | +0.103 | +0.257 | 4.103 | 3.847 | 4.150 | +0.047 | 10, 0, 0 | 13, 1, 1 | 6, 1, 1 | 0.37 / 0.26 | overlaps |
| edit point | 9.207 | 9.057 | 9.300 | +0.093 | +0.243 | 4.477 | 4.240 | 4.540 | +0.063 | 10, 15, 5 | 8, 3, 21 | 11, 18, 2 | 0.22 / 0.18 | overlaps |
| edit select | 9.170 | 8.977 | 9.280 | +0.110 | +0.303 | 4.423 | 4.170 | 4.447 | +0.023 | 9, 10, 1 | 7, 7, 5 | 8, 10, 27 | 0.24 / 0.12 | overlaps |
| edit cycle | 9.403 | 9.197 | 9.497 | +0.093 | +0.300 | 4.657 | 4.390 | 4.693 | +0.037 | 54, 37, 38 | 44, 38, 45 | 55, 47, 40 | 0.10 / 0.11 | overlaps |
| edit cubes | 9.353 | 9.173 | 9.477 | +0.123 | +0.303 | 4.603 | 4.360 | 4.667 | +0.063 | 20, 21, 15 | 11, 18, 17 | 14, 19, 11 | 0.27 / 0.15 | overlaps |
| edit move | 9.347 | 9.197 | 9.520 | +0.173 | +0.323 | 4.647 | 4.413 | 4.747 | +0.100 | 11, 14, 15 | 9, 9, 11 | 10, 10, 13 | 0.22 / 0.10 | above all three |
| edit size | 9.200 | 9.097 | 9.373 | +0.173 | +0.277 | 4.540 | 4.300 | 4.623 | +0.083 | 2, 4, 4 | 3, 3, 10 | 6, 2, 2 | 0.13 / 0.09 | above all three |
| edit panel | 9.027 | 8.927 | 9.117 | +0.090 | +0.190 | 4.310 | 4.060 | 4.353 | +0.043 | 5, 3, 3 | 8, 5, 3 | 2, 4, 3 | 0.04 / 0.04 | above all three |
| near edit idle | 8.373 | 8.377 | 8.390 | +0.017 | +0.013 | 3.303 | 3.130 | 3.263 | -0.040 | 8, 4, 5 | 4, 8, 9 | 5, 9, 16 | 0.01 / 0.03 | overlaps |
| near edit move | 8.490 | 8.463 | 8.497 | +0.007 | +0.033 | 3.633 | 3.493 | 3.653 | +0.020 | 28, 23, 27 | 17, 24, 17 | 23, 32, 27 | 0.00 / 0.04 | overlaps |
| viewing again | 8.417 | 8.423 | 8.467 | +0.050 | +0.043 | 3.377 | 3.210 | 3.357 | -0.020 | 15, 14, 19 | 21, 16, 11 | 16, 17, 31 | 0.05 / 0.07 | overlaps |

The two viewing steps: viewing 8.420 ms and 3.387 ms of script against v392's 8.460 and 3.387 (equal in script time);
viewing again 8.467 and 3.357 against 8.417 and 3.377 (+0.050 and -0.020). The two near steps (the view moved to the
ball): +0.017 and +0.007 ms in the mean, -0.040 and +0.020 ms in script time. The eight editing steps in the fixed view
each read higher in the mean than v392's, +0.090 to +0.173 ms (edit idle +0.103, edit point +0.093, edit select +0.110,
edit cycle +0.093, edit cubes +0.123, edit move +0.173, edit size +0.173, edit panel +0.090; plain average +0.120), and
in script time by +0.023 to +0.100 ms (average +0.057). In edit move, edit size and edit panel all three v395 runs are
above all three v392 runs in the mean (move 9.47, 9.57 and 9.52 against 9.22, 9.44 and 9.38; size 9.43, 9.34 and 9.35
against 9.13, 9.26 and 9.21; panel 9.09, 9.13 and 9.13 against 9.00, 9.04 and 9.04); in the other five the ranges overlap.
In missed frames no step has all three runs on one side of v392's; edit select, the step that stopped v394's first try
(part 114), missed 8, 10 and 27 frames (v392's 9, 10 and 1; v394's 7, 7 and 5), the 27 in the run with a 41.92 ms worst
frame (the third), and every run returned frames, one press each.

**2. The data network plan, step by step, nine runs (v393's three, v394's three, v395's three).** The plan opens the
test data network with editing off, waits for its pack (a 20 s probe), then measures a fixed view and a near view in four
steps each: nothing, the ray swept across it (*rays*), one node selected, its card carried 0.5 m nearer by the grip and
put back (Back). Each cell is mean ms / 95th percentile ms / worst frame ms / missed frames / script ms a frame /
frames; every step is 10 s. v393's runs were on a different page, 32, 39 and 43 min old; v394's on this page 27, 33 and
37 min old; v395's 76, 82 and 87 min old. The v393 and v394 figures are part 114's.

| Step | v393, 1 (nwjp) | v393, 2 (791q) | v393, 3 (7gdl) | v394, 1 (pofd) | v394, 2 (k7dz) | v394, 3 (8w2c) | v395, 1 (9foq) | v395, 2 (7mrf) | v395, 3 (5hm8) |
|---|---|---|---|---|---|---|---|---|---|
| fixed | 8.36 / 9.1 / 16.13 / 4 / 1.38 / 1200 | 8.33 / 9.1 / 10.66 / 0 / 1.35 / 1202 | 8.34 / 9.01 / 10.35 / 0 / 1.31 / 1202 | 8.36 / 9.07 / 16.42 / 4 / 1.34 / 1198 | 8.36 / 9.31 / 19.79 / 3 / 1.33 / 1199 | 8.33 / 9.12 / 10.25 / 0 / 1.32 / 1202 | 8.38 / 9.14 / 31.5 / 8 / 1.41 / 1197 | 8.36 / 9.3 / 19.36 / 4 / 1.35 / 1199 | 8.36 / 9.08 / 17.63 / 3 / 1.41 / 1200 |
| rays | 8.38 / 9.24 / 25.54 / 8 / 1.67 / 1193 | 8.35 / 9.03 / 24.54 / 2 / 1.56 / 1198 | 8.35 / 9.18 / 25.31 / 3 / 1.53 / 1197 | 8.35 / 9.12 / 25.29 / 3 / 1.64 / 1199 | 8.38 / 9.19 / 28.96 / 7 / 1.55 / 1194 | 8.34 / 9.16 / 19.26 / 1 / 1.50 / 1200 | 8.36 / 9.06 / 25.33 / 3 / 1.67 / 1197 | 8.38 / 9.3 / 25.1 / 6 / 1.60 / 1193 | 8.37 / 9.07 / 26.79 / 7 / 1.64 / 1196 |
| selected | 8.33 / 8.97 / 10.72 / 0 / 1.63 / 1203 | 8.33 / 8.92 / 10.75 / 0 / 1.59 / 1202 | 8.33 / 8.95 / 10.48 / 0 / 1.53 / 1203 | 8.33 / 8.87 / 9.91 / 0 / 1.60 / 1203 | 8.33 / 8.94 / 10.21 / 0 / 1.55 / 1203 | 8.33 / 9.09 / 10.59 / 0 / 1.55 / 1203 | 8.33 / 8.94 / 10.12 / 0 / 1.64 / 1203 | 8.33 / 9.18 / 10.91 / 0 / 1.63 / 1203 | 8.33 / 8.91 / 9.9 / 0 / 1.71 / 1203 |
| selected, card moved | 8.33 / 9.04 / 10.35 / 0 / 1.66 / 1202 | 8.33 / 9.09 / 10.11 / 0 / 1.65 / 1202 | 8.33 / 9.06 / 11.16 / 0 / 1.55 / 1202 | 8.33 / 8.96 / 9.87 / 0 / 1.57 / 1203 | 8.33 / 8.96 / 9.92 / 0 / 1.60 / 1203 | 8.33 / 8.97 / 10.06 / 0 / 1.57 / 1203 | 8.33 / 8.97 / 10.2 / 0 / 1.65 / 1203 | 8.33 / 9.08 / 10.26 / 0 / 1.65 / 1203 | 8.33 / 8.82 / 10.97 / 0 / 1.75 / 1203 |
| near | 8.33 / 9 / 11.35 / 0 / 1.40 / 1202 | 8.33 / 9.04 / 10.07 / 0 / 1.32 / 1202 | 8.33 / 8.96 / 10.26 / 0 / 1.32 / 1202 | 8.33 / 8.97 / 10.38 / 0 / 1.34 / 1203 | 8.33 / 9.05 / 11.04 / 0 / 1.39 / 1203 | 8.33 / 9.01 / 10.11 / 0 / 1.33 / 1203 | 8.33 / 9.08 / 11.2 / 0 / 1.36 / 1203 | 8.33 / 9.2 / 12.24 / 0 / 1.36 / 1202 | 8.33 / 8.79 / 10.51 / 0 / 1.39 / 1202 |
| rays | 8.34 / 9.02 / 15.83 / 1 / 1.56 / 1199 | 8.35 / 9.04 / 15.38 / 2 / 1.55 / 1198 | 8.34 / 9.09 / 15.96 / 1 / 1.51 / 1199 | 8.33 / 9.01 / 10.15 / 0 / 1.52 / 1201 | 8.33 / 9.17 / 10.34 / 0 / 1.47 / 1201 | 8.34 / 9.1 / 16.44 / 1 / 1.54 / 1200 | 8.34 / 9.21 / 15.19 / 1 / 1.55 / 1199 | 8.35 / 9.25 / 16.14 / 2 / 1.54 / 1199 | 8.34 / 8.88 / 16.43 / 1 / 1.56 / 1200 |
| near selected | 8.33 / 9.1 / 10.9 / 0 / 1.56 / 1203 | 8.37 / 8.96 / 33.08 / 6 / 1.55 / 1199 | 8.34 / 9.13 / 12.26 / 0 / 1.53 / 1201 | 8.33 / 9.03 / 10.91 / 0 / 1.52 / 1203 | 8.33 / 9.02 / 10.05 / 0 / 1.55 / 1204 | 8.35 / 9.17 / 19.1 / 4 / 1.55 / 1200 | 8.33 / 9.15 / 11.7 / 0 / 1.61 / 1204 | 8.33 / 9.23 / 10.3 / 0 / 1.57 / 1204 | 8.33 / 8.95 / 11.41 / 0 / 1.66 / 1204 |
| near selected, card moved | 8.33 / 8.98 / 10.01 / 0 / 1.45 / 1203 | 8.33 / 8.99 / 10.32 / 0 / 1.41 / 1203 | 8.33 / 8.92 / 11.81 / 0 / 1.44 / 1203 | 8.33 / 9.06 / 10.32 / 0 / 1.41 / 1204 | 8.33 / 8.84 / 11.42 / 0 / 1.44 / 1203 | 8.33 / 8.91 / 9.73 / 0 / 1.49 / 1203 | 8.33 / 9.14 / 11.08 / 0 / 1.53 / 1204 | 8.33 / 9.16 / 10.79 / 0 / 1.47 / 1203 | 8.34 / 9.13 / 12.72 / 1 / 1.56 / 1204 |
Three-run means, v395 against v393 and v394 (the first *rays* is the fixed view's, the second the near view's):

| Step | Mean ms v393 | v394 | v395 | v395 minus v393 | v395 minus v394 | Script ms v393 | v394 | v395 | v395 minus v393 | v395 minus v394 | Missed v393 | v394 | v395 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|---|
| fixed | 8.343 | 8.350 | 8.367 | +0.023 | +0.017 | 1.347 | 1.330 | 1.390 | +0.043 | +0.060 | 4, 0, 0 | 4, 3, 0 | 8, 4, 3 |
| rays | 8.360 | 8.357 | 8.370 | +0.010 | +0.013 | 1.587 | 1.563 | 1.637 | +0.050 | +0.073 | 8, 2, 3 | 3, 7, 1 | 3, 6, 7 |
| selected | 8.330 | 8.330 | 8.330 | +0.000 | +0.000 | 1.583 | 1.567 | 1.660 | +0.077 | +0.093 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| selected, card moved | 8.330 | 8.330 | 8.330 | +0.000 | +0.000 | 1.620 | 1.580 | 1.683 | +0.063 | +0.103 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| near | 8.330 | 8.330 | 8.330 | +0.000 | +0.000 | 1.347 | 1.353 | 1.370 | +0.023 | +0.017 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| rays | 8.343 | 8.333 | 8.343 | +0.000 | +0.010 | 1.540 | 1.510 | 1.550 | +0.010 | +0.040 | 1, 2, 1 | 0, 0, 1 | 1, 2, 1 |
| near selected | 8.347 | 8.337 | 8.330 | -0.017 | -0.007 | 1.547 | 1.540 | 1.613 | +0.067 | +0.073 | 0, 6, 0 | 0, 0, 4 | 0, 0, 0 |
| near selected, card moved | 8.330 | 8.330 | 8.333 | +0.003 | +0.003 | 1.433 | 1.447 | 1.520 | +0.087 | +0.073 | 0, 0, 0 | 0, 0, 0 | 0, 0, 1 |
Over the eight steps the missed frames are 12, 12 and 12 at v395, against 13, 10 and 4 at v393 and 7, 10 and 6 at v394;
the frame-weighted mean over the plan is 8.341, 8.342 and 8.341 ms (v393 8.341, 8.340, 8.336; v394 8.336, 8.340, 8.335);
script time 1.553, 1.521 and 1.585 ms, mean 1.553 (v393 1.539, 1.497, 1.465, mean 1.500; v394 1.493, 1.485, 1.481, mean
1.486: +0.053 and +0.067). The *rays* steps show missed frames and a worst frame of about 25 ms (fixed: 25.33, 25.10 and
26.79 ms) or 15 to 16 ms (near) in every run, as at v393 and v394; the large frames outside them are 31.50 ms (run 1,
fixed, 8 missed). What the plan checks besides frame time was the same in all three runs: the pack ready (2,000 nodes,
6,000 links, 0 to 1 ms), the picks (a node 2.48 m away after 33 tries, pressed once, hovered 300, 299 and 300 frames; the
near pick 1.35 m after 52 tries, pressed once, hovered 300, 296 and 298), the selection let go ("pressed again") at both
distances, the card carried (held, redrawn 0) and back (not held), and the budget (one chapter and explore, 7 calls an
eye, 0 triangles, 2,004 points, 6 lines, 22,016 KB uploaded, 0 programs, the cards' warming held, 17 of 17).

**3. Whole airports by chapter: v392's two, v394's two and v395's two.** Each cell is script ms a frame / missed frames
a second in the chapter; the last row is the whole run. v394's two and v395's two are on this page (ages 2 min 39 s, 40
min 30 s, 53 min 49 s and 92 min 21 s); v392's two are on the page v391's update loaded (60 and 82 min) and are part
114's.

| Chapter | v392, 1 (08:37, 60 min) | v392, 5 (08:59, 82 min) | v394, D1 (ldb1, 11:58, 2 min 39 s) | v394, D8 (pxfd, 12:36, 40 min 30 s) | **v395, 1 (1o8y, 12:49, 53 min 49 s)** | **v395, 8 (aetc, 13:28, 92 min 21 s)** |
|---:|---|---|---|---|---|---|
| 1 | 1.27 / 0.20 | 1.30 / 0.67 | 1.17 / 0.33 | 1.19 / 0.27 | 1.20 / 0.40 | 1.18 / 0.27 |
| 2 | 1.16 / 0.67 | 1.21 / 0.60 | 1.00 / 0.60 | 1.13 / 0.13 | 1.12 / 0.13 | 1.16 / 0.93 |
| 3 | 1.37 / 0.30 | 1.36 / 1.00 | 1.18 / 0.75 | 1.28 / 0.50 | 1.30 / 0.65 | 1.36 / 0.85 |
| 4 | 1.39 / 0.80 | 1.50 / 1.27 | 1.27 / 1.60 | 1.47 / 0.93 | 1.50 / 0.93 | 1.52 / 1.47 |
| 5 | 1.36 / 1.20 | 1.46 / 1.55 | 1.23 / 1.25 | 1.47 / 1.45 | 1.43 / 1.60 | 1.43 / 1.35 |
| 6 | 1.57 / 1.60 | 1.63 / 1.64 | 1.44 / 1.20 | 1.62 / 1.36 | 1.64 / 1.48 | 1.72 / 0.84 |
| 7 | 1.35 / 0.72 | 1.43 / 1.00 | 1.15 / 0.44 | 1.40 / 1.00 | 1.42 / 0.96 | 1.50 / 0.68 |
| 8 | 1.25 / 0.90 | 1.26 / 0.90 | 1.08 / 0.70 | 1.23 / 1.40 | 1.26 / 1.00 | 1.33 / 0.80 |
| 9 | 1.21 / 0.53 | 1.26 / 0.93 | 1.06 / 0.57 | 1.22 / 1.07 | 1.25 / 1.07 | 1.33 / 0.70 |
| 10 | 1.21 / 0.80 | 1.23 / 0.60 | 1.07 / 0.20 | 1.25 / 0.47 | 1.22 / 0.53 | 1.32 / 0.67 |
| all | 1.325 / 0.789 | 1.378 / 1.058 | 1.174 / 0.768 | 1.342 / 0.900 | 1.351 / 0.937 | 1.406 / 0.847 |

Whole airports in numbers (frame-weighted mean ms, missed a second with the count over 190 s, script ms a frame):

| Run | Mean ms | Missed a second | Script ms | Longest frame | Frames over 25 ms | GPU | Frames |
|---|---:|---:|---:|---:|---:|---:|---:|
| v392, 1 (08:37) | 8.390 | 0.789 (150) | 1.325 | 26 ms | 1 | 77 % | 22,687 |
| v392, 5 (08:59) | 8.408 | 1.058 (201) | 1.378 | 32 ms | 1 | 77 % | 22,672 |
| v394, D1 (ldb1) | 8.388 | 0.768 (146) | 1.174 | 34 ms | 2 | 77 % | 22,720 |
| v394, D8 (pxfd) | 8.395 | 0.900 (171) | 1.342 | 42 ms | 1 | 77 % | 22,693 |
| **v395, 1 (1o8y)** | **8.400** | **0.937 (178)** | **1.351** | 27 ms | 1 | 77 % | 22,681 |
| **v395, 8 (aetc)** | **8.399** | **0.847 (161)** | **1.406** | 39 ms | 2 | 77 % | 22,716 |

Run 1's weakest chapter is 5 (8.44 ms, 1.6 missed a second, GPU 82 %); its worst 5 s slice, at 89.54 s, has 17 missed,
mean 8.54 ms. Run 8's weakest is chapter 4 (8.45 ms, 1.47 missed a second, GPU 88 %); its worst slice by a scan, at 83.64
s, has 12 missed, mean 8.50 ms, and its two frames over 25 ms are 38.97 ms (chapter 2) and 37.69 ms (chapter 4). Run 1
against v394's D8 (13 minutes older page): mean +0.005 ms, missed +7, script +0.009 ms; run 8 against run 1: mean
-0.001 ms, missed -17 (-0.090 a second), script +0.055 ms (higher in eight chapters of ten, +0.02 to +0.10; equal in
chapter 5, -0.02 in chapter 1).

**4. The page's age is what to match.** On this one page, airports' script time and the studio-edit plan's, against the
page's age at the moment the job was taken:

| Job | Page age | Script ms |
|---|---|---:|
| airports, v394 D1 | 2 min 39 s | 1.174 |
| airports, v394 D8 | 40 min 30 s | 1.342 |
| airports, v395 run 1 | 53 min 49 s | 1.351 |
| airports, v395 run 8 | 92 min 21 s | 1.406 |
| studio-edit, v394 1, 2, 3 | 8 min 29 s, 15 min 25 s, 21 min 07 s | 3.780, 3.937, 3.985 |
| studio-edit, v395 1, 2, 3 | 60 min 07 s, 65 min 33 s, 70 min 55 s | 4.078, 4.221, 4.134 |
| studio-edit, v392 1, 2, 3 (another page) | 66 min 33 s, 71 min 46 s, 76 min 59 s | 3.990, 4.209, 4.149 |

Between v394's three runs and v395's three on this page, everything reads higher: the whole plan +0.184 ms in the mean
and +0.244 ms in script time, the two viewing steps (script +0.170 and +0.147 ms; viewing needs no registry) and the
airports runs with them (+0.177 ms of script from D1 to run 1, which is no studio run's work either). So the comparison
with v394 says nothing about the release: the page aged by 50 minutes. The comparison that can be read is with v392's
runs on a page of like age (60 to 71 minutes here against 66 to 77 there; v395's page was about six minutes younger, and
the records do not say how much a step's script time moves in those minutes; v392's own three, 66 to 77 min, were not
monotone). Airports on pages that came up another way, an hour old or more: 1.330 (v390), 1.325 (v392, 60 min), 1.378
(v392, 82 min) and 1.412 (v394 B, part 114); after-the-studio airports runs of parts 107 to 113 read 1.290 to 1.425
(mean 1.372, as part 114 counted them). This page's 1.351 and 1.406 are inside those. At about an hour old, the page the
helper opened reads like the others. This corrects part 114 in one point: part 114's section 5 and finding 3 call the
helper's reopened page a kind of fresh page that reads about 0.12 ms lower in airports. That holds in the first minutes
(1.174 at 2 min 39 s, against 1.263 to 1.332 on the pages that reloaded for an update); it does not hold later: how a
page came up matters in its first minutes, and after about an hour its age is what counts.

**5. The headset's own short run.** None was posted for v395: the shell kept its id, so none was due
(`tools/bench/SPEC.md` 34.1). The long run's wait read 780 s at the first studio-edit job and 800 to 820 s at the others, and
the run never began; the notes' jobs list had no automatic job newer than v394's last at any of
our sends.

**6. Heat.** At the start (12:46) q3x 41 C, CPU and GPU 63 C, thermal 0, Wi-Fi -53 dBm. The headset's own VrApi lines of
all eight jobs (212 to 246 a job, none unreadable) say 41 to 42 C throughout, battery 98 % on AC power; the GPU was busy
76 % in whole airports, 50 % in the studio-edit runs and 57 % in the data network runs, the mean frame rate over a job
119.2 (airports), 110.2 to 111.2 (studio-edit, the pictures and the open included) and 119.6 to 119.8 (data network); the
slowest second of a job was 68 and 76 fps (airports), 34, 19 and 32 fps (the three studio-edit runs) and 72, 91 and 91
fps (data network). No reading of the end of the run was recorded.

## What they found

1. **All eight jobs ran and none failed.** Every record says done, every step ok, release `networks-v395`, r187, 120 Hz,
   0 page errors and no frame-loop error; the studio-edit runs ran 35 steps each with 49 items and 3 trigger cubes in
   reach and all three Undo steps ok (`[1, 0]`); the data network runs ran 33 steps each, the network ready (2,000 nodes,
   6,000 links); edit select returned frames three times.
2. **Against v392's three studio-edit runs, on a page of like age, the rise is inside the band stated before the run.**
   The whole plan: 8.985, 9.055 and 9.009 ms against 8.875, 9.004 and 8.945 (means of three 9.016 against 8.941, +0.075
   ms, band 0.1); script 4.078, 4.221 and 4.134 ms against 3.990, 4.209 and 4.149 (4.144 against 4.116, +0.028 ms, band
   0.2); missed 174, 189 and 186 against 185, 168 and 163 (183.0 against 172.0). The viewing step's script time is equal
   (3.387 against 3.387).
3. **But the eight editing steps each read higher in the mean than v392's**, +0.090 to +0.173 ms (average +0.120), three
   of them (move, size, panel) above all three of v392's runs, with script time +0.023 to +0.100 ms (average +0.057):
   each inside the noise of a step (the spread inside v392's three is 0.04 to 0.37 ms), all of one sign. The two near
   steps and the two viewing steps do not show it (+0.007 to +0.050 ms in the mean). A cost of the order of 0.1 ms in the
   studio's editing mode from the registry's two steps (v394 and v395; v392 has neither) is possible and not shown. Edit
   select missed 8, 10 and 27 frames, the 27 with one 41.92 ms frame.
4. **Against v394's three runs on the same page, when it was 8 to 21 minutes old, everything reads higher**: the whole
   plan +0.184 ms in the mean and +0.244 ms in script time, the viewing steps (script +0.170 and +0.147 ms) and airports
   with it (+0.177 ms of script). The page had aged by 50 minutes, so this comparison says nothing about the release.
5. **The page's age is what to match.** Airports' script time on this page: 1.174 ms at 2 min 39 s (v394), 1.342 at 40
   min 30 s (v394), 1.351 at 53 min 49 s and 1.406 at 92 min 21 s (v395); the studio-edit plan's script time 3.780,
   3.937 and 3.985 at 8 to 21 minutes and 4.078, 4.221 and 4.134 at 60 to 71. At an hour old the page the helper opened
   reads like the pages that were an hour old or more before (airports 1.325 to 1.412, parts 110 to 114). This corrects
   part 114's "two kinds of fresh page" in one point: how a page came up matters in its first minutes; after about an
   hour its age is what counts.
6. **The data network plan three times: nothing moved.** Every step's mean of three is within 0.023 ms of v393's
   (-0.017 to +0.023) and within 0.017 ms of v394's (-0.007 to +0.017); script time +0.010 to +0.087 ms against v393
   (the selected steps highest: selected +0.077, card moved +0.063, near selected +0.067, near selected with the card
   moved +0.087) and +0.017 to +0.103 ms against v394; missed 12, 12 and 12 over the eight steps against v393's 13, 10 and
   4 and v394's 7, 10 and 6; the picks, the card carried, Back, the selection let go and the budget as before. These runs
   were on a page 76 to 87 minutes old, v394's on the same page at 27 to 37 minutes, so the small rise in script time is
   read with section 4.
7. **Airports whole:** 8.400 ms, 0.937 missed a second (178), script 1.351 ms on the page 53 min 49 s old; at the end
   8.399, 0.847 (161), 1.406 (92 min 21 s old). The step inside the page, +0.055 ms of script, is smaller than v394's
   +0.168 (2 min to 40 min).
8. **What is owed: one like-for-like round to tell the registry from the page's age**: the studio-edit plan three times
   on a young page (after a restart of the headset) beside v394's three at that age (3.780, 3.937, 3.985 ms of script;
   8.747, 8.844, 8.906 ms). Until then the reading is: **the release holds by the measure set for it**; a small cost in
   editing mode is not ruled out.
9. **Heat.** q3x 41 to 42 C, CPU and GPU 63 C at the start, thermal 0 (section 6).

**Not tested.** Nothing was looked at by a person in these runs, and nothing ran with a real controller or a worn hand:
the plans' hands are pretended (the pictures were taken and not viewed here). Carrying and sizing each kind of item with
two hands, and each kind's fade while editing (the registry's other hooks for the kinds bliss-xp does not hold: screens,
link cards, data networks and the rest), change only in this release's code and need a worn headset to try. q3u, q2s and
q2c were not measured.

**Verdict.** **v395 holds** by the measure set before the run: the studio-edit plan's three-run mean is +0.075 ms in the
mean and +0.028 ms in script time against v392's on a page of like age, inside 0.1 and 0.2; the data network plan is
within 0.023 ms in the mean of v393's and v394's; all eight jobs are done. The eight editing steps' small, one-signed
rise (about +0.12 ms in the mean) is not ruled out as the registry's. One like-for-like round (finding 8) tells it from
the page's age.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/v395-q3x/` (records, notes, `whole.py`, `cmp3.py`, `dn3.py`),
`v392-q3x/`, `v394-q3x-b/`, `v393-q3x/datanet/`, and the tables' scripts in `part115/` beside them.

## 114. v394 on q3x: the studio's registry of kinds for the screen-like kinds; a first try stopped by the headset, a second on a reopened page (networks-v394, q3x, plan row MR, group C, row 12, step 3a)

**Why.** v394 (pushed 19 December, 10:07:55 UTC; its commit is dated 09:52:18) is step 3a of row 12 of the modularity
and code review (plan row MR, group C). The studio's screens, link cards and data networks no longer have branches of
their own in the studio's shared chains (making an item, removing it, its pose, its box, its card and pane, what a ray
may hit, how far a second hand may size it). They answer through a registry of kinds (`tools/studio/engine/kinds.js`:
`KIND`, `kindOn`), each kind's own file filling its entry with its hooks. Only `stories/studio.js` changed among the
app's files, so the shell kept v393's id (`9e79dcf2367aee46`, shell number 393) and the headset posted no short run. The
studio's build is `14b0729d` (v393's: `e310fa9c`). The bench's studio scene, bliss-xp, holds only objects, trigger
cubes, sounds, groups and sequences, and for those kinds every hook of the registry is empty, so the studio-edit plan
should go the old way through every chain. The data network plan is the one that reaches a kind the step changed, so its
figures were taken at v393 first (A below) and again at v394 (D).

**When and what ran.** q3x only (a Quest 3, the bench's reference; every job `--hs q3x`), one job at a time of ours, no
job cancelled. Four things happened in this order. A: the data network plan three times at v393 (09:51 to 10:06). B: a
first try at v394 (10:10 to 10:52) that stopped. C: the reading of what stopped it (a headless reproduction and a read
of the release's diff, and a read of the failed jobs' records). D: a second try (11:57 to 12:42) with all eight jobs
done. q3x's row first said `networks-v394` at 10:10:57 (3 min 02 s after the push; four looks in a row by 10:11:59).
Every record says the release it ran, three.js r187 (0 repairs), AR at 90 Hz in the header before the job and 120 Hz in
it. The ids are shortened to their last four letters where a table is tight. The times are the job's own (asked, and
ended after its own duration), not the moment a poll found it ended; v394 was pushed after A had ended.

| Try | Run | What | Job | Asked (UTC) | Ended | State |
|---|---|---|---|---|---|---|
| A, v393 | 1 | data network plan | 20261219-095118-nwjp | 09:51:18 | 09:54:52 | done, 33 of 33 steps ok |
| A | 2a | data network plan | 20261219-095536-wx8a | 09:55:36 | at its second step | refused: the site served studio build `e310fa9c`, the job expected `14b0729d` (the checkout had already moved to v394's commit at 09:52:18, and the tool expects the tree's build) |
| A | 2 | data network plan, sent again with `--any-fp` (runs on what the site serves) | 20261219-095827-791q | 09:58:27 | 10:02:01 | done, ran v393's build `e310fa9c` |
| A | 3 | data network plan, `--any-fp` | 20261219-100242-7gdl | 10:02:42 | 10:06:16 | done |
| B, v394 | 1 | airports whole | 20261219-101204-n5vw | 10:12:04 | 10:16:10 | done |
| B | 2 | studio-edit plan | 20261219-101821-pdbg | 10:18:21 | 10:20:33 | **failed** at step 12 (edit select), "timed out after 60 s" |
| B | 2, retry | studio-edit plan | 20261219-102238-xpz8 | 10:22:38 (taken 17.8 s later) | 10:24:09 | **failed** at step 2 (open), "no frame was drawn" |
| B | 2, again | studio-edit plan, sent when the page came back | 20261219-104848-kmej | 10:48:48 | 10:50:15 | **lost**: "the headset dropped it (a reload or a relay restart), no step failed" |
| D, v394 | 1 | airports whole | 20261219-115831-ldb1 | 11:58:31 | 12:02:37 | done |
| D | 2 | studio-edit plan, first | 20261219-120420-eoee | 12:04:20 | 12:08:17 | done, 35 steps ok |
| D | 3 | studio-edit plan, second | 20261219-121116-9gcb | 12:11:16 | 12:15:11 | done |
| D | 4 | studio-edit plan, third | 20261219-121658-qb4e | 12:16:58 | 12:20:52 | done |
| D | 5 | data network plan, first | 20261219-122255-pofd | 12:22:55 | 12:26:29 | done, 33 of 33 steps ok |
| D | 6 | data network plan, second | 20261219-122852-k7dz | 12:28:52 | 12:32:26 | done |
| D | 7 | data network plan, third | 20261219-123236-8w2c | 12:32:36 | 12:36:10 | done |
| D | 8 | airports whole | 20261219-123621-pxfd | 12:36:21 | 12:40:27 | done |

Every job of D ended done, ok, nothing re-run, no `--any-fp` needed (the site served `14b0729d`, as the job expected),
no short run posted (the long run read "waits 14 more min of quiet" at the start and never began). Whole airports played
233 s and measured 190 s (42 s between chapters); each studio-edit run has 35 steps, 12 of them measured, 49 items and 3
trigger cubes in reach, and all three Undo steps ok each time (undo `[1, 0]`). Each data network run has 33 steps, 8
measured, a test network of 2,000 nodes and 6,000 links. The cable helper's open job `20261219-115550-7oyb` opened the
page for D; nothing else ran on that page before run 1. Every page age below is counted from the page's own boot stamp
in the job records (the reports of A and D counted from the release's first look, 09:10:46 and 11:56:50: for A that is 9
min before the page's boot, which was a reload at 09:19:39, and for D a minute after it; parts 110 to 113 counted from
the first look too, and section 5 says why it matters).

Scratch folders (outside the tree): `/tmp/claude-0/s/554467395500/scratchpad/v393-q3x/datanet/` (A), `v394-q3x/` (B),
`v394-hang/` (C), `v394-q3x-b/` (D); the structured reports `datanet-v393-result.json`, `v394-hang-result.json` and
`measure-v394b-result.json` in `/tmp/claude-0/s/554467395500/scratchpad/`.

**The stop of the first try (B and C).** The first airports run was done and clean. The studio-edit plan's steps 1 to 11
were ok (open 3.7 s, viewing, three pictures, edit on, edit idle, edit point, all as v392's). Step 12, *edit select*,
presses a trigger on one object at 0.3 s and measures 10 s. It never gave frames: the record says "undefined frames, 0
presses", and the job failed after 61.4 s, "timed out after 60 s". The retry could not even open the studio, and the
third job was lost. What the records and the helper show, in time order (UTC):

| Time | What |
|---|---|
| 10:12:04 to 10:16:10 | airports whole (n5vw), done: 8.409 ms, 1.037 missed a second, script 1.412 ms. The page had booted at 09:19:39 (section 5) |
| 10:18:21 | studio-edit (pdbg) asked, taken 0.5 s later; steps 1 to 11 ok; the headset's own VrApi lines come every second, 106 to 121 fps, GPU 47 to 54 %, 41 to 42 C (steps 3 to 11: 102 to 119 fps a step) |
| about 10:19:30 | step 12 (edit select) begins; the press is due at 0.3 s |
| 10:19:33 | the last VrApi line of the headset (fps 72, 48 stale frames, like two earlier hiccups at 10:18:55 and 10:19:15); none after it, to the end of the job and in the next job |
| 10:20:33 | the page's script posts the failure, "timed out after 60 s" (the 60 s is the bench's own wait for the step's frames: three times the step's 10 s plus 30 s); the report at the job's start and the next one say errors 0 and no frame-loop error; the page's own timer and relay link still worked |
| 10:22:38 | the retry (xpz8) is asked and taken 17.8 s late (usually 0.5 s); its first report takes 1.6 s (usually 0.0): visibility **hidden**, the session still `ar` at 120 Hz, "0 hands, 0 controllers (no session frame: poses not read)", depth sensing last answered 224 s earlier, errors 0 |
| 10:24:09 | xpz8 fails at *open*, "no frame was drawn", after 69.0 s; no VrApi lines; 43 C |
| 10:37 | the helper: Quest Browser in front, **no bench page**, 32 C, the page polling slowly (the headset cooled 42, 32, and 27 C by the helper's last look at 11:09) |
| 10:46 | the page is back, the story emptied after two quiet minutes (the Stories screen) |
| 10:48:49 | the next job (kmej) is taken; it is lost at 10:50:15 (86.6 s) with no step run |
| about 10:52 | the page said `networks-v393` once (the stored shell after a restart), and nothing from about 10:55; at 11:11 `status` exited 3, nothing listening |
| 11:08 | the cable helper's reopen failed: "adb: device offline" (the main conversation's note; not in a job record) |
| about 11:13 | the owner looked at the headset itself and found it normal, its sensor covered, fully charged (the owner's word; not in a job record) |
| 11:15:40 | a picture through the helper (job `c3ro`): the app awake on its Stories screen, in AR, the headset lying on a table, not in bench mode |
| 11:55:50 | the helper's second reopen: q3x back in bench mode on v394 (boot stamp 11:55:51) |

**The reproduction and the read (C), in short.** Two agents. The first ran the bench's own code
(`extras/bench/bench.js`) through the real plan against a local relay, in a headless pretend Quest, on v394 and on v393
alike: the real plan in AR with controllers, in AR with two tracked hands (as q3x had), in VR, and (v394 only) a plan
that selects each of the 49 items in reach in turn, then airports opened first and the plan after it. Every run ended
done with no page or console error and the session's two frame callbacks pending all the time, on both versions. The
only differences were headless artefacts the same on both: after airports the studio's first picture blocks the page 35
to 40 s and times out, one wait stalls about 27 s, and VR polls slowly in the cycle step. The first agent also read the
release's diff (22dd2c1 to 6aee235; among the app's files only `stories/studio.js`; the built file agrees with its
sources; `tools/studio/test-kinds.mjs` passes 383 checks): every hook is empty for the kinds bliss-xp holds, each chain
falls through to its old branch, `makeItem` always sets the kind's entry, and nothing in `kinds.js` loops after load.
Its verdict: not the release. The other agent, reading the failed jobs' records, could not choose between the release
and the headset by the records alone: the press was 3 s before the frames stopped (which weighs a little towards the
release, from one sample), the plan had not failed in six runs before (v390 and v392), but no error was counted, a
thrown error would not stop the headset's own frame lines, the steps before it ran as fast as v392's through the same
rewired paths, and the select step's item at v394 was not recorded (at v392 all three runs selected the same `sstart`, a
sound, which has no hooks). The Quest's own logs (logcat, a tombstone of the browser's GPU or renderer process, 10:19 to
10:23) could say what stopped it; they were not pulled.

**The first try's three measured steps, beside the second try's first run and v392's.** The steps before the stop, on
the page that was 59 min old (pdbg), read as v392's did on its old page, and higher than the reopened page's. Each cell
is mean ms / 95th percentile ms / worst frame ms / missed frames / script ms a frame / frames.

| Step | v394 first try, pdbg (page 58 min 42 s) | v394 second try, run 1, eoee (page 8 min 29 s, reopened) | v392, run 1, k6zn (page 66 min 33 s) |
|---|---|---|---|
| viewing | 8.45 / 10 / 16.3 / 20 / 3.28 / 1194 | 8.36 / 9.35 / 15.03 / 5 / 3.09 / 1203 | 8.42 / 9.9 / 20.6 / 13 / 3.22 / 1198 |
| edit idle | 8.76 / 9.91 / 18.73 / 3 / 4.05 / 1142 | 8.5 / 9.77 / 18.85 / 13 / 3.65 / 1176 | 8.64 / 9.95 / 18.26 / 10 / 3.90 / 1158 |
| edit point | 9.2 / 10.73 / 50.17 / 19 / 4.44 / 1088 | 8.89 / 10.52 / 19.02 / 8 / 4.09 / 1125 | 9.09 / 10.66 / 18.76 / 10 / 4.33 / 1101 |

**1. The studio-edit plan, step by step, six runs (v392 and v394's second try).** The same order and the same plan as
part 112: airports first, then three studio-edit runs. Each cell is mean ms / 95th percentile ms / worst frame ms /
missed frames / script ms a frame / frames. A step's length is in its second column, so missed frames are comparable
only between runs of one step. The v392 runs were on a page 66 to 77 min old (from its boot), v394's on a reopened page
8 to 21 min old.

| Step | Seconds | v392, 1 (k6zn) | v392, 2 (q1hh) | v392, 3 (k0qr) | v394, 1 (eoee) | v394, 2 (9gcb) | v394, 3 (qb4e) |
|---|---:|---|---|---|---|---|---|
| viewing | 10 | 8.42 / 9.9 / 20.6 / 13 / 3.22 / 1198 | 8.45 / 9.99 / 16.76 / 23 / 3.54 / 1187 | 8.51 / 10.04 / 36.08 / 31 / 3.40 / 1179 | 8.36 / 9.35 / 15.03 / 5 / 3.09 / 1203 | 8.49 / 10.2 / 16.53 / 26 / 3.30 / 1179 | 8.47 / 10.34 / 16.05 / 29 / 3.26 / 1183 |
| edit idle | 10 | 8.64 / 9.95 / 18.26 / 10 / 3.90 / 1158 | 9.01 / 10.28 / 12.18 / 0 / 4.30 / 1110 | 8.72 / 9.94 / 12.02 / 0 / 4.11 / 1148 | 8.5 / 9.77 / 18.85 / 13 / 3.65 / 1176 | 8.62 / 9.79 / 15.14 / 1 / 3.88 / 1161 | 8.79 / 10.1 / 13.02 / 1 / 4.01 / 1138 |
| edit point | 10 | 9.09 / 10.66 / 18.76 / 10 / 4.33 / 1101 | 9.31 / 10.68 / 21.79 / 15 / 4.57 / 1074 | 9.22 / 10.7 / 13.6 / 5 / 4.53 / 1085 | 8.89 / 10.52 / 19.02 / 8 / 4.09 / 1125 | 9.08 / 10.57 / 15.02 / 3 / 4.31 / 1101 | 9.2 / 10.95 / 29.8 / 21 / 4.32 / 1087 |
| edit select | 10 | 9.05 / 10.22 / 26.74 / 9 / 4.26 / 1106 | 9.29 / 10.48 / 21.82 / 10 / 4.54 / 1077 | 9.17 / 10.44 / 19.35 / 1 / 4.47 / 1092 | 8.84 / 10.06 / 28.46 / 7 / 4.03 / 1132 | 9.01 / 10.29 / 19.72 / 7 / 4.22 / 1111 | 9.08 / 10.36 / 20.09 / 5 / 4.26 / 1102 |
| edit cycle | 20 | 9.36 / 11.08 / 39.05 / 54 / 4.57 / 2137 | 9.46 / 11.12 / 24.09 / 37 / 4.73 / 2115 | 9.39 / 11.07 / 25.18 / 38 / 4.67 / 2130 | 9.11 / 10.63 / 36.26 / 44 / 4.29 / 2196 | 9.19 / 10.7 / 24 / 38 / 4.40 / 2176 | 9.29 / 10.84 / 25.42 / 45 / 4.48 / 2153 |
| edit cubes | 10 | 9.22 / 10.64 / 21.47 / 20 / 4.46 / 1085 | 9.49 / 11 / 21.64 / 21 / 4.72 / 1054 | 9.35 / 10.98 / 20.4 / 15 / 4.63 / 1071 | 9.04 / 10.56 / 19.67 / 11 / 4.21 / 1106 | 9.19 / 10.66 / 20.77 / 18 / 4.40 / 1089 | 9.29 / 10.61 / 23.2 / 17 / 4.47 / 1077 |
| edit move | 10 | 9.22 / 10.55 / 21.47 / 11 / 4.52 / 1085 | 9.44 / 10.91 / 21.1 / 14 / 4.73 / 1060 | 9.38 / 10.85 / 24.19 / 15 / 4.69 / 1067 | 9.07 / 10.53 / 20.19 / 9 / 4.28 / 1103 | 9.2 / 10.63 / 20.4 / 9 / 4.46 / 1088 | 9.32 / 10.67 / 19.77 / 11 / 4.50 / 1073 |
| edit size | 5 | 9.13 / 10.57 / 15.85 / 2 / 4.43 / 548 | 9.26 / 10.67 / 16.9 / 4 / 4.63 / 540 | 9.21 / 10.56 / 16.6 / 4 / 4.56 / 543 | 8.99 / 10.41 / 15.26 / 3 / 4.15 / 556 | 9.08 / 10.48 / 16.69 / 3 / 4.35 / 551 | 9.22 / 10.65 / 18.38 / 10 / 4.40 / 543 |
| edit panel | 5 | 9 / 10.23 / 24.56 / 5 / 4.21 / 556 | 9.04 / 10.44 / 14.61 / 3 / 4.36 / 553 | 9.04 / 10.37 / 15.43 / 3 / 4.36 / 553 | 8.83 / 10.21 / 19.54 / 8 / 3.89 / 567 | 8.95 / 10.55 / 20.14 / 5 / 4.10 / 559 | 9 / 10.3 / 14.24 / 3 / 4.19 / 556 |
| near edit idle | 10 | 8.38 / 9.45 / 22.36 / 8 / 3.19 / 1194 | 8.37 / 9.43 / 16.62 / 4 / 3.37 / 1195 | 8.37 / 9.4 / 15.41 / 5 / 3.35 / 1195 | 8.36 / 9.33 / 21.57 / 4 / 3.07 / 1197 | 8.39 / 9.58 / 17.65 / 8 / 3.14 / 1193 | 8.38 / 9.36 / 18.52 / 9 / 3.18 / 1194 |
| near edit move | 10 | 8.49 / 9.95 / 19.52 / 28 / 3.50 / 1178 | 8.49 / 9.89 / 23.23 / 23 / 3.69 / 1178 | 8.49 / 9.96 / 24.91 / 27 / 3.71 / 1179 | 8.44 / 9.49 / 25.21 / 17 / 3.44 / 1186 | 8.5 / 9.92 / 20.7 / 24 / 3.50 / 1177 | 8.45 / 9.61 / 22.48 / 17 / 3.54 / 1184 |
| viewing again | 10 | 8.4 / 9.84 / 16.53 / 15 / 3.32 / 1190 | 8.4 / 9.83 / 15.42 / 14 / 3.42 / 1194 | 8.45 / 10.07 / 16.76 / 19 / 3.39 / 1186 | 8.46 / 10.2 / 16.84 / 21 / 3.10 / 1194 | 8.41 / 9.92 / 16.96 / 16 / 3.24 / 1200 | 8.4 / 9.91 / 16.55 / 11 / 3.29 / 1192 |

Totals over the twelve measured steps (frame-weighted; missed a second is over the 120 s):

| Run | Page age | Frames | Mean ms | Script ms | Missed |
|---|---|---:|---:|---:|---:|
| v392, 1 (k6zn) | 66 min 33 s | 13,536 | 8.875 | 3.990 | 185 (1.542 a second) |
| v392, 2 (q1hh) | 71 min 46 s | 13,337 | 9.004 | 4.209 | 168 (1.400) |
| v392, 3 (k0qr) | 76 min 59 s | 13,428 | 8.945 | 4.149 | 163 (1.358) |
| **v394, 1 (eoee)** | 8 min 29 s | 13,741 | **8.747** | **3.780** | **150 (1.250)** |
| **v394, 2 (9gcb)** | 15 min 25 s | 13,585 | **8.844** | **3.937** | **158 (1.317)** |
| **v394, 3 (qb4e)** | 21 min 07 s | 13,482 | **8.906** | **3.985** | **179 (1.492)** |
| v392, mean of three | | | 8.941 | 4.116 | 172.0 |
| v394, mean of three | | | 8.832 | 3.901 | 162.3 |
| difference | | | -0.109 | -0.215 | -9.7 |
| spread inside v392 (largest minus smallest) | | | 0.129 | 0.219 | 22 |
| spread inside v394 | | | 0.159 | 0.205 | 29 |

The two releases' steps side by side (means of three; a spread is the largest minus the smallest within a release):

| Step | Mean ms, v392 (3) | Mean ms, v394 (3) | Difference | Spread v392 | Spread v394 | Script ms, v392 | Script ms, v394 | Difference | Missed, v392 | Missed, v394 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| viewing | 8.460 | 8.440 | -0.020 | 0.09 | 0.13 | 3.387 | 3.217 | -0.170 | 22.3 | 20.0 |
| edit idle | 8.790 | 8.637 | -0.153 | 0.37 | 0.29 | 4.103 | 3.847 | -0.257 | 3.3 | 5.0 |
| edit point | 9.207 | 9.057 | -0.150 | 0.22 | 0.31 | 4.477 | 4.240 | -0.237 | 10.0 | 10.7 |
| edit select | 9.170 | 8.977 | -0.193 | 0.24 | 0.24 | 4.423 | 4.170 | -0.253 | 6.7 | 6.3 |
| edit cycle | 9.403 | 9.197 | -0.207 | 0.10 | 0.18 | 4.657 | 4.390 | -0.267 | 43.0 | 42.3 |
| edit cubes | 9.353 | 9.173 | -0.180 | 0.27 | 0.25 | 4.603 | 4.360 | -0.243 | 18.7 | 15.3 |
| edit move | 9.347 | 9.197 | -0.150 | 0.22 | 0.25 | 4.647 | 4.413 | -0.233 | 13.3 | 9.7 |
| edit size | 9.200 | 9.097 | -0.103 | 0.13 | 0.23 | 4.540 | 4.300 | -0.240 | 3.3 | 5.3 |
| edit panel | 9.027 | 8.927 | -0.100 | 0.04 | 0.17 | 4.310 | 4.060 | -0.250 | 3.7 | 5.3 |
| near edit idle | 8.373 | 8.377 | +0.003 | 0.01 | 0.03 | 3.303 | 3.130 | -0.173 | 5.7 | 7.0 |
| near edit move | 8.490 | 8.463 | -0.027 | 0.00 | 0.06 | 3.633 | 3.493 | -0.140 | 26.0 | 19.3 |
| viewing again | 8.417 | 8.423 | +0.007 | 0.05 | 0.06 | 3.377 | 3.210 | -0.167 | 16.0 | 16.0 |

The three-run mean of v394 is below v392's in ten of the twelve steps in mean (edit cycle -0.207 ms, edit select -0.193,
edit cubes -0.180 the largest), above in two (near edit idle +0.003, viewing again +0.007). In script time it is below
in all twelve (-0.140 to -0.267 ms), and all three v394 runs are below all three v392 runs in seven steps (edit point,
edit cycle, edit move, edit size, edit panel, near edit idle, viewing again); in mean only edit cycle has all three
below. In missed frames no step has all three runs on one side of v392's; the per-step means are 20.0 to 42.3 and 3.3 to
19.3 against 22.3 to 43.0 and 3.3 to 26.0. Whole-plan mean and script time rise with the run on the second try's page
(8.747, 8.844, 8.906 ms; 3.780, 3.937, 3.985 ms), where v392's were not monotone (8.875, 9.004, 8.945; 3.990, 4.209,
4.149). Section 5 reads why the second try's figures are lower.

**2. The step that stopped the first try, edit select.** One object selected, its tags and outline; 10 s. Mean / 95th
percentile / worst frame / missed / script / frames:

| Release | Run | Mean ms | 95th | Worst frame | Missed | Script ms | Frames |
|---|---|---:|---:|---:|---:|---:|---:|
| v388 (part 108) | A (1q55) | 9.32 | 10.61 | 26.22 | 8 | 4.62 | 1,073 |
| v388 | B (uy34) | 9.17 | 10.43 | 21.45 | 3 | 4.52 | 1,091 |
| v390 | 1 | 9.24 | 10.68 | 29.75 | 26 | 4.39 | 1,083 |
| v390 | 2 | 9.32 | 10.67 | 54.41 | 32 | 4.44 | 1,074 |
| v390 | 3 | 9.27 | 10.69 | 26.34 | 24 | 4.43 | 1,079 |
| v392 | 1 (k6zn) | 9.05 | 10.22 | 26.74 | 9 | 4.26 | 1,106 |
| v392 | 2 (q1hh) | 9.29 | 10.48 | 21.82 | 10 | 4.54 | 1,077 |
| v392 | 3 (k0qr) | 9.17 | 10.44 | 19.35 | 1 | 4.47 | 1,092 |
| v394, first try | (pdbg) | no frames, "timed out after 60 s" | | | | | |
| **v394, second try** | 1 (eoee) | 8.84 | 10.06 | 28.46 | **7** | 4.03 | 1,132 |
| **v394** | 2 (9gcb) | 9.01 | 10.29 | 19.72 | **7** | 4.22 | 1,111 |
| **v394** | 3 (qb4e) | 9.08 | 10.36 | 20.09 | **5** | 4.26 | 1,102 |

All three runs of the second try selected the same object as v392's (`sstart`, the Startup swell, one press) and
returned frames; missed 7, 7 and 5 against v392's 9, 10 and 1 and v390's 26, 32 and 24.

**3. The data network plan, step by step, six runs (v393 three at A, v394 three at D).** The plan opens the test data
network (2,000 nodes, 6,000 links) with editing off, waits for its pack to load (a 20 s probe), then measures a fixed
view and a near view in four steps each: nothing, the ray swept across it (*rays*), one node selected, its card carried
0.5 m nearer by the grip and put back (Back). Each cell is mean ms / 95th percentile ms / worst frame ms / missed frames
/ script ms a frame / frames; every step is 10 s. The v393 runs were on a page 32, 39 and 43 min old (boot 09:19:39),
v394's on a reopened page 27, 33 and 37 min old.

| Step | Seconds | v393, 1 (nwjp) | v393, 2 (791q) | v393, 3 (7gdl) | v394, 1 (pofd) | v394, 2 (k7dz) | v394, 3 (8w2c) |
|---|---:|---|---|---|---|---|---|
| fixed | 10 | 8.36 / 9.1 / 16.13 / 4 / 1.38 / 1200 | 8.33 / 9.1 / 10.66 / 0 / 1.35 / 1202 | 8.34 / 9.01 / 10.35 / 0 / 1.31 / 1202 | 8.36 / 9.07 / 16.42 / 4 / 1.34 / 1198 | 8.36 / 9.31 / 19.79 / 3 / 1.33 / 1199 | 8.33 / 9.12 / 10.25 / 0 / 1.32 / 1202 |
| rays | 10 | 8.38 / 9.24 / 25.54 / 8 / 1.67 / 1193 | 8.35 / 9.03 / 24.54 / 2 / 1.56 / 1198 | 8.35 / 9.18 / 25.31 / 3 / 1.53 / 1197 | 8.35 / 9.12 / 25.29 / 3 / 1.64 / 1199 | 8.38 / 9.19 / 28.96 / 7 / 1.55 / 1194 | 8.34 / 9.16 / 19.26 / 1 / 1.50 / 1200 |
| selected | 10 | 8.33 / 8.97 / 10.72 / 0 / 1.63 / 1203 | 8.33 / 8.92 / 10.75 / 0 / 1.59 / 1202 | 8.33 / 8.95 / 10.48 / 0 / 1.53 / 1203 | 8.33 / 8.87 / 9.91 / 0 / 1.60 / 1203 | 8.33 / 8.94 / 10.21 / 0 / 1.55 / 1203 | 8.33 / 9.09 / 10.59 / 0 / 1.55 / 1203 |
| selected, card moved | 10 | 8.33 / 9.04 / 10.35 / 0 / 1.66 / 1202 | 8.33 / 9.09 / 10.11 / 0 / 1.65 / 1202 | 8.33 / 9.06 / 11.16 / 0 / 1.55 / 1202 | 8.33 / 8.96 / 9.87 / 0 / 1.57 / 1203 | 8.33 / 8.96 / 9.92 / 0 / 1.60 / 1203 | 8.33 / 8.97 / 10.06 / 0 / 1.57 / 1203 |
| near | 10 | 8.33 / 9 / 11.35 / 0 / 1.40 / 1202 | 8.33 / 9.04 / 10.07 / 0 / 1.32 / 1202 | 8.33 / 8.96 / 10.26 / 0 / 1.32 / 1202 | 8.33 / 8.97 / 10.38 / 0 / 1.34 / 1203 | 8.33 / 9.05 / 11.04 / 0 / 1.39 / 1203 | 8.33 / 9.01 / 10.11 / 0 / 1.33 / 1203 |
| near rays | 10 | 8.34 / 9.02 / 15.83 / 1 / 1.56 / 1199 | 8.35 / 9.04 / 15.38 / 2 / 1.55 / 1198 | 8.34 / 9.09 / 15.96 / 1 / 1.51 / 1199 | 8.33 / 9.01 / 10.15 / 0 / 1.52 / 1201 | 8.33 / 9.17 / 10.34 / 0 / 1.47 / 1201 | 8.34 / 9.1 / 16.44 / 1 / 1.54 / 1200 |
| near selected | 10 | 8.33 / 9.1 / 10.9 / 0 / 1.56 / 1203 | 8.37 / 8.96 / 33.08 / 6 / 1.55 / 1199 | 8.34 / 9.13 / 12.26 / 0 / 1.53 / 1201 | 8.33 / 9.03 / 10.91 / 0 / 1.52 / 1203 | 8.33 / 9.02 / 10.05 / 0 / 1.55 / 1204 | 8.35 / 9.17 / 19.1 / 4 / 1.55 / 1200 |
| near selected, card moved | 10 | 8.33 / 8.98 / 10.01 / 0 / 1.45 / 1203 | 8.33 / 8.99 / 10.32 / 0 / 1.41 / 1203 | 8.33 / 8.92 / 11.81 / 0 / 1.44 / 1203 | 8.33 / 9.06 / 10.32 / 0 / 1.41 / 1204 | 8.33 / 8.84 / 11.42 / 0 / 1.44 / 1203 | 8.33 / 8.91 / 9.73 / 0 / 1.49 / 1203 |

Three-run means and spreads (largest minus smallest), v394 against v393:

| Step | Mean ms v393 | v394 | Difference | Spread | Script ms v393 | v394 | Difference | Spread | Missed v393 (3 runs) | v394 (3 runs) |
|---|---:|---:|---:|---|---:|---:|---:|---|---|---|
| fixed | 8.343 | 8.350 | +0.007 | 0.03 / 0.03 | 1.347 | 1.330 | -0.017 | 0.07 / 0.02 | 4, 0, 0 | 4, 3, 0 |
| rays | 8.360 | 8.357 | -0.003 | 0.03 / 0.04 | 1.587 | 1.563 | -0.023 | 0.14 / 0.14 | 8, 2, 3 | 3, 7, 1 |
| selected | 8.330 | 8.330 | 0 | 0 / 0 | 1.583 | 1.567 | -0.017 | 0.10 / 0.05 | 0, 0, 0 | 0, 0, 0 |
| selected, card moved | 8.330 | 8.330 | 0 | 0 / 0 | 1.620 | 1.580 | -0.040 | 0.11 / 0.03 | 0, 0, 0 | 0, 0, 0 |
| near | 8.330 | 8.330 | 0 | 0 / 0 | 1.347 | 1.353 | +0.007 | 0.08 / 0.06 | 0, 0, 0 | 0, 0, 0 |
| near rays | 8.343 | 8.333 | -0.010 | 0.01 / 0.01 | 1.540 | 1.510 | -0.030 | 0.05 / 0.07 | 1, 2, 1 | 0, 0, 1 |
| near selected | 8.347 | 8.337 | -0.010 | 0.04 / 0.02 | 1.547 | 1.540 | -0.007 | 0.03 / 0.03 | 0, 6, 0 | 0, 0, 4 |
| near selected, card moved | 8.330 | 8.330 | 0 | 0 / 0 | 1.433 | 1.447 | +0.013 | 0.04 / 0.08 | 0, 0, 0 | 0, 0, 0 |

Over the eight steps the missed frames are 13, 10 and 4 at v393 and 7, 10 and 6 at v394; the frame-weighted mean over
the plan is 8.341, 8.340, 8.336 ms and 8.336, 8.340, 8.335 ms; script time 1.539, 1.497, 1.465 ms and 1.493, 1.485,
1.481 ms. The *rays* steps always show missed frames and a worst frame of about 25 ms (fixed) or 15 ms (near, three of
six runs) in every run of both releases; the single large frames outside them are 33.08 ms (v393 run 2, near selected)
and 28.96 ms (v394 run 2, rays). What the plan checks besides frame time was the same in all six runs: the pack ready
(2,000 nodes, 6,000 links, 0 to 1 ms), the picks (a node 2.48 m away after 33 tries, pressed once, hovered about 300
frames; the near pick 1.35 m after 52 tries, pressed once), the selection let go ("pressed again") at both distances,
the card carried (held, redrawn 0) and back (not held), and the budget (one chapter and explore, 7 calls an eye, 0
triangles, 2,004 points, 6 k lines, 22,016 KB uploaded, 0 programs, the cards' warming held). The studio opened the
network in 2.3, 2.5 and 2.0 s at v393 (load 335, 376 and 378 ms) and 2.9, 2.6 and 2.1 s at v394 (327, 334 and 385 ms).

**4. Whole airports by chapter: v392's two, v393's two and v394's three.** Each cell is script ms a frame / missed
frames a second in the chapter; the last row is the whole run. The columns say the clock, the page's age (from its boot
stamp) and how the page came up; section 5 reads them.

| Chapter | v392, 1 (08:37, 60 min, the page v391's update loaded) | v392, 5 (08:59, 82 min) | v393, 1 (09:12, 3 min, reloaded for the update) | v393, 3 (09:43, 24 min, a reload at 09:19:39) | **v394, B (n5vw, 10:12, 52 min, the 09:19:39 page)** | **v394, D1 (ldb1, 11:58, 3 min, opened by the helper)** | **v394, D8 (pxfd, 12:36, 41 min)** |
|---:|---|---|---|---|---|---|---|
| 1 | 1.27 / 0.20 | 1.30 / 0.67 | 1.19 / 0.20 | 1.22 / 1.07 | 1.28 / 0.40 | 1.17 / 0.33 | 1.19 / 0.27 |
| 2 | 1.16 / 0.67 | 1.21 / 0.60 | 1.13 / 0.60 | 1.11 / 0.40 | 1.19 / 1.07 | 1.00 / 0.60 | 1.13 / 0.13 |
| 3 | 1.37 / 0.30 | 1.36 / 1.00 | 1.33 / 0.85 | 1.28 / 0.70 | 1.43 / 0.85 | 1.18 / 0.75 | 1.28 / 0.50 |
| 4 | 1.39 / 0.80 | 1.50 / 1.27 | 1.43 / 1.13 | 1.39 / 1.40 | 1.55 / 1.33 | 1.27 / 1.60 | 1.47 / 0.93 |
| 5 | 1.36 / 1.20 | 1.46 / 1.55 | 1.38 / 1.15 | 1.37 / 1.80 | 1.48 / 1.90 | 1.23 / 1.25 | 1.47 / 1.45 |
| 6 | 1.57 / 1.60 | 1.63 / 1.64 | 1.55 / 1.28 | 1.55 / 1.44 | 1.74 / 1.40 | 1.44 / 1.20 | 1.62 / 1.36 |
| 7 | 1.35 / 0.72 | 1.43 / 1.00 | 1.34 / 0.76 | 1.33 / 1.04 | 1.44 / 0.84 | 1.15 / 0.44 | 1.40 / 1.00 |
| 8 | 1.25 / 0.90 | 1.26 / 0.90 | 1.21 / 1.10 | 1.18 / 1.20 | 1.31 / 1.00 | 1.08 / 0.70 | 1.23 / 1.40 |
| 9 | 1.21 / 0.53 | 1.26 / 0.93 | 1.18 / 0.67 | 1.16 / 0.87 | 1.28 / 0.80 | 1.06 / 0.57 | 1.22 / 1.07 |
| 10 | 1.21 / 0.80 | 1.23 / 0.60 | 1.15 / 0.73 | 1.18 / 0.47 | 1.26 / 0.67 | 1.07 / 0.20 | 1.25 / 0.47 |
| all | 1.325 / 0.789 | 1.378 / 1.058 | 1.302 / 0.853 | 1.290 / 1.053 | 1.412 / 1.037 | 1.174 / 0.768 | 1.342 / 0.900 |

Whole airports in numbers (frame-weighted mean ms, missed a second with the count over 190 s, script ms a frame):

| Run | Mean ms | Missed a second | Script ms | Longest frame | Frames over 25 ms | GPU | Frames |
|---|---:|---:|---:|---:|---:|---:|---:|
| v392, 1 (08:37) | 8.390 | 0.789 (150) | 1.325 | 26 ms | 1 | 77 % | 22,687 |
| v392, 5 (08:59) | 8.408 | 1.058 (201) | 1.378 | 32 ms | 1 | 77 % | 22,672 |
| v393, 1 (09:12) | 8.400 | 0.853 (162) | 1.302 | 41 ms | 2 | 77 % | 22,679 |
| v393, 3 (09:43) | 8.406 | 1.053 (200) | 1.290 | 48 ms | 4 | 77 % | 22,649 |
| **v394, B (n5vw, 10:12)** | **8.409** | **1.037 (197)** | **1.412** | 23 ms | 0 | 77 % | 22,680 |
| **v394, D1 (ldb1, 11:58)** | **8.388** | **0.768 (146)** | **1.174** | 34 ms | 2 | 77 % | 22,720 |
| **v394, D8 (pxfd, 12:36)** | **8.395** | **0.900 (171)** | **1.342** | 42 ms | 1 | 77 % | 22,693 |

Run D1's weakest chapter is 4 (8.45 ms, 1.6 missed a second, GPU 88 %); its worst 5 s slice, at 120.27 s, has 17 missed,
mean 8.65 ms, longest frame 17.74 ms. Run D8's weakest is chapter 5 (8.43 ms, 1.45 missed a second, GPU 81 %); its worst
slice by a scan, at 120.25 s, has 17 missed, mean 8.60 ms (the tool's own reading of its weakest chapter says t 89 s, 14
missed, 8.51 ms: the same record read two ways, as in part 113). Run B's weakest is chapter 5 (8.46 ms, 1.9 missed a
second, GPU 81 %), its worst slice at 89.51 s (14 missed, 8.49 ms). D1 against v392's first run: mean -0.002 ms, missed
-4 (-0.021 a second), script -0.151 ms; against v393's first: -0.012 ms, -16, -0.128 ms; against B: -0.021 ms, -51,
-0.238 ms. Script time in D1 is below v393's first run in all ten chapters (by 0.02 to 0.19 ms). D8 against v392's last:
mean -0.013 ms, missed -30 (-0.158 a second), script -0.036 ms; against v393's last: -0.011 ms, -29, +0.052 ms. **The
step inside the page, D8 against D1: script +0.168 ms** (higher in all ten chapters, +0.02 to +0.25), mean +0.007 ms,
missed +25 (+0.132 a second); on earlier pages the step was +0.053 (v392), +0.062 (v391), +0.076 (v390) and -0.012
(v393).

**5. Two kinds of fresh page, and the page ages.** The job records carry the page's boot stamp (`boot`), and it says
what the page's age was. Parts 110 to 113 counted ages from the release's first look at the release; for a release that
changes the shell the page reloads itself for it and the two agree within a minute or two, but a release that changes
only the studio (v390, v392, v394) does not reload the page, so the count started at an hour-old page. The first
airports run on each page the records have, with its script time:

| Run | Page's boot | Age when asked | How the page came up | Script ms (whole airports) |
|---|---|---|---|---:|
| v384, 1 (23:08, 18 Dec) | 22:56:41 | 12 min 02 s | reopened by the helper (the main conversation's note, part 107) | 1.156 |
| v384, 2 (23:13) | 22:56:41 | 17 min 03 s | the same page | 1.135 |
| v385 (00:56) | 00:52:38 | 3 min 42 s | reloaded for the update | 1.277 |
| v386 (02:50) | 02:47:01 | 3 min 24 s | reloaded for the update | 1.306 |
| v388, 1 (04:47) | 04:43:16 | 4 min 16 s | reloaded for the update | 1.332 |
| v389, 1 (05:58) | 05:56:39 | 1 min 24 s | reloaded for the update | 1.302 |
| v390, 1 (06:52) | 05:56:39 | 56 min 09 s | v389's page, not reloaded (studio-only release) | 1.330 |
| v391, 1 (07:38) | 07:37:03 | 1 min 25 s | reloaded for the update | 1.263 |
| v392, 1 (08:37) | 07:37:03 | 60 min 17 s | v391's page, not reloaded | 1.325 |
| v393, 1 (09:12) | 09:09:25 | 2 min 58 s | reloaded for the update | 1.302 |
| v394, B (10:12) | 09:19:39 | 52 min 25 s | the page of 09:19:39, a reload during v393's short run (between its parts 4 and 5), not asked for by a release; the records do not say why | 1.412 |
| **v394, D1 (11:58)** | **11:55:51** | **2 min 40 s** | **opened by the cable helper** | **1.174** |

The six new pages that reloaded for an update (v385, v386, v388, v389, v391, v393) read 1.263 to 1.332 ms (mean 1.297);
D1, a new page of the same age, reads 1.174, 0.123 below that mean and below every one of them; v384's two runs on the
helper's reopened page (1.156, 1.135) are the only other pages the helper opened in these two days. The pages that were
an hour old read 1.330 (v390), 1.325 (v392) and 1.412 (B); B was not a fresh page at all: it had played the studio (the
short run's studio step at 09:21), ppicell, airports and three data network runs, and its 1.412 sits at the top of the
after-the-studio airports runs of parts 107 to 113 (1.290 to 1.425, mean 1.372). The studio-edit steps say the same: the
first try's three steps on the 59-minute-old page (3.28, 4.05, 4.44 ms of script) are inside v392's ranges (3.22 to
3.54, 3.90 to 4.30, 4.33 to 4.57) and 0.19, 0.40 and 0.35 ms above the reopened page's first run (3.09, 3.65, 4.09).
That page-by-page difference and the page's age both differ between v392's and v394's studio-edit runs and the records
cannot tell them apart; the airports figures above separate them (new pages of the same age, 1.174 against 1.263 to
1.332), so a page the helper opens reads about 0.12 ms lower in airports than one that reloaded itself, and the same is
probably behind the studio's 0.2 ms.

**6. The headset's own short run.** None was posted for v394: the shell kept its id, so none was due
(`tools/bench/SPEC.md` 34.1); the jobs list had no automatic job newer than the release at any of our sends.

**7. Heat.** Before the first try (10:08) q3x 42 C, CPU and GPU 66 C, thermal 0, Wi-Fi -53 dBm, 441.8 GB free, the bench
page in front, proximity held; during the stop the headset cooled to 32 C (10:37) and 27 C (11:09). Second try: start
(11:57) 40 C, CPU and GPU 67 C, thermal 0, Wi-Fi -52 dBm, battery 99+ %; end (12:42) 40 C, CPU and GPU 65 C, thermal 0,
Wi-Fi -53 dBm, 441.8 GB free. At v393's data network runs (A): 41 and 40 C, CPU and GPU 64 and 63 C.

## What they found

1. **v394 holds.** No job of the second try failed, and the step that stopped the first try, edit select, ran three
   times (7, 7 and 5 missed frames, the same object, one press each). The studio-edit plan's frame-weighted mean over
   its twelve measured steps is 8.747, 8.844 and 8.906 ms against v392's 8.875, 9.004 and 8.945 (means of three 8.832
   against 8.941, -0.109 ms); script time 3.780, 3.937 and 3.985 ms against 3.990, 4.209 and 4.149 (3.901 against 4.116,
   -0.215 ms); missed frames 150, 158 and 179 against 185, 168 and 163 (162.3 against 172.0). Every step of the six runs
   is in section 1: the means are below v392's in ten steps of twelve and above in two (+0.003 and +0.007 ms); script
   time is below in all twelve. The data network plan's eight measured steps against v393's three: the means of three
   within 0.010 ms (-0.010 to +0.007), script time within 0.040 ms (mean change -0.014 ms), missed frames 0 to 7 a step
   against 0 to 8, and the picks, the card carried, Back, the selection let go and the budget the same in all six runs.
   Nothing is higher in a way that matters.
2. **The first try's stop was the headset's, not the release's, as far as the records and a headless reproduction can
   show; what stopped the frames is not known.** The headset's own frame lines end at 10:19:33, 3 s into the step, and
   do not return; the page's script went on (it posted the failure and took the next job, 17.8 s late); that job's
   report says the page was hidden with the session still `ar` and no session frame; the page counted no error and no
   frame-loop error; the headset cooled from 42 to 27 C; the cable helper could not reopen it at 11:08 ("adb: device
   offline"); the owner found it normal at about 11:13; a picture at 11:15 showed the app awake on its Stories screen,
   not in bench mode; the helper's second reopen at 11:55:50 brought it back on v394. Headless, the bench's own code ran
   the real plan on v394 and on v393 alike (AR and VR, controllers and two tracked hands, airports first) with no error
   and the same result, and the 49-item run (every item in reach selected in turn) passed on v394, 59 of 59 steps; the
   diff's own read finds no line that can throw or loop for bliss-xp's kinds. What the records cannot show: the item the
   press aimed at, the page's console, why the page turned hidden, and whether the press was the cause (it came 3 s
   before the frames stopped, from one sample). The three clean runs of the second try show that the step can run on
   v394; they were on a page 8 to 21 minutes old, opened by the helper, where the failure was on a page 59 minutes old
   at 42 C, so they do not show it would have run there. The Quest's own logs for 10:19 to 10:23 (a crash of the
   browser's GPU or renderer process) could say; they were not pulled. If the same step stops again on a long-lived
   page, that would be the first real evidence against the release.
3. **Two kinds of fresh page: the second try's page was reopened by the helper, the pages before it had reloaded
   themselves for an update.** Its first airports run reads 1.174 ms of script against 1.263 to 1.332 on the six new
   pages that reloaded for an update (v385, v386, v388, v389, v391 and v393; v387 had no fresh run, v390 and v392 were
   on old pages; mean 1.297), and v384's two runs on the only other page the helper opened read 1.156 and 1.135. So a
   page the helper opens reads about 0.12 ms lower than one that reloads for an update (section 5), and v394's lower
   studio figures (about 0.1 ms in the mean, 0.2 ms in script time) are the page's, not the release's: the reading is
   **no rise**. A release measured on a reopened page is compared only with another reopened page. Page age and the way
   the page came up differ together between v392's and v394's studio runs (66 to 77 min against 8 to 21), so the records
   do not say how much of the 0.2 ms each is.
4. **Whole airports on the second try:** fresh (reopened) 8.388 ms, 0.768 missed a second (146), script 1.174 ms; after
   the six studio and data network runs 8.395, 0.900 (171), 1.342. The step inside the page is +0.168 ms of script
   (higher in all ten chapters), more than twice the +0.053 to +0.076 of v390 to v392 (v393's page showed none). The
   first try's airports run, 8.409, 1.037, 1.412, was not on a fresh page (section 5); its script time is that of an
   hour-old page that had played the studio, at the top of the earlier range (1.290 to 1.425), not a record for a fresh
   one. Frame time, missed frames and GPU in all three v394 runs are in the earlier runs' ranges (8.388 to 8.409 ms
   against 8.390 to 8.411 on fresh pages and 8.398 to 8.408 after the studio; 0.768 to 1.037 missed a second against
   0.789 to 1.111 and 0.926 to 1.058).
5. **Part 113's reading of its second page is explained.** v393's third airports run was on a page that had reloaded at
   09:19:39, between runs 1 and 3 (the first run's page booted 09:09:25), so run 3 was a younger page than its place in
   the table says (24 min, not 33), and its 1.290 ms, 0.012 below run 1, is not "no step inside one page". The records
   do not say why the page reloaded at 09:19:39. Parts 110 and 112 called their first airports runs fresh; the records
   say those pages were 56 and 60 minutes old.
6. **The data network plan's figures before the registry are now on the page** (section 3, v393's three runs): fixed
   8.343 ms and 1.347 ms of script, the rays steps 1.5 to 1.6 ms, selected 1.58 to 1.62 ms, near 1.35 ms, all inside
   8.33 to 8.36 ms with 0 to 8 missed frames a step; v394's are the same to within 0.04 ms.
7. **Heat.** q3x 40 C and CPU and GPU 65 to 67 C on the second try, thermal 0 (section 7).

**Not tested.** Nothing was looked at by a person in these runs (the owner looked at the headset itself after the stop,
which is not a run), and nothing ran with a real controller or a worn hand: the plans' hands are pretended. The grip's
size limits for screens, link cards and data networks (the registry's `wmax`), and carrying them by hand, change only in
this release's code and need a worn headset to try; the data network run's card carried by the grip is a pretend hand's.
q3u, q2s and q2c were not measured.

**Verdict.** **v394 holds.** The studio-edit plan's three-run means are 0.109 ms lower in mean and 0.215 ms lower in
script time than v392's, which is the reopened page's, not the release's; the data network plan is within 0.01 ms in
mean and 0.04 ms in script time of v393's; edit select ran three times. The first try's stop is the headset's as far as
can be shown, and not explained. The next release is read on a reopened page against this one, or on a reloaded page
against the pages of part 113 and before, never across the two.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/v394-q3x/`, `v394-q3x-b/`, `v394-hang/`, `v393-q3x/datanet/` and the
three reports named above, in `/tmp/claude-0/s/554467395500/scratchpad/`.

## 113. v393 on q3x: the menu's people list repaired, camera mode and phone AR as inner closures, read in two page states (networks-v393, q3x, plan row MR, group C, row 11, step 3)

**Why.** v393 (pushed 19 December, 09:07:51 UTC; its commit is dated 09:07:19) holds two things in the shared-room code.
The headset menu's Circles tab lists the people again (it had been squeezed down to "and 3 more" since v371), and camera
mode with the preview camera and a phone's AR become inner closures (`const CAMERA`, `const PHONE`; the modularity and code
review, plan row MR, group C, row 11, step 3). The menu is drawn only while it is open, and in a headset neither unit's
step runs on a frame, so nothing should move in these runs. As at v391 the measuring asks one thing: does anything read
higher than the runs before it, in the same two page states (**fresh**, before the studio has been played on the page, and
**after the studio**)?

**When and what ran.** q3x only (a Quest 3, the bench's reference; every job `--hs q3x`), one job at a time of ours, no job
cancelled, no reload, open or push sent during the runs. q3x's row first said `networks-v393` at 09:10:46 UTC (2 min 55 s
after the push; the look at 09:08 still said v392), and four looks in a row matched by about 09:12. A page's age below is
counted from 09:10:46. Every record says the release it ran, three.js r187 (0 repairs) and AR at 90 Hz in the header; no run
failed or fell back and nothing was re-run.

| Run | What | Job | Asked (UTC) | Page age at asked | Ended | Page state |
|---|---|---|---|---|---|---|
| 1 | airports whole | 20261219-091223-ktsi | 09:12:23 (taken 09:13:28) | 1 min 37 s (2 min 42 s when taken) | 09:17:33 | fresh; the short run's parts 1 and 2 had ended before it was taken (part 2 was already running when it was asked, so it went first), parts 3 to 6 came after it |
| 2 | ppicell whole | 20261219-092631-h5a7 | 09:26:31 | 15 min 45 s | 09:41:56 | after the studio (the short run's studio step 09:21:09 to 09:22:22; part 6 ended 09:22:23) |
| 3 | airports whole | 20261219-094344-niys | 09:43:44 | 32 min 58 s | 09:47:51 | after the studio, 21 min after its step |

Every job ended done, ok, in explore mode. Airports ran 233 s and measured 190 s (42 s between chapters); ppicell ran 909 s
and measured 740 s (168 s between chapters). Between runs 1 and 3 lay the short run's parts 3 to 6 with the studio step, and
one ppicell run, as at v391. The headset's long run had not begun at the end ("waits 15 more min of quiet").

**The short run's six parts.** The headset's own short run (from auto) was queued at 09:11:00 to 09:11:03, when v393
was first seen, and shares the page with our runs. Its parts, from the job files (the ids are the last four letters of each
job):

| Part | Job | Stories | Ran (UTC) |
|---:|---|---|---|
| 1 | znec | airports, lbi, nmd, endo | 09:11:03 to 09:12:22 |
| 2 | dyz9 | pet, micro, ovary, qubits | 09:12:23 to 09:13:27 |
| (our run 1) | ktsi | airports whole | 09:13:28 to 09:17:33 |
| 3 | dcow | mutation, topo, pass, soil | 09:17:34 to 09:18:36 |
| 4 | yudh | cdk5, exposome, proteins, spatial | 09:18:37 to 09:19:38 |
| 5 | fdig | ppicell, flock, robots, tutorial | 09:19:59 to 09:21:08 |
| 6 | 9oba | crowds, zoom, dive, and the studio's scene step | 09:21:08 to 09:22:23 |

So run 1's page was fresh of the studio, but two parts (eight stories, airports among them) had opened on it before it
was taken, where v391's run 1 had one part behind it. Runs 2 and 3 came after all six parts, the studio step included.

Scratch folder (outside the tree): `/tmp/claude-0/s/554467395500/scratchpad/v393-q3x/` (the three records as `.md` and
`.json`, the six short-run parts, `notes.txt`, `tables-v393.txt`) and the structured report
`/tmp/claude-0/s/554467395500/scratchpad/measure-v393-result.json`.

**1. Whole airports by chapter: v391's two, v392's two and v393's two.** Each cell is script ms a frame / missed frames a
second in the chapter; the last row is the whole run. Page ages are from the first look at the release.

| Chapter | v391, 1 (07:38, 1 min 09 s, fresh) | v391, 3 (08:06, 29 min 23 s, after the studio) | v392, 1 (08:37, 1 min 11 s, fresh) | v392, 5 (08:59, 23 min 04 s, after the studio) | **v393, 1 (09:12, 1 min 37 s, fresh)** | **v393, 3 (09:43, 32 min 58 s, after the studio)** |
|---:|---|---|---|---|---|---|
| 1 | 1.22 / 0.80 | 1.28 / 1.47 | 1.27 / 0.20 | 1.30 / 0.67 | 1.19 / 0.20 | 1.22 / 1.07 |
| 2 | 1.08 / 0.33 | 1.16 / 0.27 | 1.16 / 0.67 | 1.21 / 0.60 | 1.13 / 0.60 | 1.11 / 0.40 |
| 3 | 1.24 / 0.75 | 1.31 / 0.90 | 1.37 / 0.30 | 1.36 / 1.00 | 1.33 / 0.85 | 1.28 / 0.70 |
| 4 | 1.37 / 1.40 | 1.44 / 1.13 | 1.39 / 0.80 | 1.50 / 1.27 | 1.43 / 1.13 | 1.39 / 1.40 |
| 5 | 1.34 / 1.75 | 1.41 / 1.60 | 1.36 / 1.20 | 1.46 / 1.55 | 1.38 / 1.15 | 1.37 / 1.80 |
| 6 | 1.51 / 1.12 | 1.58 / 1.20 | 1.57 / 1.60 | 1.63 / 1.64 | 1.55 / 1.28 | 1.55 / 1.44 |
| 7 | 1.30 / 0.60 | 1.35 / 1.04 | 1.35 / 0.72 | 1.43 / 1.00 | 1.34 / 0.76 | 1.33 / 1.04 |
| 8 | 1.14 / 0.40 | 1.19 / 0.70 | 1.25 / 0.90 | 1.26 / 0.90 | 1.21 / 1.10 | 1.18 / 1.20 |
| 9 | 1.13 / 0.70 | 1.19 / 0.53 | 1.21 / 0.53 | 1.26 / 0.93 | 1.18 / 0.67 | 1.16 / 0.87 |
| 10 | 1.19 / 0.40 | 1.23 / 0.87 | 1.21 / 0.80 | 1.23 / 0.60 | 1.15 / 0.73 | 1.18 / 0.47 |
| all | 1.263 / 0.853 | 1.325 / 0.974 | 1.325 / 0.789 | 1.378 / 1.058 | 1.302 / 0.853 | 1.290 / 1.053 |

Whole airports in numbers, v393 beside the earlier runs in each state (frame-weighted mean ms, missed a second with the
count, script ms a frame):

| Run | State | Mean ms | Missed a second | Script ms |
|---|---|---:|---:|---:|
| v385 (00:56) | fresh | 8.391 | 0.811 | 1.277 |
| v386 (02:50) | fresh | 8.397 | 0.874 | 1.306 |
| v388, 1 (04:47) | fresh | 8.393 | 0.900 | 1.332 |
| v389, 1 (05:58) | fresh | 8.404 | 0.974 | 1.302 |
| v390, 1 (06:52) | fresh | 8.411 | 1.111 | 1.330 |
| v391, 1 (07:38) | fresh | 8.394 | 0.853 | 1.263 |
| v392, 1 (08:37) | fresh | 8.390 | 0.789 | 1.325 |
| mean of the seven | fresh | 8.397 | 0.902 | 1.305 |
| **v393, 1 (09:12)** | **fresh** | **8.400** | **0.853 (162)** | **1.302** |
| v385 (02:37) | after the studio | 8.398 | 0.926 | 1.347 |
| v387, a (04:06) | after the studio | 8.406 | 0.979 | 1.398 |
| v387, b (04:34) | after the studio | 8.402 | 0.942 | 1.410 |
| v388, 3 (05:44) | after the studio | 8.405 | 0.963 | 1.425 |
| v390, 5 (07:14) | after the studio | 8.406 | 0.989 | 1.406 |
| v391, 3 (08:06) | after the studio | 8.401 | 0.974 | 1.325 |
| v392, 5 (08:59) | after the studio | 8.408 | 1.058 | 1.378 |
| mean of the seven | after the studio | 8.404 | 0.976 | 1.384 |
| **v393, 3 (09:43)** | **after the studio** | **8.406** | **1.053 (200)** | **1.290** |

Run 1 has 22,679 frames and run 3 has 22,649. Run 1: longest frame 41 ms, 2 frames over 25 ms, GPU busy 77 %, weakest
chapter 6 (8.46 ms, 1.28 missed a second, GPU 88 %), worst 5 s slice at 120.24 s (16 missed, mean 8.73 ms, longest frame in
it 20.99 ms). Run 3: longest frame 48 ms, 4 frames over 25 ms, GPU 77 %, weakest chapter 5 (8.43 ms, 1.8 missed a second,
GPU 82 %), worst slice at 83.41 s (15 missed, mean 8.46 ms; its highest-mean slice 120.28 s, 8.69 ms). Run 1 against the mean
of the seven fresh runs: mean +0.003 ms, missed -0.049 a second, script -0.003 ms. Run 3 against the mean of the seven
after the studio: +0.002 ms, +0.077 a second, -0.094 ms. Run 3 against run 1: mean +0.006 ms, missed +38 (+0.200 a second),
script -0.012 ms. Chapter by chapter, script time after the studio is higher than fresh in 2 chapters (1 and 10: +0.03
each), lower in 7 (chapters 2, 3, 4, 5, 7, 8 and 9: -0.02, -0.05, -0.04, -0.01, -0.01, -0.03 and -0.02), and equal in
1 (chapter 6, 1.55), read from the rounded cells, so each can be one hundredth out.

**2. Whole ppicell by chapter: v389's two, v391's two and v393's one.** Script ms a frame / missed frames a second. v389's
run 2 was taken before its studio step had ended, so it is not counted in the after-the-studio mean.

| Chapter | v389, 2 (06:04, 7 min 19 s, before its studio step) | v389, 4 (06:27, 30 min 45 s, after the studio) | v391, 2 (07:49, 12 min 16 s, after) | v391, 4 (08:11, 34 min 37 s, after) | **v393, 2 (09:26, 15 min 45 s, after)** |
|---:|---|---|---|---|---|
| 1 | 2.28 / 0.92 | 2.42 / 0.95 | 2.32 / 0.97 | 2.28 / 0.82 | 2.37 / 0.88 |
| 2 | 1.85 / 1.30 | 2.05 / 1.26 | 1.77 / 1.10 | 1.90 / 1.36 | 1.95 / 1.08 |
| 3 | 2.62 / 2.16 | 2.86 / 2.82 | 2.68 / 2.30 | 2.64 / 2.14 | 2.69 / 2.29 |
| 4 | 1.99 / 0.61 | 2.10 / 1.20 | 2.02 / 0.76 | 1.95 / 0.87 | 2.03 / 0.85 |
| 5 | 1.95 / 1.06 | 2.16 / 1.27 | 1.97 / 1.23 | 1.92 / 0.78 | 2.01 / 1.04 |
| 6 | 2.15 / 1.58 | 2.31 / 1.35 | 2.17 / 1.28 | 2.11 / 1.48 | 2.19 / 1.40 |
| 7 | 2.78 / 1.65 | 3.04 / 2.15 | 2.80 / 1.66 | 2.74 / 1.66 | 2.92 / 1.75 |
| 8 | 2.00 / 0.90 | 2.21 / 0.93 | 2.02 / 0.85 | 2.03 / 0.86 | 2.08 / 0.66 |
| 9 | 2.28 / 1.47 | 2.44 / 1.49 | 2.24 / 1.47 | 2.25 / 1.09 | 2.38 / 1.28 |
| all | 2.298 / 1.366 | 2.491 / 1.624 | 2.313 / 1.380 | 2.285 / 1.305 | 2.383 / 1.350 |

Whole ppicell in numbers (frame-weighted mean ms, missed a second with the count, script ms a frame): the five runs before
in the after-the-studio state: v385, b 8.427, 1.526, 2.442; v387 8.428, 1.570, 2.464; v389, 4 8.434, 1.624, 2.491; v391, 2
8.420, 1.380, 2.313; v391, 4 8.416, 1.305, 2.285; their mean 8.425, 1.481, 2.399. **v393, 2: 8.420, 1.350 (999), 2.383**
(88,189 frames; longest frame 46 ms, 7 frames over 25 ms, GPU 71 %; weakest chapter 3, 8.47 ms, 2.29 missed a second, GPU
78 %; worst slice by the tool's own reading at 206 s, 30 missed, by a scan of the slices at 544.37 s, 31 missed, 8.73 ms,
longest frame in it 16.91 ms: the same record read two ways). Against the five-run mean: mean -0.005 ms, missed -0.131 a
second, script -0.016 ms. Against v391's two runs (mean of the pair 8.418, 1.343, 2.299): +0.002 ms, +0.008 a second, +0.084 ms.

**3. The short run after v393.** Six parts, 24 measure steps, 14,373 frames over 120.1 s: mean 8.366 ms, 76 missed
(0.633 a second), script 1.453 ms. The studio step: 8.57 ms, 20 missed (3.92 a second), script 3.33 ms, 95th percentile
10.44 ms, longest frame 16.54 ms. **One explore step missed 20 frames in 5 s: ppicell's, the first step of part 5** (8.36 ms,
99th percentile 20.03 ms, longest frame 21.28 ms, script 1.66 ms; the opening of ppicell took 2.8 s to load and 2.1 s to
build). The next steps were airports, nmd, endo and pass at 7, 6, 7 and 7 missed and zoom at 4; the other seventeen missed 2 or
fewer. Beside the earlier short runs (mean ms / missed a second with the count / script ms; the studio step: mean ms /
missed / script ms; the headset posted none at v390 and v392, whose shell kept the id before it):

| Release | Whole run | Studio step |
|---|---|---|
| v384 | 8.347 / 0.208 (25) / 1.436 | 8.420 / 7 / 3.260 |
| v385 | 8.370 / 0.574 (69) / 1.441 | 8.670 / 24 / 3.440 |
| v386 | 8.350 / 0.300 (36) / 1.430 | 8.390 / 8 / 3.330 |
| v387 | 8.368 / 0.550 (66) / 1.467 | 8.600 / 24 / 3.410 |
| v388 | 8.356 / 0.342 (41) / 1.455 | 8.470 / 14 / 3.300 |
| v389 | 8.365 / 0.458 (55) / 1.430 | 8.470 / 13 / 3.310 |
| v391 | 8.365 / 0.483 (58) / 1.461 | 8.480 / 16 / 3.280 |
| **v393** | **8.366 / 0.633 (76) / 1.453** | **8.570 / 20 / 3.330** |

**4. Heat.** Before the release (09:08, idle) q3x 40 C, CPU and GPU 62 C, thermal 0, Wi-Fi -53 dBm, 441.8 GB free, the bench
page in front. At the end (09:48) q3x 40 C, CPU and GPU 65 C, thermal 0, the bench page in front.

## What they found

1. **v393 holds, in both states.** Fresh: airports whole 8.400 ms between frames (frame-weighted), 0.853 missed a second,
   script 1.302 ms, against the seven fresh runs before (v385 to v392 but v387, which had none: 8.391, 8.397, 8.393, 8.404,
   8.411, 8.394, 8.390; 0.811, 0.874, 0.900, 0.974, 1.111, 0.853, 0.789; 1.277, 1.306, 1.332, 1.302, 1.330, 1.263, 1.325;
   mean 8.397, 0.902, 1.305). After the studio: ppicell whole 8.420, 1.350, 2.383 against the five before in that state
   (8.427, 8.428, 8.434, 8.420, 8.416; 1.526, 1.570, 1.624, 1.380, 1.305; 2.442, 2.464, 2.491, 2.313, 2.285; mean 8.425,
   1.481, 2.399); airports whole 8.406, 1.053, 1.290 against the seven before in that state (8.398, 8.406, 8.402, 8.405,
   8.406, 8.401, 8.408; 0.926, 0.979, 0.942, 0.963, 0.989, 0.974, 1.058; 1.347, 1.398, 1.410, 1.425, 1.406, 1.325, 1.378;
   mean 8.404, 0.976, 1.384). The frame-weighted mean is within 0.02 ms of the earlier mean in all three runs (+0.003,
   -0.005 and +0.002 ms). Nothing is higher in a way that matters, and nothing in the unit moves could have caused it
   (neither runs on a frame in a headset).
2. **On this page the step from fresh to after the studio is not there.** Airports' script time 1.302 ms fresh and 1.290
   ms after the studio (-0.012), where v390, v391 and v392 had +0.076, +0.062 and +0.053. Chapter by chapter it is higher in
   2 of ten (chapters 1 and 10), lower in 7 and equal in 1; at v391 it was higher in all ten. So the reading of parts 110 to
   112, that the studio's first visit on a page lifts the other stories' script time, holds on three pages of four and is
   not a rule; it stays a reading. What differs on this page the records only partly show: run 1 was taken after two
   parts of the short run, not one (so eight stories had been opened on it before it was taken); between the two airports runs lay the short run's other four parts with the
   studio step and one ppicell run, as at v391. The records do not say why this page differs.
3. **Missed frames a second:** 0.853 fresh and 1.053 after the studio in airports (the after-the-studio runs before: 0.926
   to 1.058, so run 3 is inside them, 0.005 under the top); ppicell 1.350, under every run before in that state but
   v391's second (1.305). Run 3's 1.053 is 0.200 above run 1's; the second airports run is above the first
   in missed frames at v391, v392 and v393 (+0.121, +0.269, +0.200), not at v390 (-0.122).
4. **The short run after v393** is 8.366 ms, 0.633 missed a second (76), script 1.453 ms; its studio step 8.57 ms, 20
   missed, script 3.33 ms. Whole-run mean and script time are in the range of the seven before (8.347 to 8.370, 1.430 to
   1.467; the studio step 8.39 to 8.67 ms, 7 to 24 missed). The missed count, 76, is above every earlier short run
   (25 to 69; v391's 58, +18), made by four steps at 7, 6, 7 and 7 missed, zoom at 4, the studio step at 20 and one explore step at 20
   (ppicell, part 5: 20 frames in 5 s, the next explore steps 7 or fewer); at v391 the worst explore steps missed 9 or fewer. A
   single 5 s step with a 21.28 ms longest frame, noted. The records do not say whether ppicell's first opening on a
   page does it; the whole ppicell run six minutes later shows nothing like it (7 frames over 25 ms in 740 s).
5. **Heat.** q3x 40 C at the start and the end, CPU and GPU 62 and 65 C, thermal 0.

**Not tested.** Nothing was looked at by a person in these runs, and nothing ran with controllers or sound. The Circles
tab's new Narration row and the people list, in a real headset in a real room, camera mode on a real phone and a phone's AR
are untested until tried there. q3u, q2s and q2c were not measured.

**Verdict.** **v393 holds.** Frame time, missed frames and script time are within the spread of the runs before it in both
page states; the step from fresh to after the studio, seen on three pages, is absent on this one, so it is a reading and
not a rule.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/v393-q3x/` and `measure-v393-result.json` in
`/tmp/claude-0/s/554467395500/scratchpad/`.

## 112. v392 on q3x: the studio's other tables from the records, measured like for like (networks-v392, q3x, plan row MR, group C, row 12, step 1b)

**Why.** v392 (pushed 19 December, 08:33:17 UTC; its commit is dated 08:33:13) is step 1b of row 12 of the modularity and code
review (plan row MR, group C): the studio's kinds' names and plurals, twenty-three lists of kinds, the groups' needs and
prefab's tables are derived from the one description of the studio's records (`tools/studio/engine/records.js`, begun at v390).
Only `stories/studio.js` changed among the app's files, so the shell kept v391's id (`3fcaaaaa0a9b6c1e`, shell number 391)
and the headset posted no short run. The measuring is part 110's again, in the same order and the same page state, so that
the studio-edit plan can be compared like for like: does anything in its twelve measured steps move against v390's three
runs, and is *edit select*, the step watched since part 110, still high in missed frames?

**When and what ran.** q3x only (a Quest 3, the bench's reference; every job `--hs q3x`), one job at a time of ours, nothing
queued or running beside them, no job cancelled or repeated, no reload sent, no push during the runs. v392 was first seen on
q3x's row in `status` at 08:36:10 UTC (2 min 53 s after the push; the look at 08:34:21 still said `networks-v391`), then three
more looks in a row by 08:37:12. A page's age below is counted from 08:36:10, as v390's was from 06:51:41. Every record says
the release it ran (`networks-v392`, studio build `e310fa9c`), three.js r187 (0 repairs), AR at 90 Hz in the header before
the job and 120 Hz in it, as in parts 107 to 111. The bench's own scene bliss-xp was the scene in every studio run.

| Run | What | Job | Asked (UTC) | Page age at asked | v390's page age | Ended |
|---|---|---|---|---|---|---|
| 1 | airports whole, first job on the fresh page | 20261219-083720-i82g | 08:37:20 | 1 min 10 s | 1 min 07 s | 08:41:27 |
| 2 | studio-edit plan, first of three | 20261219-084336-k6zn | 08:43:36 | 7 min 26 s | 7 min 19 s | 08:47:30 |
| 3 | studio-edit plan, second | 20261219-084849-q1hh | 08:48:49 | 12 min 39 s | 12 min 36 s | 08:52:43 |
| 4 | studio-edit plan, third | 20261219-085402-k0qr | 08:54:02 | 17 min 52 s | 17 min 50 s | 08:57:55 |
| 5 | airports whole, last job | 20261219-085914-7la6 | 08:59:14 | 23 min 04 s | 23 min 03 s | 09:03:20 |

Every job ended done, ok, no step failed and nothing was re-run. Runs 1 and 5 played 233 s and 234 s and measured 190 s (42 s
between chapters), ending in explore mode. Each studio-edit run has 35 steps, 12 of them measured (120 s), and all three Undo
steps were ok each time (undo `[1, 0]`, the strip back); 49 items and 3 trigger cubes were in reach, as at v390. **The page's
state was exactly v390's:** the jobs list had no automatic job newer than the release at any look (08:37, 08:43, 09:04), no
short run was posted and the long run had not begun (its line read *dev after shell 391, not begun, waits 6 more min of quiet*
at 08:37 and *waits 15 more min* at 09:04). So the order is the same: airports on the fresh page, the studio three times,
airports again, and the page ages match v390's within seven seconds. The studio's first visit on the page is run 2.

Scratch folder (outside the tree): `/tmp/claude-0/s/554467395500/scratchpad/v392-q3x/` (the five records as `.md` and `.json`,
`notes.txt`, `cmp.py`, `steps.py`), v390's in `/tmp/claude-0/s/554467395500/scratchpad/v390-q3x/`, and the structured report
`/tmp/claude-0/s/554467395500/scratchpad/measure-v392-result.json`.

**1. The studio-edit plan, step by step, six runs.** Each cell is mean ms / 95th percentile ms / worst frame ms / missed
frames / script ms a frame / frames. A step's length is in its second column; missed frames are counts over that length, so
the 20 s step (edit cycle) is not comparable by count with the 10 s ones, nor the 5 s ones.

| Step | Seconds | v390, 1 (vmek) | v390, 2 (90jh) | v390, 3 (3mmo) | v392, 1 (k6zn) | v392, 2 (q1hh) | v392, 3 (k0qr) |
|---|---:|---|---|---|---|---|---|
| viewing | 10 | 8.45 / 10.3 / 16.18 / 23 / 3.34 / 1187 | 8.45 / 10.1 / 16.45 / 21 / 3.45 / 1188 | 8.44 / 10.07 / 16.51 / 19 / 3.40 / 1191 | 8.42 / 9.9 / 20.6 / 13 / 3.22 / 1198 | 8.45 / 9.99 / 16.76 / 23 / 3.54 / 1187 | 8.51 / 10.04 / 36.08 / 31 / 3.40 / 1179 |
| edit idle | 10 | 8.75 / 10.1 / 12.91 / 1 / 4.03 / 1143 | 8.82 / 10.1 / 12.57 / 1 / 4.16 / 1134 | 8.83 / 10.02 / 11.62 / 0 / 4.11 / 1133 | 8.64 / 9.95 / 18.26 / 10 / 3.90 / 1158 | 9.01 / 10.28 / 12.18 / 0 / 4.30 / 1110 | 8.72 / 9.94 / 12.02 / 0 / 4.11 / 1148 |
| edit point | 10 | 9.19 / 10.77 / 17.85 / 6 / 4.45 / 1089 | 9.16 / 10.61 / 15.96 / 1 / 4.45 / 1092 | 9.19 / 10.65 / 16.39 / 1 / 4.47 / 1089 | 9.09 / 10.66 / 18.76 / 10 / 4.33 / 1101 | 9.31 / 10.68 / 21.79 / 15 / 4.57 / 1074 | 9.22 / 10.7 / 13.6 / 5 / 4.53 / 1085 |
| edit select | 10 | 9.24 / 10.68 / 29.75 / 26 / 4.39 / 1083 | 9.32 / 10.67 / 54.41 / 32 / 4.44 / 1074 | 9.27 / 10.69 / 26.34 / 24 / 4.43 / 1079 | 9.05 / 10.22 / 26.74 / 9 / 4.26 / 1106 | 9.29 / 10.48 / 21.82 / 10 / 4.54 / 1077 | 9.17 / 10.44 / 19.35 / 1 / 4.47 / 1092 |
| edit cycle | 20 | 9.4 / 11.25 / 37.32 / 59 / 4.64 / 2127 | 9.35 / 10.95 / 24.16 / 37 / 4.58 / 2140 | 9.5 / 11.27 / 30.83 / 54 / 4.70 / 2106 | 9.36 / 11.08 / 39.05 / 54 / 4.57 / 2137 | 9.46 / 11.12 / 24.09 / 37 / 4.73 / 2115 | 9.39 / 11.07 / 25.18 / 38 / 4.67 / 2130 |
| edit cubes | 10 | 9.33 / 10.92 / 22.22 / 15 / 4.55 / 1073 | 9.42 / 10.98 / 19.57 / 22 / 4.60 / 1062 | 9.38 / 11.11 / 19.88 / 18 / 4.60 / 1067 | 9.22 / 10.64 / 21.47 / 20 / 4.46 / 1085 | 9.49 / 11 / 21.64 / 21 / 4.72 / 1054 | 9.35 / 10.98 / 20.4 / 15 / 4.63 / 1071 |
| edit move | 10 | 9.44 / 10.91 / 55.12 / 22 / 4.63 / 1060 | 9.34 / 10.78 / 20.61 / 11 / 4.64 / 1071 | 9.45 / 10.88 / 31.54 / 15 / 4.70 / 1059 | 9.22 / 10.55 / 21.47 / 11 / 4.52 / 1085 | 9.44 / 10.91 / 21.1 / 14 / 4.73 / 1060 | 9.38 / 10.85 / 24.19 / 15 / 4.69 / 1067 |
| edit size | 5 | 9.28 / 10.86 / 23.21 / 11 / 4.49 / 539 | 9.16 / 10.55 / 16.72 / 5 / 4.49 / 546 | 9.27 / 10.73 / 16.1 / 3 / 4.56 / 540 | 9.13 / 10.57 / 15.85 / 2 / 4.43 / 548 | 9.26 / 10.67 / 16.9 / 4 / 4.63 / 540 | 9.21 / 10.56 / 16.6 / 4 / 4.56 / 543 |
| edit panel | 5 | 9.1 / 10.55 / 15.4 / 2 / 4.29 / 550 | 9.03 / 10.17 / 13.7 / 4 / 4.26 / 554 | 9.19 / 10.55 / 24.26 / 15 / 4.37 / 545 | 9 / 10.23 / 24.56 / 5 / 4.21 / 556 | 9.04 / 10.44 / 14.61 / 3 / 4.36 / 553 | 9.04 / 10.37 / 15.43 / 3 / 4.36 / 553 |
| near edit idle | 10 | 8.37 / 9.41 / 15.73 / 5 / 3.25 / 1195 | 8.38 / 9.36 / 17.78 / 5 / 3.24 / 1194 | 8.37 / 9.53 / 16.27 / 4 / 3.34 / 1195 | 8.38 / 9.45 / 22.36 / 8 / 3.19 / 1194 | 8.37 / 9.43 / 16.62 / 4 / 3.37 / 1195 | 8.37 / 9.4 / 15.41 / 5 / 3.35 / 1195 |
| near edit move | 10 | 8.57 / 11.01 / 19.71 / 37 / 3.62 / 1168 | 8.44 / 9.58 / 23.73 / 18 / 3.58 / 1185 | 8.52 / 9.96 / 51.2 / 30 / 3.71 / 1174 | 8.49 / 9.95 / 19.52 / 28 / 3.50 / 1178 | 8.49 / 9.89 / 23.23 / 23 / 3.69 / 1178 | 8.49 / 9.96 / 24.91 / 27 / 3.71 / 1179 |
| viewing again | 10 | 8.43 / 10.1 / 16.58 / 19 / 3.31 / 1197 | 8.5 / 10.42 / 16.94 / 29 / 3.39 / 1181 | 8.43 / 10.3 / 19.1 / 19 / 3.36 / 1187 | 8.4 / 9.84 / 16.53 / 15 / 3.32 / 1190 | 8.4 / 9.83 / 15.42 / 14 / 3.42 / 1194 | 8.45 / 10.07 / 16.76 / 19 / 3.39 / 1186 |

Totals over the twelve measured steps (frame-weighted; missed a second is over the 120 s):

| Run | Page age | Frames | Mean ms | Script ms | Missed |
|---|---|---:|---:|---:|---:|
| v390, 1 (vmek) | 7 min 19 s | 13,411 | 8.960 | 4.078 | 226 (1.882 a second) |
| v390, 2 (90jh) | 12 min 36 s | 13,421 | 8.950 | 4.100 | 186 (1.550) |
| v390, 3 (3mmo) | 17 min 50 s | 13,365 | 8.987 | 4.139 | 202 (1.683) |
| **v392, 1 (k6zn)** | 7 min 26 s | 13,536 | **8.875** | **3.990** | **185 (1.542)** |
| **v392, 2 (q1hh)** | 12 min 39 s | 13,337 | **9.004** | **4.209** | **168 (1.400)** |
| **v392, 3 (k0qr)** | 17 min 52 s | 13,428 | **8.945** | **4.149** | **163 (1.358)** |
| v390, mean of three | | | 8.966 | 4.105 | 204.7 |
| v392, mean of three | | | 8.941 | 4.116 | 172.0 |
| difference | | | -0.025 | +0.011 | -32.7 |
| spread inside v390 (largest minus smallest) | | | 0.037 | 0.061 | 40 |
| spread inside v392 | | | 0.129 | 0.219 | 22 |

The three releases' steps side by side (means of v390's three and of v392's three; a spread is the largest minus the
smallest within a release):

| Step | Mean ms, v390 (3) | Mean ms, v392 (3) | Difference | Spread v390 | Spread v392 | Script ms, v390 | Script ms, v392 | Difference | Missed, v390 | Missed, v392 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| viewing | 8.447 | 8.460 | +0.013 | 0.01 | 0.09 | 3.397 | 3.387 | -0.010 | 21.0 | 22.3 |
| edit idle | 8.800 | 8.790 | -0.010 | 0.08 | 0.37 | 4.100 | 4.103 | +0.003 | 0.7 | 3.3 |
| edit point | 9.180 | 9.207 | +0.027 | 0.03 | 0.22 | 4.457 | 4.477 | +0.020 | 2.7 | 10.0 |
| edit select | 9.277 | 9.170 | -0.107 | 0.08 | 0.24 | 4.420 | 4.423 | +0.003 | 27.3 | 6.7 |
| edit cycle | 9.417 | 9.403 | -0.013 | 0.15 | 0.10 | 4.640 | 4.657 | +0.017 | 50.0 | 43.0 |
| edit cubes | 9.377 | 9.353 | -0.023 | 0.09 | 0.27 | 4.583 | 4.603 | +0.020 | 18.3 | 18.7 |
| edit move | 9.410 | 9.347 | -0.063 | 0.11 | 0.22 | 4.657 | 4.647 | -0.010 | 16.0 | 13.3 |
| edit size | 9.237 | 9.200 | -0.037 | 0.12 | 0.13 | 4.513 | 4.540 | +0.027 | 6.3 | 3.3 |
| edit panel | 9.107 | 9.027 | -0.080 | 0.16 | 0.04 | 4.307 | 4.310 | +0.003 | 7.0 | 3.7 |
| near edit idle | 8.373 | 8.373 | +0.000 | 0.01 | 0.01 | 3.277 | 3.303 | +0.027 | 4.7 | 5.7 |
| near edit move | 8.510 | 8.490 | -0.020 | 0.13 | 0.00 | 3.637 | 3.633 | -0.003 | 28.3 | 26.0 |
| viewing again | 8.453 | 8.417 | -0.037 | 0.07 | 0.05 | 3.353 | 3.377 | +0.023 | 22.3 | 16.0 |

The three-run mean of v392 is below v390's in nine of the twelve steps in mean (edit select -0.107 ms, edit move -0.063, edit
panel -0.080 the largest), above in two (viewing +0.013, edit point +0.027) and level in one (near edit idle). In script time
it is above in nine (+0.003 to +0.027 ms), below in three (viewing, edit move, near edit move: -0.003 to -0.010). The
differences are of the size of the spreads: v392's spread in the mean is wider than v390's in seven steps (viewing, edit idle,
edit point, edit select, edit cubes, edit move, edit size), narrower in four and equal in one, and 0.00 to 0.37 ms against
0.01 to 0.16. Step by step, no step has all three of v392's runs above all three of v390's (in mean, in script time or in
missed frames); one step has all three below all of v390's, in missed frames only: edit select (9, 10 and 1 against 26, 32
and 24). Edit idle's first run (8.64 ms, 10 missed, worst frame 18.26 ms) and its second (9.01 ms, 4.30 ms script) are the
step's widest pair (0.37 ms); edit point misses 10, 15 and 5 frames against 6, 1 and 1.

**2. The step watched, edit select.** One object selected, its tags and outline; 10 s. Mean / 95th percentile / worst frame /
missed / script / frames:

| Release | Run | Mean ms | 95th | Worst frame | Missed | Script ms | Frames |
|---|---|---:|---:|---:|---:|---:|---:|
| v388 (part 108) | A (1q55) | 9.32 | 10.61 | 26.22 | 8 | 4.62 | 1,073 |
| v388 | B (uy34) | 9.17 | 10.43 | 21.45 | 3 | 4.52 | 1,091 |
| v390 | 1 | 9.24 | 10.68 | 29.75 | 26 | 4.39 | 1,083 |
| v390 | 2 | 9.32 | 10.67 | 54.41 | 32 | 4.44 | 1,074 |
| v390 | 3 | 9.27 | 10.69 | 26.34 | 24 | 4.43 | 1,079 |
| **v392** | 1 (k6zn) | 9.05 | 10.22 | 26.74 | 9 | 4.26 | 1,106 |
| **v392** | 2 (q1hh) | 9.29 | 10.48 | 21.82 | 10 | 4.54 | 1,077 |
| **v392** | 3 (k0qr) | 9.17 | 10.44 | 19.35 | 1 | 4.47 | 1,092 |

Missed frames 9, 10 and 1 against v390's 26, 32 and 24: all three below all of v390's. Against v388's 8 and 3 they are not on
one side (9 and 10 above both, 1 below both; v392's range 1 to 10, v388's 3 to 8). Worst frames 26.74, 21.82 and 19.35 ms
against v390's 29.75, 54.41 and 26.34 and v388's 26.22 and 21.45. The mean of the means is 9.170 against 9.277 (-0.107, one
run at 9.05 below all of v390's); script time 4.26, 4.54 and 4.47 ms (mean 4.423) against 4.39, 4.44 and 4.43 (4.420), spread
0.28 against 0.05.

**3. Whole airports by chapter: v390's two, v391's two and v392's two.** Each cell is script ms a frame / missed frames a
second in the chapter; the last row is the whole run. The state is what the page had played before the run.

| Chapter | v390, 1 (06:52, 1 min 07 s, fresh) | v390, 5 (07:14, 23 min 03 s, after 3 studio runs) | v391, 1 (07:38, 1 min 09 s, fresh) | v391, 3 (08:06, 29 min 23 s, after the studio) | v392, 1 (08:37, 1 min 10 s, fresh) | v392, 5 (08:59, 23 min 04 s, after 3 studio runs) |
|---:|---|---|---|---|---|---|
| 1 | 1.26 / 0.27 | 1.37 / 0.67 | 1.22 / 0.80 | 1.28 / 1.47 | 1.27 / 0.20 | 1.30 / 0.67 |
| 2 | 1.14 / 0.27 | 1.19 / 0.53 | 1.08 / 0.33 | 1.16 / 0.27 | 1.16 / 0.67 | 1.21 / 0.60 |
| 3 | 1.31 / 1.15 | 1.38 / 0.45 | 1.24 / 0.75 | 1.31 / 0.90 | 1.37 / 0.30 | 1.36 / 1.00 |
| 4 | 1.43 / 1.67 | 1.53 / 1.00 | 1.37 / 1.40 | 1.44 / 1.13 | 1.39 / 0.80 | 1.50 / 1.27 |
| 5 | 1.38 / 1.95 | 1.49 / 2.00 | 1.34 / 1.75 | 1.41 / 1.60 | 1.36 / 1.20 | 1.46 / 1.55 |
| 6 | 1.63 / 1.48 | 1.66 / 1.32 | 1.51 / 1.12 | 1.58 / 1.20 | 1.57 / 1.60 | 1.63 / 1.64 |
| 7 | 1.37 / 0.80 | 1.45 / 0.56 | 1.30 / 0.60 | 1.35 / 1.04 | 1.35 / 0.72 | 1.43 / 1.00 |
| 8 | 1.20 / 1.40 | 1.31 / 1.30 | 1.14 / 0.40 | 1.19 / 0.70 | 1.25 / 0.90 | 1.26 / 0.90 |
| 9 | 1.20 / 1.17 | 1.29 / 1.27 | 1.13 / 0.70 | 1.19 / 0.53 | 1.21 / 0.53 | 1.26 / 0.93 |
| 10 | 1.23 / 0.67 | 1.26 / 0.53 | 1.19 / 0.40 | 1.23 / 0.87 | 1.21 / 0.80 | 1.23 / 0.60 |
| all | 1.330 / 1.111 | 1.406 / 0.989 | 1.263 / 0.853 | 1.325 / 0.974 | 1.325 / 0.789 | 1.378 / 1.058 |

Whole airports in numbers (frame-weighted mean ms, missed a second with the count over 190 s, script ms a frame; the page's
age):

| Run | Mean ms | Missed a second | Script ms | Longest frame | Frames over 25 ms | GPU |
|---|---:|---:|---:|---:|---:|---:|
| v390, 1 (1 min 07 s, fresh) | 8.411 | 1.111 (211) | 1.330 | 44 ms | 3 | 77 % |
| v390, 5 (23 min 03 s, after the studio) | 8.406 | 0.989 (188) | 1.406 | 38 ms | 1 | 77 % |
| v391, 1 (1 min 09 s, fresh) | 8.394 | 0.853 (162) | 1.263 | part 111 | | |
| v391, 3 (29 min 23 s, after the studio) | 8.401 | 0.974 (185) | 1.325 | part 111 | | |
| **v392, 1 (1 min 10 s, fresh)** | **8.390** | **0.789 (150)** | **1.325** | 26 ms | 1 | 77 % |
| **v392, 5 (23 min 04 s, after the studio)** | **8.408** | **1.058 (201)** | **1.378** | 32 ms | 1 | 77 % |

Run 1 has 22,687 frames and run 5 22,672. Run 1's weakest chapter is 6 (8.48 ms, 1.6 missed a second, GPU 88 %); its worst 5 s
slice, at 120 s, has 14 missed, mean 8.67 ms, longest 18.87 ms. Run 5's weakest is chapter 6 as well (8.47 ms, 1.64 missed a
second, GPU 88 %); its worst slice, at 120 s, has 20 missed, mean 8.72 ms. Run 1 against v390's first: mean -0.021 ms, missed
-61 (-0.322 a second), script -0.005 ms; against v391's first: -0.004 ms, -12 (-0.064), +0.062 ms. Run 5 against v390's last:
mean +0.002 ms, missed +13 (+0.069 a second), script -0.028 ms; against v391's third: +0.007 ms, +16, +0.053 ms. The step
inside the page, run 5 against run 1: script +0.053 ms (v390 +0.076, v391 +0.062), mean +0.018 ms, missed +51 (+0.269 a
second). Script time is higher in run 5 than in run 1 in nine of the ten chapters (+0.01 to +0.11 ms: chapters 1, 2, 4 to 10;
chapter 3 is 0.01 lower, 1.37 against 1.36); at v390 it was higher in all ten and at v391 in all ten.

**4. The headset's own short run.** None was posted for v392: the shell kept its id, so none was due (`tools/bench/SPEC.md`
34.1), and the jobs list had no automatic job newer than the release at 08:37, 08:43 or 09:04.

**5. Heat.** At the start (08:34 and 08:37) q3x 40 C, CPU and GPU 62 C, thermal 0, Wi-Fi -53 to -54 dBm, 441.8 GB free, the
bench page in front and the proximity held; at the end (09:04) 40 C, CPU and GPU 64 C, thermal 0, Wi-Fi -54 dBm, 441.8 GB
free (v390: 62 C at the start, 66 C at the end).

## What they found

1. **v392 holds, measured like for like.** The studio-edit plan's frame-weighted mean over its twelve measured steps is
   8.875, 9.004 and 8.945 ms against v390's 8.960, 8.950 and 8.987 (means of three 8.941 against 8.966, -0.025 ms); script
   time 3.990, 4.209 and 4.149 ms against 4.078, 4.100 and 4.139 (4.116 against 4.105, +0.011 ms); missed frames 185, 168 and
   163 against 226, 186 and 202 (172.0 against 204.7). Every step of the six runs is in section 1. No step's three runs lie
   above all of v390's three, in mean, script time or missed frames; the differences of the step means are -0.107 to +0.027
   ms in the mean and -0.010 to +0.027 ms in script time, within the spreads of the runs.
2. **The step watched since part 110 is back down.** Edit select missed 9, 10 and 1 frames against v390's 26, 32 and 24 and
   v388's 8 and 3; its worst frames were 26.74, 21.82 and 19.35 ms against 29.75, 54.41 and 26.34. v392 carries v390's change
   together with its own, so v390's excess in that step was that page's and not the release's. (The records do not say what
   it was on that page.)
3. **v392's three runs spread wider than v390's:** 0.129 ms in the whole-plan mean against 0.037, and 0.219 ms in script time
   against 0.061 (missed frames 22 against 40). The first of the three, the studio's first visit on the page, is the lowest
   in mean (8.875) and script time (3.990), and lowest or level-lowest in mean in eleven of the twelve steps; the records do
   not say why. So one studio-edit run is not enough to read 0.1 ms; three are needed, and the comparison is of their means.
4. **Whole airports:** fresh 8.390 ms, 0.789 missed a second (150), script 1.325 ms, against v390's 8.411, 1.111, 1.330 and
   v391's 8.394, 0.853, 1.263; after the three studio runs 8.408, 1.058, 1.378 against v390's 8.406, 0.989, 1.406. The step
   inside the page from fresh to after the studio is +0.053 ms of script (higher in nine of the ten chapters), as at v390
   (+0.076) and v391 (+0.062). The fresh run's 150 missed frames is the lowest of the six runs in section 3; this is noted,
   not a finding, since two runs of one release have differed by 0.195 a second (part 109).
5. **The creep inside the page stays what part 110 said:** nothing in v392 changes it, and a reload is still the only thing
   known to take it down. The next release is read in the same order and the same page state, three studio-edit runs between
   two airports runs, against these three runs and v390's.

**Heat.** q3x 40 C at the start and the end, CPU and GPU 62 to 64 C, thermal 0 (section 5). No short run was posted.

**Not tested.** Nothing was looked at by a person in these runs, and nothing ran with controllers or sound. Nothing new in
this release is to be tried in a headset (a change of how the studio's tables are made, nothing to see). q3u, q2s and q2c
were not measured.

**Verdict.** **v392 holds.** The studio-edit plan's three-run means are within 0.03 ms in mean and 0.02 ms in script time of
v390's, edit select is back down, and airports whole shows the same step inside the page as before.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/v392-q3x/` and `measure-v392-result.json` in
`/tmp/claude-0/s/554467395500/scratchpad/`.

## 111. v391 on q3x: the PC's trackers as an inner closure, read in two page states (networks-v391, q3x, plan row MR, group C, row 11, step 2)

**Why.** v391 (pushed 19 December, 07:25:06 UTC) is step 2 of row 11 of the modularity and code review (plan row MR,
group C): the PC's trackers become the body of an inner closure of the shared-room code (`const TRACKERS`, with one alias
line). The unit's lines are only indented, and the trackers' pump and draw are called every frame through the same function
objects as before, so nothing should move on a frame. The measuring asks one thing: does anything read higher than the runs
before it? It is the first release read in two page states, as part 110 set out: **fresh** (the release's page in its first
minutes, before the studio has been visited) and **after the studio** (once the studio's step of the short run has been
played on the page).

**When and what ran.** q3x only (a Quest 3, the bench's reference; every job `--hs q3x`), one job at a time of ours, no job
cancelled, no reload or open sent, no push during the runs. v391 was first seen on q3x's row in `status` at 07:37:18 UTC (12
min 12 s after the push; the looks from 07:26 to 07:35 still said `networks-v390`), then three more looks in a row by 07:38:20.
A page's age below is counted from 07:37:18. Every record says the release it ran, three.js r187 (0 repairs), and AR at 90 Hz in
the header; no run failed or fell back and nothing was re-run.

| Run | What | Job | Asked (UTC) | Page age at asked | Ended | Page state |
|---|---|---|---|---|---|---|
| 1 | airports whole | 20261219-073828-ozi7 | 07:38:27 (taken 07:38:43) | 1 min 09 s | 07:42:49 | fresh; the short run's part 1 (four stories) had ended one second before |
| 2 | ppicell whole | 20261219-074935-magb | 07:49:34 | 12 min 16 s | 08:05:00 | after the studio (the short run's studio step 07:47:07 to 07:48:21) |
| 3 | airports whole | 20261219-080641-6107 | 08:06:41 | 29 min 23 s | 08:10:47 | after the studio, 18 min after its step |
| 4 | ppicell whole | 20261219-081155-8vwa | 08:11:55 | 34 min 37 s | 08:27:19 | after the studio, 24 min after its step |

Every job ended done, ok, in explore mode. Airports ran 233 s and measured 190 s (42 s between chapters); ppicell ran 909 s
and measured 740 s (168 s between chapters).

**The short run's six parts.** The headset's own short run (from auto) was already queued at 07:37:21 to 07:37:24, when v391
was first seen, and shares the page with our runs. Its parts, from the job files:

| Part | Job | Stories | Ran (UTC) |
|---:|---|---|---|
| 1 | hl5k | airports, lbi, nmd, endo | 07:37:24 to 07:38:42 |
| (our run 1) | ozi7 | airports whole | 07:38:43 to 07:42:49 |
| 2 | dtkt | pet, micro, ovary, qubits | 07:42:49 to 07:43:53 |
| 3 | vuwn | mutation, topo, pass, soil | 07:43:54 to 07:44:56 |
| 4 | yvrf | cdk5, exposome, proteins, spatial | 07:44:56 to 07:45:58 |
| 5 | 5r4b | ppicell, flock, robots, tutorial | 07:45:58 to 07:47:06 |
| 6 | 9l1n | crowds, zoom, dive, and the studio's scene step | 07:47:07 to 07:48:21 |

So run 1's page was fresh of the studio, but its first four stories (airports, lbi, nmd, endo) had been opened once by part 1.
I did not check this for the earlier fresh runs. Runs 2 to 4 came after all six parts, the studio step included; the short
run's long companion (the developer plan) had not begun at the end ("waits 15 more min of quiet").

Scratch folder (outside the tree): `/tmp/claude-0/s/554467395500/scratchpad/v391-q3x/` (the four records as `.md` and `.json`,
the six short-run parts, `notes.txt`, `tables-v391.txt`, `short391-summary.txt`) and the structured report
`/tmp/claude-0/s/554467395500/scratchpad/measure-v391-result.json`.

**1. Whole airports by chapter: v389's two, v390's two and v391's two.** Each cell is script ms a frame / missed frames a
second in the chapter; the last row is the whole run. Page ages are from the first look at the release.

| Chapter | v389, 1 (05:58, 1 min 05 s, fresh) | v389, 3 (06:21, 24 min 31 s, no studio visit yet) | v390, 1 (06:52, 1 min 07 s, fresh) | v390, 5 (07:14, 23 min 03 s, after three studio-edit runs) | v391, 1 (07:38, 1 min 09 s, fresh) | v391, 3 (08:06, 29 min 23 s, after the studio) |
|---:|---|---|---|---|---|---|
| 1 | 1.20 / 0.73 | 1.18 / 0.13 | 1.26 / 0.27 | 1.37 / 0.67 | 1.22 / 0.80 | 1.28 / 1.47 |
| 2 | 1.12 / 0.40 | 1.12 / 0.60 | 1.14 / 0.27 | 1.19 / 0.53 | 1.08 / 0.33 | 1.16 / 0.27 |
| 3 | 1.28 / 0.85 | 1.28 / 0.40 | 1.31 / 1.15 | 1.38 / 0.45 | 1.24 / 0.75 | 1.31 / 0.90 |
| 4 | 1.45 / 0.93 | 1.52 / 1.47 | 1.43 / 1.67 | 1.53 / 1.00 | 1.37 / 1.40 | 1.44 / 1.13 |
| 5 | 1.36 / 1.90 | 1.39 / 1.45 | 1.38 / 1.95 | 1.49 / 2.00 | 1.34 / 1.75 | 1.41 / 1.60 |
| 6 | 1.58 / 1.48 | 1.52 / 1.24 | 1.63 / 1.48 | 1.66 / 1.32 | 1.51 / 1.12 | 1.58 / 1.20 |
| 7 | 1.35 / 0.64 | 1.33 / 0.48 | 1.37 / 0.80 | 1.45 / 0.56 | 1.30 / 0.60 | 1.35 / 1.04 |
| 8 | 1.18 / 1.20 | 1.21 / 0.80 | 1.20 / 1.40 | 1.31 / 1.30 | 1.14 / 0.40 | 1.19 / 0.70 |
| 9 | 1.17 / 0.77 | 1.18 / 0.63 | 1.20 / 1.17 | 1.29 / 1.27 | 1.13 / 0.70 | 1.19 / 0.53 |
| 10 | 1.19 / 0.73 | 1.20 / 0.53 | 1.23 / 0.67 | 1.26 / 0.53 | 1.19 / 0.40 | 1.23 / 0.87 |
| all | 1.302 / 0.974 | 1.302 / 0.779 | 1.330 / 1.111 | 1.406 / 0.989 | 1.263 / 0.853 | 1.325 / 0.974 |

Whole airports in numbers, v391 beside the earlier runs in each state (frame-weighted mean ms, missed a second with the count,
script ms a frame):

| Run | State | Mean ms | Missed a second | Script ms |
|---|---|---:|---:|---:|
| v385 (00:56) | fresh | 8.391 | 0.811 | 1.277 |
| v386 (02:50) | fresh | 8.397 | 0.874 | 1.306 |
| v388, 1 (04:47) | fresh | 8.393 | 0.900 | 1.332 |
| v389, 1 (05:58) | fresh | 8.404 | 0.974 | 1.302 |
| v390, 1 (06:52) | fresh | 8.411 | 1.111 | 1.330 |
| mean of the five | fresh | 8.400 | 0.934 | 1.309 |
| **v391, 1 (07:38)** | **fresh** | **8.394** | **0.853 (162)** | **1.263** |
| v385 (02:37) | after the studio | 8.398 | 0.926 | 1.347 |
| v387, a (04:06) | after the studio | 8.406 | 0.979 | 1.398 |
| v387, b (04:34) | after the studio | 8.402 | 0.942 | 1.410 |
| v388, 3 (05:44) | after the studio | 8.405 | 0.963 | 1.425 |
| v390, 5 (07:14) | after the studio | 8.406 | 0.989 | 1.406 |
| mean of the five | after the studio | 8.403 | 0.960 | 1.397 |
| **v391, 3 (08:06)** | **after the studio** | **8.401** | **0.974 (185)** | **1.325** |

Run 1 has 22,703 frames and run 3 has 22,677. Run 1: longest frame 41 ms, 2 frames over 25 ms, GPU busy 77 %, weakest
chapter 5 (8.44 ms, 1.75 missed a second, GPU 81 %), worst 5 s slice at 101.87 s (15 missed, mean 8.52 ms, longest 17.43
ms). Run 3: longest frame 53 ms, 4 frames over 25 ms, GPU 77 %, weakest chapter 5 (8.43 ms, 1.6 missed a second, GPU 82
%), worst slice at 120.37 s (15 missed, mean 8.62 ms, longest 17.30 ms). Run 3 against run 1: mean +0.007 ms, missed +23
(+0.121 a second), script +0.062 ms, and script time is higher in all ten chapters (+0.06, +0.08, +0.07, +0.07, +0.07, +0.07, +0.05,
+0.05, +0.06 and +0.04 ms from chapter 1 on, read from the rounded cells, so each can be one hundredth out).

**2. Whole ppicell by chapter, every run since v384.** Script ms a frame / missed frames a second. The state is what the page
had played; v384's ages were not recorded and v385's are estimates (n/r: not recorded).

| Chapter | v384, a (18 Dec 23:18, n/r) | v384, b (23:34, n/r) | v385, a (01:07, about 13 min, before the studio) | v385, b (01:24, about 30 min, after) | v387 (04:12, about 1 h, after) | v389, 2 (06:04, 7 min 19 s, before the studio) | v389, 4 (06:27, 30 min 45 s, after) | **v391, 2 (07:49, 12 min 16 s, after)** | **v391, 4 (08:11, 34 min 37 s, after)** |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | 2.23 / 0.77 | 1.69 / 0.55 | 2.37 / 0.70 | 2.37 / 0.88 | 2.42 / 0.93 | 2.28 / 0.92 | 2.42 / 0.95 | 2.32 / 0.97 | 2.28 / 0.82 |
| 2 | 1.70 / 0.80 | 1.88 / 1.20 | 1.96 / 1.14 | 2.03 / 1.70 | 2.14 / 1.32 | 1.85 / 1.30 | 2.05 / 1.26 | 1.77 / 1.10 | 1.90 / 1.36 |
| 3 | 2.46 / 1.60 | 2.60 / 2.02 | 2.75 / 2.13 | 2.84 / 2.50 | 2.84 / 2.69 | 2.62 / 2.16 | 2.86 / 2.82 | 2.68 / 2.30 | 2.64 / 2.14 |
| 4 | 1.75 / 0.59 | 1.96 / 0.43 | 2.01 / 0.77 | 2.09 / 0.77 | 2.10 / 0.75 | 1.99 / 0.61 | 2.10 / 1.20 | 2.02 / 0.76 | 1.95 / 0.87 |
| 5 | 1.81 / 0.68 | 1.90 / 1.21 | 2.07 / 1.19 | 2.09 / 1.19 | 2.09 / 1.15 | 1.95 / 1.06 | 2.16 / 1.27 | 1.97 / 1.23 | 1.92 / 0.78 |
| 6 | 2.00 / 1.32 | 2.09 / 1.45 | 2.24 / 1.45 | 2.26 / 1.42 | 2.29 / 1.72 | 2.15 / 1.58 | 2.31 / 1.35 | 2.17 / 1.28 | 2.11 / 1.48 |
| 7 | 2.61 / 1.28 | 2.68 / 1.57 | 2.88 / 1.85 | 2.97 / 2.06 | 2.98 / 2.11 | 2.78 / 1.65 | 3.04 / 2.15 | 2.80 / 1.66 | 2.74 / 1.66 |
| 8 | 1.85 / 0.81 | 1.91 / 0.68 | 2.09 / 0.78 | 2.10 / 0.81 | 2.13 / 1.14 | 2.00 / 0.90 | 2.21 / 0.93 | 2.02 / 0.85 | 2.03 / 0.86 |
| 9 | 2.06 / 1.16 | 2.10 / 1.09 | 2.39 / 1.44 | 2.37 / 1.41 | 2.44 / 1.25 | 2.28 / 1.47 | 2.44 / 1.49 | 2.24 / 1.47 | 2.25 / 1.09 |
| all | 2.135 / 1.055 | 2.187 / 1.218 | 2.395 / 1.378 | 2.442 / 1.526 | 2.464 / 1.570 | 2.298 / 1.366 | 2.491 / 1.624 | 2.313 / 1.380 | 2.285 / 1.305 |

Whole ppicell in numbers (frame-weighted mean ms, missed a second with the count, script ms a frame): v385, b 8.427, 1.526
(1,129), 2.442; v387 8.428, 1.570 (1,162), 2.464; v389, 4 8.434, 1.624 (1,202), 2.491; their mean, the three runs before in
the after-the-studio state: 8.430, 1.573, 2.466. **v391, 2: 8.420, 1.380 (1,021), 2.313** (88,176 frames; longest frame 78 ms,
10 frames over 25 ms, GPU 71 %; weakest chapter 3, 8.46 ms, 2.3 missed a second, GPU 78 %; worst slice at 206.16 s with 35
missed and a 38.44 ms frame, the highest single frame of any ppicell run in the table). **v391, 4: 8.416, 1.305 (966),
2.285** (88,208 frames; longest 51 ms, 10 over 25 ms, GPU 71 %; weakest chapter 3, 8.46 ms, 2.14 missed a second; worst slice
at 218.59 s, 27 missed, longest frame in it 18.56 ms). Against the three-run mean: mean -0.010 and -0.014 ms, missed -0.193
and -0.268 a second, script -0.153 and -0.181 ms. Run 4 against run 2: mean -0.004, missed -0.075 a second, script -0.028 ms.

**3. The short run after v391.** Six parts, 24 measure steps, 14,372 frames over 120.1 s: mean 8.365 ms, 58 missed (0.483 a
second), script 1.461 ms. The studio step: 8.48 ms, 16 missed (3.14 a second), script 3.28 ms. The airports step of part 1: 8.38
ms, 3 missed, script 0.92 ms. The next four worst steps in missed frames a second were explore steps at 1.8, 1.6, 1.4 and 1.0.
Beside the earlier short runs (mean ms / missed a second / script ms; the studio step: mean ms / missed / script ms):

| Release | Whole run | Studio step |
|---|---|---|
| v384 | 8.347 / 0.208 / 1.436 | 8.420 / 7 / 3.260 |
| v385 | 8.370 / 0.574 / 1.441 | 8.670 / 24 / 3.440 |
| v386 | 8.350 / 0.300 / 1.430 | 8.390 / 8 / 3.330 |
| v387 | 8.368 / 0.550 / 1.467 | 8.600 / 24 / 3.410 |
| v388 | 8.356 / 0.342 / 1.455 | 8.470 / 14 / 3.300 |
| v389 | 8.365 / 0.458 / 1.430 | 8.470 / 13 / 3.310 |
| **v391** | **8.365 / 0.483 / 1.461** | **8.480 / 16 / 3.280** |

**4. Heat.** Before the release (07:26) q3x 40 C, CPU and GPU 62 C. At the start (07:38) q3x 41 C, CPU and GPU 67 C, thermal
0, Wi-Fi -54 dBm, 441.8 GB free, proximity held, and **the bench page not in front** (another app was); at the end (08:29)
40 C, CPU and GPU 65 C, thermal 0, Wi-Fi -54 dBm, 441.8 GB free, the bench page in front.

## What they found

1. **v391 holds, in both states.** Fresh: airports whole 8.394 ms between frames (frame-weighted), 0.853 missed a second,
   script 1.263 ms, against the five fresh runs before (mean 8.400, 0.934, 1.309; the differences -0.006 ms, -0.081 a second,
   -0.046 ms). After the studio: ppicell whole 8.420, 1.380, 2.313 and 8.416, 1.305, 2.285 against the three before in that
   state (mean 8.430, 1.573, 2.466); airports whole 8.401, 0.974, 1.325 against the five before in that state (mean 8.403,
   0.960, 1.397). The frame-weighted mean is within 0.02 ms of the earlier mean in all four runs (-0.006, -0.010 and -0.014
   in ppicell, -0.002 in airports after the studio). Script time is below every earlier run of its state in all four (v384's two ppicell runs, whose state was not recorded, are lower still). The
   mean and the missed frames are not below every earlier run: airports fresh is 0.003 ms and 0.042 a second above v385's
   first (8.391, 0.811), and airports after the studio is 0.003 ms above v385's (8.398) and above v385's, v387's second and
   v388's missed counts (0.926, 0.942, 0.963; below v387's first and v390's 0.979 and 0.989). Those gaps are inside what two
   runs of one release differ by (0.195 a second at v389, part 109), so nothing is higher in a way that matters, and nothing
   moves that the unit's move could have caused (it only indented lines).
2. **Inside this page the step from fresh to after the studio is there again.** Airports' script time 1.263 then 1.325 ms
   (+0.062), higher in all ten chapters (+0.04 to +0.08 ms in the rounded cells); at v390 1.330 then 1.406 (+0.076, all ten).
   What sat between the two v391 runs was not only the studio: the short run's other five parts (every other story and the
   tutorial) and a whole ppicell run too, and run 1 itself had part 1's four stories behind it. So the records show the step
   again; they do not say that the studio alone does it (part 110, finding 5, said "likeliest").
3. **This page as a whole reads lower than the pages before it.** Script time is 0.046 ms under the fresh mean and 0.072 ms
   under the after-the-studio mean in airports, and 0.153 and 0.181 ms under the after-the-studio mean in ppicell; ppicell's
   2.313 and 2.285 are at the level of v389's before-the-studio run (2.298, 8.424 ms, 1.366 missed a second), not of its
   after-the-studio run (2.491). So the level drifts from page to page by about that much, in both directions: the night's
   steady climb (airports fresh 1.277 to 1.330 from v385 to v390, ppicell 2.395 to 2.491) did not go on. The records do not
   say why this page is lower. Two things differ from the pages before it and are noted, not shown to be causes: the release
   reached the headset 12 minutes after its push, later than the others, and the short run's first part had ended one second
   before run 1 was taken.
4. **Missed frames a second:** 0.853 fresh and 0.974 after the studio in airports; 1.380 and 1.305 in ppicell, under every
   ppicell run in the after-the-studio state before (1.526, 1.570, 1.624) and 0.014 above v389's before-the-studio run
   (1.366). One 38.44 ms frame in run 2's slice at 206 s (the highest of any ppicell run listed) and
   a 78 ms longest frame stand out; run 4's longest is 51 ms, so a single frame, noted.
5. **The short run after v391** is 8.365 ms, 0.483 missed a second, script 1.461 ms; its studio step 8.48 ms, 16 missed,
   script 3.28 ms. Beside the five before and v384's (section 3) there is no trend: whole-run means 8.347 to 8.370, script
   1.430 to 1.467, and the studio step 8.39 to 8.67 ms.
6. **The two page states were kept apart** as part 110 asked: fresh airports series 1.277, 1.306, 1.332, 1.302, 1.330 and
   now 1.263; after-the-studio airports series 1.347, 1.398, 1.410, 1.425, 1.406 and now 1.325 (ages of the v385 and v387
   pages are estimates). The fresh series moves within 0.069 ms over six releases, the later series within 0.100.

**Heat.** q3x 41 C at the start and 40 C at the end, CPU and GPU 67 and 65 C, thermal 0. At the first look the bench page
was not in front (another app), at the end it was; the records do not say how long, or whether it changed any figure.

**Not tested.** Nothing was looked at by a person in these runs, and nothing ran with controllers or sound. Trackers from a PC
in a real room are untested until tried there. q3u, q2s and q2c were not measured.

**Verdict.** **v391 holds.** Frame time, missed frames and script time are within the spread of the runs before it in both
page states; script time is lower than any earlier run of its state, which shows the level of a page drifts by about 0.05 to
0.18 ms either way and that the night's climb did not go on; the step from fresh to after the studio is there again.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/v391-q3x/` and `measure-v391-result.json` in
`/tmp/claude-0/s/554467395500/scratchpad/`.

## 110. v390 on q3x: the studio's records described once (networks-v390, q3x, plan row MR, group C, row 12, step 1a)

**Why.** v390 (pushed 19 December, 06:48:47 UTC) is step 1a of row 12 of the modularity and code review (plan row MR, group
C): what a studio scene's file holds is described once, in `tools/studio/engine/records.js`, and the studio's limits, layout
lists, save order, file and Undo scrubs and room keys are now derived from that description. On a frame the studio reads only
a constant from it. Only `stories/studio.js` changed among the app's files, so the shell kept v389's id (`a33f9c3c2c65786c`,
shell number 389) and the headset's own short run was not posted (a short run follows a new shell id). The measuring asks
two things: does anything in the studio's edit steps move against v388's, the last measured studio-edit runs (part 108),
and what does the studio's first visit on a page do to another story, which the night's creep (`docs/plan.md`, "Built of group
C so far") points at?

**When and what ran.** q3x only (a Quest 3, the bench's reference; every job `--hs q3x`), one job at a time of ours, nothing
queued or running beside them, no job cancelled, no reload sent, no push during the runs. v390 was first seen on q3x's row in
`status` at 06:51:41 UTC (served `networks-v390`, shell id unchanged, studio build `2c711b8b`, bench fingerprint `208edbe5`),
then three more looks in a row by 06:52:43 (the look at 06:51:21 timed out in the tool and the two before it, 06:49:40 and
06:50:01, still said `networks-v389`). A page's age below is counted from 06:51:41. Every record says the release it ran and
served the same, three.js r187 (0 repairs); the headers say *AR at 90 Hz* before the job and 120 Hz in it, as in parts 107 to 109.

| Run | What | Job | Asked (UTC) | Page age at asked | Ended |
|---|---|---|---|---|---|
| 1 | airports whole, first job on the fresh page | 20261219-065248-8m1e | 06:52:48 | 1 min 07 s | 06:56:54 |
| 2 | studio-edit plan, first of three | 20261219-065900-vmek | 06:59:00 | 7 min 19 s | 07:02:54 |
| 3 | studio-edit plan, second | 20261219-070417-90jh | 07:04:17 | 12 min 36 s | 07:08:11 |
| 4 | studio-edit plan, third | 20261219-070931-3mmo | 07:09:31 | 17 min 50 s | 07:13:24 |
| 5 | airports whole, last job | 20261219-071444-azcm | 07:14:44 | 23 min 03 s | 07:18:50 |

Every job ended done, ok, no step failed and nothing was re-run. Runs 1 and 5 played 233 s and measured 190 s (42 s between
chapters), ending in explore mode. Each studio-edit run has 35 steps (233 s), 12 of them measured (120 s), and all three Undo
steps were ok each time (undo `[1, 0]`, the grass strip back); 49 items and 3 trigger cubes were in reach, as at v388. The
bench's own scene bliss-xp was the scene in every run. The figures to compare with are v388's two studio-edit runs of part 108
(jobs 20261219-052545-1q55 and 20261219-053157-uy34, here A and B; page ages 40 min 50 s and 47 min 02 s). No studio-edit run
exists at v389 (its jobs were whole airports and whole ppicell), so v388's two are the only earlier ones.

Scratch folder (outside the tree): `/tmp/claude-0/s/554467395500/scratchpad/v390-q3x/` (the five records as `.md` and `.json`,
`notes.txt`, `tables-v390.txt`, `steps.py`), v388's in `/tmp/claude-0/s/554467395500/scratchpad/v388-q3x/` (runs 4 and 5), and
the structured report `/tmp/claude-0/s/554467395500/scratchpad/measure-v390-result.json`.

**1. The studio-edit plan, step by step, five runs.** Each cell is mean ms / 95th percentile ms / worst frame ms / missed
frames / script ms a frame. A step's length is in its second column; missed frames are counts over that length, so the 20 s
step (edit cycle) is not comparable by count with the 10 s ones, nor the 5 s ones.

| Step | Seconds | v388, A (1q55) | v388, B (uy34) | v390, 1 (vmek) | v390, 2 (90jh) | v390, 3 (3mmo) |
|---|---:|---|---|---|---|---|
| viewing | 10 | 8.58 / 10.54 / 45.42 / 38 / 3.58 | 8.46 / 10.27 / 16.32 / 20 / 3.44 | 8.45 / 10.3 / 16.18 / 23 / 3.34 | 8.45 / 10.1 / 16.45 / 21 / 3.45 | 8.44 / 10.07 / 16.51 / 19 / 3.40 |
| edit idle | 10 | 8.89 / 10.21 / 20.2 / 7 / 4.29 | 8.84 / 10.11 / 13.5 / 1 / 4.17 | 8.75 / 10.1 / 12.91 / 1 / 4.03 | 8.82 / 10.1 / 12.57 / 1 / 4.16 | 8.83 / 10.02 / 11.62 / 0 / 4.11 |
| edit point | 10 | 9.33 / 10.87 / 20.5 / 11 / 4.69 | 9.20 / 10.53 / 15.63 / 1 / 4.55 | 9.19 / 10.77 / 17.85 / 6 / 4.45 | 9.16 / 10.61 / 15.96 / 1 / 4.45 | 9.19 / 10.65 / 16.39 / 1 / 4.47 |
| edit select | 10 | 9.32 / 10.61 / 26.22 / 8 / 4.62 | 9.17 / 10.43 / 21.45 / 3 / 4.52 | 9.24 / 10.68 / 29.75 / 26 / 4.39 | 9.32 / 10.67 / 54.41 / 32 / 4.44 | 9.27 / 10.69 / 26.34 / 24 / 4.43 |
| edit cycle | 20 | 9.65 / 11.47 / 32.41 / 56 / 4.93 | 9.50 / 11.08 / 42.82 / 50 / 4.76 | 9.40 / 11.25 / 37.32 / 59 / 4.64 | 9.35 / 10.95 / 24.16 / 37 / 4.58 | 9.50 / 11.27 / 30.83 / 54 / 4.70 |
| edit cubes | 10 | 9.59 / 11.19 / 23.3 / 20 / 4.86 | 9.44 / 10.87 / 20.59 / 12 / 4.73 | 9.33 / 10.92 / 22.22 / 15 / 4.55 | 9.42 / 10.98 / 19.57 / 22 / 4.60 | 9.38 / 11.11 / 19.88 / 18 / 4.60 |
| edit move | 10 | 9.59 / 11.11 / 23.38 / 17 / 4.89 | 9.49 / 11 / 22.16 / 14 / 4.79 | 9.44 / 10.91 / 55.12 / 22 / 4.63 | 9.34 / 10.78 / 20.61 / 11 / 4.64 | 9.45 / 10.88 / 31.54 / 15 / 4.70 |
| edit size | 5 | 9.38 / 10.93 / 17.13 / 3 / 4.73 | 9.29 / 10.92 / 18.44 / 2 / 4.69 | 9.28 / 10.86 / 23.21 / 11 / 4.49 | 9.16 / 10.55 / 16.72 / 5 / 4.49 | 9.27 / 10.73 / 16.1 / 3 / 4.56 |
| edit panel | 5 | 9.21 / 10.54 / 13.52 / 2 / 4.50 | 9.18 / 10.8 / 19.5 / 9 / 4.44 | 9.10 / 10.55 / 15.4 / 2 / 4.29 | 9.03 / 10.17 / 13.7 / 4 / 4.26 | 9.19 / 10.55 / 24.26 / 15 / 4.37 |
| near edit idle | 10 | 8.39 / 9.76 / 17.11 / 15 / 3.47 | 8.35 / 9.34 / 15.43 / 4 / 3.38 | 8.37 / 9.41 / 15.73 / 5 / 3.25 | 8.38 / 9.36 / 17.78 / 5 / 3.24 | 8.37 / 9.53 / 16.27 / 4 / 3.34 |
| near edit move | 10 | 8.55 / 10.78 / 23.22 / 32 / 3.81 | 8.55 / 10.19 / 51.57 / 33 / 3.70 | 8.57 / 11.01 / 19.71 / 37 / 3.62 | 8.44 / 9.58 / 23.73 / 18 / 3.58 | 8.52 / 9.96 / 51.2 / 30 / 3.71 |
| viewing again | 10 | 8.56 / 10.4 / 16.68 / 35 / 3.48 | 8.47 / 10.5 / 24.88 / 22 / 3.43 | 8.43 / 10.1 / 16.58 / 19 / 3.31 | 8.50 / 10.42 / 16.94 / 29 / 3.39 | 8.43 / 10.3 / 19.1 / 19 / 3.36 |

Totals over the twelve measured steps (frame-weighted; missed a second is over the 120 s):

| Run | Page age | Frames | Mean ms | Script ms | Missed |
|---|---|---:|---:|---:|---:|
| v388, A (1q55) | 40 min 50 s | | 9.091 | 4.317 | 244 (2.032 a second) |
| v388, B (uy34) | 47 min 02 s | | 8.995 | 4.204 | 171 (1.424) |
| **v390, 1 (vmek)** | 7 min 19 s | 13,411 | **8.960** | **4.078** | **226 (1.882)** |
| **v390, 2 (90jh)** | 12 min 36 s | 13,421 | **8.950** | **4.100** | **186 (1.550)** |
| **v390, 3 (3mmo)** | 17 min 50 s | 13,365 | **8.987** | **4.139** | **202 (1.683)** |
| v388, mean of two | | | 9.043 | 4.261 | 207.5 |
| v390, mean of three | | | 8.966 | 4.106 | 204.7 |
| difference | | | -0.077 | -0.155 | -2.8 |
| spread inside v388 (largest minus smallest) | | | 0.096 | 0.113 | 73 |
| spread inside v390 | | | 0.037 | 0.061 | 40 |

(The frame count of v388's runs is in part 108.) Means, spreads and missed frames a step, the two releases side by side
(means of v388's two and of v390's three; a spread is the largest minus the smallest within a release):

| Step | Mean ms, v388 (2 runs) | Mean ms, v390 (3 runs) | Difference | Spread inside v388 | Spread inside v390 | Script ms, v388 | Script ms, v390 | Difference | Missed, v388 | Missed, v390 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| viewing | 8.520 | 8.447 | -0.073 | 0.12 | 0.01 | 3.510 | 3.397 | -0.113 | 29.0 | 21.0 |
| edit idle | 8.865 | 8.800 | -0.065 | 0.05 | 0.08 | 4.230 | 4.100 | -0.130 | 4.0 | 0.7 |
| edit point | 9.265 | 9.180 | -0.085 | 0.13 | 0.03 | 4.620 | 4.457 | -0.163 | 6.0 | 2.7 |
| edit select | 9.245 | 9.277 | +0.032 | 0.15 | 0.08 | 4.570 | 4.420 | -0.150 | 5.5 | 27.3 |
| edit cycle | 9.575 | 9.417 | -0.158 | 0.15 | 0.15 | 4.845 | 4.640 | -0.205 | 53.0 | 50.0 |
| edit cubes | 9.515 | 9.377 | -0.138 | 0.15 | 0.09 | 4.795 | 4.583 | -0.212 | 16.0 | 18.3 |
| edit move | 9.540 | 9.410 | -0.130 | 0.10 | 0.11 | 4.840 | 4.657 | -0.183 | 15.5 | 16.0 |
| edit size | 9.335 | 9.237 | -0.098 | 0.09 | 0.12 | 4.710 | 4.513 | -0.197 | 2.5 | 6.3 |
| edit panel | 9.195 | 9.107 | -0.088 | 0.03 | 0.16 | 4.470 | 4.307 | -0.163 | 5.5 | 7.0 |
| near edit idle | 8.370 | 8.373 | +0.003 | 0.04 | 0.01 | 3.425 | 3.277 | -0.148 | 9.5 | 4.7 |
| near edit move | 8.550 | 8.510 | -0.040 | 0.00 | 0.13 | 3.755 | 3.637 | -0.118 | 32.5 | 28.3 |
| viewing again | 8.515 | 8.453 | -0.062 | 0.09 | 0.07 | 3.455 | 3.353 | -0.102 | 28.5 | 22.3 |

The three-run mean of v390 is below both of v388's runs in ten of the twelve steps (not below in edit select, +0.032 ms
against v388's mean, and near edit idle, +0.003); in six of them every one of the three runs is below both of v388's
(viewing, edit idle, edit point, edit cubes, edit move and edit size). The three-run mean is above both of v388's runs in no
step. Script time of the three-run mean is below both of v388's runs in all twelve steps (-0.10 to -0.21 ms), and every
one of the three runs is below both in ten of twelve (viewing, where one run is 3.45 against v388's 3.44, and near edit
move, where one run is 3.71 against 3.70, are the two exceptions); no run is above both. The spreads inside a release are
0.00 to 0.15 ms in the mean at v388 and 0.01 to 0.16 at v390, so the means' differences (largest -0.158, edit cycle) are
mostly within what two runs of one release differ by.

**2. Whole airports by chapter: v388's three, v389's two and v390's two.** Each cell is script ms a frame / missed frames a
second in the chapter; the last row is the whole run. The state is what the page had played before the run.

| Chapter | v388, 1 (04:47, 2 min 37 s, fresh) | v388, 2 (04:53, 8 min 50 s) | v388, 3 (05:44, 1 h 00 min, after the developer plan and two studio-edit runs) | v389, 1 (05:58, 1 min 05 s, fresh) | v389, 3 (06:21, 24 min 31 s, no studio visit yet) | v390, 1 (06:52, 1 min 07 s, fresh) | v390, 5 (07:14, 23 min 03 s, after three studio-edit runs) |
|---:|---|---|---|---|---|---|---|
| 1 | 1.28 / 0.40 | 1.21 / 0.13 | 1.31 / 0.33 | 1.20 / 0.73 | 1.18 / 0.13 | 1.26 / 0.27 | 1.37 / 0.67 |
| 2 | 1.14 / 0.13 | 1.14 / 0.47 | 1.20 / 0.33 | 1.12 / 0.40 | 1.12 / 0.60 | 1.14 / 0.27 | 1.19 / 0.53 |
| 3 | 1.33 / 0.90 | 1.29 / 0.85 | 1.41 / 1.10 | 1.28 / 0.85 | 1.28 / 0.40 | 1.31 / 1.15 | 1.38 / 0.45 |
| 4 | 1.49 / 1.13 | 1.44 / 0.87 | 1.54 / 1.67 | 1.45 / 0.93 | 1.52 / 1.47 | 1.43 / 1.67 | 1.53 / 1.00 |
| 5 | 1.44 / 1.75 | 1.39 / 1.60 | 1.47 / 1.45 | 1.36 / 1.90 | 1.39 / 1.45 | 1.38 / 1.95 | 1.49 / 2.00 |
| 6 | 1.60 / 1.28 | 1.60 / 1.60 | 1.73 / 1.20 | 1.58 / 1.48 | 1.52 / 1.24 | 1.63 / 1.48 | 1.66 / 1.32 |
| 7 | 1.34 / 0.72 | 1.38 / 1.08 | 1.50 / 0.64 | 1.35 / 0.64 | 1.33 / 0.48 | 1.37 / 0.80 | 1.45 / 0.56 |
| 8 | 1.22 / 1.00 | 1.20 / 1.40 | 1.31 / 1.60 | 1.18 / 1.20 | 1.21 / 0.80 | 1.20 / 1.40 | 1.31 / 1.30 |
| 9 | 1.19 / 0.87 | 1.18 / 0.93 | 1.29 / 0.83 | 1.17 / 0.77 | 1.18 / 0.63 | 1.20 / 1.17 | 1.29 / 1.27 |
| 10 | 1.18 / 0.47 | 1.15 / 0.53 | 1.33 / 0.67 | 1.19 / 0.73 | 1.20 / 0.53 | 1.23 / 0.67 | 1.26 / 0.53 |
| all | 1.332 / 0.900 | 1.313 / 0.989 | 1.425 / 0.963 | 1.302 / 0.974 | 1.302 / 0.779 | 1.330 / 1.111 | 1.406 / 0.989 |

Whole airports in numbers, v390 beside the earlier fresh-page runs (frame-weighted mean ms, missed a second with the count,
script ms a frame; the page's age):

| Run | Mean ms | Missed a second | Script ms | Longest frame | Frames over 25 ms | GPU |
|---|---:|---:|---:|---:|---:|---:|
| v388, 1 (2 min 37 s) | 8.393 | 0.900 (171) | 1.332 | part 108 | | |
| v389, 1 (1 min 05 s) | 8.404 | 0.974 (185) | 1.302 | 38 ms | 2 | 76 % |
| **v390, 1 (1 min 07 s)** | **8.411** | **1.111 (211)** | **1.330** | 44 ms | 3 | 77 % |
| **v390, 5 (23 min 03 s)** | **8.406** | **0.989 (188)** | **1.406** | 38 ms | 1 | 77 % |

Run 1 has 22,659 frames and run 5 22,660. Run 1's weakest chapter is 5 (8.46 ms, 1.95 missed a second, GPU 82 %); its
worst 5 s slice, at 83.36 s, has 14 missed, mean 8.56 ms, longest 17.36 ms. Run 5's weakest is chapter 5 as well (8.47 ms, 2
missed a second, GPU 81 %); its worst slice, at 83.52 s, has 14 missed, mean 8.54 ms, longest 17.54 ms. Run 1's 211 missed
is the highest count of the 15 airports runs from v384 to v390 in `tables-v390.txt` (the earlier highest is v388's second run, 188, 0.989 a
second, the count run 5 has again). Run 1 against v389's first run: mean +0.007 ms, missed +26 (+0.137 a second), script +0.028 ms; against v388's
first: +0.018 ms, +40 (+0.211), -0.002 ms. Run 5 against run 1: mean -0.005 ms, missed -23, script +0.076 ms. Script time in
run 5 is higher than in run 1 in all ten chapters (+0.03 to +0.11 ms: 0.11, 0.05, 0.07, 0.10, 0.11, 0.03, 0.08, 0.11, 0.09,
0.03), where v389's pair (1.302 and 1.302 ms, 1 and 25 minutes, no studio between) agree chapter by chapter within 0.07 ms.

**3. What sat between the airports runs of v389 and v390.** From the records' times (the short run's parts of v389 have their
own start and end times, read from their job files): at v389 the headset's own short run was on the page beside ours, and its
fifth part (ppicell, flock, robots and the tutorial; the fourth, cdk5, exposome, proteins and spatial, ended 06:20:59) ended 06:22:07, just before run 3 (whole airports, 06:22:08 to 06:26:13);
its sixth part, which ends with the studio's step, ran 06:26:13 to 06:27:27, after run 3 and before run 4 (whole ppicell,
06:27:43). So v389's airports pair (1.302 at 1 minute and 1.302 at 24 minutes) had the tutorial, ppicell twice and every story
but crowds, zoom and dive between, and no visit of the studio; and ppicell (script 2.298 ms at 7 minutes, 2.491 ms at 31 minutes)
had the studio's step between its two runs. At v388 whole airports read 1.332 (2 min 37 s) and 1.313 (8 min 50 s), then
1.425 on the same page an hour old, after the developer plan (every story, the tutorial and the studio) and two studio-edit
runs. At v390 the pair reads 1.330 and 1.406 with three studio-edit runs between and nothing else. The records show the pairs
that had a studio visit between rise (+0.112 at v388, +0.076 at v390, ppicell +0.193 at v389) and the pair without (v389's
airports) did not move. They do not separate the studio from the other things that came with a longer page (its age, the
number of scenes opened): a reload of the page is the only thing known to take the level back down.

**4. The headset's own short run.** None was posted for v390. At 07:20:35 UTC the jobs list had no automatic job newer than
v389's six (jobs 20261219-055659 to 055701), none queued and none running; the status line said *the long run: dev after shell
389, not begun, waits 15 more min of quiet*. The short run follows a new shell id and v390 kept v389's, so none was due
(`tools/bench/SPEC.md` 34.1). For reference, the earlier short runs' studio step (mean ms / missed / script ms): v389 8.470 /
13 / 3.310, v388 8.470 / 14 / 3.300, v387 8.600 / 24 / 3.410, v386 8.390 / 8 / 3.330, v385 8.670 / 24 / 3.440, v384 8.420 /
7 / 3.260.

**5. Heat.** At the start (06:52) q3x 40 C, CPU and GPU 62 C, thermal 0, Wi-Fi -53 dBm, 441.8 GB free, the bench page in
front and the proximity held; at the end (07:20) 40 C, CPU and GPU 66 C, thermal 0, Wi-Fi -54 dBm, 441.8 GB free.

## What they found

1. **v390 holds: there is no rise in the studio-edit plan.** The frame-weighted mean over the twelve measured steps is 8.960,
   8.950 and 8.987 ms against v388's 9.091 and 8.995; script time 4.078, 4.100 and 4.139 ms against 4.317 and 4.204; missed
   frames 226, 186 and 202 against 244 and 171 (the totals table). Step by step the three-run mean is below both of v388's
   runs in ten of twelve steps in mean and in all twelve in script time, above both in none, and the means and spreads inside
   each release are in section 1; the spread inside v388 (0.096 ms, 73 missed) is as large as the difference between the two
   releases (-0.077 ms, -2.8 missed), so the mean's difference is within noise and the claim is only that nothing is higher.
2. **One step stands out in missed frames only: edit select** (one object selected, its tags and outline; 10 s). It missed 26,
   32 and 24 frames against 8 and 3, with worst frames of 29.75, 54.41 and 26.34 ms against 26.22 and 21.45; its mean (9.24,
   9.32, 9.27 against 9.32 and 9.17) and its script time (4.39, 4.44, 4.43 against 4.62 and 4.52) are not above. The release
   changed nothing the records link to this step (on a frame the studio reads only a constant from the new description), so
   no cause is known. The count is small (24 to 32 frames of about 1,080). It is watched at the studio's next release.
3. **The two sets of runs are not in the same page state,** so finding 1 is only "no rise". v388's two studio-edit runs were
   taken on a page 41 and 47 minutes old that had played the developer plan (every story, the tutorial and the studio);
   v390's three on a page 7 to 18 minutes old that had played only airports. Part of the lower script time at v390 may be the
   younger page. **v390's three runs are the baseline for the studio's next release** (its other tables derived from the
   records), which will be measured in the same state: a fresh page, whole airports, three studio-edit runs, whole airports.
4. **Whole airports on the fresh page:** 8.411 ms, 1.111 missed a second (211 frames, the highest count of the night's
   airports runs), script 1.330 ms; beside v389's fresh 8.404, 0.974, 1.302 and v388's 8.393, 0.900, 1.332. The mean is
   within 0.02 ms of both. The missed count is above v389's fresh run by 26 frames and v388's by 40; two runs of one release
   differed by 0.195 a second at v389 (part 109, finding 5), about as much as these gaps (+0.137 and +0.211), so this is
   noted and not a finding.
5. **The first visit of the studio on a page is the likeliest cause of the night's creep (a reading, not a proved cause).**
   Whole airports read 1.330 ms of script on the fresh page, then three studio-edit runs, then 1.406 ms on the same page 23
   minutes old (+0.076 ms; higher in all ten of its chapters, +0.03 to +0.11). At v389 the same pair with no studio between
   read 1.302 and 1.302 ms (1 and 24 minutes; the tutorial, ppicell and most other stories played between, the short run's
   studio step only after the second run, 06:26:13 to 06:27:27, section 3), while ppicell read 2.298 before the studio step
   and 2.491 after it. With part 108's v388 runs (1.332 and 1.313 fresh, 1.425 after the developer plan and two studio-edit
   runs) this narrows the diagnosis of the creep (about 0.07 ms after a page's first visit of the tutorial and the studio,
   `docs/plan.md`, "Built of group C so far") to the studio. Nothing in the app is known to be at fault; a reload takes the
   level back down. What the records cannot say is whether the page's age or the number of scenes opened does the same.
6. **From here on each release is read in two page states, never mixed:** a first airports run on the fresh page (1.277,
   1.306, 1.332, 1.302 and 1.330 ms at v385, v386, v388, v389 and v390) and runs after the studio has been visited on the page
   (airports 1.347, 1.398, 1.410, 1.425 and 1.406 ms at v385, v387, v387, v388 and v390; the ages of the v385 and v387 pages
   are estimates). The fresh-page series moves within 0.055 ms over five releases; the later-state series within 0.078.

**Heat.** q3x 40 C at the start and the end, CPU and GPU 62 to 66 C, thermal 0 (section 5). No short run was posted: the
shell did not change.

**Not tested.** Nothing was looked at by a person in these runs, and nothing ran with controllers or sound. Undo of a screen's
play or of a data network's card in a worn headset, and two real headsets at one studio circle, are untested. q3u, q2s and
q2c were not measured.

**Verdict.** **v390 holds.** The studio-edit plan shows no rise in mean, 95th percentile or script time against v388 (in
different page states); edit select's missed frames are watched; and the runs narrow the night's creep of script time to the
studio's first visit on a page, to be read in two page states from now on.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/v390-q3x/` and `measure-v390-result.json` in
`/tmp/claude-0/s/554467395500/scratchpad/`.

## 109. v389 on q3x: talk and the room's live sound as an inner closure (networks-v389, q3x, plan row MR, group C, row 11, step 1)

**Why.** v389 (pushed 19 December, 05:53:48 UTC) is step 1 of row 11 of the modularity and code review (plan row MR, group
C): talk and the room's live sound are now the body of an inner closure of the shared-room code (`const TALK`, with one
alias line). The unit's lines are only indented; nothing runs per frame that did not before. So the measuring asks one
thing: does anything on a frame move, against v385 to v388 (parts 107 and 108)?

**When and what ran.** q3x only (a Quest 3, the bench's reference; every job `--hs q3x`), one job at a time of ours, no job
cancelled, no reload sent, no push during the runs. v389 was first seen on q3x's row in `status` at 05:56:58 UTC (served
`networks-v389`, shell id `a33f9c3c2c65786c`, the packages' fingerprint unchanged), then three more looks in a row by
05:58:00. A page's age below is counted from 05:56:58. Every record says the release it ran and served the same, three.js
r187 (0 repairs, GL errors 0); the headers say *AR at 90 Hz* while the frames themselves are about 8.4 ms apart (about 119 to
120 Hz), as in parts 107 and 108. The first job is the whole airports run on the fresh page (part 108's routine).

| Run | What | Job | Asked (UTC) | Taken | Page age at asked | Ended |
|---|---|---|---|---|---|---|
| 1 | airports whole, fresh page | 20261219-055803-im2s | 05:58:03 | 17.2 s later | 1 min 05 s | 06:02:26 |
| 2 | ppicell whole | 20261219-060417-a8xt | 06:04:17 | 15.2 s later | 7 min 19 s | 06:19:57 |
| 3 | airports whole | 20261219-062129-n8ue | 06:21:29 | 38.8 s later | 24 min 31 s | 06:26:13 |
| 4 | ppicell whole | 20261219-062743-xeit | 06:27:43 | 0.5 s later | 30 min 45 s | 06:43:08 |
| short run | the headset's own, six parts from `auto`, queued 05:56:59 to 05:57:01 | 20261219-055659-0pet, 055659-bhgx, 055659-2mzb, 055700-5sqo, 055700-5lob, 055701-w5o0 | 05:56:59 | | 0 | all done before 06:27 |

Every job ended done, ok, in explore mode; no step failed and nothing was re-run. The headset's own short run was on the
page beside ours: its parts were queued before run 1 and ours went first, so runs 1 to 3 waited up to 39 s to be taken and
run 1's first minutes had a short-run part on the same page. The long run had not begun at any look ("waits 10 more min of
quiet" before run 1; "not begun" at 06:04 and 06:21; "waits 15 more min" at 06:44). Run 1 had 233 s played, 190 s measured
(42 between chapters); run 2 909 s played, 740 s measured; run 3 as run 1; run 4 910 s played, 740 s measured.

Scratch folder (outside the tree): `/tmp/claude-0/s/554467395500/scratchpad/v389-q3x/` (the four records as `.md` and `.json`,
`notes.txt`, `tables.txt`, `all.py`, `short389-summary.txt` and the six parts), and the structured report
`/tmp/claude-0/s/554467395500/scratchpad/measure-v389-result.json`.

**1. Whole airports, the two runs of v389 beside v388's three.** Mean ms is the frame-weighted mean between frames over the
run; missed is missed frames a second of the 190 s measured; script is the frame-weighted script ms a frame.

| Run | Clock (UTC) | Page age | Frames | Mean ms | Missed a second | Script ms | Longest frame | Frames over 25 ms | GPU |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| v388, 1 (eet0) | 04:47 | 2 min 37 s | 22,688 | 8.393 | 0.900 (171) | 1.332 | part 108 | | |
| v388, 2 (5pd8) | 04:53 | 8 min 50 s | 22,664 | 8.405 | 0.989 (188) | 1.313 | part 108 | | |
| v388, 3 (hmtt) | 05:44 | 1 h 00 min | 22,662 | 8.405 | 0.963 (183) | 1.425 | part 108 | | |
| **v389, 1 (im2s)** | 05:58 | 1 min 05 s | 22,653 | **8.404** | **0.974** (185) | **1.302** | 38 ms | 2 | 76 % |
| **v389, 3 (n8ue)** | 06:21 | 24 min 31 s | 22,688 | **8.391** | **0.779** (148) | **1.302** | 21 ms | 0 | 77 % |

(The longest frame, frames over 25 ms and GPU of v388's runs are in part 108; they are not repeated here.) Run 1's weakest
chapter is 5 (8.46 ms, 1.9 missed a second, GPU 82 %); its worst 5 s slice, at 120.23 s, has 17 missed, mean 8.67, longest
18.92 ms. Run 3's weakest is chapter 4 (8.45 ms, 1.47 a second, GPU 88 %); its worst slice, at 120.1 s, 15 missed, mean 8.67,
longest 17.38 ms.

Script ms a frame and missed a second by chapter (the chapter's script ms, a slash, its missed frames a second):

| Chapter | v388, 1 (2 min 37 s) | v388, 2 (8 min 50 s) | v388, 3 (1 h 00 min) | v389, 1 (1 min 05 s) | v389, 3 (24 min 31 s) |
|---:|---|---|---|---|---|
| 1 | 1.28 / 0.40 | 1.21 / 0.13 | 1.31 / 0.33 | 1.20 / 0.73 | 1.18 / 0.13 |
| 2 | 1.14 / 0.13 | 1.14 / 0.47 | 1.20 / 0.33 | 1.12 / 0.40 | 1.12 / 0.60 |
| 3 | 1.33 / 0.90 | 1.29 / 0.85 | 1.41 / 1.10 | 1.28 / 0.85 | 1.28 / 0.40 |
| 4 | 1.49 / 1.13 | 1.44 / 0.87 | 1.54 / 1.67 | 1.45 / 0.93 | 1.52 / 1.47 |
| 5 | 1.44 / 1.75 | 1.39 / 1.60 | 1.47 / 1.45 | 1.36 / 1.90 | 1.39 / 1.45 |
| 6 | 1.60 / 1.28 | 1.60 / 1.60 | 1.73 / 1.20 | 1.58 / 1.48 | 1.52 / 1.24 |
| 7 | 1.34 / 0.72 | 1.38 / 1.08 | 1.50 / 0.64 | 1.35 / 0.64 | 1.33 / 0.48 |
| 8 | 1.22 / 1.00 | 1.20 / 1.40 | 1.31 / 1.60 | 1.18 / 1.20 | 1.21 / 0.80 |
| 9 | 1.19 / 0.87 | 1.18 / 0.93 | 1.29 / 0.83 | 1.17 / 0.77 | 1.18 / 0.63 |
| 10 | 1.18 / 0.47 | 1.15 / 0.53 | 1.33 / 0.67 | 1.19 / 0.73 | 1.20 / 0.53 |
| all | 1.332 / 0.900 | 1.313 / 0.989 | 1.425 / 0.963 | 1.302 / 0.974 | 1.302 / 0.779 |

Differences of the first v389 run (page 1 min 05 s) from the fresh runs of earlier releases: against v388's first (2 min
37 s) mean +0.011 ms, missed +0.074 a second, script -0.030 ms; against v386's (about 3 min) +0.007, +0.100, -0.004; against
v385's first (about 2 min) +0.013, +0.163, +0.025. The v388 chapters' script times at the hour-old page (1.425) are above
every chapter of v389's runs.

**2. Whole ppicell, all seven runs in order of the clock.** The page ages of the v384 runs were not recorded (that release
had been on the page since earlier on 18 December); those of v385 are estimated from the release's first sighting and v387's
from its first sighting at 03:11:58. No ppicell whole run was taken at v386 or v388.

| Run | Clock (UTC) | Page age | Frames | Mean ms | Missed a second | Script ms |
|---|---|---|---:|---:|---:|---:|
| v384, 1 | 18 Dec 23:18 | not recorded | 88,287 | 8.403 | 1.055 (781) | 2.135 |
| v384, 2 | 18 Dec 23:34 | not recorded | 88,237 | 8.411 | 1.218 (901) | 2.187 |
| v385, 1 | 01:07 | about 13 min | 88,183 | 8.422 | 1.378 (1,020) | 2.395 |
| v385, 2 | 01:24 | about 30 min | 88,103 | 8.427 | 1.526 (1,129) | 2.442 |
| v387 | 04:12 | about 1 h | 88,101 | 8.428 | 1.570 (1,162) | 2.464 |
| **v389, 2 (a8xt)** | 06:04 | 7 min 19 s | 88,165 | **8.424** | **1.366** (1,011) | **2.298** |
| **v389, 4 (xeit)** | 06:27 | 30 min 45 s | 88,051 | **8.434** | **1.624** (1,202) | **2.491** |

Run 2's longest frame is 52 ms (12 frames over 25 ms), GPU 70 %; its worst 5 s slice, at 212.38 s, has 23 missed. Run 4's
longest is 53 ms (8 over 25 ms), GPU 70 %; its worst slice, at 206.3 s, 38 missed, mean 8.75 ms. Chapter 3 is the weakest in
both (8.46 ms, 2.16 missed a second at 7 minutes; 8.49 ms, 2.82 at 31 minutes; GPU 78 % both).

Script ms a frame and missed a second by chapter, in the order of the clock:

| Chapter | v384, 1 | v384, 2 | v385, 1 (13 min) | v385, 2 (30 min) | v387 (1 h) | v389, 2 (7 min) | v389, 4 (31 min) |
|---:|---|---|---|---|---|---|---|
| 1 | 2.23 / 0.77 | 1.69 / 0.55 | 2.37 / 0.70 | 2.37 / 0.88 | 2.42 / 0.93 | 2.28 / 0.92 | 2.42 / 0.95 |
| 2 | 1.70 / 0.80 | 1.88 / 1.20 | 1.96 / 1.14 | 2.03 / 1.70 | 2.14 / 1.32 | 1.85 / 1.30 | 2.05 / 1.26 |
| 3 | 2.46 / 1.60 | 2.60 / 2.02 | 2.75 / 2.13 | 2.84 / 2.50 | 2.84 / 2.69 | 2.62 / 2.16 | 2.86 / 2.82 |
| 4 | 1.75 / 0.59 | 1.96 / 0.43 | 2.01 / 0.77 | 2.09 / 0.77 | 2.10 / 0.75 | 1.99 / 0.61 | 2.10 / 1.20 |
| 5 | 1.81 / 0.68 | 1.90 / 1.21 | 2.07 / 1.19 | 2.09 / 1.19 | 2.09 / 1.15 | 1.95 / 1.06 | 2.16 / 1.27 |
| 6 | 2.00 / 1.32 | 2.09 / 1.45 | 2.24 / 1.45 | 2.26 / 1.42 | 2.29 / 1.72 | 2.15 / 1.58 | 2.31 / 1.35 |
| 7 | 2.61 / 1.28 | 2.68 / 1.57 | 2.88 / 1.85 | 2.97 / 2.06 | 2.98 / 2.11 | 2.78 / 1.65 | 3.04 / 2.15 |
| 8 | 1.85 / 0.81 | 1.91 / 0.68 | 2.09 / 0.78 | 2.10 / 0.81 | 2.13 / 1.14 | 2.00 / 0.90 | 2.21 / 0.93 |
| 9 | 2.06 / 1.16 | 2.10 / 1.09 | 2.39 / 1.44 | 2.37 / 1.41 | 2.44 / 1.25 | 2.28 / 1.47 | 2.44 / 1.49 |
| all | 2.135 / 1.055 | 2.187 / 1.218 | 2.395 / 1.378 | 2.442 / 1.526 | 2.464 / 1.570 | 2.298 / 1.366 | 2.491 / 1.624 |

The second v389 run against the first, chapter by chapter: script ms +0.14, +0.20, +0.24, +0.11, +0.21, +0.16, +0.26, +0.21,
+0.16 (all nine up); missed a second +0.03, -0.04, +0.66, +0.59, +0.21, -0.23, +0.50, +0.03, +0.02 (seven up, two down).
Against v385's pair: the first v389 run reads 0.097 ms lower in script than v385's first (13 min), the second v389 run 0.049
ms higher than v385's second (30 min). Against v387 (about an hour): v389's 7-minute run -0.166 ms, its 31-minute run +0.027
ms.

**3. The headset's own short run after v389** (24 steps of 5 s, 120 s, six parts posted by the headset itself, all from
`auto`, all done; the parts ran interleaved with our runs, ours first).

| After | frames in 120 s | mean ms | missed (a second) | script ms | airports row | studio scene row |
|---|---:|---:|---:|---:|---|---|
| v384 | 14,404 | 8.347 | 25 (0.208) | 1.436 | 8.360 ms, 2 missed | 8.420 ms, 7 missed |
| v385 | 14,373 | 8.370 | 69 (0.574) | 1.441 | 8.360 ms, 4 missed | 8.670 ms, 24 missed |
| v386 | 14,392 | 8.350 | 36 (0.300) | 1.430 | 8.390 ms, 4 missed | 8.390 ms, 8 missed |
| v387 | 14,371 | 8.368 | 66 (0.550) | 1.467 | 8.490 ms, 10 missed | 8.600 ms, 24 missed |
| v388 | 14,379 | 8.356 | 41 (0.342) | 1.455 | 8.350 ms, 1 missed | 8.470 ms, 14 missed |
| **v389** | 14,381 | **8.365** | **55 (0.458)** | **1.430** | **8.490 ms, 11 missed** | **8.470 ms, 13 missed** |

v389 against v388: mean +0.009 ms, missed +14 (+0.116 a second), script -0.025 ms. Rows with misses besides those two:
proteins 8 (8.460 ms), nmd 6, topo 4, ovary 4, mutation 3, endo 2, zoom 2, pass 1, dive 1; the other twelve rows have none.
The airports row's 8.490 ms and 11 missed (2.157 a second) is one 5 s step; the whole airports runs on the same page
(8.404 and 8.391 ms) do not repeat it.

**4. Heat.** The helper's fleet-care line: at the start (before run 1) q3x 40 C, CPU and GPU 62 C, thermal 0, Wi-Fi -52 dBm,
441.8 GB free, bench page in front; at the end (about 06:45) 40 C, CPU and GPU 65 C, thermal 0, Wi-Fi -54 dBm, 441.8 GB free.

## What they found

1. **v389 holds.** Whole airports on the fresh page: 8.404 ms between frames, 0.974 missed a second, script 1.302 ms,
   against v388's fresh page 8.393, 0.900, 1.332, v386's 8.397, 0.874, 1.306 and v385's 8.391, 0.811, 1.277; at 25 minutes
   8.391, 0.779, 1.302. Whole ppicell 8.424, 1.366, 2.298 at 7 minutes and 8.434, 1.624, 2.491 at 31 minutes, against v385's
   8.422, 1.378, 2.395 and 8.427, 1.526, 2.442 (pages about 13 and 30 minutes old) and v387's 8.428, 1.570, 2.464 (about an
   hour old). The frame-weighted mean is within 0.02 ms of the like runs before (airports
   +0.011 against v388's fresh run and +0.013 against v385's; ppicell +0.002 and +0.007 against v385's two runs, -0.004 and
   +0.006 against v387's; the v384 baseline, taken on another page age, is 0.02 lower still).
2. **The fresh pages' step-up through the night did not go on.** The first airports run on each fresh page reads 1.277 (v385),
   1.306 (v386), 1.332 (v388) and 1.302 ms (v389). (v384's 1.156 and 1.135 were on a page reopened by the helper, and v387 has
   no fresh-page airports run.)
3. **Airports' script time did not move between 1 and 25 minutes on v389's page** (1.302 and 1.302 ms, chapter by chapter
   within 0.07 ms), as it did not between 2 and 7 minutes at v385 (1.277, 1.271) or between 3 and 9 minutes at v388 (1.332,
   1.313). The rise seen at v388 (1.425 ms) was over an hour.
4. **ppicell's second run on one page reads higher than its first at every release that has two.** Script +0.052 ms at v384
   (2.135, 2.187), +0.047 at v385 (2.395, 2.442), +0.193 at v389 (2.298, 2.491), and missed frames a second with it (1.055 and
   1.218, 1.378 and 1.526, 1.366 and 1.624). At v389 the script time is higher in every one of the nine chapters (+0.11 to
   +0.26 ms); the missed frames are higher in seven chapters and lower in two (2 and 6), so the rise in script time is
   everywhere and in missed frames it is not. Whether this is the page's age, the story's second opening in one page or what
   ran between (an airports run at v389) the records cannot tell. The diagnosis of the night's creep is still running and goes
   into a later part.
5. **One release's two runs are the measure of the noise.** Missed frames a second in v389's two airports runs (0.974 and
   0.779) differ by 0.195, more than the releases differ from one another (v385 to v388's runs 0.811 to 0.989); the second
   run, on the older page, has the lower figure and no frame over 25 ms. A gap of this size in missed frames between two runs is not a finding.
6. **The short run after v389 shows no trend:** 8.365 ms, 0.458 missed a second, script 1.430, beside 8.356, 0.342, 1.455
   (v388), 8.368, 0.550, 1.467 (v387), 8.350, 0.300, 1.430 (v386), 8.370, 0.574, 1.441 (v385) and 8.347, 0.208, 1.436 (v384).
   Its airports step (8.490 ms, 11 missed in 5 s) is a single short step, as after v387 (8.490, 10).

**Heat.** q3x 40 C at the start and the end, CPU and GPU 62 to 65 C, thermal 0 (section 4).

**Not tested.** Nothing was looked at by a person in these runs, and nothing ran with controllers or sound. Talk heard on
another device is unheard until two people try it in one room; the room's live sound in a real room is untested. q3u, q2s
and q2c were not measured.

**Verdict.** **v389 holds.** Frame time is the like runs' to within 0.02 ms, the first airports run's script time on a fresh
page is back at 1.302 ms after 1.332, and ppicell's rise from a first run to a second on one page is seen again and not
explained.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/v389-q3x/` and `measure-v389-result.json` in
`/tmp/claude-0/s/554467395500/scratchpad/`.

## 108. v386, v387 and v388 on q3x: the saved places read, and the studio as a page in two steps (networks-v386 to v388, q3x, plan row MR, group C, rows 11 and 13)

**Why.** Three releases in one night, none of them meant to change anything that runs on a frame.

- **v386** repairs the load order of the saved places (plan row MR, modularity and code review, group C): a place paired with
  an area could be dropped when the page loaded. The fault was found by row 11's units check.
- **v387** is step 1 of the studio as a page: the studio tells the shell how it behaves in a shared room. Nothing to see.
- **v388** is step 2: the studio declares its own `info` and `openStories`, so the shell reads it as it reads a story.
  Nothing to see.

The measuring began from part 107's runs (v384 baseline, v385). It asks three things: does the saved places' fault exist
on a real headset (A), does anything on a frame move (B, C, D), and why the script time of the whole airports run has risen
all night (E).

**When and what ran.** q3x (a Quest 3, the bench's reference, every frame figure below) and, for one read, q3u (a second
Quest 3). One job at a time of ours on q3x; no job cancelled, no reload sent, no push during the runs, q2s and q2c left
alone. The browser itself was not restarted through the night (it cannot be from the cloud). Every record says the release
it ran and served the same, three.js r187 (0 repairs), airports package `37d69e08`, studio package `3d601b3c`; headset
OculusBrowser/158.0.0.43.14.1137530722. Settings the jobs found before them: fps false, hz 90, auto true, rateStep first,
occl depth, free true, subs false; the whole-story, developer-plan and studio-edit jobs measure at 120 Hz in the AR session
(VrApi 119 to 119.3 fps in the whole airports runs). A page's age below is counted from the moment its release was first seen
on the headset's row in `status` (the page reloads itself then); a measured step begins up to 52 s after a job is asked when
the headset's own short run holds the queue.

| Part | What | Release | Jobs (UTC asked) |
|---|---|---|---|
| A | saved places read, q3x and q3u, before and after v386 | v385, v386 | 20261219-024321-246j (q3x, 02:43), 20261219-024329-vzxb (q3u, 02:43), 20261219-024902-apwt (q3x, 02:49), 20261219-024918-elvw (q3u, 02:49) |
| B | whole airports | v386 | 20261219-025025-8jmk (02:50) |
| C | v387: developer plan, developer plan again, whole airports, whole ppicell, whole airports again | v387 | plan 1: 20261219-031522-gfmo, -e53c, 20261219-031523-3l9z (03:15); plan 2: 20261219-034212-wanw, -dzoz, 20261219-034213-k2dd (03:42); airports 20261219-040613-cou6 (04:06); ppicell 20261219-041230-xc48 (04:12); airports 20261219-043434-50ph (04:34) |
| D | v388: whole airports twice, developer plan, studio-edit plan twice, whole airports last | v388 | airports 20261219-044732-eet0 (04:47), 20261219-045345-5pd8 (04:53); plan 20261219-050001-4k27, -050002-vby2, -050003-0eoi (05:00); studio-edit 20261219-052545-1q55 (05:25), 20261219-053157-uy34 (05:31); airports 20261219-054459-hmtt (05:44) |
| short runs | the headset's own, after each release | v386, v387, v388 | see section 6 |

Every job ended done and every step ok. v387 was first seen on q3x at 03:11:58 UTC (four matching checks by 03:13:00,
status on v386 at 03:09:53); v388 at 04:44:55 (four by 04:45:57; the headset's own short run began at 04:44:41). The headset
posted v386's own short run at 02:47:46 to 02:47:49.

Scratch folders (outside the tree): `/tmp/claude-0/s/554467395500/scratchpad/v386-q3x/` (airports), `v387-q3x/` (with
`extra/` for the second airports run), `v388-q3x/` (the runs, `chap.py`, `studio.py`, `perstory.py`), the places reads
`/tmp/claude-0/s/554467395500/scratchpad/places-count-v385-q3x.json`, `-v385-q3u.json`, `-v386-q3x.json`, `-v386-q3u.json`
with `places-count.js` (what the job reads), and the structured reports `measure-v387-result.json` and
`measure-v388-result.json` in the same scratchpad.

**1. The saved places, read on both Quest 3s (A).** The job is a script that reads, and changes nothing: it returns counts
only (never a name, a room code or an anchor's id). It asks the page's `localStorage` key `roomFrames` how many places are
stored, how many of them are paired with an area, and asks `HOST.room.places()` how many it lists. (The `release` field the
script prints reads `null`, since `HOST.version` is not a name the page has; the release is the one the job's header gives.)

| Headset | Release | Job | stored version | bytes | stored | paired with an area | listed | listed paired | old key `roomFrame` |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| q3x | v385 | 246j | none | 0 | 0 | 0 | 0 | 0 | absent |
| q3x | v386 | apwt | none | 0 | 0 | 0 | 0 | 0 | absent |
| q3u | v385 | vzxb | 4 | 1,261 | 5 | 0 | 5 | 0 | absent |
| q3u | v386 | elvw | 4 | 1,261 | 5 | 0 | 5 | 0 | absent |

q3x stores no place at all. q3u stores 5 places, version 4, none paired with an area, and lists 5 before and after v386.
The records give no `readable` error on either (all four read true). So the fault v386 repairs, a place paired with an area
dropped at load, was not live on either headset: no stored place was paired, so none could be dropped. Nothing about the
repair itself was shown by these reads; they show only that this headset's own list kept its 5 places through the release's
reload.

**2. Whole airports at v386 on q3x (B).** Job 8jmk, asked 02:50:25 UTC, taken 52.1 s later, ended after 246.0 s, about
three minutes after the headset's own short run for v386 had posted (02:47:46): 22,692 frames, frame-weighted mean
**8.397 ms**, missed **0.874 a second** (166 in 190 s; the bench's printed 0.87), script **1.306 ms**, longest frame
23.67 ms, **no frame over 25 ms**, VrApi 119.3 fps (cpu level 3, gpu level 2, cpu 36 %, gpu 76 %, 42 C). Against v385's
first two runs (8.391, 0.811 and 0.842, 1.277 and 1.271): mean +0.006, missed +0.05, script +0.03 ms.

**3. v387 on q3x (C).** Dev plan: 43 measured steps each. Whole ppicell and the whole airports runs as in part 107's form.
Mean ms is the frame-weighted mean over the run; missed a second of the measured time; script the frame-weighted script ms
a frame.

| Run | job | mean ms | missed a second | script ms | longest frame ms | frames over 25 ms |
|---|---|---:|---:|---:|---:|---:|
| dev plan 1, 03:15 | gfmo, e53c, 3l9z | 8.408 (50,743 frames in 426 s) | 1.081 (460) | 1.596 | | |
| dev plan 2, 03:42 | wanw, dzoz, k2dd | 8.407 (50,730 frames in 425 s) | 1.093 (465) | 1.639 | | |
| whole airports, 04:06 (page 55 min) | cou6 | 8.406 | 0.979 (186 in 190 s) | 1.398 | 37 | 4 |
| whole ppicell, 04:12 | xc48 | 8.428 (88,101 frames, 740 s) | 1.570 (1,162) | 2.464 | 42 | 9 |
| whole airports again, 04:34 (page 83 min) | 50ph | 8.402 | 0.942 (179) | 1.410 | 48 | 2 |

Against part 107's v385 and v384 (the pairs; the difference of the mean of the two runs):

| Pair | frame-weighted mean ms: v385 / v387 / difference | missed a second: v385 / v387 / difference | script ms: v385 / v387 / difference |
|---|---|---|---|
| developer plan | 8.4025 / 8.4075 / **+0.005** | 1.032 / 1.087 / **+0.055** | 1.611 / 1.618 / **+0.007** |
| airports whole (v387's run 04:06 against v385's runs 1 and 2) | 8.391 / 8.406 / **+0.015** | 0.826 / 0.979 / **+0.153** | 1.274 / 1.398 / **+0.124** |
| ppicell whole (one run against v385's pair) | 8.4245 / 8.428 / **+0.004** | 1.452 / 1.570 / **+0.118** | 2.419 / 2.464 / **+0.046** |

The developer plan by story (both runs pooled) is in section 4 below next to v388's. The whole ppicell story, script ms and
missed a second in each chapter (v387, then v385's two runs, then v384's two):

| Ch | v387 | v385 run 3 | v385 run 4 | v384 run 3 | v384 run 4 |
|---|---|---|---|---|---|
| 1 | 2.42 / 0.93 | 2.37 / 0.70 | 2.37 / 0.88 | 2.23 / 0.77 | 1.69 / 0.55 |
| 2 | 2.14 / 1.32 | 1.96 / 1.14 | 2.03 / 1.70 | 1.70 / 0.80 | 1.88 / 1.20 |
| 3 | 2.84 / 2.69 | 2.75 / 2.13 | 2.84 / 2.50 | 2.46 / 1.60 | 2.60 / 2.02 |
| 4 | 2.10 / 0.75 | 2.01 / 0.77 | 2.09 / 0.77 | 1.75 / 0.59 | 1.96 / 0.43 |
| 5 | 2.09 / 1.15 | 2.07 / 1.19 | 2.09 / 1.19 | 1.81 / 0.68 | 1.90 / 1.21 |
| 6 | 2.29 / 1.72 | 2.24 / 1.45 | 2.26 / 1.42 | 2.00 / 1.32 | 2.09 / 1.45 |
| 7 | 2.98 / 2.11 | 2.88 / 1.85 | 2.97 / 2.06 | 2.61 / 1.28 | 2.68 / 1.57 |
| 8 | 2.13 / 1.14 | 2.09 / 0.78 | 2.10 / 0.81 | 1.85 / 0.81 | 1.91 / 0.68 |
| 9 | 2.44 / 1.25 | 2.39 / 1.44 | 2.37 / 1.41 | 2.06 / 1.16 | 2.10 / 1.09 |

The v387 ppicell run is within 0.0 to 0.21 ms of script above v385's per chapter, and its missed frames a second (1.570) are
the highest of the six ppicell runs of the night (v385 1.378 and 1.526, v384 1.055 and 1.218).

**4. v388 on q3x (D).**

| Run | job | page age when asked | mean ms | missed a second | script ms | longest frame ms | frames over 25 ms |
|---|---|---|---:|---:|---:|---:|---:|
| whole airports 1, 04:47:32 | eet0 | 2 min 37 s | 8.393 (22,688 frames) | 0.900 (171) | 1.332 | 43 | 2 |
| whole airports 2, 04:53:45 | 5pd8 | 8 min 50 s | 8.405 (22,664) | 0.989 (188) | 1.313 | 33 | 1 |
| developer plan, 05:00 (three jobs, about 23 min) | 4k27, vby2, 0eoi | 15 min | 8.412 (50,703 frames, 425 s) | 1.121 (477) | 1.613 | | |
| studio-edit plan 1, 05:25:45 | 1q55 | 40 min 50 s | see section 5 | | | | |
| studio-edit plan 2, 05:31:57 | uy34 | 47 min 2 s | see section 5 | | | | |
| whole airports last, 05:44:59 | hmtt | 1 h 00 min 04 s | 8.405 (22,662) | 0.963 (183) | 1.425 | 51 | 2 |

Runs 1 and 2 were queued behind a part of the headset's own short run (taken 37.8 s and 40.4 s after they were asked, so
run 1 began to measure when the page was about 3 min 20 s old): the bench runs one job at a time, so no measured step was
shared with the short run, but the short run had been busy on the same page in the minutes before. Both whole airports runs
read 120 Hz in the job; GPU busy 77 % in all three, VrApi 119.0 to 119.3 fps, cpu level 3, gpu level 2, cpu 36 %, gpu 76 %,
42 C.

Against v385's like pairs (the difference of the mean of the two runs): whole airports (runs 1 and 2) mean 8.399 against
8.391, **+0.008** ms, missed 0.945 against 0.826 a second (+0.12), script 1.323 against 1.274 ms (+0.05); the developer plan
8.412 against 8.4025 (**+0.0095**), missed 1.121 against 1.032 (+0.09), script 1.613 against 1.611 (**+0.002**).

The developer plan by story: v388 (one run) beside v387 (two runs pooled), mean ms, missed a second and script ms, and
the difference v388 minus v387:

| Story | v388 mean ms | v388 missed a s | v388 script ms | v387 mean ms | v387 missed a s | v387 script ms | d mean | d missed | d script |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| airports | 8.394 | 0.88 | 1.286 | 8.424 | 1.33 | 1.319 | -0.030 | -0.45 | -0.033 |
| lbi | 8.450 | 1.74 | 2.409 | 8.445 | 1.72 | 2.435 | +0.005 | +0.02 | -0.026 |
| nmd | 8.395 | 0.90 | 1.955 | 8.442 | 1.55 | 1.988 | -0.047 | -0.65 | -0.033 |
| endo | 8.425 | 1.44 | 2.125 | 8.442 | 1.74 | 2.105 | -0.017 | -0.30 | +0.020 |
| pet | 8.385 | 0.70 | 1.225 | 8.392 | 0.87 | 1.263 | -0.007 | -0.17 | -0.038 |
| micro | 8.390 | 0.80 | 1.240 | 8.377 | 0.62 | 1.228 | +0.013 | +0.18 | +0.012 |
| ovary | 8.400 | 0.90 | 1.250 | 8.385 | 0.68 | 1.312 | +0.015 | +0.22 | -0.062 |
| qubits | 8.380 | 0.60 | 1.515 | 8.367 | 0.57 | 1.448 | +0.013 | +0.03 | +0.067 |
| mutation | 8.435 | 1.55 | 1.625 | 8.402 | 1.02 | 1.610 | +0.033 | +0.53 | +0.015 |
| topo | 8.430 | 1.55 | 1.385 | 8.405 | 1.05 | 1.435 | +0.025 | +0.50 | -0.050 |
| pass | 8.380 | 0.70 | 1.535 | 8.407 | 1.10 | 1.550 | -0.027 | -0.40 | -0.015 |
| soil | 8.420 | 1.20 | 1.865 | 8.407 | 1.15 | 1.813 | +0.013 | +0.05 | +0.052 |
| cdk5 | 8.425 | 1.25 | 1.610 | 8.392 | 0.93 | 1.603 | +0.033 | +0.32 | +0.007 |
| exposome | 8.385 | 0.60 | 1.380 | 8.380 | 0.68 | 1.382 | +0.005 | -0.08 | -0.002 |
| proteins | 8.360 | 0.35 | 1.160 | 8.357 | 0.33 | 1.118 | +0.003 | +0.02 | +0.042 |
| spatial | 8.425 | 1.15 | 1.595 | 8.420 | 1.23 | 1.665 | +0.005 | -0.08 | -0.070 |
| ppicell | 8.430 | 1.35 | 1.800 | 8.410 | 1.07 | 1.795 | +0.020 | +0.28 | +0.005 |
| flock | 8.385 | 0.70 | 1.250 | 8.387 | 0.72 | 1.263 | -0.002 | -0.02 | -0.013 |
| robots | 8.420 | 1.14 | 1.585 | 8.400 | 0.85 | 1.568 | +0.020 | +0.29 | +0.017 |
| tutorial | 8.400 | 0.90 | 1.780 | 8.385 | 0.78 | 1.782 | +0.015 | +0.12 | -0.002 |
| crowds | 8.410 | 1.20 | 1.320 | 8.415 | 1.25 | 1.320 | -0.005 | -0.05 | +0.000 |
| studio | 8.670 | 5.15 | 3.510 | 8.619 | 4.28 | 3.464 | +0.051 | +0.87 | +0.046 |

Over the 22 stories the mean differs by -0.047 to +0.051 ms (15 above, 7 below); script time by -0.070 to +0.067 ms (10
above, 11 below, crowds level); missed a second by -0.65 to +0.87 (the studio +0.87, nmd -0.65, airports -0.45, mutation
+0.53, topo +0.50). A story's row is one to four steps of 5 or 10 s with about 5 to 50 missed frames, so a story's missed
frames a second moves by about 0.5 between two runs of one release. The plan's total (43 steps): v388 8.412 ms, 1.121 a
second, script 1.613 ms; v387's two runs 8.4075, 1.087, 1.6175; v385's 8.4025, 1.0315, 1.6105; v384's 8.399, 0.9795, 1.570.
The airports rows of the plan (3 steps, pooled): script 1.286 ms at v388, 1.319 at v387, 1.263 at v385, 1.234 at v384.

**5. The studio.**

*The developer plan's studio scene row* (the bench's own scene bliss-xp, one fixed view, 10 s):

| Release and run | mean ms | p95 ms | missed (a second) | script ms | worst frame ms |
|---|---:|---:|---:|---:|---:|
| v384 run 1 (d6lt) | 8.46 | 9.90 | 17 (1.70) | 3.24 | 16.89 |
| v384 run 2 (s4o2) | 8.52 | 10.43 | 29 (2.90) | 3.40 | 16.90 |
| v385 run 1 (itvf) | 8.49 | 10.34 | 24 (2.40) | 3.29 | 17.14 |
| v385 run 2 (6k1d) | 8.55 | 10.74 | 32 (3.20) | 3.37 | 35.58 |
| v387 run 1 (3l9z) | 8.52 | 10.37 | 34 (3.37) | 3.40 | 16.62 |
| v387 run 2 (k2dd) | 8.72 | 11.33 | 52 (5.20) | 3.53 | 22.62 |
| v388 (0eoi) | 8.67 | 11.80 | 52 (5.15) | 3.51 | 25.38 |

The studio edit rows of the same plan (mean ms and script ms, v384 / v385 / v387, two runs averaged): edit idle 8.735 / 8.805
/ 8.845 and 3.970 / 4.055 / 4.085; edit move 9.300 / 9.350 / 9.400 and 4.560 / 4.605 / 4.660. They rise by 0.04 to 0.07 ms a
release (v384, v385, v387).

*The studio-edit plan, twice at v388* (35 steps; the bench's scene bliss-xp viewed, edited with a pretend hand (dry), viewed
again; twelve steps are measured). These are the figures the studio's next release (its records described once) is
measured against; no earlier run of this plan exists. Mean ms / 95th percentile ms / worst frame ms / missed / script ms,
run 1 (1q55, 05:25:45, page 40 min 50 s) then run 2 (uy34, 05:31:57, page 47 min 2 s):

| Step | run 1 | run 2 | d mean | d script |
|---|---|---|---:|---:|
| 4 viewing (10 s) | 8.58 / 10.54 / 45.42 / 38 / 3.58 | 8.46 / 10.27 / 16.32 / 20 / 3.44 | -0.12 | -0.14 |
| 8 edit idle (10 s) | 8.89 / 10.21 / 20.20 / 7 / 4.29 | 8.84 / 10.11 / 13.50 / 1 / 4.17 | -0.05 | -0.12 |
| 10 edit point (10 s) | 9.33 / 10.87 / 20.50 / 11 / 4.69 | 9.20 / 10.53 / 15.63 / 1 / 4.55 | -0.13 | -0.14 |
| 12 edit select (10 s) | 9.32 / 10.61 / 26.22 / 8 / 4.62 | 9.17 / 10.43 / 21.45 / 3 / 4.52 | -0.15 | -0.10 |
| 14 edit cycle (20 s) | 9.65 / 11.47 / 32.41 / 56 / 4.93 | 9.50 / 11.08 / 42.82 / 50 / 4.76 | -0.15 | -0.17 |
| 15 edit cubes (10 s) | 9.59 / 11.19 / 23.30 / 20 / 4.86 | 9.44 / 10.87 / 20.59 / 12 / 4.73 | -0.15 | -0.13 |
| 17 edit move (10 s) | 9.59 / 11.11 / 23.38 / 17 / 4.89 | 9.49 / 11.00 / 22.16 / 14 / 4.79 | -0.10 | -0.10 |
| 20 edit size (5 s) | 9.38 / 10.93 / 17.13 / 3 / 4.73 | 9.29 / 10.92 / 18.44 / 2 / 4.65 | -0.09 | -0.08 |
| 23 edit panel (5 s) | 9.21 / 10.54 / 13.52 / 2 / 4.50 | 9.18 / 10.80 / 19.50 / 9 / 4.44 | -0.03 | -0.06 |
| 26 near: edit idle (10 s) | 8.39 / 9.76 / 17.11 / 15 / 3.47 | 8.35 / 9.34 / 15.43 / 4 / 3.38 | -0.04 | -0.09 |
| 27 near: edit move (10 s) | 8.55 / 10.78 / 23.22 / 32 / 3.81 | 8.55 / 10.19 / 51.57 / 33 / 3.70 | 0.00 | -0.11 |
| 33 viewing again (10 s) | 8.56 / 10.40 / 16.68 / 35 / 3.48 | 8.47 / 10.50 / 24.88 / 22 / 3.43 | -0.09 | -0.05 |

Over the twelve steps (110.1 s and 110.2 s measured): run 1 frame-weighted mean 9.091 ms, **244 missed** (2.22 a second),
script 4.317 ms; run 2 8.995 ms, **171 missed** (1.55 a second), script 4.204 ms. The spread between the two runs is 0.00 to
0.15 ms in the mean (about 0.1 a step; 0.096 over the twelve), 0.05 to 0.17 ms in script time (about 0.1), and 73 missed
frames over the twelve steps; the edit cycle (56 and 50) is the step with most missed frames in both runs. Single frames of
45.42 ms (run 1, viewing), 42.82 ms (run 2, edit cycle) and 51.57 ms (run 2, near edit move) occurred. Every step ran with
the same text from the headset (49 items in reach, 3 cubes, an object moved 20 cm, "Grass strip"; the plan's own wording) and
both runs' undo steps ok. VrApi: run 1 109.7 fps (fps min 22, cpu 42 %, gpu 50 %), run 2 111 fps (min 18, cpu 41 %, gpu 50 %),
42 C, cpu level 3, gpu level 2; the opening step is the slow one (45.3 fps min 22; 80.7 fps min 18).

**6. The headset's own short runs after each release** (24 steps of 5 s, 120 s, six parts posted by the headset itself;
mean ms, missed a second, script ms). v386 (jobs 20261219-024746-cg3x, 024746-2kxw, 024747-elux, 024747-u8sa, 024748-4az0,
024749-zmbh); v387 (20261219-031158-p3na, 031159-aumj, 031200-eojo, 031201-xc09, 031202-ipy3, 031202-xgvb); v388
(20261219-044441-actw, 044441-zfhd, 044441-xssd, 044442-6v50, 044442-f2wa, 044443-mnyx). v384 and v385 as in part 107.

| After | frames in 120 s | mean ms | missed (a second) | script ms | airports row | studio scene row |
|---|---:|---:|---:|---:|---|---|
| v384 | 14,404 | 8.347 | 25 (0.208) | 1.436 | 8.360 ms, 2 missed | 8.420 ms, 7 missed |
| v385 | 14,373 | 8.370 | 69 (0.574) | 1.441 | 8.360 ms, 4 missed | 8.670 ms, 24 missed |
| v386 | 14,392 | 8.350 | 36 (0.300) | 1.430 | 8.390 ms, 4 missed | 8.390 ms, 8 missed |
| v387 | 14,371 | 8.368 | 66 (0.550) | 1.467 | 8.490 ms, 10 missed | 8.600 ms, 24 missed |
| v388 | 14,379 | 8.356 | 41 (0.342) | 1.455 | 8.350 ms, 1 missed | 8.470 ms, 14 missed |

The v387 short run ran interleaved with our first jobs (ours went first, one at a time); v388's parts began 04:44:41, and our
first two airports runs waited behind a part. Other rows with misses at v387: tutorial 6, qubits 6, mutation 4; at v388: endo
6, nmd 5, ppicell 4, tutorial 3.

**7. The night's creep in the whole airports run.** Every whole airports run of the night on q3x, in order of the clock.
Page age: from the release's first sighting on the headset (for the v385 run at 02:37, 1 h 44 min from about 00:53; part
107 counted from the push at 00:50:52 and called it 1 h 47 min). Script ms and missed frames a second by clock, then the figures of the tool:

| Run | UTC asked | job | page age | mean ms | missed a second | script ms | longest frame ms | over 25 ms |
|---|---|---|---|---:|---:|---:|---:|---:|
| v384 | 23:08 | mfbj | not recorded (right after the helper reopened the page, by the main conversation's note) | 8.386 | 0.753 | 1.156 | 26 | 3 |
| v384 | 23:13 | 4c6n | 5 min after the first run | 8.383 | 0.768 | 1.135 | 32 | 1 |
| v385 | 00:56 | hd83 | 3 min | 8.391 | 0.811 | 1.277 | 51 | 1 |
| v385 | 01:01 | 9ddw | 8 min | 8.391 | 0.842 | 1.271 | 25 | 1 |
| v385 | 02:37 | y8xd | 1 h 44 min | 8.398 | 0.926 | 1.347 | 49 | 3 |
| v386 | 02:50 | 8jmk | about 3 min | 8.397 | 0.874 | 1.306 | 24 | 0 |
| v387 | 04:06 | cou6 | 55 min | 8.406 | 0.979 | 1.398 | 37 | 4 |
| v387 | 04:34 | 50ph | 83 min | 8.402 | 0.942 | 1.410 | 48 | 2 |
| v388 | 04:47 | eet0 | 2 min 37 s | 8.393 | 0.900 | 1.332 | 43 | 2 |
| v388 | 04:53 | 5pd8 | 8 min 50 s | 8.405 | 0.989 | 1.313 | 33 | 1 |
| v388 | 05:44 | hmtt | 1 h 00 min | 8.405 | 0.963 | 1.425 | 51 | 2 |

Script ms a frame and missed a second in each chapter (the output of `chap.py`, run from the scratchpad: v384 a and b,
v385 a, b and c (the 02:37 run), v386, v387 a and b, then v388's three):

| Ch | v384 a | v384 b | v385 a | v385 b | v385 c | v386 | v387 a | v387 b | v388 1 | v388 2 | v388 3 (1 h) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1.09/0.47 | 1.06/0.20 | 1.19/0.67 | 1.17/0.13 | 1.24/0.33 | 1.20/0.33 | 1.25/0.93 | 1.30/0.40 | 1.28/0.40 | 1.21/0.13 | 1.31/0.33 |
| 2 | 1.01/0.20 | 1.03/0.47 | 1.08/0.27 | 1.09/0.20 | 1.13/0.27 | 1.12/0.47 | 1.22/0.07 | 1.21/0.20 | 1.14/0.13 | 1.14/0.47 | 1.20/0.33 |
| 3 | 1.17/0.60 | 1.11/0.70 | 1.29/0.30 | 1.23/0.95 | 1.32/1.45 | 1.30/0.75 | 1.41/1.35 | 1.39/0.70 | 1.33/0.90 | 1.29/0.85 | 1.41/1.10 |
| 4 | 1.28/0.53 | 1.22/1.07 | 1.37/1.13 | 1.41/0.93 | 1.45/1.20 | 1.46/1.07 | 1.51/1.27 | 1.54/1.47 | 1.49/1.13 | 1.44/0.87 | 1.54/1.67 |
| 5 | 1.22/1.70 | 1.17/0.95 | 1.34/1.25 | 1.33/1.15 | 1.42/1.65 | 1.38/1.25 | 1.48/1.90 | 1.47/1.85 | 1.44/1.75 | 1.39/1.60 | 1.47/1.45 |
| 6 | 1.41/1.20 | 1.38/1.20 | 1.53/1.24 | 1.56/1.40 | 1.63/1.52 | 1.58/1.44 | 1.66/1.44 | 1.71/1.56 | 1.60/1.28 | 1.60/1.60 | 1.73/1.20 |
| 7 | 1.14/0.44 | 1.15/0.64 | 1.32/0.80 | 1.32/1.12 | 1.41/0.36 | 1.35/0.84 | 1.43/0.40 | 1.48/0.92 | 1.34/0.72 | 1.38/1.08 | 1.50/0.64 |
| 8 | 1.07/1.00 | 1.06/0.80 | 1.18/1.00 | 1.18/0.90 | 1.23/1.30 | 1.19/1.20 | 1.30/0.90 | 1.27/0.50 | 1.22/1.00 | 1.20/1.40 | 1.31/1.60 |
| 9 | 1.04/0.77 | 1.03/0.87 | 1.16/0.83 | 1.15/0.67 | 1.23/0.57 | 1.17/0.73 | 1.28/0.73 | 1.27/0.87 | 1.19/0.87 | 1.18/0.93 | 1.29/0.83 |
| 10 | 1.04/0.33 | 1.04/0.47 | 1.17/0.40 | 1.14/0.47 | 1.25/0.67 | 1.17/0.47 | 1.30/0.67 | 1.30/0.27 | 1.18/0.47 | 1.15/0.53 | 1.33/0.67 |
| all | 1.156/0.753 | 1.135/0.768 | 1.277/0.811 | 1.271/0.842 | 1.347/0.926 | 1.306/0.874 | 1.398/0.979 | 1.410/0.942 | 1.332/0.900 | 1.313/0.989 | 1.425/0.963 |

By page age: runs on a page 2.6 to 3.5 min old (v385 a, v386, v388 1) 1.277, 1.306, 1.332; on a page 8 or 9 min old
(v385 b, v388 2) 1.271 and 1.313, which is 0.006 below and 0.019 below the same page's first run; on a page an hour or more
old (v385 c 1 h 44, v387 55 and 83 min, v388 3 1 h) 1.347, 1.398, 1.410 and 1.425. On v388's page the hour-old run is
+0.093 ms against the first and +0.112 against the second, and higher in all ten chapters (0.03 to 0.16 ms). Whole
developer plans do not show the creep: script 1.570 (v384), 1.6105 (v385), 1.6175 (v387), 1.613 (v388).

**8. Heat.** The helper's fleet-care line: v387 start (03:09:53) 40 C, CPU and GPU 62 C, thermal 0, Wi-Fi -54 dBm; end
(04:29:35) 41 C, 66 C, thermal 0, -52 dBm. v388 start (04:42) 41 C, 63 C, thermal 0, -52 dBm; end (about 05:51) 40 C, 61 C,
thermal 0, -53 dBm. VrApi's own temperature in the jobs 41 to 42 C; levels in the whole airports and whole ppicell runs cpu 3,
gpu 2 (ppicell cpu 38 %, gpu 70 %, 118.8 fps). q3u's VrApi read on 19 December during part A: 120 fps, cpu level 2, gpu level 2,
42 C. v386 had no start or end line of its own; VrApi in its airports job 42 C. Free space 441.8 GB in both.

## What they found

1. **The saved places' fault was not live on either headset.** q3x stores no place; q3u stores 5 (version 4), none paired with
   an area, and lists 5 before and after v386. A place paired with an area, the case v386 repairs, was on neither headset,
   so these reads cannot show the repair working. They show that the headset's own list of 5 survived the release.
2. **v386, v387 and v388 hold.** The frame-weighted mean between frames stays within 0.02 ms of v385 in every like pair:
   whole airports 8.397 (v386), 8.406 (v387) and 8.399 (v388's two runs) against 8.391 (+0.006, +0.015, +0.008); whole ppicell
   at v387 8.428 against 8.4245 (+0.004); the developer plan 8.4075 (v387) and 8.412 (v388) against 8.4025 (+0.005,
   +0.0095). None of the three changes anything that runs on a frame, and nothing on a frame moved. The v388 run on the
   hour-old page is 8.405 (+0.014 against v385's pair).
3. **The script time of the whole airports run rises with the age of the page on unchanged code, but only over an hour.**
   At v388 it is 1.332 and 1.313 ms on a page 2 min 37 s and 8 min 50 s old and 1.425 ms on the same page an hour old (+0.09
   to +0.11 ms, higher in all ten chapters); at v385 it was 1.277 and 1.271 ms (3 and 8 min) and 1.347 ms at 1 h 44 min. On
   one page nothing shows between 3 and 9 minutes (-0.006 and -0.019 ms). So a part of the night's creep is the page's age,
   not a release. The records do not say how much: the hour-old runs sit at 1.347 (v385), 1.398 and 1.410 (v387) and 1.425
   (v388), a step of 0.03 to 0.08 ms from one release to the next that the page's age cannot tell from a release's.
4. **The first runs on fresh pages still step up through the night, and this is not explained.** v385 1.277 (3 min), v386
   1.306, v388 1.332 (2 min 37 s; measuring from about 3 min 20 s): +0.03 and +0.026 a release. v384's 1.156 and 1.135 were
   taken right after the helper reopened the page, a step of +0.12 to v385. v387 has no fresh-page airports run (its plan
   runs came first; its first airports run was on a page 55 min old). The browser was never restarted through the night,
   which cannot be done from the cloud; v388's first two airports runs also waited behind a part of the headset's own short run
   (37.8 s and 40.4 s) and the short run had been busy on the page. The developer plan does not show the creep (script
   1.570, 1.6105, 1.6175, 1.613) and the plan's airports rows rise less (1.234, 1.263, 1.319, 1.286). A diagnosis is running
   (headless story swaps in one page, the night's job records, the per-frame code and the bench's sampler); its result goes
   into a later part.
5. **Missed frames a second are noisier and show no clear step with the page's age inside v388** (0.900, 0.989, 0.963 on the
   page 2 min 37 s, 8 min 50 s and 1 h old). Across the night they rose from about 0.75 (v384: 0.753, 0.768) to about 0.95
   (v387 0.979 and 0.942, v388 0.900, 0.989 and 0.963); the whole ppicell run at v387, 1.570 a second, is the highest of the
   six.
6. **The studio scene row of the developer plan cannot carry a verdict alone.** It missed 17 and 29 frames at v384, 24 and 32
   at v385, 34 and 52 at v387 and 52 at v388: two runs of one release differ as much as one release from the next (v387's two
   runs 34 and 52; v384's 17 and 29). Its script time moves less (3.24 and 3.40, 3.29 and 3.37, 3.40 and 3.53, 3.51 ms).
   Neither release is meant to change what the studio draws; the studio's own edit rows, averaged over two runs, rise by 0.04 to
   0.07 ms between releases.
7. **The studio-edit plan has a baseline for the studio's next release.** Two runs at v388 give every one of its twelve
   measured steps (section 5), 244 and 171 missed frames over the twelve steps, a mean 0.00 to 0.15 ms lower in the second run
   (about 0.1 ms a step, 0.096 over the twelve) and script time 0.05 to 0.17 ms lower (about 0.1). A change of the next release
   smaller than that spread, or than 70 missed frames over the plan, is not told from the two runs' own difference.
8. **The measuring routine from v388 on:** the first job on a release's fresh page is the whole airports run, and a fresh page
   is compared only with a fresh page; an older page is compared with a page of the same age.
9. **The headset's own short runs after v384, v385, v386, v387 and v388 show no trend.** Mean 8.347, 8.370, 8.350, 8.368 and
   8.356 ms; missed a second 0.208, 0.574, 0.300, 0.550 and 0.342; script 1.436, 1.441, 1.430, 1.467 and 1.455 ms. Each is
   one 120 s run with 25 to 69 missed frames in it.

**Heat.** q3x 40 to 42 C, CPU and GPU 61 to 66 C, thermal 0 throughout (section 8). VrApi cpu level 3 and gpu level 2 in the
whole airports, ppicell and studio-edit runs (q3u cpu 2, gpu 2 on its one read).

**Not tested.** Nothing was looked at by a person in these runs, and nothing ran with controllers or sound. The repair of
the saved places' load order on a real headset with a place paired with an area, kept through a real reload, is untested.
The studio's change at v387 and v388 (how it behaves in a shared room; its own info and what opens the Stories screen) on
real headsets at a studio station is untested until worn. The pictures the studio-edit plan takes (ten each) were not
looked at. q3u, q2s and q2c were not measured (q3u only for the one read). A Quest 2 result is noted, never a finding to
fix; none was taken here.

**Verdict.** **v386, v387 and v388 hold.** Frame time is v385's to within 0.02 ms in every like pair. The script time of the
whole airports run keeps rising through the night, partly with the page's age and partly not explained; the next measuring
rounds compare fresh pages with fresh pages, and the studio-edit plan now has its baseline.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/v386-q3x/`, `v387-q3x/` (with `extra/`), `v388-q3x/` (the run records
`.md` and `.json`, `notes.txt`, `chap.py`, `studio.py`, `perstory.py`, `plan.py`, `whole.py`), the four
`places-count-v38*-q3?.json` with `places-count.js`, and `measure-v387-result.json`, `measure-v388-result.json`, all in
`/tmp/claude-0/s/554467395500/scratchpad/`.

## 107. v385 on q3x against the baseline taken at v384: the headset session code cut by concern (networks-v385, q3x, plan row MR, group C, row 16)

**Why.** v385 cuts the shell's headset session code (the shell's `index.html` part 05, `tools/shell/index/`) into three parts
by concern: nothing to see, no behaviour meant to change. The plan (modularity and code review, group C, row 16) wants the
same runs before and after it. The baseline was taken on q3x at v384 the evening before (18 December 23:08 UTC to 19 December
00:45 UTC). v385 was pushed at 00:50:52 UTC; both Quest 3s came to it by themselves within about three minutes (the status
rows read `networks-v385` for q3x and q3u; the arrival itself was not timed row by row here); the same seven runs were then
made on v385 (00:56 to 02:34 UTC), and one more whole airports run at 02:37 UTC, 1 h 47 min after the push.

**When and what ran.** q3x only (every job `--hs q3x`); one job at a time of ours; no job cancelled, no reload sent, no push
during the runs, q3u, q2s and q2c left alone. Every record says `networks-v384` (baseline) or `networks-v385` (after), served
the same, three.js r187 (0 repairs), airports package `37d69e08` in the airports runs. The headset's own short run after v385
(posted at 00:53 to 00:54 UTC) ran partly before our first job and its parts 2 to 6 around our first jobs; run 1 was taken
5.9 s after it was asked, because short-run part 2 had begun. Settings the jobs found before them (every record): fps false,
hz 90, auto true, rateStep first, occl depth, free true, subs false. The whole-story and dev-plan jobs measure at
120 Hz in the AR session (VrApi 118.9 fps in the whole-story runs), as in parts 91, 92 and 97; run 7 asks for automatic
quality on at 90 Hz (`--with auto=true,hz=90`).

Scratch folders (outside the tree): the baseline `/tmp/claude-0/s/554467395500/scratchpad/row16-baseline/` and the v385 runs
`/tmp/claude-0/s/554467395500/scratchpad/row16-after/` (the extra run in its `extra/` folder).

| Run | What | Baseline job (UTC asked) | v385 job (UTC asked) |
|---|---|---|---|
| 1 | whole airports | 20261218-230843-mfbj (23:08) | 20261219-005620-hd83 (00:56) |
| 2 | whole airports, again | 20261218-231344-4c6n (23:13) | 20261219-010140-9ddw (01:01) |
| 3 | whole ppicell | 20261218-231833-w0f0 (23:18) | 20261219-010726-w6mj (01:07) |
| 4 | whole ppicell, again | 20261218-233436-zv6w (23:34) | 20261219-012400-ogra (01:24) |
| 5 | `run dev`, three jobs | 20261218-235038-2c28, 235039-b1no, 235040-d6lt (23:50) | 20261219-014104-fox5, 014104-0lo0, 014105-itvf (01:41) |
| 6 | `run dev`, again | 20261219-001431-d9dj, 001432-nas7, 001432-s4o2 (00:14) | 20261219-020455-ka8i, 020456-a0xx, 020456-6k1d (02:04) |
| 7 | whole airports, automatic quality on, 90 Hz | 20261219-003819-4sl5 (00:38) | 20261219-022846-2nln (02:28) |
| 8 | whole airports, once more | none | 20261219-023744-y8xd (02:37) |

Every job ended done and every step ok.

**1. The seven runs, baseline against v385.** Mean ms is the frame-weighted mean over the run's slices (the bench's own
printed mean, rounded, is within 0.01 of it in each); missed is a second of the measured time; script is the frame-weighted
script ms a frame; longest frame and frames over 25 ms are the run's.

| Run | | job | mean ms | missed a second | script ms | longest frame ms | frames over 25 ms |
|---|---|---|---:|---:|---:|---:|---:|
| 1 airports | base | mfbj | 8.386 | 0.75 (143 in 190 s) | 1.156 | 26 | 3 |
| | v385 | hd83 | 8.391 | 0.81 (154) | 1.277 | 51 | 1 |
| 2 airports | base | 4c6n | 8.383 | 0.77 (146) | 1.135 | 32 | 1 |
| | v385 | 9ddw | 8.391 | 0.84 (160) | 1.271 | 25 | 1 |
| 3 ppicell | base | w0f0 | 8.403 | 1.06 (781 in 740 s) | 2.135 | 49 | 10 |
| | v385 | w6mj | 8.422 | 1.38 (1,020) | 2.395 | 49 | 11 |
| 4 ppicell | base | zv6w | 8.411 | 1.22 (901) | 2.187 | 46 | 6 |
| | v385 | ogra | 8.427 | 1.53 (1,129) | 2.442 | 50 | 16 |
| 5 dev plan (43 measured steps) | base | 2c28, b1no, d6lt | 8.400 | 0.997 (424 in 425 s) | 1.530 | | |
| | v385 | fox5, 0lo0, itvf | 8.399 | 0.991 (422 in 426 s) | 1.601 | | |
| 6 dev plan (43 steps) | base | d9dj, nas7, s4o2 | 8.398 | 0.962 (409 in 425 s) | 1.610 | | |
| | v385 | ka8i, a0xx, 6k1d | 8.406 | 1.072 (456 in 425 s) | 1.620 | | |
| 7 airports, auto, 90 Hz | base | 4sl5 | 11.175 | 0.14 (26 in 185 s) | 1.363 | 55 | 5 |
| | v385 | 2nln | 11.240 | 0.10 (19) | 1.397 | 45 | 3 |
| 8 airports once more | v385 | y8xd | 8.398 | 0.93 (176 in 190 s) | 1.347 | 49 | 3 |

(The extra run's mean, frames and chapters' script ms are from its job record, 22,678 frames; asked 02:37:44 UTC. The
dev plan rows carry no longest frame here: it is the sum of 43 short steps.)

**2. The pairs** (the mean of the two runs of a pair against the mean of the two baseline runs; the spread is the difference
between the two runs of a pair):

| Pair | frame-weighted mean ms: base / v385 / difference | missed a second: base / v385 / difference | script ms: base / v385 / difference |
|---|---|---|---|
| airports whole (runs 1, 2) | 8.3845 / 8.3910 / **+0.007** | 0.761 / 0.826 / **+0.066** | 1.146 / 1.274 / **+0.129** |
| ppicell whole (runs 3, 4) | 8.4070 / 8.4245 / **+0.018** | 1.137 / 1.452 / **+0.316** | 2.161 / 2.419 / **+0.258** |
| developer plan (runs 5, 6) | 8.3989 / 8.4025 / **+0.004** | 0.979 / 1.032 / **+0.052** | 1.570 / 1.611 / **+0.040** |
| spread inside the pair, airports base / v385 | 0.003 / 0.000 | 0.016 / 0.032 | 0.021 / 0.006 |
| spread inside the pair, ppicell base / v385 | 0.008 / 0.005 | 0.162 / 0.147 | 0.052 / 0.047 |
| spread inside the pair, dev plan base / v385 | 0.002 / 0.007 | 0.035 / 0.080 | 0.080 / 0.020 |

- **Frame time holds.** The mean is within 0.02 ms in all three pairs.
- **Missed frames are a little higher in every pair.** Airports +0.07 a second (0.81 and 0.84 against 0.75 and 0.77; the
  extra run 0.93). The three v385 airports runs are above every earlier whole airports run on q3x in this page, which lie
  between 0.57 and 0.78 a second (part 91: 0.78 and 0.63; part 92: 0.59 and 0.59; part 97: 0.66 and 0.57; this part's
  baseline: 0.75 and 0.77). Ppicell +0.32 a second (1.38 and 1.53 against 1.06 and 1.22), about twice the baseline pair's own
  spread of 0.16; parts 91 and 92 had 1.18 and 1.17, 0.97 and 1.02, so the two v385 runs are above all six earlier. The
  developer plan +0.05 (0.99 and 1.07 against 1.00 and 0.96; the v385 pair is wider, 0.08 against 0.035).
- **Script time** is +0.13 ms (airports whole), +0.26 ms (ppicell whole) and +0.04 ms (developer plan), and higher in every
  chapter of the four whole-story runs (point 3).

**3. Script time chapter by chapter, against earlier releases.** The question is whether v385 is high or the evening's
baseline low. Script ms in each chapter of the whole airports story; parts 91 (v374), 92 (v375) and 97 (v380) first, then
this part's v384 baseline and v385 (the last column the extra run, y8xd):

| Ch | v374 1 / 2 | v375 1 / 2 | v380 1 / 2 | v384 base 1 / 2 | v385 1 / 2 | v385 extra |
|---|---|---|---|---|---|---|
| 1 | 1.23 / 1.12 | 1.20 / 1.22 | 1.23 / 1.21 | 1.09 / 1.06 | 1.19 / 1.17 | 1.24 |
| 2 | 1.11 / 1.12 | 1.12 / 1.12 | 1.12 / 1.14 | 1.01 / 1.03 | 1.08 / 1.09 | 1.13 |
| 3 | 1.30 / 1.26 | 1.26 / 1.31 | 1.33 / 1.30 | 1.17 / 1.11 | 1.29 / 1.23 | 1.32 |
| 4 | 1.42 / 1.37 | 1.43 / 1.45 | 1.41 / 1.41 | 1.28 / 1.22 | 1.37 / 1.41 | 1.45 |
| 5 | 1.32 / 1.32 | 1.36 / 1.39 | 1.39 / 1.33 | 1.22 / 1.17 | 1.34 / 1.33 | 1.42 |
| 6 | 1.58 / 1.54 | 1.61 / 1.59 | 1.62 / 1.57 | 1.41 / 1.38 | 1.53 / 1.56 | 1.63 |
| 7 | 1.34 / 1.29 | 1.33 / 1.33 | 1.34 / 1.35 | 1.14 / 1.15 | 1.32 / 1.32 | 1.41 |
| 8 | 1.17 / 1.16 | 1.16 / 1.18 | 1.21 / 1.19 | 1.07 / 1.06 | 1.18 / 1.18 | 1.23 |
| 9 | 1.17 / 1.15 | 1.17 / 1.16 | 1.21 / 1.17 | 1.04 / 1.03 | 1.16 / 1.15 | 1.23 |
| 10 | 1.15 / 1.15 | 1.17 / 1.18 | 1.20 / 1.18 | 1.04 / 1.04 | 1.17 / 1.14 | 1.25 |

Against the highest and lowest of the six earlier runs of each chapter (v374, v375, v380), the two v385 runs lie inside
that range or up to 0.03 below it in every chapter, never above its highest value (from 0.03 to 0.06 below the highest, in
chapters 2, 3, 6 and 10 up to 0.03 below the lowest). The v384 baseline lies under the lowest of the six earlier runs in all ten
chapters: the higher of its two runs by 0.03 to 0.14 ms (0.08 to 0.14 in nine chapters; chapter 1, 0.03). The extra run is
0.05 to 0.10 above the mean of v385's runs 1 and 2 in every chapter (the whole run 1.347 ms against 1.274), and 0.01 to 0.06
above the highest earlier value in seven chapters (chapters 1 and 5 to 10).

The whole ppicell story, script ms (parts 91 and 92 for v374 and v375):

| Ch | v374 1 / 2 | v375 1 / 2 | v384 base 1 / 2 | v385 1 / 2 |
|---|---|---|---|---|
| 1 | 2.33 / 1.79 | 2.30 / 1.73 | 2.23 / 1.69 | 2.37 / 2.37 |
| 2 | 1.91 / 2.01 | 1.90 / 1.95 | 1.70 / 1.88 | 1.96 / 2.03 |
| 3 | 2.68 / 2.79 | 2.55 / 2.72 | 2.46 / 2.60 | 2.75 / 2.84 |
| 4 | 1.95 / 2.05 | 1.93 / 1.99 | 1.75 / 1.96 | 2.01 / 2.09 |
| 5 | 1.97 / 2.02 | 1.94 / 1.98 | 1.81 / 1.90 | 2.07 / 2.09 |
| 6 | 2.12 / 2.20 | 2.12 / 2.21 | 2.00 / 2.09 | 2.24 / 2.26 |
| 7 | 2.82 / 2.81 | 2.72 / 2.81 | 2.61 / 2.68 | 2.88 / 2.97 |
| 8 | 2.05 / 2.04 | 1.98 / 2.00 | 1.85 / 1.91 | 2.09 / 2.10 |
| 9 | 2.23 / 2.27 | 2.24 / 2.28 | 2.06 / 2.10 | 2.39 / 2.37 |

In ppicell the v385 runs lie from 0.05 below to 0.15 above the highest of the four earlier runs of a chapter: inside the
earlier range or up to 0.05 above its highest in chapters 2, 3 and 4, 0.03 to 0.07 above it in chapters 1, 5, 6 and 8, and
0.06 to 0.15 above in chapters 7 and 9 (chapter 7 0.06 and 0.15, chapter 9 0.09 and 0.11). The v384 baseline lies under the
lowest of the four earlier runs in chapters 2 and 5 to 9 (the higher of its two runs by 0.02 to 0.13 ms) and inside their
range in chapters 1, 3 and 4: a lower baseline than v374 and v375 in six of nine chapters, not in all nine.

The reading of the two tables: the script time of the v385 airports runs is that of v374 to v380 to within about 0.07 ms,
and the evening's v384 baseline is the low outlier; ppicell's v385 runs are from 0.05 below to 0.15 above the earlier runs, the baseline
under them in six chapters of nine. The extra run, 1 h 47 min after the release, reads higher again (1.35 ms against 1.27 and 1.28), so it is
not a fresh page settling. The developer plan, measured in the same two sessions, shows no such step: +0.04 ms against a
baseline pair whose own two runs differ by 0.08.

**4. The developer plan by story** (both runs pooled, frame-weighted; mean ms, missed a second, script ms; v385 / baseline,
then the difference; a story with one 10 s step, crowds and studio, is noisy):

| Story | mean ms | missed a second | script ms | d mean | d missed | d script |
|---|---|---|---|---:|---:|---:|
| airports | 8.372 / 8.388 | 0.539 / 0.838 | 1.263 / 1.234 | -0.016 | -0.299 | +0.029 |
| lbi | 8.452 / 8.422 | 1.811 / 1.571 | 2.525 / 2.358 | +0.030 | +0.240 | +0.168 |
| nmd | 8.412 / 8.397 | 1.200 / 0.923 | 1.938 / 1.935 | +0.015 | +0.277 | +0.003 |
| endo | 8.455 / 8.447 | 1.945 / 1.816 | 2.122 / 2.047 | +0.008 | +0.129 | +0.075 |
| pet | 8.432 / 8.410 | 1.493 / 1.100 | 1.217 / 1.212 | +0.022 | +0.393 | +0.005 |
| micro | 8.382 / 8.370 | 0.750 / 0.475 | 1.235 / 1.213 | +0.012 | +0.275 | +0.022 |
| ovary | 8.395 / 8.390 | 0.900 / 0.800 | 1.310 / 1.310 | +0.005 | +0.100 | 0.000 |
| qubits | 8.377 / 8.400 | 0.600 / 1.025 | 1.455 / 1.398 | -0.022 | -0.425 | +0.057 |
| mutation | 8.372 / 8.385 | 0.625 / 0.775 | 1.607 / 1.540 | -0.012 | -0.150 | +0.067 |
| topo | 8.390 / 8.380 | 0.850 / 0.700 | 1.375 / 1.370 | +0.010 | +0.150 | +0.005 |
| pass | 8.377 / 8.405 | 0.625 / 1.000 | 1.588 / 1.533 | -0.027 | -0.375 | +0.055 |
| soil | 8.360 / 8.400 | 0.400 / 1.000 | 1.798 / 1.763 | -0.040 | -0.600 | +0.035 |
| cdk5 | 8.450 / 8.400 | 1.796 / 0.925 | 1.625 / 1.550 | +0.050 | +0.871 | +0.075 |
| exposome | 8.385 / 8.380 | 0.750 / 0.700 | 1.385 / 1.413 | +0.005 | +0.050 | -0.028 |
| proteins | 8.347 / 8.365 | 0.250 / 0.450 | 1.155 / 1.135 | -0.017 | -0.200 | +0.020 |
| spatial | 8.415 / 8.407 | 1.144 / 1.100 | 1.683 / 1.570 | +0.007 | +0.044 | +0.113 |
| ppicell | 8.422 / 8.435 | 1.325 / 1.546 | 1.823 / 1.762 | -0.013 | -0.221 | +0.060 |
| flock | 8.377 / 8.372 | 0.525 / 0.525 | 1.212 / 1.207 | +0.005 | 0.000 | +0.005 |
| robots | 8.390 / 8.400 | 0.825 / 0.925 | 1.545 / 1.518 | -0.010 | -0.100 | +0.028 |
| tutorial | 8.422 / 8.392 | 1.225 / 0.850 | 1.753 / 1.718 | +0.030 | +0.375 | +0.035 |
| crowds | 8.430 / 8.380 | 1.592 / 0.800 | 1.305 / 1.255 | +0.050 | +0.792 | +0.050 |
| studio | 8.520 / 8.490 | 2.800 / 2.300 | 3.330 / 3.320 | +0.030 | +0.500 | +0.010 |

Over the 22 stories the mean differs by -0.04 to +0.05 ms, with 14 above and 8 below; the script time is higher in
20 of 22 (largest lbi +0.168, spatial +0.113) and the missed frames a second differ by -0.60 to +0.87 (cdk5 +0.87 and crowds
+0.79, soil -0.60; a story's rows are one to four 10 s steps). Over
all 43 steps of a run the means are in the pairs above.

**5. The reading.** The cut adds one function call at a session's start and nothing per frame: the builder's old-against-new
comparison in a pretend session was byte for byte the same. A cost per frame would show equally in the developer plan's
steps, and it does not (+0.004 ms in the mean, +0.04 ms script). A difference of 0.1 to 0.3 missed frames a second and 0.1 to
0.26 ms of script time between two sessions cannot be told from the sessions' own drift without an A/B round, which the house
rule keeps for effects over 1 ms. So v385 holds. The missed frames and the script time are watched in the next releases'
runs (v386 to v388 play airports whole again).

**6. Automatic quality at 90 Hz** (run 7, one whole airports run each, `--with auto=true,hz=90`). The whole-story record does
not carry the level or the steps; they were read back from the page's own log (`window.__collabLog`, the lines `auto
quality`) by a read-only script job after each run (baseline 20261219-004444-k961, v385 20261219-023306-1wyy, 26 s after
the run ended), and the log's clock mapped to the job's taken time.

| | baseline (4sl5) | v385 (2nln) |
|---|---|---|
| quality level | 0 | 0 |
| steps inside the job | one soft down at about 12 s (4 of 86 frames late, 7.6 s after a jump), up 5 s later | one down at 126.9 s (4 of 91 frames late; hard, not soft), up 12.2 s later |
| time at 72 Hz in the job | 5 s | 12.2 s |
| steps just after the job's end | down 1.5 s after it, up 13 s later | down 1 s after it (4 of 88, 7.6 s after explore, soft), up 5 s later |
| frame-weighted mean ms | 11.175 | 11.240 |
| missed a second | 0.14 (26 in 185 s) | 0.10 (19) |
| the slice that took the step | t 3.6 s: 12.35 ms, 3 missed | t 127 s: 13.89 ms |
| longest frame, frames over 25 ms | 55 ms, 5 | 45 ms, 3 |

The quality level stayed 0 throughout both runs; the only steps are the rate's, 90 to 72 Hz and back. The v385 step falls
at the moment where the 120 Hz runs of both versions have their worst slice (t 120 s: 8.65 and 8.61 ms in runs 1 and 2 at
v385, 8.66 and 8.61 at the baseline). One run each: chance cannot be ruled out. (Part 93 had the same run at v376 with 11.25
ms and 0.12 missed a second, job 20261217-195637-cpla, without the log.) The baseline's log also shows level 1 for two
steps (23:50:09 and 23:50:38) around the start of baseline run 5, in ppicell, outside this job.

**7. "AR at 72 Hz" in two job headers.** The records of v385 runs 4 (ogra) and 7 (2nln) read *AR at 72 Hz* in their header
where the other whole-story records (baseline and v385) read 90 Hz; the settings line of every record says hz 90, auto true. The page's log
gives the reading, not a certainty about the cause: the header's rate is the session's when the job is taken, and in both
cases the bench's waiting scene had just stepped the rate down. For run 7 the studio's `down` is at 02:28:36 and its `up`
12 s later at 02:28:48, with the job taken at 02:28:46.5. For run 4 the studio's `down` is at 01:24:33, 1.4 s after the job was taken
(01:24:32.2), with no `up` before the job's own settings took over (the read-back kept only the log's last 80 lines, so
lines before 01:24:33 are not shown). A third record reads it too: v385's dev-plan part a0xx, *AR at 72 Hz before the job*.
The baseline's log has the same pairs around its jobs, and its records are not all at 90 Hz either: the baseline's dev-plan
parts 2c28 and b1no read *AR at 72 Hz before the job*, with a `down` in ppicell at 23:50:38 (1 s after the job was asked)
and no `up` before the job took over.
Every step down that was not cut short by a job has its step up 5 to 12 s later, in both sessions. So the headers do not
mean the runs were at 72 Hz: the frame figures of run 4 (8.43 ms, VrApi 118.9 fps) show none.

**8. The headset's own short run after v385 against the one after v384** (24 steps each, posted by the headset itself).
v384 (18 December about 17:11 UTC): 20261218-171108-fi83, 171108-d5g3, 171109-qra7, 171109-hyqg, 171110-7w8w, 171110-q1fh.
v385 (19 December 00:53 to 00:54 UTC): 20261219-005358-5p0r, 005359-20qv, 005359-sx1j, 005400-9w4p, 005400-snjg, 005401-s8h2.

| | v384 | v385 |
|---|---|---|
| frames in 120 s | 14,404 | 14,373 |
| mean ms | 8.347 | 8.370 (+0.023) |
| missed frames (a second) | 25 (0.21) | 69 (0.57) |
| script ms | 1.436 | 1.441 |
| the studio's scene step | 8.42 ms, 7 missed | 8.67 ms, 24 missed |

After v385 the missed frames are spread over spatial 9, pass 8, qubits 7, flock 7, exposome 6, airports 4 and endo 4 (in 5 s
each), where v384 had ppicell 5, qubits 4 and 0 to 2 elsewhere. It was not a clean idle run: its parts 2 to 6 ran around our
first jobs, so the numbers are not read as a finding.

**9. Heat.** As recorded by the helper (the fleet-care line): baseline, start 40 C, CPU and GPU 62 C, thermal 0; end 42 C,
CPU and GPU 68 C, thermal 0. v385, start (00:55 UTC) 41 C, CPU and GPU 66 C, thermal 0; end (about 02:34 UTC) 42 C, CPU and
GPU 68 C, thermal 0. Wi-Fi -53 and -54 dBm in both. No reading between start and end was taken, so the heat in between is not
shown.

**Not tested.** A worn headset: an early-closed session's counting, the refresh rate the device grants, Sharp text after
its layers were dropped; and the room's look and narration settings across two real headsets. Nothing here ran with
controllers or sound. q3u, q2s and q2c were not measured.

**Verdict.** **v385 holds.** The frame time equals the baseline's in all three pairs (within 0.02 ms in the mean). The
missed frames a second are a little higher in every pair (+0.07, +0.32, +0.05) and the script time higher against the
evening's baseline (+0.13, +0.26, +0.04 ms), but in airports chapter by chapter v385 is that of v374 to v380 and the v384
baseline the low one; ppicell is up to 0.15 ms above the earlier releases; and the developer plan, which would show a cost
per frame, shows none. Watch the missed frames and the script time in the runs of v386 to v388.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/row16-baseline/` (the baseline's job records `run1` to `run7`, `.md` and
`.json`, `notes.txt`, `run7-aqread.json`, `readaq.js`) and `/tmp/claude-0/s/554467395500/scratchpad/row16-after/` (the v385
records, `run5-summary.txt`, `run6-summary.txt`, `short384-summary.txt`, `short385-summary.txt`, `notes.txt`,
`run7-aqread-job.json`, and `extra/run8b.md` and `run8b.json` for the extra run).

## 106. The plan together on q3x and q3u at v384: the calibration by hand takes both spots again (networks-v384, q3x and q3u)

**Why.** Part 104 found that the room's calibration by hand fell back to the bench's spots on both headsets at v383. Its
cause was the shell's: on a page that had emptied, the hidden Stories screen swallowed the first trigger press, even one
aimed at a calibration mark. v384 (pushed 17:07 UTC) makes such a press count (`tools/bench/SPEC.md` 48.10); headless the
fault was reproduced and the repair shown. This part asks the same of the two real headsets.

**When and what ran.** 18 December, 19:42:09 to 19:43:27 UTC, once: `node tools/bench/bench.mjs run together --hs q3x,q3u`
(group `g20261218-194211-l8ai`; q3x acts, job `20261218-194211-ucmg`; q3u sees, job `20261218-194211-q270`), 76 s. Both
pages were idle and emptied before it, in two checks 30 s apart: the state the fault needed.

**The calibration by hand passes on both.** Step 6 took both spots with no fallback; the step by the bench's spots then
found the room aligned already and did nothing.

| | q3x | q3u |
|---|---|---|
| mark a pressed | at 1,021 ms | at 1,015 ms |
| mark b pressed | at 3,010 ms | at 3,016 ms |
| the two spots | 1.5 m apart, aligned in 16 ms, error 0 | 1.5 m apart, aligned in 13 ms, error 0 |
| part 104 (v383) | *spot B not taken*, 2 presses | *spot B not taken*, 2 presses |

**The room keeps in step, as in parts 82 and 104.** 50 of 50 and 38 of 38 steps, 16 of 16 sync points, no soft failure,
no reload, no drop-out. The two story times were 0.09 to 0.19 s apart at the looks (0.5 and 0.75 allowed); the state of
the story and of the studio's scene was the same on both. Frame time in hello: q3x 8.35 ms, q3u 8.34 ms (parts 82 and
104: 8.34 to 8.36). In the studio with a second headset: q3x, acting, 13.76 ms (14.01 in part 104) and q3u, seeing,
12.39 ms (12.43): single samples of 10 s. q3u's *not heard: q3x* of part 102 did not show.

**Beside the run.** The helpers show the corrected readings of part 103: q3x 40 C at the surface and 62 C at the chip,
q3u 42 C and 73 C. q3u's calibration step listed 8 anchors where q3x listed none: not looked into.

**Not seen.** A real wearer's first press on a menu button in a waiting headset; anything a worn headset shows.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/together-v384/`.

## 105. The owner's worn trial of v383: everything felt good, and the recorded run reads as before the review (networks-v383, a worn Quest 3, plan row MR)

**Why.** The owner's pause of 18 December (*Pause, I try v381*) held everything else of the modularity and code review
until its ten releases had been tried in a headset. Asked what was left to try that no test could do, the owner was
given a short list (press around in a newer and an older story, change settings from the menu, fly the spaceship, a
story opened by hand on a bench headset, a note and a take, two devices in a room with *Update the room* and *Reset
everyone's settings*), tried it at about 16:30 UTC and said: *"everything felt good"*, and *"tested nearly everything on
your list and recorded the run"*.

**What is on the relay from the trial.** Five logs of the app's performance run, pulled to
`/tmp/claude-0/s/554467395500/scratchpad/owner-trial-v383/` and read by one agent, events and frame figures only: one by
hand of 135 s (`20261218-163210-6fbp`: Network theory, Back into the cell, Network theory again), one by hand of 1 s,
two automatic ones of the same Quest 3 on v383 (one empty, one of 41 s on the Stories screen with a room joined and
left), and one automatic one that is not the trial's (a Quest 2 on v368).

**What the by-hand run shows.** The stories opened from the Stories screen, four chapter jumps, the cards put back in
front of the wearer three times, a story reopened from another, real-world occlusion cycled through its modes from the
menu (each state following), hand tracking taking over from the controllers twice. No error, no *extra hook failed*, no
story that failed to open, no reload, no session ended by itself.

| at 120 Hz, automatic quality's level 0 | the owner's worn runs of 28 November (v230, v231) | v383 |
|---|---|---|
| Network theory, a frame | 8.4 to 8.5 ms | 8.3 to 8.8 ms |
| Network theory, 95th percentile | 10.0 to 11.5 ms | 9.6 ms (median of its seconds) |
| Network theory, script time a frame | 1.7 to 1.9 ms | 1.88 ms |
| Back into the cell, a frame | 8.4 ms | 8.5 to 8.8 ms |
| Back into the cell, script time a frame | 2.0 to 2.6 ms | 2.0 to 2.8 ms |

**Three things differ, none shown to be the review's.**

- Back into the cell froze for 3.46 s as it opened, against 2.3 to 2.6 s in the four earlier worn opens. One sample; it was
  that story's first open after an update, from the Stories screen where the earlier ones were opened by a plan. A bench
  run of the same open several times would tell.
- The session spent about 79 of its 120 s of story time at 72 Hz: automatic quality's frame-rate step, taken after an
  open or a jump when a few frames were late, and given back after clean windows. The frames at 72 Hz are clean. The
  earlier worn runs all had automatic quality off, so there is no like to compare with. The setting's default (on) is
  the same before and after the settings' table (`xrAuto`: on unless stored *off*, at `fb3646e` and now).
- A warning when a room is joined with no story open, twice: *THREE.BufferGeometry.toNonIndexed(): BufferGeometry is
  already non-indexed*, from the stations' icons in the room code. No earlier log of a room join records messages, so
  whether it is new cannot be told; nothing in the frames goes with it.

**What the logs cannot show.** The recorder writes no event for the spaceship, Recenter, a note, a take, bench mode, or
another device's *Update the room* and *Reset everyone's settings*: for those there is the owner's word alone. How it
looked, sounded and felt is the owner's word too.

**After it.** q3u, left out of bench mode by the owner, was put back from the cloud on the owner's word (one
`send open --to adb --hs q3u`, job `20261218-163924-vikq`: idle in its session 50 s later). The owner's restarted
`fleet watch` shows the corrected readings of part 103: q3u surface 40 C and chip 71 C, q3x 41 C and 64 C.

## 104. The plan together on q3x and q3u at v383: the shared room keeps in step after the review; the calibration by hand falls back (networks-v383, q3x and q3u, plan row MR)

**Why.** The owner asked what there was to try on v383 and which of it could be done automatically, and chose the
existing plan `together`: both Quest 3s in one bench room, one acting and one seeing. It was last run on 15 December
(part 82, v366), before the modularity and code review's releases (v374 to v383: the declared hook, the settings' table,
the one loader, the developer tools as folders, the room log's lines). Does a shared room on real devices still keep in
step?

**When and what ran.** 18 December, 16:12:40 to 16:14:01 UTC, once: `node tools/bench/bench.mjs run together --hs q3x,q3u`
(group `g20261218-161240-y3s1`; q3x acts, job `20261218-161240-oech`, 50 steps; q3u sees, job `20261218-161240-fzsv`,
38 steps), 80 s. Both pages were idle and emptied before it. Nothing cancelled, no second try.

**It keeps in step.** The group's room formed (all met after 94 ms); 16 of 16 sync points met, both headsets present,
heard and drawn at each look; no reload, no drop-out, no page error.

| sync point | what was looked at | q3x and q3u |
|---|---|---|
| joined | each lists, hears and draws the other | yes (1/1/1) on both |
| in-story | the story hello opened for both, the same state | `t` 0.35 and 0.36 s |
| seek-seen | a jump to 20 s, paused | 20.00 and 20.18 s (0.5 allowed) |
| play-seen | playing | 24.22 and 24.27 s (0.75 allowed) |
| pause-seen | paused | 24.53 and 24.70 s (0.5 allowed) |
| explore-seen | explore mode, a setting moved (rewiring 0.3) | the same state on both, `t` 24.53 on both |
| in-studio | the studio with the scene bliss-xp, picked for the group | the same state on both |
| move-seen | an object moved with the pretend hand | the same item, record and state on both |

Frame time, each headset against its own figures of part 82: in hello q3x 8.35 ms (8.36, 8.36) and q3u 8.34 ms (8.34,
8.35), 2 and 0 missed frames; in the studio with a second headset q3x, acting, 14.01 ms (13.09 acting, 12.44 seeing) and
q3u, seeing, 12.43 ms (14.49 seeing, 13.08 acting): over the 8.33 ms of a frame as in part 82, single samples of 10 s,
no trend read from them.

**One opening step fell back, on both headsets.** The room's calibration by hand (step 6, soft) failed with *spot B not
taken (hover mark, age 8 ms, floor yes, step a; 432 frames, 2 presses)* on q3x and in nearly the same words on q3u; the
next step (by the bench's spots) aligned both. Part 82 had no such fallback, and nor had this morning's room faults plan
at v381 (part 100); the same plan at v383 had it on q3x alone (part 102). So it began with v382 or v383, the releases
that let an idle bench page empty: the pages begin a room plan from the emptied state now. Its cause is being looked for
headless and repaired (not found yet as this is written). q3u's *not heard: q3x* of part 102 did not show again.

**Not seen.** The plan's pictures (taken, not looked at); anything a worn headset shows; sound.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/together-v383/` (`run.txt`, `show.txt`, the two job records).

## 103. q3u's thermal report: the 87 C was a cached reading, and *skin* was a board sensor (q3u, the owner's paste; the cable helper corrected)

**Why.** Through parts 100 to 102 q3u's helper showed CPU 87 C and GPU 86.9 C in every reading, idle, running and
emptied. The owner asked: *"maybe q3u needs a reboot?"*. Reading the helper's code suggested the reading was the helper's
own fault; the owner then ran `adb shell dumpsys thermalservice` on q3u at about 10:55 UTC on 18 December and pasted the
report (kept outside the repository; its two lists are the test's fixture now, `tools/bench/adb/shim/thermal-q3.mjs`).
q3u was idle and emptied at the time.

**What the report shows.** It lists every sensor twice: *Cached temperatures* (the last value the system kept for each
sensor, which can be days old) and *Current temperatures from HAL* (read at that moment). The helper took the hottest of
each kind over both lists.

| kind | cached (old) | current | what the helper showed | what it is |
|---|---|---|---|---|
| CPU, hottest | 87.0 C | 68.9 C | 87 C | the cached list's `cpu-1-*` and `cpuss-0` at 86.9 to 87.0 C |
| GPU, hottest | 86.9 C | 66.5 C | 86.9 C | the cached list's `gpuss-2`, `-3`, `-5` |
| type 3, hottest (*skin*) | 35.2 C | 60.2 C | 60 to 65 C that day | `soc-usr`, a board sensor beside the chip (its limits are the chip's: 89 C on) |
| the surface estimate | 30.8 C | 39.6 C | not shown | `surf-virt-usr` (limits 48, 50, 52, 60 C) |
| type 2, hottest (*battery*) | 34.3 C | 57.8 C | 58 to 62 C that day | `pm8550b_tz`, the power chip's zone; the cell itself read 41.0 C |

Thermal status 0; the fan at level 2.

**So.** No reboot was needed. q3u was never at 87 C that day: emptied, its chip read 68.9 C and its surface 39.6 C. What
parts 100 to 102 (and the logbook's posts of the morning) call the *skin* reading, 60 to 67 C, is the board sensor
`soc-usr`, not the headset's surface. The fall of 3 to 5 C on emptying (part 101) is that sensor's and stands as measured.
9 December's "CPU or GPU up to 87 C on idle headsets" was most likely the same cached value.

**The helper, corrected** (merged the same day, tools only, no release; `tools/bench/SPEC.md` 39.3 and 39.4). It reads
the current list when it has a reading and says *cached* when only the cached list is there; it gives the surface
estimate under its own name and sends that as the headset's heat, and names the board sensor, the cell and the power chip
for what they are. q3u's Care line from this report: *surface 39.6 C, CPU 68.9 C, GPU 66.5 C, board 60.2 C (soc-usr),
battery 41 C, power chip 57.8 C, thermal status 0 (none)*. In `bench.mjs status` a Quest 3's first temperature is the
surface estimate from now on (about 40 C where it was about 60 C), and `status` cannot say which of the two it shows:
compare no number across this change. It takes effect when the owner pulls and starts `fleet watch` again.

**The owner's choice.** Asked, with the real readings (61 to 69 C at the chip and about 40 C at the surface in the empty
session, no throttling), whether idle headsets should run cooler still: *Leave it as it is*.

**Not seen.** The helper's new words on the owner's laptop; a Quest 2's report (none was pasted: a Quest 2 names no
surface sensor the helper knows, so it reads as before); q3x's report.

## 102. The room faults plan again at v383: the update order's lines keep their numbers on q3x and q3u (networks-v383, q3x and q3u, plan row MR, row 6)

**Why.** Part 100's plan found a fault of the shell: the update order's log lines passed the order's id as the line's
`n`, lost their number and so never reached the relay's copy of a device's log. v383 (pushed 08:43 UTC) repairs it: the
room log keeps its own `t`, `n` and `ev`, and the order's id is the line's `order`. Headless, the reload round's case 11
reads what a pretend headset sends. This part asks on the two real Quest 3s: does the plan still pass (A), do the order's
lines carry a number that only rises (B), and do they reach the relay's copy (C).

**When and what ran.** 18 December, 10:21 to 10:35 UTC, once q3x was back (the owner: *"q3x is back, start the rerun"*).
The measuring agent waited nine minutes for q3x's own short run to end; the site served the probe byte for byte at every
check. One run at 10:31:14: `node tools/bench/bench.mjs run room-faults --hs q3x,q3u` (group `g20261218-103114-ehf7`; q3x
acts, job `20261218-103114-c23z`; q3u sees, job `20261218-103114-ij3l`), both done in 72 s. Then one read-only script job
a headset that returns only the log's count, whether every `n` is a number that rises, and the `room reload` lines' `ev`,
`n`, `order` and `t`. Nothing cancelled, no second try, no setting changed.

**A. The plan passes as in the morning.** Every probe step and every check ok on both; nothing *not judged* or *not timed*;
neither headset reloaded.

| check | q3x now (morning) | q3u now (morning) |
|---|---|---|
| `room reload` after the order was made | 86, 63 ms (85, 74) | 21, 35 ms (30, 35) |
| its own wait | 3,000 ms (3,000) | 3,000 ms (3,000) |
| case 1: `room reload now` | 0 ms after its wait (1) | 2 ms after busy ended, 3,002 ms after its wait (3; 3,003) |
| case 2, busy for good | 1 ms after its wait (0) | 30,027 ms after its wait (30,018) |
| the spaceships' `frame` hook made to throw | 25 throws, 1 line (25, 1) | 25 throws, 1 line (25, 1) |
| the room's `presIn` call made to throw | 10 throws, 1 line (11, 1) | 11 throws, 1 line (11, 1) |

Two soft steps of the plan's opening failed, which part 100 did not have; neither is one of the checks and both were made
good by the next step: on q3x the room's calibration by hand (*spot B not taken*; the step by spots then aligned it), and
on q3u the first sync point *joined* (*not heard: q3x*; at the sync point *extra* both listed and heard each other).

**B. The order's lines keep their numbers on the headsets.**

| headset | the log on the page | the order's lines |
|---|---|---|
| q3x | 223 entries, `n` 1 to 223, every one a number, only rising | `room reload asked` 182, `room reload` 183, `room reload now` 186 (order `sbqjeyft`); 199, 200, 203 (order `58psurok`) |
| q3u | 849 entries, `n` 1 to 849, every one a number, only rising | `room reload` 810, `room reload now` 814 (order `sbqjeyft`); 825, 838 (order `58psurok`) |

The id is in `order` on every one of them and no line has a `_n`. The seer has no `room reload asked` line: the device
that presses writes it.

**C. The relay's copy: not seen.** It cannot be read from the cloud. A device sends its log with `POST /api/log`, and the
relay writes it to a file in its own `--logs` folder (`<day>-<room>-<name>-<member>.jsonl`; `relay/server.mjs`, `keepLog`),
only when it runs with `--logs` or `--lan`; there is no address to read it back, and `tools/notes/notes.mjs list` shows
another thing (the run logs). By the code both headsets sent their logs during the run: `upload()`
(`tools/shell/shared/15-room-setup-guide.js`, about line 546) sends every 10 s from the frame loop while in a room on the
relay in a headset session, and takes the entries whose `n` is above the last one sent, which the order's lines now are.
To see it: the file of that room on the relay's server.

**Beside the run.** The day's new rounds once on the merged v383 tree, all green: the reload round's cases 8 to 11 (case 9
30,662 ms), the extras' log round 5 of 5, the bench rounds `room-faults` 13 of 13 (the fourth sub-run took the slower of
its two endings) and `idle-empty` 42 of 42, fleet watch's `watchpw` 16 of 16, the bench tool's test 200 of 200, and the
smoke block *update the room* 6 of 6. Heat by the helpers: q3x skin 54 then 56 C, CPU and GPU 57 then 58 C; q3u skin 58
then 61 C, its CPU reading 87 C as ever (*skin* here is the board sensor `soc-usr` and the 87 C a cached reading: part 103).

**Not seen.** The relay's file (C). Busy is pretended and a test hook stands in for the reload, as in part 100; nobody
wore a headset; the spaceship did not fly.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/room-faults-rerun/` (`notes.txt`, `run.txt`, `show.txt`, `steps.txt`,
the two job records, `readlog.js` and the two script results) and `/tmp/claude-0/s/554467395500/scratchpad/v383-merged/`.

## 101. An idle bench headset in an empty space: q3u through v382 and v383, watched for 90 minutes (networks-v382 and networks-v383, q3u; q3x away)

**Corrected the same day (part 103).** What this part calls the *skin* reading is the helper's skin kind, on a Quest 3 the
hottest board sensor (`soc-usr`, beside the chip), not the headset's surface: the surface estimate read 39.6 C. And q3u's
CPU 87 C was an old cached reading: its chip read 68.9 C, emptied. The times, the session holding and the fall of 3 to
5 C on that sensor stand.

**Why.** The owner, 18 December: *"bench mode should not leave the headsets in bliss xp but in an empty space so that they
do not constantly run hot"*. Release v382 (pushed 07:49 UTC) makes a bench page close what its last job opened after two
minutes without a job and stay in its session with nothing drawn (`tools/bench/SPEC.md` 48); v383 (pushed 08:43 UTC) keeps
a story a wearer opened (48.9) and repairs the room log's line numbers. Headless could not show two things: that a Quest
keeps its AR session with nothing drawn, and what the empty space does to the headset's heat.

**When and what ran.** 18 December, 07:49 to 09:20 UTC. No job of ours: a watch only, one read of the relay's bench list
a minute (211 lines, 5 reads timed out; `/tmp/claude-0/s/554467395500/scratchpad/v382-heat/timeline.jsonl`), with the
page's own report and the cable helper's reading beside it. The headset's own runs did the rest: after each release the
short run, and the long run once it had been quiet. One `send open --to adb --hs q3x` (job `20261218-084822-3wo3`) at
08:48, on the owner's word, failed: *Quest Browser did not open the address: error: closed*.

**q3u.**

| UTC | release | what the page showed | skin (the helper's reading) |
|---|---|---|---|
| until 07:50 | v381 | idle in the studio's bliss-xp since 06:23 (the room faults plan's leftover) | 62 C |
| 07:52:47 | v382 | the release taken by itself, inside three minutes of the push | 65 C |
| 07:53 to 07:59 | v382 | the short run after a release, ending in the studio | 65 C |
| 08:01:47 to 08:13:48 | v382 | **emptied** (*emptied after 2 min without a job*, no story, the cards hidden), asking every 1 to 5 s | 65, 62, 61, then 60 C for nine minutes |
| 08:14 to 08:40 | v382 | the long run, started from the emptied page without an Enter press | 60 rising to 67 C |
| 08:41:49 to 08:43:49 | v382 | **emptied** again; `status` at 08:41:20: session `ar`, phase idle | 65, 61, 61 C |
| 08:45:58 | v383 | the release taken; outside a session until its helper pressed Enter | 60 C |
| 08:49 to 08:55 | v383 | the short run | 60 rising to 65 C |
| 08:56:49 to 09:09:50 | v383 | **emptied** for thirteen minutes | 65, 63, then 62 and 61 C |
| 09:10 on | v383 | the long run, again from the emptied page | 61 rising to 63 C |

- **The session holds.** Three times the page emptied two minutes after its last job and stayed listed, idle and asking,
  for 12, 2 and 13 minutes; `status` showed its session as `ar` while emptied; each long run then began from the emptied
  page with no Enter press. So Quest Browser keeps an AR session whose frames draw next to nothing.
- **The headset's own runs are as before.** Both short runs and both long runs posted and ran by themselves; every part
  begins with its own `open`.
- **Heat.** The skin reading falls by 3 to 5 C within about three minutes of emptying and stays there: 60 to 62 C emptied,
  against 65 to 67 C during the runs and 64.6 to 65 C in the hour it sat idle in bliss-xp that morning (part 100). The
  helper reads whole degrees, about once a minute.
- **q3u's CPU and GPU reading is not live.** It showed 87 C in every one of the 90 lines, emptied or running, as it had
  since 06:04. Only the skin reading can be compared on q3u. q3x's CPU reading moves (61 to 67 C in bliss-xp, 50 C on the
  Stories screen), so the CPU comparison waits for q3x.

**q3x.** Away. From about 07:44 its page and its helper reached the relay only now and then (the page every one to nine
minutes, once as *held: no relay*). It took v382 at 08:05:48 and waited outside a session (phase *enter*) until its last
line at 08:23:48; at 08:41 its helper reported another app in front of Quest Browser, and from 09:07 the helper could no
longer read the headset's heat or what is in front. The open sent at 08:48 failed (above). It needs a look by hand. The
room faults plan after v383, and with it the update order's lines in a real headset's log on the relay, waits for it.

**Not seen.** A wearer: the trigger bringing the cards back, and a story opened by hand being kept (v383). The CPU side of
the heat on either headset. Anything on q3x.

## 100. The busy studio's wait and the extras' log line on q3x and q3u in one bench room (networks-v381, q3x and q3u, no release, plan row MR, row 6)

**Why.** Row 6 of the modularity and code review (the small faults, v374) changed two things that were only read in the
review and had no test anywhere: a device that gets the room's update order (*Update the room*) waits while its studio is
busy, 30 s at most, before it reloads; and a throw in an extra's hook, or in the room's call into the extras, writes one line
`extra hook failed` into the room's log, once a hook and key. The owner asked on 18 December whether two bench headsets
could not check them and chose *Headless and two headsets*. The headless half is two pages in a room (`tools/collab.mjs
--reload --cases 8,9,10` and `--extralog`); this part is the other half: the committed plan `bench/plans/room-faults.json`
with its probe `bench/probes/room-faults.js` (`tools/bench/SPEC.md` 47), run on two real Quest 3s in the group's own bench
room.

**When and what ran.** 18 December, 06:20 to 06:24 UTC, one run: `node tools/bench/bench.mjs run room-faults --hs q3x,q3u`
(group `g20261218-062122-jnmu`; q3x acts, job `20261218-062122-fvvr`; q3u sees, job `20261218-062122-szaf`). The merge
(`13b781b`, tools, docs and bench files only) was pushed at 06:18:34; the site served the probe byte for byte and both
headsets were idle on networks-v381 with their helpers beside them in two checks in a row (06:20:13 and 06:20:49); a dry
look first. Both jobs were taken at 06:21:23 and ended done at 06:22:32: 69 s, against the 4 to 5 minutes guessed. Nothing
was cancelled and no second try was needed. The seer's studio shows the generated example bliss-xp, at no circle: no scene
of the relay's is read or written. Every member sets the test hook (`HOST.collab.reloadTest`) and says so at a sync point
before the actor presses *Update the room*, so an order reloads nothing; busy is pretended by a wrap of `HOST.cur.busy`.

**What it showed.** Every check passed on both headsets; no step failed, hard or soft; all nine sync points met.

| check | q3x (acts, its studio not busy) | q3u (sees, the studio busy) |
|---|---|---|
| the order heard: `room reload` after the order was made (bound -1,000 to 5,000 ms, the relay's clock) | 85 ms, 74 ms | 30 ms, 35 ms |
| its own wait (a headset session: at least 3,000 ms) | 3,000 ms | 3,000 ms |
| case 1, busy until 6 s after the order: `room reload now` | 1 ms after its wait (0 to 1,000) | 3 ms after busy ended (0 to 1,000), 3,003 ms after its wait |
| case 2, busy for good: `room reload now` | 0 ms after its wait | 30,018 ms after its wait (28,000 to 36,000) |
| the order obeyed | once each, through the test hook | once each, through the test hook |
| an extra's own hook made to throw (the spaceships' `frame`) | 25 throws, 1 line | 25 throws, 1 line |
| the room's call into the extras made to throw (`presIn`) | 11 throws, 1 line | 11 throws, 1 line |
| the others still listed and heard after the throws | yes (1/1/1) | yes (1/1/1) |
| put back at the end | the hook off, the session's marks as before | the hook off, the session's marks as before |

The actor waited 3,049 ms for the seer at the sync point after the first order and 30,065 ms after the second: the busy
studio's extra time, seen from the other headset. Neither headset reloaded: both jobs ended done, the group did not break,
and both pages were idle and asking on networks-v381 in their AR session afterwards (06:23:30 and 06:23:51).

**What it does not show.** Busy is pretended (no real busy state of the studio can be started and dropped without writing
to the relay or to the item's record); the reload is stood in for by the test hook, so a real reload after an order was
not seen; nobody wore a headset. The spaceship did not fly on either headset (*It needs a controller in your right hand*):
its `frame` hook runs all the same, and that is what was made to throw. That no headset reloaded is read from the jobs and
the status rows, not from a count of page loads.

**Beside the run.**

- The merged tree, once each: `--reload --cases 8,9,10` green (53 s: case 8 69 ms after the upload was let through, case 9
  30,723 ms, case 10 727 and 1,449 ms); `--extralog` 5 of 5 (15 s); the bench tool's test 200 of 200; the bench test's round
  `room-faults` 12 of 13, then 13 of 13 on a second run. The one red check is the round's fourth sub-run (a member without
  the test hook stops the plan before any order): the check was too narrow, and the plan and the page were right. A member whose group breaks ends in one of two correct
  ways: waiting at the sync point, whose step then fails (*the group broke*), or, a little slower, told to stop by the
  relay before its next step, so its job ends failed with the same words and no failed step. The check took only the
  first. Repaired in the test (`8a9eaaf`): four runs 13 of 13, both endings seen.
- The adb helpers were away from the relay from about 05:00 to 06:15 UTC. The owner's `fleet watch` first could not reach
  any headset over adb (*No route to host*, though ping answered; gone after the watch was started again), then ran in a
  terminal window without the relay's password (*no NOTES_TOKEN*). The bench pages asked the whole time, so jobs by a page's
  id would have run; jobs by name and everything the helper does would not. The owner asked for `fleet watch` to ask for
  the password and keep it (being built).
- Both headsets had sat in their AR session in the studio's example bliss-xp since their long runs ended (the developer
  plan's last rows), q3u with its helper reading CPU 87 C and GPU 86.9 C the whole time (q3x 61 to 67 C); thermal status 0
  on both. The reading on q3u did not move in 90 minutes, not even after the run, while its other temperatures fell: it
  may not be a live reading (it was a cached one: part 103). The owner asked for an idle bench headset to be left in an empty space (being built); the
  comparison of both headsets' heat in bliss-xp and emptied comes with it.
- A fault of the shell found by the plan's builder and left alone (no app change was allowed): the order's log lines
  (`room reload asked`, `room reload`, `room reload now`, `skipped`, `again`, `back`) pass the order's id as `n`, which
  overwrites the line's number, so the upload of a headset's log to the relay (entries with `n` above the last sent)
  never takes them (`tools/shell/shared/01-head-and-session.js`, `log()`; `15-room-setup-guide.js`, `upload()`). The
  probe finds its lines by their time. A repair is a shell release; the owner decides.

**Files.** `/tmp/claude-0/s/554467395500/scratchpad/room-faults-run/` (`notes.txt`, `dry.txt`, `run.txt`, `show.txt`,
`q3x.json`, `q3u.json`) and `/tmp/claude-0/s/554467395500/scratchpad/room-faults-merged/` (the four tests' logs); they go
with the machine.

## 99. v381 on q3x: the repaired bench brought by one reload, and a second change inside the bench's folder reached the headset by itself (networks-v381, q3x, no release, plan row MR)

**Why.** Part 98 found that a change inside `extras/bench/` alone never reached q3x (finding A: the page asked the site only
for a new release). The repair (merge c56bcd7, pushed 18 December 01:41:57 UTC, no release) makes the bench page read
`extras/index.json` past every cache about once a minute and reload at idle when the bench's entry differs, at most once for
one served index and not within ten minutes of its last reload (`tools/bench/SPEC.md` 46.3, 46.5). The page on q3x still ran
the bench without that check (`82f19f40`), so the repair needed one reload by hand. This part asks: does the repaired bench
reach the headset that way and measure as before (A), and does a second small change then arrive by itself (B).

**When and what ran.** q3x only (every job `--hs q3x`), 18 December 01:54 to 02:19 UTC. Sent by this agent: one
`send reload --hs q3x --need any --wait 90` (job 20261218-015429-96kz) and one read-only script job (20261218-015905-nh15).
Nothing was cancelled; no `send open`. The headset's own jobs ran beside them (the long run waiting between parts; the
short runs are in the tables). Files: `/tmp/claude-0/s/554467395500/scratchpad/bench-poll-q3x/` (`timeline.txt`, a q3x row
every 20 s; `sitefp.txt`, the site's bench `fp` every 20 s; `notes.txt`, `push2.txt`, `short-table.md`, `cmp3.mjs`,
`look2.js`, `look2.json`, the six `show-*.txt`). One `status` call (02:05:23) timed out (exit 124, 40 s); the row never went
missing otherwise.

**A. The repaired bench, by one reload.**

| UTC | what |
|---|---|
| 01:54:25 | q3x idle, in the middle of its long run (6 of 7 parts posted), `bench` column `82f19f40`, release `networks-v381` |
| 01:54:29 | the reload job asked (one, by hand) |
| 01:55:38 | the page took it (69 s later: the page asks by long poll, with the headset's own part just ended); done in 0.8 s |
| 01:55:40 | the page was loaded again (`performance.timeOrigin` 01:55:40.451; `sessionStorage.liveReloadAt` the same instant) |
| 01:55:50 | first row: phase `enter`, `bench` column `ce42ede5` (match 1); matches 2 to 4 at 01:56:11, 01:56:32, 01:56:54 |

The release column stayed `networks-v381` in every row; no row went missing. The headset posted its short run by itself at
01:56:00 (six jobs 20261218-015600-m57o, 015601-cumd, 015601-ae07, 015602-2vq7, 015602-kmv1, 015602-ukek, from auto, why
*update: shell 381*, all done, every step ok), the last job ending about 02:03:15. Against v381's first short run and v380's
(parts 98 and 97; table `short-table.md`):

| | v380 | v381 | now (repaired bench) |
|---|---:|---:|---:|
| mean of the 24 means, ms | 8.346 | 8.365 | 8.364 |
| mean 95th percentile, ms | 9.065 | 9.123 | 9.082 |
| missed frames in all | 27 | 68 | 58 |

Steps beyond 0.11 ms in the mean or 0.85 ms in the 95th percentile against v381's run: none in the 95th percentile (largest
change -0.53 ms, studio's scene step; 10.11 against 10.64); three in the mean, all within part 98's own step-to-step noise
and not the same stories: endo +0.13 (8.47; 12 missed, worst 46.11 ms), cdk5 -0.13 (8.36), tutorial +0.12 (8.45; 10 missed,
worst 36.67 ms). Single stalls of 18 to 46 ms sit in endo, tutorial, dive (41.10), ppicell (20.82) and nmd, as in every
earlier short run. **So the changed bench code measures as before:** the three means of means are within 0.02 ms of each
other, steps that were slow before are not slow now and the stalls move from story to story.

The look (script job 20261218-015905-nh15, read only, no change): `HOST.mods.loaded()` = occlusion, engine, globeLand,
`notes@d2c7025589812cea`, **`bench@ce42ede538065581`**, `perfRun@89e81d4c0fbefe0a`, `takes@94598ef32deeb0bf`; the bench's
extras entry: `dev` true, `refused` false, `fp` `ce42ede538065581`, files `bench.js` `7b962b94fd5104a4` and `extra.json`
`f9856517ea60c4f0`; exactly one resource entry for `bench.js`, a fetch of `extras/bench/bench.js?v=7b962b94fd5104a4`
(243,546 bytes); `localStorage.benchXFor` **absent** (this page had not yet needed the check: it came to the new bench by hand);
page loaded 01:55:40, so the ten-minute guard ended 02:05:40.

**B. The proof: a second change arrived by itself.** Commit 70c5d95 (a comment line inside `extras/bench/`, no release;
main conversation's `push2.txt`: pushed **02:03:22 UTC**) moved the bench folder's fingerprint from `ce42ede538065581` to
`78a66fd37a8996f3` (`bench.js` `bf6e0db0500df419`).

| UTC | what | after the push |
|---|---|---:|
| 02:03:22 | the push | 0 |
| 02:03:17 | (just before) q3x idle, its short run of section A ended | |
| 02:05:00 | the site still served `ce42ede5` (last poll) | 1 min 38 s |
| 02:05:21 | the site first served `78a66fd3` (first poll that saw it) | at most 1 min 59 s |
| 02:05:23 | one `status` call timed out (exit 124) | |
| 02:05:40 | the ten-minute guard of the page's last reload ended | |
| 02:06:24 | first row after: phase `enter`, `bench` column `78a66fd3` alone (the page reloaded between 02:05:40 and 02:06:24) | 3 min 02 s |
| 02:06:45, 02:07:06, 02:08:09 | the three rows after it: idle, `78a66fd3` alone | |
| 02:06:32 | the headset's own short run began (job 20261218-020632-jdeo first), why *update: shell 381* | |

So the second change reached the headset **3 min 02 s after the push** (first row), at most about 1 min 03 s after the site
first served it, and not before the guard ended (the page's last reload was at 01:55:40, the guard 02:05:40; the reload came
within about 45 s of it). The release column stayed `networks-v381`; the row never went missing. **I did not see the words
*82f19f40 ... (the site serves bench ...: not reloaded yet)* in any row**: the status polls fell on 02:05:02 (site still
old) and then, after the one timed-out call, on 02:06:24 (already reloaded); the words are untested in the real thing.

**Exactly one reload.** From 02:06:24 to 02:18:22 (12 minutes, about 35 rows) the column read `78a66fd3` alone in every row; the
whole timeline holds two `enter` rows only (01:55:50, the hand reload; 02:06:24, the proof). **One short run by itself:** six
jobs 20261218-020632-jdeo, 020632-299e, 020633-u5hr, 020634-ton8, 020634-lbx7, 020635-v2ar (from auto, why *update: shell
381*, all done; the last was taken 339.7 s after it was asked and ended 74.8 s later, about 02:13:30). The headset was idle in
bench mode throughout the arrival: no job of ours and no part of its long run was running, so the delay the repair describes
(a part running delays the reload until its result is posted) was not met this time; nothing was lost.

**What is odd.** (1) The short run's why says *update: shell 381* for a change that is not a shell (the text is the old
wording of a new bench: it reads right but names the release, not the folder). (2) The reload job was taken 69 s after it
was asked (the page's long poll; not a fault).

**Not tried.** A refused extra (`refused` true) and a headset whose storage keeps nothing (no `benchXFor` kept: the page
would reload again and again at the guard's pace, SPEC 46.5); the reload while a job's result is being posted, and a late
result's post on the real relay; `benchXFor`'s entries after the proof (no second look job was sent, by the brief); the
words *not reloaded yet* in a real row; the second short run's numbers; anything only a worn headset shows.

## 98. v381 on q3x: the bench in its own folder, the headset came back in bench mode by itself, and a change inside the folder alone did not reach it; the developer plan twice (networks-v381, q3x, plan row MR)

**Why.** v381 (pushed 17 December 23:58:58 UTC, commit a347dd2) moves the last developer tool, the headset bench itself, byte for
byte from the app's root (`bench.js`) into `extras/bench/` (`bench.js`, `extra.json`). `HOST.mods.load('bench')` and `HOST.bench`
are the way in as before; the page's start keeps bench mode and asks again for the bench by itself if it does not load
(`tools/bench/SPEC.md` 46). This part asks four things: does the headset come back in bench mode by itself; does it measure
as before with the bench loaded from the new place; does a change inside the bench's folder alone (no release) reach the
headset by itself (SPEC 46.3); and does the developer plan, run twice, equal part 97's four runs. The first two were
watched by a first agent (its files: `/tmp/claude-0/s/554467395500/scratchpad/v381-q3x/`: `timeline.txt`, `notes.txt`,
`jobs.log`, `short-table.md`, `look.js`, `look.json`, `cmp.mjs`); the last two are this agent's (its files:
`/tmp/claude-0/s/554467395500/scratchpad/v381-q3x/part2/`: `notes.txt`, `loopA.sh`, `loopB.sh`, `loopB.log`, `devcmp2.mjs`,
`rows6.json`, `countdiffs.txt`, the six `show-*.txt`, `charts/`).

**When and what ran.** q3x only (every job `--hs q3x`), 17 December 23:59 UTC to 18 December 01:26. No other headset was used.
Nothing was sent to the headset (no `send reload`, no `send open`); no job was cancelled. One container restart at about 00:45
UTC cut this agent's wait loop (not a job: the jobs ran on the relay); it was started again at 00:47.

**1. The arrival: by itself, 4 min 04 s after the push** (first agent's `timeline.txt`, a row every 20 s).

| UTC | what |
|---|---|
| 23:58:58 | the push of v381 |
| 00:00:39 | the last row on `networks-v380` |
| 00:01:44 | the page booted on v381 (2 min 46 s after the push) |
| 00:02:00 | the first v381 row: phase `enter`, bench column `82f19f40` (match 1; the row had no gap, the status call of 00:01:39 timed out once) |
| 00:02:20, 00:02:41, 00:03:02 | matches 2 to 4: **reached** at 4 min 04 s after the push |

Nothing was sent or cancelled. **The long run's running part was lost, no step failed:** 20261217-235627-qpxp (part 2 of 6,
from auto, 40 steps, started on the v380 page) is recorded *lost: the headset dropped it (a reload or a relay restart), no step
failed*: the reload came about when the part would have ended, before its result was posted (at v379 and v380 the running part
ended first). The cable helper's care line at 00:07:47 said q3x was *NOT in front: another app* (back in front at 00:12:56; the
page kept asking).

**2. The first short run** (posted by itself, six jobs 20261218-000204-v0ec, 000205-mc73, 000205-gs90, 000206-9j1a, 000206-dwfy,
000207-ckfh, why *update: shell 381*, all done, every step ok), against v380's (part 97):

| | v380 | v381 |
|---|---:|---:|
| mean of the 24 means, ms | 8.346 | 8.365 |
| mean 95th percentile, ms | 9.065 | 9.123 |
| missed frames in all | 27 | 68 |

Steps beyond part 91's spread (0.11 ms in the mean, 0.85 ms in the 95th percentile): **one, cdk5** (mean 8.33 to 8.49, +0.16;
95th percentile +0.27; 15 missed frames against 0, worst frame 47.08 ms). Single stalls of 39 to 47 ms in nmd (40.48),
mutation (41.24), cdk5, exposome (40.92) and spatial (39.22); airports' 37.82 ms of v380 is gone. The studio's scene step 8.52 ms
(8.49), 95th percentile 10.64 (10.25), 15 missed (11). Mean absolute change 0.032 ms in the mean, 0.081 in the 95th percentile.

**3. The look at the real headset** (script job 20261218-001331-zrel, read only): bench listed with `dev` true, `global`
"bench", `refused` false, fingerprint `82f19f40120955f6`; `HOST.bench` present and `HOST.mods.load('bench') === HOST.bench` in
0 ms; `HOST.mods.loaded()` = occlusion, engine, globeLand, ik, bodies, `notes@d2c7025589812cea`, `bench@82f19f40120955f6`,
`perfRun@89e81d4c0fbefe0a`, `takes@94598ef32deeb0bf`; `HOST.benchWait()` empty, no `#benchWait` element, `HOST.benchSoon` false;
exactly one resource entry for `bench.js`, at `extras/bench/bench.js?v=f7ea60f386288ce2` (236,590 bytes, from the cache),
none at the root; the old root `bench.js` answers 404; `benchOn` and `benchId` present. So the bench came through the slot as
designed, and the retry bar did not show because the first load worked.

**4. A change inside the bench's folder alone did not reach the headset: a fault found (A).** Commit 4a96c32 (pushed 00:15:47
UTC with the docs commit 6b37d7d, no release): two comment lines at the top of `extras/bench/bench.js` and the rescanned
`extras/index.json`; the bench folder's fingerprint went from `82f19f40120955f6` to `64c74221e1889854` (`bench.js` from
`f7ea60f386288ce2` to `6ad91c05d3c28d2d`, 236,819 bytes). SPEC 46.3 says the idle page reloads, posts its short run once, and
`status`'s last column shows `64c74221`. A row every 20 s, 00:16:35 to 00:36:03 (`timeline.txt`, 56 lines):

| | seen |
|---|---|
| rows | 55, every one answered (exit 0); the row never went missing |
| release column | `networks-v381` in all 55 |
| `bench` column | **`82f19f40` in all 55; `64c74221` never** (`DONE4` never reached; the 20 minutes ended 00:35:47) |
| the headset | idle, no job, 00:16:35 to about 00:28:30 (36 rows); then its own long run began (page part 20261218-002836-if2s, then parts 20261218-002903-vxyg and 003339-gfj8 of 7, from auto), so it was no longer idle |
| a short run by itself | **none** (no job `from auto` with why *update: shell 381* after 00:02:07; the six jobs of section 2 are the only ones) |

What the test site served meanwhile: `extras/index.json` at `https://stories.lab.lbi-netmed.com/` named the bench with
`fp` `64c74221e1889854` (curl at 00:33; nothing about a password), `bench.js` `6ad91c05d3c28d2d`, and `version.json` still
`networks-v381`. So the site had the new folder and the headset did not take it, in 20 minutes of idleness and after; at
01:26 UTC (1 h 10 min after the push) the row still read `82f19f40` and the headset was idle with 3 of 7 long-run parts posted.
Nothing was forced. The cause is the main conversation's finding, not read on the headset here: the bench page asks only
`version.json` once a minute (`bench.js` `servedNew`), so it hears of a new release but not of a changed `extras/index.json`;
the headless test of SPEC 46.5 (`--only folder`) passed because its relay ran with `--watch`, which the real relay does not
tell the page. **Both developer-plan runs below were therefore measured with the bench from before the two comment lines**
(`82f19f40`, the baselines' own bytes). The asking again of a bench that cannot load was not seen on the real device, since
the bench was never missing.

**5. The developer plan, twice** (`node tools/bench/bench.mjs run dev --hs q3x --no-wait`, three jobs a run; q3x came to each
job at 90 Hz and measured at 120 Hz, as in part 91). Run 1: 20261218-003609-2y2s (page part), 003610-fws1 (1 of 2), 003611-ui1w
(2 of 2), asked 00:36:09 to 00:36:11, taken 96.5 s later (after the long run's running part 003339-gfj8 had ended: it went
before the next part by itself), ran about 00:37:46 to 01:00:30. Run 2: 20261218-010103-5t27, 010104-czpr, 010104-jdet, asked
01:01:03 and 01:01:04, ran 01:01:04 to about 01:24. The headset's own long run took none of the time between. Every job
`networks-v381` (served `networks-v381`), r187. The baselines are part 91's two runs (v374) and part 97's two (v380).

**(a) Verdicts: equal.** Done in all six runs, **205 of 205 steps ok in each**, errs 0 in all 67 rows, the one *NOT COMPARABLE*
mark on the same row (airports, occlusion on) in all six, and **the 67 row labels equal row for row** (0 mismatches against
the baseline run 1). **(b) 67 measured rows** in each.

**(c) Frame time: within the spread, no row beyond it.** Over all 67 rows, base run 1 / base run 2 / v380 run 1 / v380 run 2 /
**v381 run 1 / v381 run 2**:

| | mean of the means, ms | mean 95th percentile, ms | missed frames in all | script ms |
|---|---|---|---|---|
| | 8.393 / 8.399 / 8.397 / 8.397 / **8.393 / 8.389** | 9.224 / 9.221 / 9.199 / 9.207 / **9.205 / 9.191** | 461 / 519 / 453 / 470 / **454 / 418** | 1.704 / 1.734 / 1.742 / 1.741 / **1.734 / 1.750** |

The same row differs between the two v381 runs by 0.017 ms on average in the mean (largest 0.10), 0.073 in the 95th percentile
(largest 0.47) and 2.4 missed frames (largest 14); between the two baselines by 0.021 (0.11), 0.092 (0.85) and 3.0 (11).
**Rows whose mean or 95th percentile lies beyond the range of the four earlier runs by more than the spread (0.11 and 0.85):
none.** The largest excursion outside a row's earlier range is 0.06 ms in the mean and 0.52 ms in the 95th percentile. Per
story (mean over its rows; base 1 / base 2 / v380 1 / v380 2 / v381 1 / v381 2), the stories whose figures are the ones to read:

| Story | rows | mean ms | worst p95 ms | missed (sum) | script ms |
|---|---|---|---|---|---|
| airports | 4 | 8.35 / 8.39 / 8.37 / 8.36 / 8.36 / 8.37 | 9.28 / 9.41 / 9.16 / 9.30 / 9.18 / 9.17 | 11 / 28 / 22 / 15 / 10 / 20 | 1.33 / 1.37 / 1.37 / 1.31 / 1.33 / 1.36 |
| lbi | 3 | 8.38 / 8.39 / 8.39 / 8.41 / 8.39 / 8.40 | 9.57 / 9.40 / 9.39 / 9.64 / 9.52 / 9.48 | 25 / 25 / 27 / 31 / 26 / 30 | 2.37 / 2.33 / 2.39 / 2.48 / 2.37 / 2.43 |
| ppicell | 3 | 8.47 / 8.45 / 8.47 / 8.47 / 8.44 / 8.43 | 12.08 / 11.23 / 11.40 / 12.00 / 10.71 / 11.18 | 69 / 62 / 66 / 69 / 56 / 55 | 2.15 / 2.23 / 2.10 / 2.17 / 2.14 / 2.15 |
| tutorial | 3 | 8.37 / 8.35 / 8.37 / 8.35 / 8.37 / 8.37 | 9.19 / 9.22 / 9.23 / 9.16 / 9.21 / 9.20 | 13 / 8 / 15 / 10 / 16 / 16 | 1.78 / 1.88 / 1.90 / 1.83 / 1.93 / 1.87 |
| crowds | 2 | 8.36 / 8.38 / 8.38 / 8.37 / 8.38 / 8.38 | 9.01 / 9.12 / 9.15 / 9.23 / 9.35 / 9.24 | 9 / 12 / 19 / 13 / 17 / 13 | 1.27 / 1.29 / 1.29 / 1.29 / 1.27 / 1.23 |
| studio | 3 | 8.75 / 8.75 / 8.87 / 8.83 / 8.79 / 8.78 | 10.67 / 10.60 / 10.83 / 10.71 / 10.65 / 10.58 | 53 / 51 / 46 / 46 / 54 / 47 | 3.96 / 4.00 / 4.13 / 4.10 / 4.03 / 4.01 |

Every other story's mean is within 0.03 ms of the baselines and its worst 95th percentile within 0.31 ms of their range (the
full per-story table, 22 rows, is `devcmp2.mjs`'s output).

**(d) Draws, triangles, textures, geometries, programs.** *Draws and triangles:* of 67 rows, 53 have equal draws in all six
runs and 60 equal triangles (14 and 7 rows differ, the baselines already among them: calls are averaged over 10 s of moving
content). The v381 values outside the four earlier runs' range: lbi into chapter 2 calls 21.4 (21.2 to 21.3), ovary into
chapter 2 calls 9.5 and then 9.3 (9.3 to 9.4) and triangles 41 (40), exposome chapter 2 calls 8.0 (8.1 to 8.3) and into chapter
2 7.3 (7.2), flock chapter 2 calls 4.6 (4.4), endo chapter 2 triangles 164 (165 to 169): each a tenth or two of a draw or a
thousand triangles of a moving scene, none a step. *Geometries:* equal in all 67 rows in all six runs. *Textures and programs
alive at the end of a step:* not equal to v374's in any row: **textures 2 to 4 fewer** (v380 had 3 fewer), **programs 3 to 4
fewer**; against v380, **programs 1 fewer in 64 rows** (the studio's three rows equal) and textures equal in 64 rows, 1 more
in 3. Run 2 holds 2 textures more than run 1 in every pair (as at v374 and v380: 29 and 31 in airports chapter 2), programs
equal inside each pair. As in part 97, counts of what is alive when the step ends, with draws and triangles equal: read as the
page's housekeeping, not as drawing differently; the one fewer program per row is in the release that took `bench.js` out of
the shell's own files, which is a plausible cause but not shown (no `run dev` in between would separate it).

**(e) Missed frames and long frames.** Missed frames in all: 461 / 519 / 453 / 470 against **454 / 418** (v381 run 2 the lowest
of the six, 35 below the lowest earlier run (453); the two baselines differ by 58 between themselves). Rows with a frame over 25 ms: 12 / 16 /
9 / 11 earlier, **7 / 8** now (worst frame 65.92 / 60.89 / 59.10 / 58.71 earlier, **75.41 ms (pet chapter 2, run 1) and 41.69
ms** now). The rows with a frame over 25 ms in v381: run 1 nmd rays 62.19, pet chapter 2 75.41, mutation rays 25.18, cdk5 rays
27.00, exposome rays 34.34, ppicell chapter 2 25.89, studio edit move 37.06; run 2 airports chapter 2 29.42, micro rays 25.54,
mutation rays 25.07, cdk5 rays 35.23, exposome rays 41.69, tutorial chapter 2 28.34, crowds chapter 1 32.67, studio edit move
37.45. **The stalls stay, as they did before v381:** cdk5's and exposome's *rays* rows and the studio's *edit move* row show a
frame over 25 ms in all six runs (or five of six for the studio), at v374 too; the first short run's stalls in nmd, mutation,
cdk5, exposome and spatial are of the same kind (single frames of 35 to 62 ms in a 5 s step). They are not new at v381 and
not steady (the other rows move from run to run).

**(f) The studio's three rows, six runs side by side** (mean ms / 95th percentile ms / script ms a frame (js) / missed):

| Row | v374 run 1 | v374 run 2 | v380 run 1 | v380 run 2 | **v381 run 1** | **v381 run 2** |
|---|---|---|---|---|---|---|
| measure bliss-xp | 8.43 / 10.31 / 3.38 / 20 | 8.44 / 10.16 / 3.42 / 23 | 8.54 / 10.43 / 3.47 / 28 | 8.50 / 10.55 / 3.44 / 24 | **8.48 / 10.07 / 3.44 / 27** | **8.47 / 10.17 / 3.41 / 24** |
| edit idle | 8.70 / 10.16 / 3.96 / 19 | 8.64 / 10.03 / 3.97 / 16 | 8.74 / 10.07 / 4.15 / 3 | 8.67 / 9.93 / 4.12 / 3 | **8.65 / 9.97 / 4.01 / 13** | **8.66 / 9.93 / 4.01 / 10** |
| edit move | 9.13 / 10.67 / 4.53 / 14 | 9.18 / 10.60 / 4.60 / 12 | 9.32 / 10.83 / 4.76 / 15 | 9.31 / 10.71 / 4.73 / 19 | **9.23 / 10.65 / 4.63 / 14** | **9.21 / 10.58 / 4.62 / 13** |

v381 gives the studio's rows back about half of what v380 added: script time is 0.11 to 0.14 ms lower than v380's in edit idle and
edit move (4.01 against 4.15 and 4.12; 4.63 and 4.62 against 4.76 and 4.73) and equal to v374's in bliss-xp (3.44 and 3.41
against 3.38 and 3.42); it remains 0.05 above v374 in edit idle and 0.03 to 0.10 above in edit move. The mean is 0.02 to 0.10
below v380's in every row but is still 0.00 to 0.10 above v374's (bliss-xp +0.03 and +0.04, edit idle -0.05 to +0.02, edit
move +0.05 and +0.03 against run 1). The studio story's mean 8.79 and 8.78 against 8.75 and 8.75 (v374) and 8.87 and 8.83 (v380).
No studio row is beyond the spread of the earlier runs. So the 0.1 to 0.2 ms rise that part 97 could not place is smaller here
and inside the spread; nothing in this part says what removed half of it (the bench's own move, noise, or neither), and a worn
headset's feel is untested.

**Charts.** `/tmp/claude-0/s/554467395500/scratchpad/v381-q3x/part2/charts/dev-part2-v380-v381.png` (the plan's last part,
2 of 2: tutorial, crowds and the studio's scene, v380 run 1 beside v381 run 1: mean, 95th percentile, worst frame, missed
frames a step) and `/tmp/claude-0/s/554467395500/scratchpad/v381-q3x/part2/charts/dev-part2-four-runs.png` (the same part,
v374 run 1, v380 run 1, v381 run 1 and v381 run 2 side by side). The chart tool draws only the `measure` steps, so the studio's
two edit rows are in table (f) only. A third, `charts/studio-rows-v374-v380-v381.png`, repeats the studio's bliss-xp row only.

**Odd.** (1) **The folder change did not reach the headset** (section 4): the site served `64c74221`, the headset kept asking
with `82f19f40` for over an hour, no short run was posted, so the short-run comparison asked for (v381 first short run against
the one the folder change should have posted) could not be made. (2) The long run's running part qpxp was lost at the reload
(section 1), harmlessly. (3) The first short run's cdk5 step (+0.16 ms, 15 missed, 47.08 ms frame) is one step beyond the
spread, not repeated in the developer plan (cdk5 mean 8.38 and 8.39, 95th percentile 9.26 and 9.23, inside part 97's range).
(4) The cable helper's care line saw another app in front of the bench page for about 5 minutes (00:07:47 to 00:12:56). (5)
One `status` call timed out at 00:01:39. (6) The long run for v381 began at 00:28:36, 29 minutes after the push, and was
still going at 01:26 (3 of 7 parts posted at that time, then 14 more minutes of quiet wanted).

**Not tested.** Nothing only a worn headset can show: the waiting bar (`#benchWait`) drawn in the headset and the Debug tab's
line *Bench mode waits for the bench ...*, and the bench asking again by itself on the real device (the bench was never
missing; the headless test is SPEC 46.5's); the new fingerprint reaching the headset (it did not); no offline start of the
bench from the service worker's cache; sound and voices (unheard); q3u, q2s and q2c were not used. The measurement is q3x's at
120 Hz with occlusion off and automatic quality off.

**Verdict.** **The bench measures the same with its file in `extras/bench/`**: the headset came to v381 by itself 4 min 04 s
after the push, the look on the real Quest 3 shows the bench loaded once from the new place, and both developer-plan runs equal
the four earlier ones (205 of 205 steps ok, errs 0, 67 equal rows, no row beyond the spread in the mean or the 95th percentile,
missed frames 454 and 418 against 453 to 519, the same stalls in the same rows, equal geometry, fewer programs by one, the
studio's script time half-way back toward v374). **But a change inside `extras/bench/` alone did not reach the headset**
(no reload in 20 minutes of watching, none in the hour after, no short run, `bench` column `82f19f40` against the site's
`64c74221`): SPEC 46.3 holds only where the relay watches the folder; on the real relay the page needs another way to
hear of it. This is a fault for the main conversation to settle; both plan runs are of the bench before the comment lines.

## 97. v380 on q3x: the headset came to the release by itself, the short run, the takes and the performance run read on the real headset, the developer plan and the whole airports story twice against the v374 baselines (networks-v380, q3x, plan row MR)

**Why.** v380 (pushed 17 December 22:09:22 UTC) moves two more developer tools, byte for byte, from the app's root into
folders among the extras: `takes.js` into `extras/takes/` and `perfrun.js` into `extras/perfrun/` (the notebook moved the
release before). `HOST.mods.load('takes')`, `HOST.mods.load('perfRun')`, `HOST.takes` and `HOST.perfRun` are unchanged as the
way in; the loader now asks the extras' slot for them. What matters most: **the headset bench measures through the
performance run's recorder** (`HOST.perfRun.rec`), which it loads by name at its start and for each job; `bench.js` itself did
not change a byte. So this release has to show that the bench measures exactly as before with the recorder loaded from its new
place. The plan wants this before the next and last release moves `bench.js` itself: "two runs of the same plan (`run dev` and
`whole airports`): the same verdicts, each story's median frame time within the spread of the baselines, equal draws,
triangles and textures". The baselines are part 91's (v374, the same headset, this evening: the developer plan twice, 67
measured rows a run, and the whole airports story twice).

**When and what ran.** q3x only (every job `--hs q3x`), 17 December UTC, 22:09 to 23:21. No other headset was used. Nothing was
sent to the headset between the push and the arrival; no job was cancelled; one job at a time of ours. Working files:
`/tmp/claude-0/s/554467395500/scratchpad/v380-q3x/` (`timeline.txt`, `notes.txt`, the scripts `tools.js` and `replay.js`, the
comparison scripts `cmp.mjs` and `devcmp.mjs`).

**1. How the release arrived: by itself, 6 min 11 s after the push, once the running job had ended.** From the push, every 20
s: `status`, q3x's row, the helper's and the fleet-care line, in `timeline.txt`.

| UTC | q3x's row | helper, care line |
|---|---|---|
| 22:09:22 | the push of v380; job 20261217-220537-x3y1 (the long run's part 4 of 6, asked 22:05:37, shell v379) running | |
| 22:10:05 | idle, AR, story soil (explore), `networks-v379`, job x3y1 | helper 2 s ago; 62 C, CPU/GPU 64 C (thermal 0), Wi-Fi -57 dBm, **bench page in front, proximity held** |
| 22:10:26 | idle, `networks-v379`, no job (x3y1 had ended: done, 45 steps, ended after 279.8 s, about 22:10:17) | same |
| 22:10:47 | idle, `networks-v379`, job 20261217-221038-1uei (the long run's next part, 5 of 6, asked 22:10:38) | helper 3 s ago; same |
| 22:12:07 | `status` timed out once under its `timeout 60` (exit 124) | |
| 22:12:27 to 22:15:13 | the row with no phase, story or release (session `page`, all dashes), job column 1uei, seen 0 to 6 s (14 looks) | helper 0 to 5 s ago; same care line |
| 22:15:33 | seen 1 s, phase `enter`, story tutorial, **`networks-v380`**, wake **held**, job - (the first match) | helper 1 s ago; same |
| 22:15:54 | idle, AR, tutorial explore, `networks-v380`, job 20261217-221542-7073 (the short run's first part) (match 2) | helper 2 s ago; same |
| 22:16:14, 22:16:35 | `networks-v380` (matches 3 and 4: **reached**) | helper 2 and 3 s ago; same |

**The routine job was not disturbed, and the one after it ran on the old shell to its end.** Job x3y1 ended done with every
step ok (45 steps) a minute after the push and was not touched. The headset then asked for the long run's next part, 1uei
(40 steps, ok), at 22:10:38, which started on the v379 page: its steps 11 and 21 say *stale shell: runs networks-v379, the site
serves networks-v380* and every step is ok. It ended after 282.5 s (about 22:15:21) and the page reloaded 12 s later onto
v380 with the bench page in front. Nothing was cancelled or sent. So the arrival waited for a routine part that began after
the push, as v379's did for its running part. The long run's part 6 for v379 did not run (the release took over; the long
run for v380 was still waiting for its 15 quiet minutes at 23:20: *dev after shell 380, not begun*). The care lines never
changed through the update: page in front at every look, proximity held, 62 C.

**2. The short run posted by itself, once.** Six parts, `why: update: shell 380`, asked 22:15:42 to 22:15:45, within 9 s of
the first v380 row; part 1 taken 2.8 s later, part 6 taken 337.3 s later; the last ended at about 22:22:36. Afterwards the job
list held exactly those six `from auto` jobs for v380 and nothing queued or running (`jobs.log`). Jobs (prefix
`20261217-`): 221542-7073, 221543-8si1, 221543-2eh7, 221544-j1cr, 221544-oojy, 221545-dnfs (all done, every step ok);
v379's: 212847-9x0u, 212848-wtta, 212848-mjp9, 212849-qpp0, 212849-qepx, 212850-dyw6 (part 96). Settings before each job: fps
false, hz 90, auto true, occl depth, free true, subs false (as part 96's). 24 measured steps, about 600 frames each. Mean ms /
95th percentile ms / missed frames in 5 s:

| step (story) | v379 mean | v380 mean | d | v379 p95 | v380 p95 | d | v379 missed | v380 missed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| airports | 8.33 | 8.43 | +0.10 | 9.26 | 9.33 | +0.07 | 0 | 8 |
| lbi | 8.35 | 8.33 | -0.02 | 8.88 | 8.9 | +0.02 | 1 | 0 |
| nmd | 8.45 | 8.35 | -0.10 | 9.09 | 9.02 | -0.07 | 9 | 1 |
| endo | 8.42 | 8.35 | -0.07 | 8.96 | 8.94 | -0.02 | 6 | 1 |
| pet | 8.33 | 8.33 | +0.00 | 9.03 | 9.08 | +0.05 | 0 | 0 |
| micro | 8.33 | 8.33 | +0.00 | 9 | 9.01 | +0.01 | 0 | 0 |
| ovary | 8.33 | 8.35 | +0.02 | 8.88 | 8.97 | +0.09 | 0 | 1 |
| qubits | 8.33 | 8.33 | +0.00 | 9 | 8.91 | -0.09 | 1 | 0 |
| mutation | 8.33 | 8.33 | +0.00 | 8.89 | 8.94 | +0.05 | 0 | 0 |
| topo | 8.33 | 8.33 | +0.00 | 9.07 | 9.07 | +0.00 | 0 | 0 |
| pass | 8.33 | 8.35 | +0.02 | 9.27 | 9.27 | +0.00 | 0 | 1 |
| soil | 8.33 | 8.34 | +0.01 | 8.9 | 8.91 | +0.01 | 0 | 0 |
| cdk5 | 8.35 | 8.33 | -0.02 | 8.95 | 9.02 | +0.07 | 1 | 0 |
| exposome | 8.39 | 8.33 | -0.06 | 9.01 | 8.97 | -0.04 | 5 | 0 |
| proteins | 8.33 | 8.33 | +0.00 | 8.9 | 8.89 | -0.01 | 0 | 0 |
| spatial | 8.37 | 8.33 | -0.04 | 9.1 | 8.93 | -0.17 | 4 | 0 |
| ppicell | 8.34 | 8.33 | -0.01 | 8.99 | 8.97 | -0.02 | 1 | 0 |
| flock | 8.33 | 8.33 | +0.00 | 9.23 | 9.07 | -0.16 | 0 | 0 |
| robots | 8.33 | 8.33 | +0.00 | 9.07 | 8.98 | -0.09 | 0 | 1 |
| tutorial | 8.33 | 8.33 | +0.00 | 9.05 | 9.06 | +0.01 | 0 | 0 |
| crowds | 8.33 | 8.33 | +0.00 | 9.05 | 8.93 | -0.12 | 0 | 1 |
| zoom | 8.33 | 8.36 | +0.03 | 9.1 | 9.12 | +0.02 | 0 | 2 |
| dive | 8.33 | 8.33 | +0.00 | 8.85 | 9.01 | +0.16 | 0 | 0 |
| studio | 8.43 | 8.49 | +0.06 | 9.71 | 10.25 | +0.54 | 9 | 11 |

Over the 24 steps the mean of the means is 8.349 ms (v379) and 8.346 (v380); the 95th percentile 9.052 and 9.065 ms; the
missed frames 37 and 27 in all. The steps differ by 0.023 ms on average in the mean and 0.079 ms in the 95th percentile
(part 96: 0.029 and 0.090); the 95th percentile is higher in 12 steps and lower in 10 (two equal).

**Against the largest spread of part 91** (0.11 ms in the mean, 0.85 ms in the 95th percentile): **no step is beyond it**, in
the mean or in the 95th percentile. The largest changes, named:

- **nmd**: mean 8.35 against 8.45 (-0.10), 95th percentile 9.02 (-0.07), 1 missed frame against 9, **worst frame 16.13 ms
  against 39.65**: the one 39.65 ms frame of v379 is not there; level, as before v379. Likewise endo: 1 missed, worst 17.04
  ms (34.21 at v379).
- **airports**: mean 8.43 against 8.33 (+0.10, the largest in the mean, inside 0.11), 95th percentile 9.33 (+0.07), 8 missed
  against 0, **worst frame 37.82 ms** against 11.57: one stall in the 5 s (the p99 is 10.89 against 10.26), the one-off hitch
  that other steps also showed in earlier runs (nmd 39.65 ms at v379, 37 ms at v377); the step is the first the headset
  measures after the page loads, which is where such hitches have turned up before. Not a steady change.
- 95th percentile, the largest: **studio +0.54** (below), spatial -0.17, dive +0.16, flock -0.16, crowds -0.12. Nothing near
  0.85.
- **The studio's scene step**: 10.25 ms in the 95th percentile (9.71 at v379, 10.23 at v378, 10.41 at v377, 10.57 at v376),
  mean 8.49 (8.43), missed frames 11 (9), worst frame 16.32 ms (15.56). Inside part 91's spread and inside the range of the
  last four runs (9.71 to 10.57); the 9.71 of v379 was the low end of that range, not a repair.

So the short run says what was expected: moving the takes and the performance run into folders cost no frame time.

**3. The tools on the real headset, read-only** (job 20261217-222346-xe3p: `node tools/bench/bench.mjs script
/tmp/claude-0/s/554467395500/scratchpad/v380-q3x/tools.js --hs q3x --need any --limit 60 --with asis --view asis --json`; it
reads lists, states and resource timing, calls `HOST.mods.load` for the two names, fetches the two old addresses for their
status; no setting, storage, run or take). The page: the studio in AR, bench mode, `networks-v380`, 22:23 UTC, developer mode
on (`HOST.dev.on()` true), about 8 minutes after the reload.

| what | expected | seen |
|---|---|---|
| `HOST.extras.list()` keys | notebook, perfrun, ships, takes | `["notebook","perfrun","ships","takes"]` |
| `takes`' entry | listed, developer tool, not refused | title "Takes", **`dev` true, `refused` false**, `global` "takes", `link` "shell", `needs` not in the listed entry (extra.json says 377), entry `takes.js`, fingerprint **`94598ef32deeb0bf`**, files `extra.json` 7000e5ef5835649c, **`takes.js` 23639dd36d0997cb** |
| `perfrun`'s entry | the same | title "Performance run", **`dev` true, `refused` false**, `global` "perfRun", no `link`, entry `perfrun.js`, fingerprint **`89e81d4c0fbefe0a`**, files `extra.json` 4fb5e26ae42d2fbb, **`perfrun.js` bd435892ed97a663** |
| `notebook`'s entry (unchanged) | as part 96 | `dev` true, `refused` false, `global` "notes", fingerprint `d2c7025589812cea` (part 96's) |
| `ships`' entry (unchanged) | an extra, not a developer tool | `dev` false, `refused` false, fingerprint `92e3269b78495212` (part 96's) |
| `HOST.extras.loaded()` | all four | `["notebook","perfrun","ships","takes"]`; `fps()` the four fingerprints above, the same again at the end |
| `typeof HOST.perfRun` | object | `object`, **19 members**: start, offer, stop, boot, frame, view, press, rec, minutes, on, hush, hold, state, sig, result, plan, opts, hands, test |
| `HOST.perfRun.rec` | the recorder, an object | `object`, **5 members: open, close, on, info, errors**. (`segStats`, which the brief named, is not a member: it is a function inside `perfrun.js` that the recorder's `close` calls; the bench's jobs below measured through the recorder and returned `info`, so the recorder works.) |
| `typeof HOST.takes` | object | `object`, **23 members**: link, frame, detach, tick, record, stop, keep, drop, del, menu, rows, sig, state, inject, hush, reload, poseAt, visor, live, figAdd, MIRROR_SLOT, signs, parseTest |
| `await HOST.mods.load('perfRun') === HOST.perfRun` | true, no new fetch | **true**, 0 ms |
| `await HOST.mods.load('takes') === HOST.takes` | true, no new fetch | **true**, 0 ms; the resource buffer held 250 entries before and after both calls |
| `HOST.extras.listed('perfRun')`, `listed('takes')` | true, true | **true, true** (`listed('nosuchtool')` false) |
| `HOST.extras.url('perfrun','perfrun.js')`, `('takes','takes.js')` | under `HOST.appRoot()`, with `?v=` | `https://stories.lab.lbi-netmed.com/extras/perfrun/perfrun.js?v=bd435892ed97a663` and `.../extras/takes/takes.js?v=23639dd36d0997cb`: each equal to the one entry below |
| resource entries holding `perfrun.js` or `takes.js` | one each, in the folders, with `?v=`, from the cache | **one each**: `extras/perfrun/perfrun.js?v=bd435892ed97a663`, type `fetch`, **transfer size 0**, encoded 66,870 bytes (the file's size on disk, 66,870), started 788 ms into the page (so at the page's start: the bench loads it first), 53 ms; `extras/takes/takes.js?v=23639dd36d0997cb`, `fetch`, **transfer size 0**, encoded 84,274 (on disk 84,274), started 18,554 ms into the page, 88 ms. Unchanged after the script's own fetches |
| an entry for a root `perfrun.js` or `takes.js` | none | **none** (`rootEntries` empty) |
| fetch of `HOST.appRoot()+'perfrun.js'` and `+'takes.js'` | 404 | **404 and 404** |
| `HOST.mods.loaded()` | no `perfRun` or `takes` in the loader's own list | `["occlusion","bench","engine","globeLand","ik","bodies"]` (part 96: `occlusion, perfRun, bench, engine, globeLand, takes, ik, bodies`): the two are served by the slot now |
| `HOST.extras.fps()` | the four | the four, as `loaded()` (above) |

**The resource buffer was full** (250 entries), so the script's two 404 fetches left no entries of their own, and a root
entry fetched late could not have shown. Replay as part 93 did (job 20261217-222410-1jis, `replay.js`: a page diagnostic that
clears the resource timing buffer, then fetches the four addresses and reads the entries; no setting or storage): the buffer
held 250 before and 0 after the clear; the old `/perfrun.js` and `/takes.js` answered **404** (a 10-byte body, through the
service worker, 24 and 22 ms), the two new addresses answered **200** (`transfer` 0, encoded 66,870 and 84,274, 3 and 2 ms,
the service worker's cache), and the buffer held exactly those four entries afterwards. This is a replay by the script, not the
loader's own request; the loader's own entries (one fetch each, from the cache) are in the table above, from the first read.

So the two tools came through the slot as designed: listed as developer tools, loaded, the same objects by both ways in, one
fetch each of the new addresses answered from the cache, nothing asked for the old addresses, and the server answers 404
there.

**4. The developer plan, twice** (`node tools/bench/bench.mjs run dev --hs q3x --no-wait`, three jobs a run, each run
started after the one before ended; q3x came to each job at 72 or 90 Hz and measured at 120 Hz, as in part 91):

| Job | What | Ran (UTC) |
|---|---|---|
| 222425-mjdd, 222425-m68o, 222426-kr8d | `run dev`, run 1 (page part, 1 of 2, 2 of 2) | 22:24 to 22:47 |
| 224805-4fz2, 224805-lf75, 224806-xjja | `run dev`, run 2 (the same three parts) | 22:48 to 23:11 |

Every job ended done, every step ok (**205 of 205 steps in each run**, as in both baseline runs), every job's page said
`networks-v380` (served `networks-v380`) and three.js r187; none of the headset's own parts ran between them (the long run
for v380 had not begun; the jobs went first by themselves).

**(a) Verdicts: equal.** The bench's own verdicts for this plan are each step's `ok`, the job's state, the `errs` column of
every measured row and the one mark *NOT COMPARABLE* (the airports occlusion-on row, since occlusion is not the plan's own
setting). In all four runs (two baseline, two v380): every job done, every step ok, **errs 0 in all 67 rows**, the same single
mark on the same row, and the same 67 rows in the same order (the labels match row for row). No row's verdict differs.

**(d) Rows: equal.** 67 measured rows in each of the four runs, 205 steps ok in each.

**(b) Frame times: within the spread, with one small exception.** Per story, the mean over its measured rows (mean ms), the
worst 95th percentile (ms) and the missed frames summed over its rows, then the script ms, base run 1 / base run 2 / v380 run
1 / v380 run 2 (the story table of part 91, extended):

| Story | rows | mean ms | worst p95 ms | missed (sum) | script ms |
|---|---|---|---|---|---|
| airports | 4 | 8.35 / 8.39 / 8.37 / 8.36 | 9.28 / 9.41 / 9.16 / 9.30 | 11 / 28 / 22 / 15 | 1.33 / 1.37 / 1.37 / 1.31 |
| lbi | 3 | 8.38 / 8.39 / 8.39 / 8.41 | 9.57 / 9.40 / 9.39 / 9.64 | 25 / 25 / 27 / 31 | 2.37 / 2.33 / 2.39 / 2.48 |
| nmd | 3 | 8.37 / 8.39 / 8.38 / 8.40 | 9.15 / 9.23 / 9.14 / 9.09 | 17 / 19 / 19 / 27 | 1.94 / 1.88 / 1.95 / 1.98 |
| endo | 3 | 8.40 / 8.40 / 8.39 / 8.38 | 9.56 / 9.45 / 9.47 / 9.41 | 29 / 30 / 25 / 24 | 2.14 / 2.12 / 2.06 / 2.12 |
| pet | 3 | 8.38 / 8.38 / 8.36 / 8.35 | 9.06 / 9.17 / 9.04 / 9.04 | 20 / 18 / 11 / 6 | 1.25 / 1.26 / 1.31 / 1.28 |
| micro | 3 | 8.37 / 8.39 / 8.39 / 8.38 | 9.46 / 9.42 / 9.48 / 9.43 | 14 / 27 / 23 / 20 | 1.56 / 1.58 / 1.55 / 1.61 |
| ovary | 3 | 8.36 / 8.37 / 8.37 / 8.37 | 9.13 / 9.17 / 9.10 / 9.08 | 12 / 15 / 18 / 16 | 1.37 / 1.42 / 1.39 / 1.38 |
| qubits | 3 | 8.36 / 8.38 / 8.36 / 8.38 | 9.05 / 9.01 / 8.95 / 9.10 | 13 / 20 / 12 / 20 | 1.39 / 1.45 / 1.45 / 1.52 |
| mutation | 3 | 8.36 / 8.37 / 8.37 / 8.36 | 9.19 / 9.21 / 9.11 / 9.19 | 13 / 18 / 16 / 15 | 1.58 / 1.62 / 1.60 / 1.65 |
| topo | 3 | 8.37 / 8.37 / 8.35 / 8.37 | 9.01 / 9.10 / 9.07 / 9.02 | 16 / 19 / 9 / 20 | 1.37 / 1.42 / 1.44 / 1.44 |
| pass | 3 | 8.36 / 8.37 / 8.37 / 8.36 | 9.34 / 9.66 / 9.64 / 9.37 | 13 / 14 / 13 / 16 | 1.52 / 1.57 / 1.58 / 1.55 |
| soil | 3 | 8.38 / 8.41 / 8.36 / 8.39 | 9.18 / 9.40 / 9.08 / 9.28 | 21 / 29 / 13 / 21 | 1.74 / 1.74 / 1.80 / 1.72 |
| cdk5 | 3 | 8.37 / 8.39 / 8.38 / 8.37 | 9.13 / 9.19 / 9.26 / 9.13 | 17 / 24 / 21 / 20 | 1.69 / 1.80 / 1.76 / 1.74 |
| exposome | 4 | 8.40 / 8.37 / 8.38 / 8.38 | 9.39 / 9.35 / 9.26 / 9.21 | 42 / 27 / 28 / 25 | 1.59 / 1.63 / 1.65 / 1.59 |
| proteins | 3 | 8.35 / 8.37 / 8.35 / 8.36 | 9.07 / 9.03 / 9.04 / 8.95 | 8 / 17 / 5 / 13 | 1.13 / 1.16 / 1.20 / 1.15 |
| spatial | 3 | 8.37 / 8.39 / 8.39 / 8.40 | 9.05 / 9.11 / 9.28 / 9.06 | 15 / 26 / 25 / 28 | 1.63 / 1.66 / 1.66 / 1.72 |
| ppicell | 3 | 8.47 / 8.45 / 8.47 / 8.47 | 12.08 / 11.23 / 11.40 / 12.00 | 69 / 62 / 66 / 69 | 2.15 / 2.23 / 2.10 / 2.17 |
| flock | 3 | 8.36 / 8.36 / 8.35 / 8.35 | 9.26 / 9.14 / 9.20 / 9.16 | 10 / 10 / 8 / 7 | 1.20 / 1.22 / 1.21 / 1.18 |
| robots | 3 | 8.38 / 8.38 / 8.36 / 8.35 | 9.23 / 9.16 / 9.17 / 9.18 | 21 / 20 / 12 / 8 | 1.54 / 1.52 / 1.52 / 1.52 |
| tutorial | 3 | 8.37 / 8.35 / 8.37 / 8.35 | 9.19 / 9.22 / 9.23 / 9.16 | 13 / 8 / 15 / 10 | 1.78 / 1.88 / 1.90 / 1.83 |
| crowds | 2 | 8.36 / 8.38 / 8.38 / 8.37 | 9.01 / 9.12 / 9.15 / 9.23 | 9 / 12 / 19 / 13 | 1.27 / 1.29 / 1.29 / 1.29 |
| studio | 3 | 8.75 / 8.75 / 8.87 / 8.83 | 10.67 / 10.60 / 10.83 / 10.71 | 53 / 51 / 46 / 46 | 3.96 / 4.00 / 4.13 / 4.10 |
|||||||

Over all 67 measured rows: mean of the means 8.393, 8.399 (baselines) and **8.397, 8.397** ms (v380); mean p95 9.224, 9.221
and **9.199, 9.207** ms; missed frames in all 461, 519 and **453, 470**; script ms 1.704, 1.734 and **1.742, 1.741**. The same
row differs between the two baseline runs by 0.021 ms on average in the mean (largest 0.11), 0.092 in the 95th percentile
(largest 0.85) and 2.96 missed frames (largest 11); between the two v380 runs by 0.021 (largest 0.09), 0.088 (largest 0.60)
and 3.06 (largest 14); between a baseline run and a v380 run by 0.021 to 0.027 (largest 0.19), 0.069 to 0.096 (largest 0.77)
and 3.0 to 3.4 (largest 16). Row by row, a v380 value outside the range the two baselines gave for that row by more than the
largest spread of part 91 (0.11 in the mean, 0.85 in the 95th percentile): **in the 95th percentile none** (the largest
excursion outside a row's baseline range is 0.24 ms); **in the mean two, both the same row**:

| row | mean ms, base run 1 / 2 | v380 run 1 / 2 | beyond the baselines' range by |
|---|---|---|---|
| studio edit move | 9.13 / 9.18 | 9.32 / 9.31 | 0.14 and 0.13 (script ms 4.53 / 4.60, then 4.76 / 4.73) |

Per story, the means are within the spread of the baselines (the largest spread of part 91, 0.11) in all 22 stories but one:
**studio** is 8.87 / 8.83 against 8.75 / 8.75 (+0.12 and +0.08; the baselines agreed to 0.00), script 4.13 / 4.10 against
3.96 / 4.00. Its three rows, base run 1 / 2 then v380 run 1 / 2: bliss-xp 8.43 / 8.44 then 8.54 / 8.50 (95th percentile 10.31 /
10.16 then 10.43 / 10.55), edit idle 8.70 / 8.64 then 8.74 / 8.67 (10.16 / 10.03 then 10.07 / 9.93), edit move 9.13 / 9.18
then 9.32 / 9.31 (10.67 / 10.60 then 10.83 / 10.71); script ms +0.1 to +0.2 in each. The two v380 runs agree with each
other, so it is not noise of one run; it is 0.1 to 0.2 ms of 8.33, in the studio only (the short run's studio scene shows +0.06
in the mean against v379, v379's was equal to v378's), and the 95th percentile is inside the spread. It is the one thing in
this part that is not simply equal. v375 to v380 all lie between the baselines and these runs and no `run dev` was taken
between, so this part cannot say which of them it is; the studio does load the takes in developer mode (the `takes.js` fetch
above, 18.5 s into the page), but nothing here shows the takes' file or its place to be the cause. Worth one A/B round before
the bench's own move if the studio's script time matters; a worn headset's feel is untested. No other story's mean, worst 95th
percentile or missed frames (summed over its rows, which move by about 3 a row from run to run) leaves the baselines' spread;
ppicell's rays (the slowest non-studio row) 12.08 / 11.23 then 11.40 / 12.00 ms in the 95th percentile.

**(c) Draws, triangles and textures: draws and triangles equal within the jitter the baselines show themselves; textures and
programs not equal.**

- *Draws (calls an eye) and triangles (k).* Of the 67 rows, 51 are equal in all four runs in both figures (calls are averaged
  over 10 s of moving content, so a few rows move in the first decimal between the two baseline runs as well). The 16 rows where the
  four runs are not all equal (the two baselines already differ in 9 of them; in 9 a v380 value is outside both baseline
  values), baselines first then v380: lbi chapter 2 calls 28.3 / 28.6 then 29.8 / 28.4 and
  triangles 85 / 86 then 89 / 85; lbi into chapter 2 calls 21.2 / 21.2 then 21.3 / 21.3; endo chapter 2 calls 15.7 / 15.8 then
  15.8 / 15.8, triangles 165 / 169 then 167 / 168; endo into chapter 2 calls 15.5 / 15.5 then 15.5 / 15.4; nmd into chapter
  2 triangles 92 / 93 then 93 / 93; ovary into chapter 2 calls 9.3 / 9.4 then 9.4 / 9.4; qubits into chapter 2 triangles 17 / 18
  then 17 / 17; mutation chapter 2 calls 9.1 / 9.2 then 9.1 / 9.1, into chapter 2 triangles 22 / 22 then 21 / 22; soil chapter 2
  calls 12.8 / 12.8 then 12.7 / 12.8; exposome chapter 2 calls 8.1 / 8.3 then 8.1 / 8.1; spatial chapter 2 calls 20.4 / 20.4
  then 20.5 / 20.5, rays 22.6 / 22.5 then 22.6 / 22.6; tutorial chapter 2 calls 9.7 / 9.7 then 9.8 / 9.7, rays 18.6 / 18.5
  then 18.6 / 18.6; studio edit idle triangles 33 / 33 then 33 / 32. Each is a tenth of a draw or a few thousand triangles of
  a moving scene (the largest, lbi chapter 2, +1.5 draws and +4 k in one run, back to 28.4 and 85 in the other); none is a
  step.
- *Textures and programs alive at the end of each step: not equal, in all 67 rows.* In every row **v380 has 3 textures and 3
  programs fewer than v374**: airports chapter 2 textures 32 / 34 then 29 / 31 and programs 31 / 31 then 28 / 28; lbi 39 / 41
  then 36 / 38 textures and 91 then 88 programs; studio bliss-xp 83 / 85 then 80 / 82 textures and 41 then 38 programs. Run
  2 holds 2 textures more than run 1 in both pairs (32 against 34, 29 against 31), and the programs are equal inside each
  pair. The geometry count is equal in all 67 rows. The same counts moved between earlier releases without a word (the short
  runs' airports row: textures 25, 25, 25, 24, 24 and programs 22, 18, 17, 19, 19 for v376 to v380; v379 to v380 changed
  textures and geometries by 1 in some rows and programs in none). These are counts of what is alive when the step ends, which
  depend on what the page did before (the shell's own textures and programs, the order of the stories), and they came with
  draws and triangles equal: they are listed as not equal, as the plan asked, and read as the page's housekeeping, not as
  drawing differently. Which of v375 to v380 moved them is not shown (no `run dev` between).

**(e) The whole airports story, twice** (jobs 20261217-231141-djp5 and 231610-zylh; the baselines 171136-7rx4 and 171708-zc1j):

| | base run 1 | base run 2 | v380 run 1 | v380 run 2 |
|---|---|---|---|---|
| played / measured s | 233 / 190 | 234 / 190 | 233 / 190 | 233 / 190 |
| mean ms | 8.39 | 8.38 | 8.38 | 8.38 |
| missed frames a second | 0.78 | 0.63 | 0.66 | 0.57 |
| longest frame ms | 48 | 29 | 50 | 33 |
| frames over 25 ms | 2 | 1 | 2 | 1 |
| GPU busy (adb VrApi) | 76 % | 76 % | 76 % | 76 % |
| weakest chapter | 6: 8.43 ms, 1.24 missed/s, GPU 88 % | 5: 8.41 ms, 1.2 missed/s, GPU 82 % | 5: 8.42 ms, 1.25 missed/s, GPU 81 % | 6: 8.44 ms, 1.16 missed/s, GPU 88 % |
| ended | mode explore | mode explore | mode explore | mode explore |

Per chapter (mean ms / p95 ms / missed a second / script ms), base run 1, base run 2, v380 run 1, v380 run 2:

| Chapter | base 1 | base 2 | v380 1 | v380 2 |
|---|---|---|---|---|
| 1 | 8.37 / 9.02 / 0.53 / 1.23 | 8.35 / 9.01 / 0.07 / 1.12 | 8.33 / 9 / 0.00 / 1.23 | 8.34 / 9.1 / 0.13 / 1.21 |
| 2 | 8.36 / 9.11 / 0.40 / 1.11 | 8.34 / 8.99 / 0.13 / 1.12 | 8.37 / 9.06 / 0.60 / 1.12 | 8.35 / 8.96 / 0.20 / 1.14 |
| 3 | 8.37 / 9.3 / 0.65 / 1.3 | 8.38 / 9.31 / 0.65 / 1.26 | 8.37 / 9.21 / 0.70 / 1.33 | 8.34 / 9.13 / 0.15 / 1.3 |
| 4 | 8.41 / 9.36 / 1.00 / 1.42 | 8.39 / 9.46 / 0.67 / 1.37 | 8.37 / 9.3 / 0.73 / 1.41 | 8.4 / 9.35 / 1.00 / 1.41 |
| 5 | 8.43 / 10.13 / 1.20 / 1.32 | 8.41 / 9.96 / 1.20 / 1.32 | 8.42 / 9.98 / 1.25 / 1.39 | 8.42 / 9.96 / 1.15 / 1.33 |
| 6 | 8.43 / 10.99 / 1.24 / 1.58 | 8.43 / 10.49 / 1.12 / 1.54 | 8.43 / 10.97 / 1.16 / 1.62 | 8.44 / 11.03 / 1.15 / 1.57 |
| 7 | 8.37 / 9.48 / 0.48 / 1.34 | 8.37 / 9.34 / 0.60 / 1.29 | 8.37 / 9.29 / 0.48 / 1.34 | 8.37 / 9.31 / 0.60 / 1.35 |
| 8 | 8.42 / 9.53 / 1.10 / 1.17 | 8.36 / 9.34 / 0.40 / 1.16 | 8.37 / 9.26 / 0.60 / 1.21 | 8.35 / 9.19 / 0.50 / 1.19 |
| 9 | 8.38 / 9.71 / 0.70 / 1.17 | 8.37 / 9.38 / 0.56 / 1.15 | 8.37 / 9.39 / 0.50 / 1.21 | 8.37 / 9.32 / 0.40 / 1.17 |
| 10 | 8.37 / 9.26 / 0.53 / 1.15 | 8.35 / 9.35 / 0.33 / 1.15 | 8.36 / 9.35 / 0.33 / 1.2 | 8.34 / 9.25 / 0.07 / 1.18 |

**(e) is within the spread.** Mean 8.38 and 8.38 against 8.39 and 8.38 (the baselines' spread 0.01); missed a second 0.66 and
0.57 against 0.78 and 0.63 (baseline spread 0.15; the v380 runs lie inside it or below); frames over 25 ms 2 and 1 (the same
two numbers as the baselines); GPU 76 % in all four; the longest frame 50 and 33 ms against 48 and 29 (baseline spread 19 ms;
50 is 2 ms over the baselines' larger, inside the spread). Per chapter, no mean differs from the baselines' range by more than
0.03 ms, no 95th percentile is higher than the baselines' range by more than 0.08 ms (chapter 1 of run 2, 9.1 against 9.02;
chapter 6, the slow one, 10.97 and 11.03 against 10.99 and 10.49), the script ms differ by at most 0.07 (chapter 5, 1.39 against
1.32), and the missed frames a second by at most 0.20 above the range (chapter 2 of run 1, 0.60 against 0.13 to 0.40;
below it elsewhere). Chapters 5 and 6 are the story's slow ones in all four runs (95th percentile 10 to 11 ms, GPU 81 to 88 %).

**Chart.** `/tmp/claude-0/s/554467395500/scratchpad/v380-q3x/charts/dev-part2-v374-v380.png` (the plan's last part, 2 of 2:
tutorial, crowds and the studio's scenes, base run 1 beside v380 run 1: the mean, the 95th percentile, the worst frame and
the missed frames a step) and `/tmp/claude-0/s/554467395500/scratchpad/v380-q3x/charts/airports-whole-v374-v380.png` (the whole
airports story, base run 1 beside v380 run 1, over story time).

**Odd.** (1) The first short-run step, airports, held one 37.82 ms frame (8 missed); nmd's 39.65 ms frame of v379 is gone. (2)
`status` timed out once at 22:12:07 and answered at the next look. (3) The long run's part 5 started on the v379 page after the
push and read *stale shell* in two of its steps, harmlessly; its part 6 never ran for v379. (4) `HOST.perfRun.rec` has five
members and not `segStats` (an inner function). (5) The studio's rows run 0.1 to 0.2 ms slower in the mean and in script time
than at v374 (above). (6) Textures and programs alive at the end of a step are 3 fewer than at v374 in every row (above).

**Not tested.** Nothing only a worn headset can show: the Debug tab's *Performance run* buttons (starting a run by hand, its
cards and menu offer while listed), a take recorded and played (`HOST.takes.record`, the visor, the figures), sound and
voices (unheard); no offline copy (an installed copy takes a developer tool's file at its first ask, not tried); no run
log read; q3u, q2s and q2c were not used. The old addresses' 404 were read for status only. The measurement is q3x's at 120
Hz with occlusion off and automatic quality off; how a worn headset feels is untested.

**Verdict.** **Yes: the bench measures the same with the recorder loaded from `extras/perfrun/`.** The release came to q3x by
itself 6 min 11 s after the push (once the routine part that began after the push had ended, nothing sent); the short run
posted at once, once, and has no step beyond part 91's spread (largest: studio's 95th percentile +0.54, airports' mean +0.10,
nmd's -0.10 with its 39.65 ms frame gone); the performance run and the takes read on the real Quest 3 as designed (listed,
`dev`, loaded, `HOST.perfRun.rec` and `HOST.takes` the same objects by both ways in, one cached fetch each of the new
addresses, the old root addresses 404). Both developer-plan runs equal the baselines in verdicts (205 of 205 steps ok, errs
0, the same one mark) and in the count of measured rows (67), are within the spread in every story's frame time but the
studio's (+0.1 ms in the mean, 0.1 to 0.2 ms more script, two rows beyond 0.11 by 0.03), have equal draws and triangles to
within the jitter the baselines show, and differ from v374 in textures and programs alive (3 fewer each, in every row, with
equal geometry); the whole airports story twice is within every mark. So the bench itself is unchanged by the move; the one
thing to look at before the bench's own move is the studio's small script-time rise, which this part cannot place in a
release.

## 96. v379 on q3x: the headset came to the release by itself, the short run, and the notebook read on the real headset (networks-v379, q3x, plan row MR)

**Why.** v379 (pushed 17 December 21:24:34 UTC) moves the developer notebook's file, byte for byte (checked against the commit
before: identical), from the app's root (`notes.js`) into its own folder among the extras, `extras/notebook/notes.js`, the first
developer tool of the extras' slot (`extras/README.md`, "Developer tools"; `shell.md`, "Extras"). It is no longer in the shell's
list of files or the loader's own table: `HOST.mods.load('notes')` asks the slot (`HOST.extras.tool('notes')`), which fetches the
file from the app's root with its fingerprint and links it once (`HOST.notesLink`). `HOST.notes` is the same object as before. No
per-frame code changed, so frame times should not move. Questions: does the headset come by itself (v377 did not, v378 did);
is the short run v378's; and what does the real headset say of the notebook in its new place.

**When and what ran.** q3x only (every job `--hs q3x`), 17 December UTC, 21:25 to 21:40. Nothing was sent to the headset between
the push and the arrival. At the push the headset was running its own long run (job 20261217-212317-cjnn, "5 of 6", asked 21:23:17).

**1. How the release arrived: by itself, 3 min 53 s after the push, once the running job had ended.** From the push every 20 s:
`status`, q3x's row, the helper's and the fleet care line, in `/tmp/claude-0/s/554467395500/scratchpad/v379-q3x/timeline.txt`.

| UTC | q3x's row | helper, care line |
|---|---|---|
| 21:24:34 | the push of v379; job cjnn (the long run, v378's shell) running | |
| 21:25:13 to 21:26:16 | idle, AR, story spatial (explore), `networks-v378`, job column cjnn, seen 1 to 17 s | helper 1 to 13 s ago; 62 C, CPU/GPU 64 C (thermal 0), Wi-Fi -58 dBm, **bench page in front, proximity held** |
| 21:27:25 | `status` exit 3 (nothing listening) once | |
| 21:27:46, 21:28:07 | the row with no phase, story or release (session `page`, all dashes), job cjnn | helper 1 s ago; same care line |
| 21:28:27 | seen 0 s, phase `enter`, story tutorial, **`networks-v379`**, wake **held**, job - (the first match) | helper 2 s ago; same |
| 21:28:48 | seen 1 s, idle, AR, tutorial explore, `networks-v379`, wake none (match 2) | helper 0 s ago; same |
| 21:29:09 | `networks-v379`, job 20261217-212847-9x0u (the short run's first part, asked 21:28:47) (match 3) | helper 3 s ago |
| 21:29:29 | `networks-v379` (match 4: reached) | helper 4 s ago; 62 C, same |

**The routine job was not disturbed.** The long run's part cjnn is `done`, ok, 40 steps (ppicell, flock, robots, tutorial), taken
0.6 s after it was asked and ended after 307.7 s, that is at about 21:28:25: the headset came to v379 about two seconds later.
Its step 31 says it itself: *tutorial ... stale shell: runs networks-v378, the site serves networks-v379*, and every step is
ok. So the page took v379 only after the job had ended, and reloaded; what the 21:27 to 21:28 rows without a phase were (the job's last minute, a page already swapping) is not shown by the rows themselves. Nothing was cancelled. Settings before it were the usual
ones (fps false, hz 90, auto true, occl depth, free true, subs false). The care lines never changed through the update: page in
front at every look, proximity held, 62 C. The row's `wake held` at the first v379 look is the page's `enter` phase.

**2. The short run posted by itself, once.** Six parts, `why: update: shell 379`, asked 21:28:47 to 21:28:50, within 20 s of the
first v379 row; part 1 taken 2.9 s later, part 6 taken 337 s later; the last ended at about 21:35:40. At 21:36 the job list
held exactly those six `from auto` jobs for v379 and nothing queued or running. Jobs (prefix `20261217-`): 212847-9x0u, 212848-wtta,
212848-mjp9, 212849-qpp0, 212849-qepx, 212850-dyw6 (all done, every step ok); v378's: 204010-2dkd, 204011-zr8z, 204011-d5q1,
204012-xvf1, 204012-abcb, 204013-v63b (part 95). Settings before each job were the same as part 95's. 24 measured steps, about
600 frames each. Mean ms / 95th percentile ms / missed frames in 5 s:

| step (story) | v378 mean | v379 mean | d | v378 p95 | v379 p95 | d | v378 missed | v379 missed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| airports | 8.35 | 8.33 | -0.02 | 9.09 | 9.26 | +0.17 | 2 | 0 |
| lbi | 8.33 | 8.35 | +0.02 | 8.95 | 8.88 | -0.07 | 0 | 1 |
| nmd | 8.33 | 8.45 | +0.12 | 8.99 | 9.09 | +0.10 | 0 | 9 |
| endo | 8.37 | 8.42 | +0.05 | 9.08 | 8.96 | -0.12 | 2 | 6 |
| pet | 8.33 | 8.33 | +0.00 | 9.12 | 9.03 | -0.09 | 0 | 0 |
| micro | 8.33 | 8.33 | +0.00 | 9.04 | 9 | -0.04 | 0 | 0 |
| ovary | 8.33 | 8.33 | +0.00 | 8.91 | 8.88 | -0.03 | 0 | 0 |
| qubits | 8.33 | 8.33 | +0.00 | 8.96 | 9 | +0.04 | 0 | 1 |
| mutation | 8.39 | 8.33 | -0.06 | 8.99 | 8.89 | -0.10 | 5 | 0 |
| topo | 8.35 | 8.33 | -0.02 | 9.04 | 9.07 | +0.03 | 2 | 0 |
| pass | 8.37 | 8.33 | -0.04 | 9.35 | 9.27 | -0.08 | 3 | 0 |
| soil | 8.33 | 8.33 | +0.00 | 8.87 | 8.9 | +0.03 | 0 | 0 |
| cdk5 | 8.35 | 8.35 | +0.00 | 8.94 | 8.95 | +0.01 | 1 | 1 |
| exposome | 8.39 | 8.39 | +0.00 | 9.05 | 9.01 | -0.04 | 5 | 5 |
| proteins | 8.49 | 8.33 | -0.16 | 9.05 | 8.9 | -0.15 | 12 | 0 |
| spatial | 8.33 | 8.37 | +0.04 | 8.99 | 9.1 | +0.11 | 0 | 4 |
| ppicell | 8.35 | 8.34 | -0.01 | 8.98 | 8.99 | +0.01 | 1 | 1 |
| flock | 8.4 | 8.33 | -0.07 | 9.22 | 9.23 | +0.01 | 4 | 0 |
| robots | 8.34 | 8.33 | -0.01 | 8.96 | 9.07 | +0.11 | 0 | 0 |
| tutorial | 8.37 | 8.33 | -0.04 | 9.09 | 9.05 | -0.04 | 3 | 0 |
| crowds | 8.33 | 8.33 | +0.00 | 9.08 | 9.05 | -0.03 | 0 | 0 |
| zoom | 8.36 | 8.33 | -0.03 | 9.15 | 9.1 | -0.05 | 2 | 0 |
| dive | 8.34 | 8.33 | -0.01 | 9.02 | 8.85 | -0.17 | 0 | 0 |
| studio | 8.43 | 8.43 | +0.00 | 10.23 | 9.71 | -0.52 | 9 | 9 |

Over the 24 steps the mean of the means is 8.359 ms (v378) and 8.349 (v379); the 95th percentile 9.090 and 9.052 ms; the missed
frames 51 and 37 in all. The steps differ by 0.029 ms on average in the mean and 0.090 ms in the 95th percentile (part 95: 0.031
and 0.096); the 95th percentile is higher in 10 steps and lower in 14.

**Against the largest spread of part 91** (0.11 ms in the mean, 0.85 ms in the 95th percentile): two steps are beyond it in the
mean, none in the 95th percentile.

- **nmd**: mean 8.45 against 8.33 (+0.12), 95th percentile 9.09 (+0.10), 9 missed frames against 0, **worst frame 39.65 ms**
  against 10.01. One stall in the 5 s, level elsewhere: the one-off hitch the other stories also showed before (nmd 37 ms at
  v377), not a steady change. Likewise endo: 6 missed, worst 34.21 ms (18.77 before), mean +0.05.
- **proteins**: mean 8.33 against 8.49 (-0.16), 95th percentile 8.90 (9.05), **0 missed frames against 12, worst frame 10.10
  ms against 67.91**. The step that held a single 67.9 ms frame at v378 is back to normal: it was a one-off, as part 95 said.
- 95th percentile, the largest: **studio -0.52** (below), dive -0.17, airports +0.17, proteins -0.15, mutation -0.10, spatial
  +0.11, robots +0.11. Nothing near 0.85.
- **The studio's scene step**: 9.71 ms in the 95th percentile (10.23 at v378, 10.41 at v377, 10.57 at v376), mean 8.43 (8.43),
  missed frames 9 (9), worst frame 15.56 ms (16.91). Lower than any of the last three runs, though it is still the step with the
  highest 95th percentile (about 0.7 ms above the explore steps); one 5 s sample does not call it a fault or a repair.

So the short run says what was expected: moving the notebook's file cost no frame time.

**3. The notebook on the real headset** (job 20261217-213638-fpo7: `node tools/bench/bench.mjs script
/tmp/claude-0/s/554467395500/scratchpad/v379-q3x/notebook.js --hs q3x --need any --limit 60 --with asis --view asis --json`;
read-only: it reads lists, states and resource timing, calls `HOST.mods.load('notes')` and `HOST.extras.tool('notes')` (which
resolve at once), and fetches two addresses for their status; no setting, storage, recording or note). The page: the studio page
in AR, bench mode, `networks-v379`, 21:36 UTC, developer mode on (`HOST.dev.on()` true).

| what | expected | seen |
|---|---|---|
| `HOST.extras.list()` keys | notebook, ships | `["notebook","ships"]` |
| the notebook's entry | listed, `dev` true, not refused | key `notebook`, title "Developer notebook", **`dev` true, `refused` false**, `global` "notes", `link` "notes", `needs` not in the listed entry (the extra.json file says 377), entry `notes.js` |
| its fingerprint | the index's | **`d2c7025589812cea`**; files: `extra.json` e670eb2977bfff4d, **`notes.js` 233e525c6b22a6df** |
| `HOST.extras.loaded()` | notebook (and ships) | `["notebook","ships"]`: loaded |
| `HOST.extras.fps()` | both | `{"notebook":"d2c7025589812cea","ships":"92e3269b78495212"}`, the same again at the end |
| `typeof HOST.notes` | object | `object`, **27 members**: link, grab, state, can, hold, pin, start, stop, frame, context, outbox, flush, running, run, runState, runSwitch, runSig, runEvent, roomLine, runRows, runCols, runTest, roomRun, view, test, replay, checks (the object the file's own `return {...}` gives: the notebook) |
| `HOST.notesLink` | the link handed to it | `object`: relayFind, relaySaw, notice, sfx, log, name, room, pinHit, fps, pulse |
| `HOST.mods.loaded()` | no `notes` any more | `["occlusion","perfRun","bench","engine","globeLand","takes","ik","bodies"]`: the notebook is not in the loader's own list |
| `await HOST.mods.load('notes') === HOST.notes` | true, no new fetch | **true**, 0 ms |
| `await HOST.extras.tool('notes') === HOST.notes` | true | **true** |
| resource entries holding `notes.js` | one, under the app root, in `extras/notebook/`, with `?v=` | **one**: `https://stories.lab.lbi-netmed.com/extras/notebook/notes.js?v=233e525c6b22a6df`, type `fetch`, **transfer size 0 (the cache answered)**, encoded body 102832 bytes (the file's size on disk, 102832), started 518 ms into the page, 54 ms. The buffer held 250 entries, not full; the same single entry after the two fetches below |
| `HOST.extras.url('notebook','notes.js')` | that address | equal to the entry's URL |
| a root `notes.js` entry | none | **none** |
| fetch of `HOST.appRoot()+'notes.js'` (old address, `no-store`) | 404 | **404** |
| fetch of the new address (HEAD) | 200 | **200** (`content-length` 33923: the compressed length the server sends) |
| `HOST.notes.state()` | idle | `rec` false, pins 0, outbox 0, sent 0, `mic` off, `asking` false, `voice` "" |
| `HOST.notes.running()`, `runState()` | see 4 | **false**; `on` false, `auto` false, `want` false, `id` "", rows 0, `err` "", `ended` null |

So the notebook came through the slot as designed: listed as a developer tool, loaded, the same object by both ways in, one fetch
of the new address answered from the cache (the page had it from earlier in this load), nothing asked for the old address, and
the server answers 404 there.

**4. The automatic run log.** `node tools/notes/notes.mjs list --all` lists logs by id (the start time), duration, rows, kind
(`headset`), the story last shown, and `auto`; it names neither the headset nor the release. For 17 December it lists, besides
the many finished two-hour logs of the day (60 s to 121 min, the last finished one 20261217-182618-3k4a), three that are
**not ended**: 20261217-200124-b53u (95:41 and growing at 21:37), 20261217-200402-0h3h (93:08) and 20261217-202619-1ae4 (70:48),
all `auto`, all ending on "studio". **None starts after 21:24 UTC**, checked at about 21:30, 21:37 and 21:38 (the short run had been over since about 21:36). Whether any of the three is q3x's cannot be told from the list. What the headset says itself
is that **its page has no run log running** (`running()` false, `want` false, 0 rows): this is the rule of `tools/notes/SPEC.md`,
"Recorded by itself": a run by itself is never recorded while the headset bench is on, and this page is in bench mode, so
the arrival of v379 starts none here; the notebook's own run log did not start by itself on v379's page, and the list shows none
that began on v379. What the list shows is the logs of the other devices. Nothing was pulled or changed.

**Chart.** `/tmp/claude-0/s/554467395500/scratchpad/v379-q3x/charts/short-run-part1.png` (airports, lbi, nmd and endo of the
first part, v378 beside v379: the mean, the 95th percentile, the worst frame and the missed frames a step).

**Not tested.** Nothing only a worn headset can show: a note spoken (the recording, its microphone question, the two
pictures), pins, the menu's Notes page, B or Y held for 0.45 s, the run log's own start and stop by hand (the read-out of
`Record a run`), sound and voices (unheard). No offline copy: an installed copy takes a developer tool's file at its first ask
(`extras/README.md`), not tried. q3u, q2s and q2c were not used. The root file's 404 was read for status only.

**Verdict.** v379 came to q3x by itself, 3 min 53 s after the push, waiting for the routine long run's part (cjnn) to finish
all 40 steps first (about 21:28:25) and then reloading, with the bench page in front and nothing sent; the short run was
posted at once, once. It is v378's: no step beyond part 91's spread in the 95th percentile (largest studio -0.52, an
improvement: 9.71 ms), two in the mean (nmd +0.12 with one 39.65 ms frame, proteins -0.16), proteins back to 0 missed frames
and a 10.1 ms worst frame. The notebook in its own folder reads as designed on the real Quest 3: listed, `dev`, loaded,
fingerprint d2c7025589812cea, `HOST.notes` the notebook's 27 members and the same object by `mods.load` and `extras.tool`,
one fetch of `extras/notebook/notes.js?v=...` from the cache, the old root address 404, and no run log running on the bench
page (by the spec's rule).

## 95. v378 on q3x: the headset came to the release by itself, the short run, and the settings table read on the real headset (networks-v378, q3x, plan row MR)

**Why.** v378 (pushed 17 December 20:37:10 UTC) declares each of the shell's 47 headset settings once, in a table (`HOST.settings`:
storage key, default, kind, scope; `shell.md`, "Settings (HOST.settings)"). Storage keys and stored words are unchanged, values
stay in their owners' memory, every getter and setter keeps its name; the room's reset reaches more than before (not measured:
it needs a room). The risk: a wrong word or default would quietly reset a choice on every installed headset. No per-frame code
changed, so frame times should not move. Two questions beside that: v377 did **not** come by itself (part 94), so how does
v378 come, the first update handled by v377's own code (`HOST.appRoot()` is now where live updates read the version from); and
what does the table say on a real Quest 3.

**When and what ran.** q3x only (every job `--hs q3x`), 17 December UTC, 20:37 to 20:50. Nothing was sent to the headset
between the push and the arrival: no open, no reload, no wake, no setting changed.

**1. How the release arrived: by itself, about 2 min 40 s after the push.** From the push every 20 s: `status` (exit 0
every time but once), q3x's row, the adb helper's line and its fleet care line, in `/tmp/claude-0/s/554467395500/scratchpad/v378-q3x/timeline.txt`.

| UTC | q3x's row | helper, care line |
|---|---|---|
| 20:37:10 | the push of v378 | |
| 20:37:47 | seen 4 s, idle, why -, AR, story cdk5, `networks-v377`, wake none, job - | helper 1 s ago; 61 C, CPU/GPU 63 C (thermal 0), Wi-Fi -57 dBm, **bench page in front, proximity held** |
| 20:38:07 | seen 4 s, `networks-v377` | helper 2 s ago; same care line |
| 20:38:28 | seen 0 s, `networks-v377`, last row of v377 | helper 2 s ago; same |
| about 20:38:48 | the next `status` call **hung for 60 s and was cut by its `timeout`** (exit 124); no row | |
| 20:40:09 | seen 19 s, idle, why -, **`networks-v378`**, r187 (0 repairs), wake none, job - (the first match) | helper **58 s ago** (the only slow one); 62 C, CPU/GPU 64 C, page in front, proximity held |
| 20:40:30 | seen 5 s, `networks-v378`, job 20261217-204010-2dkd (the short run's first part, posted at 20:40:10) | helper 1 s ago; 64 C, CPU/GPU 66 C |
| 20:40:50 | seen 3 s, `networks-v378` (match 3) | helper 5 s ago; same |
| 20:41:11 | seen 2 s, `networks-v378` (match 4: reached) | helper 0 s ago; same |

So the page asked on `networks-v377` until 20:38:28 and on `networks-v378` from about 20:39:50 (seen 19 s at 20:40:09): it
**updated itself within 2 min 40 s of the push, with nothing sent from here**, and the bench page was in front at every look
(the helper never said another app; proximity held; temperature 61 to 64 C, thermal 0; Wi-Fi -57 dBm). It is the case of
v375 and v376 ("three to four minutes"), not of v377. The one odd thing is the gap in the window of the update itself: a
`status` call that took over a minute (the relay busy, or the page and helper reloading) and the helper's line 58 s old at the
first v378 row; both were over by 20:40:30. Why v377 stopped asking at 20:05 is still not explained by this. Matches of `| networks-v378 |`: 20:40:09, 20:40:30, 20:40:50, 20:41:11 (four in a row).

**2. The short run posted by itself (and once).** Six parts, `why: update: shell 378`, asked 20:40:10 to 20:40:13, within
a second of the page's first v378 row; part 1 taken 3.4 s later, the last (6 of 6) 338 s later, the run ended by about 20:47.
At 20:47:32 the job list held exactly those six `from auto` jobs for v378 and nothing queued or running (the long run said
*dev after shell 378, not begun*). Jobs (prefix `20261217-`): 204010-2dkd, 204011-zr8z, 204011-d5q1, 204012-xvf1, 204012-abcb,
204013-v63b. Every job done, every step ok; settings before each: fps false, hz 90, auto true, rateStep first, sharp layer,
walk false, scale auto, fov auto, body false, occl depth, bodies true, labels face, cards fixed, free true, subs false,
occlSmooth true (the same as part 94's). 24 measured steps, about 600 frames each, against v377's run (part 94: 201703-xtg0,
201704-jpxx, 201705-e4du, 201705-w6p6, 201706-p2v9, 201706-6su9). Mean ms / 95th percentile ms / missed frames in 5 s:

| step (story) | v377 mean | v378 mean | d | v377 p95 | v378 p95 | d | v377 missed | v378 missed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| airports | 8.34 | 8.35 | +0.01 | 9.02 | 9.09 | +0.07 | 0 | 2 |
| lbi | 8.33 | 8.33 | +0.00 | 8.89 | 8.95 | +0.06 | 0 | 0 |
| nmd | 8.42 | 8.33 | -0.09 | 9 | 8.99 | -0.01 | 6 | 0 |
| endo | 8.39 | 8.37 | -0.02 | 8.95 | 9.08 | +0.13 | 4 | 2 |
| pet | 8.33 | 8.33 | +0.00 | 9.09 | 9.12 | +0.03 | 0 | 0 |
| micro | 8.33 | 8.33 | +0.00 | 9.02 | 9.04 | +0.02 | 0 | 0 |
| ovary | 8.33 | 8.33 | +0.00 | 8.85 | 8.91 | +0.06 | 0 | 0 |
| qubits | 8.33 | 8.33 | +0.00 | 9.02 | 8.96 | -0.06 | 1 | 0 |
| mutation | 8.33 | 8.39 | +0.06 | 9 | 8.99 | -0.01 | 0 | 5 |
| topo | 8.33 | 8.35 | +0.02 | 8.95 | 9.04 | +0.09 | 0 | 2 |
| pass | 8.33 | 8.37 | +0.04 | 9.21 | 9.35 | +0.14 | 0 | 3 |
| soil | 8.33 | 8.33 | +0.00 | 8.96 | 8.87 | -0.09 | 0 | 0 |
| cdk5 | 8.39 | 8.35 | -0.04 | 9.35 | 8.94 | -0.41 | 4 | 1 |
| exposome | 8.33 | 8.39 | +0.06 | 8.96 | 9.05 | +0.09 | 0 | 5 |
| proteins | 8.33 | 8.49 | +0.16 | 8.86 | 9.05 | +0.19 | 0 | 12 |
| spatial | 8.33 | 8.33 | +0.00 | 9 | 8.99 | -0.01 | 0 | 0 |
| ppicell | 8.42 | 8.35 | -0.07 | 9.14 | 8.98 | -0.16 | 5 | 1 |
| flock | 8.33 | 8.4 | +0.07 | 9.07 | 9.22 | +0.15 | 0 | 4 |
| robots | 8.33 | 8.34 | +0.01 | 9.02 | 8.96 | -0.06 | 0 | 0 |
| tutorial | 8.34 | 8.37 | +0.03 | 9.07 | 9.09 | +0.02 | 0 | 3 |
| crowds | 8.33 | 8.33 | +0.00 | 9.03 | 9.08 | +0.05 | 0 | 0 |
| zoom | 8.36 | 8.36 | +0.00 | 9.22 | 9.15 | -0.07 | 2 | 2 |
| dive | 8.33 | 8.34 | +0.01 | 8.87 | 9.02 | +0.15 | 0 | 0 |
| studio | 8.48 | 8.43 | -0.05 | 10.41 | 10.23 | -0.18 | 14 | 9 |

Over the 24 steps the mean of the means is 8.351 ms (v377) and 8.359 (v378); the 95th percentile 9.082 and 9.090 ms; the
missed frames 36 and 51 in all. The steps differ by 0.031 ms on average in the mean and 0.096 ms in the 95th percentile (part
94: 0.028 and 0.130); the 95th percentile is higher in 14 steps and lower in 10.

**Against the largest spread of part 91** (0.11 ms in the mean, 0.85 ms in the 95th percentile): one step is beyond it, and
only in the mean; none in the 95th percentile.

- **proteins**: mean 8.49 against 8.33 (+0.16), 95th percentile 9.05 against 8.86 (+0.19), 12 missed frames against 0, 592
  frames instead of 600, **worst frame 67.91 ms** against 9.23 ms. One stall of 67.9 ms in the 5 s (the table's stall column
  says 67.9, so a single frame), 8.2 ms over the rest: a one-off hitch of the kind the other stories also show (nmd 37 ms and
  endo 36 ms at v377, mutation, exposome, flock and pass 3 to 5 missed frames now), not a steady change; the frame
  budget is 8.33 ms and the 95th percentile (9.05) is level with its neighbours. To look at again at the next release, not a finding.
- Mean beyond 0.07 otherwise: nmd -0.09 (v377 had 6 missed, now 0), ppicell -0.07 (5 missed, now 1), flock +0.07 (4 missed).
  All inside the spread.
- 95th percentile, the largest: **cdk5 -0.41** (9.35 at v377, now 8.94; 4 missed frames now 1; the step that was the one to look
  at has gone back to level with its neighbours, so v377's +0.31 was noise), proteins +0.19, ppicell -0.16, flock +0.15, dive
  +0.15, pass +0.14, endo +0.13. Nothing near 0.85.
- **The studio's scene step** (to watch since v376): 10.23 ms in the 95th percentile (10.41 at v377, 10.57 at v376, 9.88 at v375),
  mean 8.43 (8.48), missed frames 9 (14), worst frame 16.91 ms (15.67). It is the same as before or a little lower: not higher
  again. It stays the step with the highest 95th percentile (about 1.2 ms above the explore steps); one 5 s sample does not
  call it a fault.

So the short run says what was expected: a table of settings cost no frame time.

**3. The settings table on the real headset** (job 20261217-204902-7r60, sent as `node tools/bench/bench.mjs script
/tmp/claude-0/s/554467395500/scratchpad/settings-table/q3x-settings.js --hs q3x --need any --limit 60 --with asis --view asis
--json`: `asis` so that the headset's own stored settings were read, not borrowed ones; the builder's script, which is read-only
except that it sets and puts back hz, fps and automatic quality). The page's session: AR, bench mode, `networks-v378`, Quest 3,
OculusBrowser 158, not in a room (`inRoom` false). The script's `version` read null (the script's own `HOST.version` field; the
table itself was there, since the script gave 47 rows).

| what | expected | seen |
|---|---|---|
| rows (`HOST.settings.list()`) | 47 | **47** |
| `disagree` | empty | **`["voice"]`**, a script artefact (below), no other key |
| device defaults on a Quest | sharp text `layer`, its size `half`, 90 Hz | `layer`, `half`, 90 |
| hz move (set 72, read back, put back) | ok, word before = word after | ok: before 90 (stored word none), mid 72 (word "72", old getter 72), back 90, word none again |
| fps move | ok | ok: before false (none), mid true (word "on", old getter true), back false, none again |
| automatic quality move | ok | ok: before true (none), mid false (word "off", old getter false), back true, none again |
| skip list of the reset | `[xrAnchor, threeRev]` | `["xrAnchor","threeRev"]` |
| reset rows (`defaultsList`) | 20 | **20** |

All three moves took their word, were seen by the old getter too, and restored it: raw1 equal to raw0 (none, none) for each,
so nothing was left written and nothing needs putting back.

**`voice` in `disagree`: a script artefact, not a changed choice.** The script compares the table's `voice` row with the old
getter `HOST.xr.voice()`. In a headset session `voice()` answers the headset's own narration, `own.xvoice` (the menu's row,
`xrNarration`, default off), not the page's `narrationOn` that the `voice` row is (default on); the builder's headless trial ran
on a page, where `voice()` is `narrationOn`. The two rows are both as they should be: `voice` (`narrationOn`) value true =
default, stored word none, and the table's reading of the stored word true; `xvoice` (`xrNarration`) false = default, stored word
none, and `HOST.xr.voice()` in the session false, equal to it. So every row's reading of its own stored word agrees with what
the owner holds; only the script's pairing of `voice` with `xr.voice()` differs in an XR session, and the script should pair
`xvoice` with it there.

**This headset's own choices (a stored word that is not the default).** Of the 47 rows, 44 had no stored word (the headset
runs the defaults: 90 Hz, automatic quality on, frame-rate read-out off, sharp text `layer` and `half`, labels face, cards
fixed, free moving on, subtitles off, walking off, smooth turning, occlusion depth with smooth edges, sound effects on,
volume 0.75, narration page on, headset narration off, bodies on, my body off, menu sharing off, focus off, three.js none
chosen (r187)). Three had a word:

| key | stored word | the table reads | default | |
|---|---|---|---|---|
| `devMode` (`dev`) | `on` | true | false | **this headset's choice**: developer mode on |
| `xrAnchor` (`anchor`) | `0` | false | false | the word written, the same as the default |
| `storyRepeat` (`repeat`) | `off` | `off` | `off` | the word written, the same as the default |

All three survived the update: the status rows and every job's "settings before" line say 90 Hz and automatic quality on
(both default, no word), the same as at parts 93 and 94; developer mode on is consistent with the shell modules those parts
saw loaded on this headset (bench, takes, ik, bodies), though no earlier job printed `devMode` itself, so "survived" for that
one rests on the shell's behaviour, not on a before and after reading. The rate step (`first`), sharp text, walk, scale, fov, body, occlusion, bodies, labels, cards, free and
subtitles in the jobs' lines are the same as part 94's.

**Chart.** `/tmp/claude-0/s/554467395500/scratchpad/v378-q3x/charts/short-run-part1.png` (airports, lbi, nmd and endo of the
first part, v377 beside v378: the mean, the 95th percentile, the worst frame and the missed frames a step).

**Not tested.** Nothing only a worn headset or a room of devices can show: the room's reset and its new reach (the 20 reset
rows and the skip list were counted, not used; `inRoom` false), the focus mode on a phone, sound and voices (unheard), a
choice made with the controllers or the menu, the hz and quality changes seen by eye. No stored word was changed beyond the
three put-backs. q3u, q2s and q2c were not used. The shell's own page (not a story) was not measured for frame time beyond
the short run.

**Verdict.** v378 came to q3x by itself, 2 min 40 s after the push, with the bench page in front throughout and nothing sent
(one hung `status` call and one slow helper line in the update's own window); the headset posted its short run at once, once.
The short run is v377's: no step beyond part 91's spread in the 95th percentile (largest cdk5 -0.41, a step that returned to
level), one step in the mean (proteins +0.16, a single 67.9 ms frame, to look at again), the studio's scene step at 10.23 ms,
level with before. The settings table read as it should on a real Quest 3: 47 rows, the device defaults right, 20 reset rows,
the skip list right, every stored word read back as the owners hold it, the three moves restoring their words exactly, and this
headset's own choice (developer mode on) kept. The one `disagree` entry is the script pairing `voice` with the headset's own
narration getter.

## 94. v377 on q3x: the short run posted by itself, the extras fetched from the app's root, and `building()` seen true (networks-v377, q3x, plan row MR)

**Why.** v377 (pushed 17 December 20:04 UTC) gives the extras' slot (`HOST.extras`; the spaceships are the one extra) a second
kind, a developer tool (`dev: true`), which is never started at a headset session; every extra and the extras' index are now
fetched from the app's one root (`HOST.appRoot()`); and the bench's own signature of a release (`benchSig` in `bench.js`) now
carries the extras' fingerprints (the shell id, then ` x<fingerprint>`), so that the headset's automatic plan after an update
also fires when only an extra's folder changes. No per-frame code changed, so frame times should not move. Part 93 left one
thing open: nobody had seen `info.building()` answer true on a headset.

**When and what ran.** q3x only (every job `--hs q3x`), 17 December UTC, 20:05 to 20:35. **The headset did not come to v377 by
itself.** Its page stopped asking at about 20:05 (the adb helper's care line said the bench page was *not in front: another
app*; status said *No headset seen in the last ten minutes* at 20:16). Following `docs/agents/bench.md` ("After a push") I
sent `send open --to adb --hs q3x` once (job 201641-5czr, 20:16:41: the helper reloaded the open page on the bench address);
the page came back at 20:16:46 on `networks-v377`, and the status row matched `| networks-v377 |` four times in a row from
20:16:46 to 20:17:48 (r187, 0 repairs, 83+ % battery). So when v377 "reached" the headset is 20:16:46, and the reload was
caused by that one open, not by the headset's own update check. Nothing else was woken or reloaded, no job cancelled, no
setting or storage changed, q3u, q2s and q2c left alone. Job ids (prefix `20261217-`):

| Job | What | Ran (UTC) |
|---|---|---|
| 201641-5czr | `send open --to adb` (one reload of the bench page, as bench.md says after ten minutes unseen) | 20:16 |
| 201703-xtg0, 201704-jpxx, 201705-e4du, 201705-w6p6, 201706-p2v9, 201706-6su9 | the headset's own short run, v377 (`from auto`, 6 parts, 24 measured steps, `why: update: shell 377`) | 20:17 to 20:24 |
| 202841-tqbn | script: the extras' slot read (`extras.js`) | 20:28 |
| 202856-yf5a | script: `building()` per XR frame, endo (`building3.js`) | 20:29 |
| 202942-xr4w | script: the same, drawlab | 20:29 |
| 203025-32sl | script: the same, micro | 20:30 |
| 203105-mq08 | script: the same, ovary | 20:31 |
| 203148-ip3w | script: the same, cdk5 (a story that gave no true frame) | 20:32 |

Every job ended done, every step ok; every page said `networks-v377` (served `networks-v377`), three.js r187. Scripts went
through `bench.mjs script ... --with asis --view asis`.

**1. The short run posted by itself (and once).** Six parts, `why: update: shell 377`, asked 20:17:03 to 20:17:06, 22 s after
the page came back; part 1 was taken 3.0 s later, the last (6 of 6) 338 s later (it queued behind the others), and the run
ended about 20:24. Ten minutes after its end (20:35) the job list held exactly those six `from auto` jobs for v377 and no
second posting; the long run said *dev after shell 377, not begun, waits 14 more min of quiet* (a measuring job of ours goes
before its parts). So the headset posted its own short run for v377, once. **What this does not prove:** the reload went
from v376 to v377, so the shell id changed anyway; the new signature's `x<fingerprint>` part was not tried alone (that needs
a push that changes only an extra's folder), and the page came back by an adb open, not by itself. The signature changing
its form did not cause a double posting.

The v376 short run it is read against: jobs 194424-u72y, 194424-mpny, 194425-ugqf, 194425-ccgh, 194426-w77e, 194426-okxt (part
93). Mean ms / 95th percentile ms / missed frames in 5 s; one explore step of each story, the studio's one a scene step;
about 600 frames a step:

| step (story) | v376 mean | v377 mean | d | v376 p95 | v377 p95 | d | v376 missed | v377 missed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| airports | 8.46 | 8.34 | -0.12 | 9.15 | 9.02 | -0.13 | 9 | 0 |
| lbi | 8.33 | 8.33 | +0.00 | 8.99 | 8.89 | -0.10 | 0 | 0 |
| nmd | 8.36 | 8.42 | +0.06 | 9.1 | 9 | -0.10 | 2 | 6 |
| endo | 8.39 | 8.39 | +0.00 | 9.19 | 8.95 | -0.24 | 8 | 4 |
| pet | 8.33 | 8.33 | +0.00 | 9.14 | 9.09 | -0.05 | 0 | 0 |
| micro | 8.35 | 8.33 | -0.02 | 9.16 | 9.02 | -0.14 | 1 | 0 |
| ovary | 8.38 | 8.33 | -0.05 | 9.19 | 8.85 | -0.34 | 3 | 0 |
| qubits | 8.33 | 8.33 | +0.00 | 8.98 | 9.02 | +0.04 | 0 | 1 |
| mutation | 8.33 | 8.33 | +0.00 | 8.93 | 9 | +0.07 | 0 | 0 |
| topo | 8.33 | 8.33 | +0.00 | 9.09 | 8.95 | -0.14 | 0 | 0 |
| pass | 8.35 | 8.33 | -0.02 | 9.31 | 9.21 | -0.10 | 1 | 0 |
| soil | 8.33 | 8.33 | +0.00 | 8.98 | 8.96 | -0.02 | 0 | 0 |
| cdk5 | 8.33 | 8.39 | +0.06 | 9.04 | 9.35 | +0.31 | 0 | 4 |
| exposome | 8.4 | 8.33 | -0.07 | 9.09 | 8.96 | -0.13 | 6 | 0 |
| proteins | 8.43 | 8.33 | -0.10 | 9.09 | 8.86 | -0.23 | 8 | 0 |
| spatial | 8.33 | 8.33 | +0.00 | 9.04 | 9 | -0.04 | 0 | 0 |
| ppicell | 8.33 | 8.42 | +0.09 | 8.96 | 9.14 | +0.18 | 0 | 5 |
| flock | 8.34 | 8.33 | -0.01 | 9.25 | 9.07 | -0.18 | 0 | 0 |
| robots | 8.33 | 8.33 | +0.00 | 9.02 | 9.02 | +0.00 | 0 | 0 |
| tutorial | 8.33 | 8.34 | +0.01 | 9.24 | 9.07 | -0.17 | 0 | 0 |
| crowds | 8.33 | 8.33 | +0.00 | 8.95 | 9.03 | +0.08 | 0 | 0 |
| zoom | 8.39 | 8.36 | -0.03 | 9.35 | 9.22 | -0.13 | 4 | 2 |
| dive | 8.33 | 8.33 | +0.00 | 8.92 | 8.87 | -0.05 | 0 | 0 |
| studio | 8.5 | 8.48 | -0.02 | 10.57 | 10.41 | -0.16 | 15 | 14 |

Over the 24 steps the mean of the means is 8.360 ms (v376) and 8.351 (v377); the 95th percentile 9.155 and 9.082 ms; the
missed frames 57 and 36 in all. The steps differ by 0.028 ms on average in the mean (signed -0.009) and 0.130 ms in the 95th
percentile (signed -0.073).

**Against the largest spread of part 91** (0.11 ms in the mean, 0.85 ms in the 95th percentile): one step is a hair beyond it
in the mean, none in the 95th percentile.

- Mean beyond 0.11: airports -0.12 (faster; v376's airports step had a 42 ms frame and 9 missed frames, this one 0 missed).
  Next: proteins -0.10 (v376 had 8 missed frames, this 0), ppicell +0.09 (5 missed, a few slow frames), exposome -0.07, nmd
  +0.06, cdk5 +0.06 (4 missed). All inside the spread, in both directions.
- 95th percentile, the largest: ovary -0.34, cdk5 +0.31 (the only one clearly worse, 9.35 ms against 9.04; 4 missed frames
  against 0), endo -0.24, proteins -0.23, ppicell +0.18, flock -0.18, tutorial -0.17, studio -0.16. Eighteen of 24 are lower, five
  higher, one level; nothing near 0.85.
- **The studio's scene step**, the one to watch since v376 (+0.69 ms in the 95th percentile against v375): 10.41 ms now, against
  10.57 at v376 and 9.88 at v375; mean 8.48 (8.50, 8.43); missed frames 14 (15, 10); worst frame 15.67 ms (15.8, 69.9). So it
  is **the same as v376, not higher again** and not back to v375's level (+0.53 against v375, still inside the spread). The
  studio's scene step stays the step with the highest 95th percentile (about 1.4 ms above the explore steps) and the most
  missed frames in every run so far; one 5 s sample does not call it a fault.

So the short run says what was expected: nothing in the frame time moved because of developer tools, the app's root or the
signature. The chart: below.

**2. The extras on the real headset** (job 202841-tqbn, a read-only script in the headset session the bench page has: the
studio's explore page, an AR session, bench mode; no setting or storage changed, no ship started; 0.8 s). `HOST.appRoot()`
`https://stories.lab.lbi-netmed.com/`, `HOST.appGen` 0:

| call | answer |
|---|---|
| `HOST.extras.api`, `state()` | api 1; `read` true, `fail` false; `list` `["ships"]`; `loaded` `["ships"]`; `holder` ''; `said` and `gone` empty |
| `list()` | one extra: `ships` "Spaceships", `dev` false, not refused, `controls` `["stick2","a"]`, `room` true, fingerprint `92e3269b78495212` (files `extra.json` 2ee39b69..., `ships.js` ba5ca29b..., `sounds.js` 668f1d3b...) |
| `loaded()`, `get('ships')` | `["ships"]`; the ships' api object is there (`start`, `stop`, `running`, `frame`, `claims`, `out`, `launch`, ... 35 members) |
| `owner('stick2')`, `owner('a')` | `ships` and `ships`: it holds the right stick's double click and A |
| `holder()`, `running()` | '' and '': nothing holds the controllers, the ship is not flying (the same after the calls) |
| `fps()` | `{"ships":"92e3269b78495212"}`, an object of fingerprints by key (not a string; its value is the extra's own `fp`, the one the bench's plans now compare) |
| `url('ships', 'extra.json')` | `https://stories.lab.lbi-netmed.com/extras/ships/extra.json?v=2ee39b697ab177d4`: under `HOST.appRoot()`, `?v=` the file's fingerprint |
| resource timing (the page's buffer was full at 250, but these entries were there) | `extras/index.json` (fetch, transfer 0, 1,005 bytes), `extras/ships/sounds.js?v=668f1d3bad86bb7a` (fetch, transfer 0, 4,718), `extras/ships/ships.js?v=ba5ca29bb1e06bf5` (fetch, transfer 0, 90,031): all from the app's root, each once, answered by the service worker's cache (transfer 0) |
| `tool('ships')` | resolves to `null` at once (the ships are no developer tool: no listed `dev` extra has that global) |
| `tool('nothing-of-that-name')` | resolves to `null`, 0 ms, no throw |
| `HOST.mods.load('nothing-of-that-name')` | resolves to nothing (`null`), 0 ms, no throw; `HOST.mods.failed(name)` false; `HOST.mods.loaded()` unchanged (occlusion, notes, perfRun, bench, engine, globeLand, takes, ik, bodies); no `ships` among the shell's modules |

That is what `extras/README.md` ("Developer tools") and `shell.md` ("Extras") say each call should answer; the one thing to
note is `fps()`, which is an object, not a string. Not tried: a developer tool itself (there is none in the repository yet, so
`tool(name)` has only the null answers to show), and the ship launched (the double click, A, the menu row).

**3. `building()` seen true on the real headset** (jobs 202856-yf5a, 202942-xr4w, 203025-32sl, 203105-mq08, 203148-ip3w;
settings before each: auto true, `rateStep first`, 90 Hz asked, occlusion depth; `--with asis`, view as is; an AR session,
bench mode). Each job (`building3.js`) calls `HOST.start(key)`, waits for the story's object and for `HOST.loading.built()`
(6 to 32 frames), then jumps the story's own clock the way the bench's `seek` does (`HOST.cur.collab.APP`: `A.seek(t)`, or
`A.enterStory(t)` when not in story mode; `t` the chapter's start, `na`, plus 0.05 s; paused), to chapters 1, 2, 3 ... one
after another, every 2.5 s, for 30 s (12 jumps; the chapter list cycles when it is shorter), and reads **once every XR frame**
(`HOST.session.requestAnimationFrame`; 2,667 to 2,677 frames in 30 s, about 89 a second) `HOST.cur.info.building()` beside the
old expression through `HOST.cur.peek("(typeof GL !== 'undefined' && GL.jobPend === true) || (typeof PRIME !== 'undefined' && PRIME.q.length > 0)")`.
Why these stories: `GL.jobPend` and `PRIME.q` belong to the engine, which every built story has, but a seek only makes a set
build between frames where a set has an `idle` (the micro, ovary, cdk5, soil, pass, drawlab sets) or sends models to the card late
(`PRIME.q`: micro's organ models, zoom and dive). endo was the lead's "takes PRIME, engine info" case; drawlab the older,
stop-gap one. All five stories told `info.v` 1 except drawlab (**0**, read through the shell's stop-gap).

| story | job | `info.v` | frames | `info.building()` true | old expression true | disagreed | the jumps with true frames |
|---|---|---|---:|---:|---:|---:|---|
| endo | 202856-yf5a | 1 | 2,672 | 298 | 298 | 0 | chapter 1 (11 frames), chapter 2 (all 222), chapter 3 (65); none from chapter 4 on; last true frame 5.8 s in |
| micro | 203025-32sl | 1 | 2,667 | 728 | 728 | 0 | chapters 1, 2 and 3 (all frames, 217, 223, 223), chapter 4 (65 of 216); none after 8.3 s |
| ovary | 203105-mq08 | 1 | 2,671 | 450 | 450 | 0 | chapters 1 and 2 (all frames, 215, 223), chapter 5 (12 of 223, the second jump to the last chapter); none for chapters 3 and 4 |
| drawlab | 202942-xr4w | **0** | 2,677 | 105 | 105 | 0 | its one chapter: the first jump (105 of 206 frames); the later jumps to the same time built nothing |
| cdk5 | 203148-ip3w | 1 | 2,671 | 0 | 0 | 0 | none in 12 jumps over chapters 1 to 10 (a seek there builds nothing between frames) |

**So `building()` was seen true on a real headset: in endo, micro and ovary (engine, `info.v` 1) and in drawlab (an older story,
`info.v` 0, read through the stop-gap), 1,581 true frames in all, and the two reads agreed in every one of the 13,358 frames
sampled (0 disagreements, 0 errors).** The true frames come in the seconds right after a jump that brings a heavy set into use
(first seen 14 to 34 ms after the jump, i.e. in the next frame or two) and stop within 0.5 to 2.5 s while the sets finish
building; a repeated jump to a chapter already built gives none (endo and micro's second round, ovary's second and third
rounds, all 0). cdk5 gave none: its sets are built by the load. What the numbers do not say: how long a true stretch lasts in
a real session (it is cut by the next jump here), and no automatic-quality step was read beside it (the quality step is a
matter for `rateStep`, not for this job).

**Chart.** `/tmp/claude-0/s/554467395500/scratchpad/v377-q3x/charts/short-run-part1.png` (airports, lbi, nmd and endo of the
first part, v376 beside v377: the mean, the 95th percentile, the worst frame and the missed frames a step).

**Not tested.** Nothing only a worn headset can show: a ship flown (the double click, A, the Spaceship menu row), the goggles,
bodies in a room, the shared room's presence of the extras. A developer tool does not exist yet, so none was loaded or
refused here. The new signature's extras part was not isolated (the push changed the shell id as well; no push changed only an
extra's folder). The page's own update of itself was not seen (an adb open reloaded it). The Quest 2s and q3u were not used.

**Verdict.** v377's short run is v376's: no step beyond part 91's spread in the 95th percentile (largest +0.31, cdk5) and one
hair beyond it in the mean (airports -0.12, faster), the studio's scene step the same as v376 (10.41 against 10.57 ms), so
developer tools, the app's root and the signature cost no frame time. The headset posted its own short run for v377, once, after
the page was brought back by an adb open (the page had stopped asking at 20:05). The extras' slot works from the app's root on
the real headset: the ships are listed, loaded from `extras/ships/...?v=<fingerprint>` through the service worker's cache, own
the right stick and A, are not flying; `tool()` and `HOST.mods.load()` answer `null` for an unknown name and throw nothing.
`info.building()` is true on a real headset after a seek that brings a heavy set into use, in an engine story and an older
one, and always agrees with the old expression.

## 93. v376 on q3x: the short run against v375's, the one loader and `building()` on the real headset (networks-v376, q3x, plan row MR)

**Why.** v376 (pushed 17 December 19:41 UTC) is the one loader: the goggles' flight (`flight.js`), the bodies with their joints
(`ik.js`, then `bodies.js`) and the output page's library (`output.js`) are now entries of `HOST.mods` (names `flight`, `ik`,
`bodies`, `out`), each fetched from the app's root as `<file>?v=<fingerprint>` and run only if it is this release's. No
per-frame code changed, so frame times should not move. Part 92 could not show one thing: its whole-story jobs borrow automatic
quality off, and a desktop builds too fast, so nobody had seen `info.building()` answer true on its own while sets really build.

**When and what ran.** q3x only (every job `--hs q3x`), 17 December UTC, 19:44 to 20:01. The release had reached the headset
when its status row matched `| networks-v376 |` and, after the first match, three more times in a row (r187, 0 repairs, 83+ %
battery; the headset reloaded onto v376 at about 19:44 and posted its own short run, `why: update: shell 376`). That short
run was not cancelled and not duplicated: it is the measurement of step 1 below. Our jobs were one at a time, after it, and
the long run (`dev after shell 376`) had not begun when we finished. Nothing was woken, opened or reloaded from outside; no job
cancelled; no setting or storage changed; q3u, q2s and q2c left alone. Job ids (prefix `20261217-`):

| Job | What | Ran (UTC) |
|---|---|---|
| 194424-u72y, 194424-mpny, 194425-ugqf, 194425-ccgh, 194426-w77e, 194426-okxt | the headset's own short run, v376 (`from auto`, 6 parts, 24 measured steps) | 19:44 to 19:52 |
| 195218-k5bi | script: the loader's own calls (`loader.js`, a read of the page) | 19:52 |
| 195243-h0em | script: the loader's fetch replayed by hand, resource timing (`loader2.js`) | 19:52 |
| 195316-jk55 | script: `building()` first try, airports (sampled by the bench's polled `frames`, about 10 a second; no true seen; kept as a note only) | 19:53 |
| 195417-nzwy | script: `building()` per XR frame, ppicell, first version | 19:54 |
| 195459-6j2m | script: `building()` per XR frame, airports (the result read below) | 19:55 |
| 195542-tkxe | script: `building()` per XR frame, ppicell (the result read below) | 19:55 |
| 195637-cpla | whole airports with automatic quality left on (`--with asis`) | 19:56 to 20:01 |

Every job ended done, every step ok; every page said `networks-v376` (served `networks-v376`) and three.js r187 (0 repairs).
The v375 short run it is read against: jobs 184819-rzjf, 184820-tete, 184821-ma32, 184821-byg5, 184822-q6s4, 184822-16pn,
the headset's own short run after v375 (`update: shell 375`), 18:48 to 18:57, the same plan, the same headset settings before
each job (automatic quality on, 90 Hz asked, occlusion depth). There is no v374 short run to use: the v375 one is the
nearest completed one before it.

**1. The short run, v375 beside v376** (mean ms / 95th percentile ms / missed frames in 5 s; one step of each story's explore
mode, the studio's one a scene step; 599 to 601 frames a step):

| step (story) | v375 mean | v376 mean | d | v375 p95 | v376 p95 | d | v375 missed | v376 missed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| airports | 8.36 | 8.46 | 0.10 | 9.38 | 9.15 | -0.23 | 1 | 9 |
| lbi | 8.33 | 8.33 | 0.00 | 8.87 | 8.99 | 0.12 | 0 | 0 |
| nmd | 8.45 | 8.36 | -0.09 | 9.13 | 9.1 | -0.03 | 7 | 2 |
| endo | 8.42 | 8.39 | -0.03 | 9.05 | 9.19 | 0.14 | 6 | 8 |
| pet | 8.39 | 8.33 | -0.06 | 9.3 | 9.14 | -0.16 | 3 | 0 |
| micro | 8.33 | 8.35 | 0.02 | 9.19 | 9.16 | -0.03 | 0 | 1 |
| ovary | 8.33 | 8.38 | 0.05 | 9.05 | 9.19 | 0.14 | 0 | 3 |
| qubits | 8.33 | 8.33 | 0.00 | 9.03 | 8.98 | -0.05 | 0 | 0 |
| mutation | 8.33 | 8.33 | 0.00 | 8.91 | 8.93 | 0.02 | 0 | 0 |
| topo | 8.37 | 8.33 | -0.04 | 9.15 | 9.09 | -0.06 | 3 | 0 |
| pass | 8.33 | 8.35 | 0.02 | 9.26 | 9.31 | 0.05 | 0 | 1 |
| soil | 8.33 | 8.33 | 0.00 | 8.87 | 8.98 | 0.11 | 0 | 0 |
| cdk5 | 8.35 | 8.33 | -0.02 | 9.05 | 9.04 | -0.01 | 1 | 0 |
| exposome | 8.33 | 8.4 | 0.07 | 9 | 9.09 | 0.09 | 0 | 6 |
| proteins | 8.35 | 8.43 | 0.08 | 8.99 | 9.09 | 0.10 | 2 | 8 |
| spatial | 8.35 | 8.33 | -0.02 | 9.02 | 9.04 | 0.02 | 1 | 0 |
| ppicell | 8.39 | 8.33 | -0.06 | 9.18 | 8.96 | -0.22 | 4 | 0 |
| flock | 8.33 | 8.34 | 0.01 | 9.19 | 9.25 | 0.06 | 0 | 0 |
| robots | 8.33 | 8.33 | 0.00 | 9 | 9.02 | 0.02 | 0 | 0 |
| tutorial | 8.33 | 8.33 | 0.00 | 9.14 | 9.24 | 0.10 | 0 | 0 |
| crowds | 8.33 | 8.33 | 0.00 | 9.02 | 8.95 | -0.07 | 1 | 0 |
| zoom | 8.37 | 8.39 | 0.02 | 9.14 | 9.35 | 0.21 | 4 | 4 |
| dive | 8.34 | 8.33 | -0.01 | 8.97 | 8.92 | -0.05 | 1 | 0 |
| studio | 8.43 | 8.5 | 0.07 | 9.88 | 10.57 | 0.69 | 10 | 15 |

Over the 24 steps the mean of the means is 8.355 ms (v375) and 8.360 (v376); the 95th percentile 9.115 and 9.155 ms; the
missed frames 44 and 57 in all (about 0.37 and 0.48 a second over 120 s of measuring; most steps 0 to 3).

**Against the spread of two runs of the same thing** (part 91: the mean differs by about 0.02 ms a step on average and by 0.11
at most; the 95th percentile by 0.09 on average and 0.85 at most). The 24 steps differ here by 0.032 ms on average in the
mean (signed average +0.005) and by 0.116 ms in the 95th percentile (signed +0.040). No step is outside the largest spread
part 91 showed: the biggest mean change is airports +0.10 ms (against 0.11), and the biggest 95th percentile change is the
studio scene +0.69 ms (against 0.85). Steps beyond the *average* spread, named for the record (mean beyond 0.02 ms, 95th
percentile beyond 0.09 ms):

- Mean: airports +0.10, nmd -0.09, proteins +0.08, exposome +0.07, studio +0.07, pet -0.06, ppicell -0.06, ovary +0.05, topo
  -0.04; both directions, no pattern. These are the steps that carry a few slow frames in one of the two runs (airports
  9 missed against 1 and exposome 6 against 0, proteins 8 against 2: a missed frame is about 8 ms extra in 600, which is 0.01
  ms of the mean; the means that moved are the ones with a 40 to 70 ms frame, such as nmd's 58 ms in v375 and airports' 42 ms
  in v376).
- 95th percentile: studio +0.69, airports -0.23, ppicell -0.22, zoom +0.21, pet -0.16, endo +0.14, ovary +0.14, lbi +0.12,
  soil +0.11, tutorial +0.10, proteins +0.10; four better, seven worse, the largest the studio's scene step (10.57 ms against
  9.88; its missed frames 15 against 10, its worst frame 15.8 ms against 22.2 in v375).
- Missed frames over 4 apart (single 5 s samples of 600 frames, which is noise of this size in every earlier short run): airports
  1 to 9, exposome 0 to 6, proteins 2 to 8, studio 10 to 15, nmd 7 to 2, pet 3 to 0, topo 3 to 0, ppicell 4 to 0.

So the short run says what was expected: nothing in the frame time moved because of the one loader. The studio's scene step is
the only step with both a higher mean (+0.07), a higher 95th percentile (+0.69) and more missed frames (+5); it is the step
nearest the loader's modules (the studio asks for the goggles' flight and the bodies), so it is the one to look at again if
v377 or a later run shows it too. One 5 s sample of a scene step that was 9.88 ms at the 95th percentile in the v375 run and
10.57 ms here is no finding. The chart: see below.

**2. The loader on the real headset** (jobs 195218-k5bi and 195243-h0em; the page was the **studio in explore mode**, in an AR
session, bench mode, `bodies` setting on; `HOST.mods.loaded()` before the job already held occlusion, notes, perfRun, bench,
engine, globeLand, takes, ik and bodies). `location.pathname` `/`, `HOST.appRoot()`
`https://stories.lab.lbi-netmed.com/`, `HOST.appGen` 0. The job only read and loaded: for each of `flight`, `bodies`, `out`
the script awaited `HOST.mods.load(name)` (a script step can await):

| name | resolved | `HOST.<name>` after | time | notes |
|---|---|---|---|---|
| `flight` | yes (an object) | yes (it was not there before) | 140 ms | fetched by the loader now |
| `bodies` | yes (an object) | yes (it was already there, its `ik` first) | 0 ms | already loaded earlier on this page (`ik` and `bodies` were in `loaded()`), so no fetch |
| `out` | yes (an object) | yes (it was not there before) | 147 ms | fetched by the loader now |

The global `makeIK` was a function before and after (`ik.js` ran with the bodies). `HOST.mods.failed()` false for all three.
After the job `loaded()` held all eleven entries, the new four (`flight`, `ik`, `bodies`, `out`) among them.

**What the resource entries show, and what they cannot.** The page's resource timing buffer was already full (250 entries), so
the real fetches of `flight.js` and `output.js` left **no entry** in `performance.getEntriesByType('resource')` (the
list was empty before and after). That is the page's state, not a loader fault; the bench does not clear it. Work-round, job
195243-h0em: the script cleared the buffer (a page diagnostic, no setting, no storage), then fetched each file the way the loader does
(`HOST.appRoot() + file + '?v=' + fingerprint`) and read the entry: this is a **replay of the loader's request by the script, not
the loader's own**. Result, all four:

| file | URL | status | bytes | entries | transfer | encoded | duration | by |
|---|---|---|---|---|---|---|---|---|
| `flight.js` | `https://stories.lab.lbi-netmed.com/flight.js?v=591610af20dee0c3` | 200 | 61,742 | 1 | 0 | 61,751 | 25 ms | the service worker (`workerStart` > 0) |
| `ik.js` | `.../ik.js?v=5883262744a51d95` | 200 | 55,477 | 1 | 0 | 55,477 | 25 ms | the service worker |
| `bodies.js` | `.../bodies.js?v=9985b46cb6b10b86` | 200 | 75,883 | 1 | 0 | 75,883 | 25 ms | the service worker |
| `output.js` | `.../output.js?v=28f826f4223064d6` | 200 | 113,991 | 1 | 0 | 114,019 | 25 ms | the service worker |

Each is at the app's root and carries `?v=`; each one was fetched once (in the replay); the transfer size 0 means the service
worker's cache answered (about 25 ms, the polled clock's granularity); the fingerprints of `flight.js` and `ik.js` are the
ones in the page's `MODS_FP` (read from the source), the text's fingerprint came back the same on a second read. What this
does not show: how many times the loader itself fetched a file, and its own transfer size and time; the loader's own calls took 140 and
147 ms of wall time (a service worker answering from its cache plus the run), which is in step with that. A page that has not
filled its buffer (a freshly loaded one) would show the loader's own entries: not tried, since a reload is not ours to send.

**3. `building()` on the real headset, automatic quality left on** (jobs 195317 to 195542; settings before each: auto true,
`rateStep first`, 90 Hz asked, occlusion depth; `--with asis` so the bench borrowed nothing; the view as is; the headset in an AR
session, bench mode). The script (`building2.js`, sent through `bench.mjs script --with asis --view asis`) calls `HOST.start(key)`
itself, then reads **once every XR frame** (`HOST.session.requestAnimationFrame`, about 85 to 90 a second in practice: 2,213 and 2,095
frames in 25 s) from that moment, from `HOST.cur` once it is the new story's object: `HOST.cur.info.building()` beside the old
expression through `HOST.cur.peek("typeof GL !== 'undefined' && GL.jobPend === true || (typeof PRIME !== 'undefined' && PRIME.q.length > 0)")`.
The first try (195316-jk55) used the bench's polled `frames` and read only about 10 frames a second (197 in 20 s); it saw no
true either, and is not counted.

| story | job | `info.v` | frames sampled | `info.building()` true | old expression true | both true | disagreed | story object after | `loading.built()` true after | `building()` true ever |
|---|---|---|---|---|---|---|---|---|---|---|
| airports | 195459-6j2m | 1 | 2,213 (25 s) | 0 | 0 | 0 | 0 | 33 ms | 384 ms | never |
| ppicell | 195542-tkxe | 0 (the stop-gap's) | 2,095 (25 s) | 0 | 0 | 0 | 0 | 119 ms | 2,321 ms | never |

(An earlier ppicell job, 195417-nzwy, 1,614 frames from the story object on, 0 and 0 and no disagreement, as these.) `info`
held the keys `v, chapters, end, chapterEnds, camera, building, inXR, stories, inStory` in both; no read threw (0 errors).

**So: the two reads never disagreed, and neither was ever true in a fresh open of either story.** The expected early true frames
did not come. Why: at the story object's first frame `HOST.busy` is false and `GL.jobPend` and `PRIME.q` already empty; the
sets that the story builds in its `LOAD` steps (airports in about 0.4 s, ppicell 2.3 s, from `HOST.loading.built()`) are not what
`GL.jobPend` or `PRIME` mean: `GL.jobPend` is set by `updateSets` when a set has `buildPend` (a set built between frames as it comes
into use), and the story opened here sits in chapter 1 with its first sets built by `LOAD`. So `building()` could not be shown
true by a fresh open alone, and **its true case is still not seen on a headset**. What would show it: a jump that brings a heavy set
into use (a seek to a late chapter, or the next chapter's first seconds in a whole run read once a frame), which is a story control
and so outside the read-only brief; not done. What is shown: the read is safe on the real headset (no error, one call a frame, the
two forms agree, ppicell's stop-gap and airports' own hook alike).

**4. Whole airports with automatic quality left on** (job 195637-cpla, `bench.mjs whole airports --hs q3x --with asis`; `--with
asis` is the bench's own switch, SPEC 6.4: "none of the defaults, only what it names"; `run --dry` said *borrows nothing*; it
was not an invented flag). The whole-story result carries **no automatic-quality step or moment lines** (the job's output has
chapters, slices and a `bad` list, no quality log; the quality log, `qlog`, is the performance run's, not the whole-story step's), so
those lines could not be had here. What the run shows:

| | v376, auto on | v375 run 2 (part 92), auto off |
|---|---|---|
| played / measured s | 229 / 185 | 234 / 190 |
| mean ms | 11.25 | 8.38 |
| missed frames a second | 0.12 | 0.59 |
| longest frame ms | 53 | 20 |
| frames over 25 ms | 4 | 0 |
| GPU busy (adb VrApi) | 72 % | 76 % |
| the headset's frame rate (VrApi) | 89.4 fps, minimum 60 | 120 |

The slices read 11.10 to 11.14 ms from the first one (25 of 37 exactly 11.11): the refresh rate was already 90 Hz (this headset's own `hz 90`
setting with automatic quality on: the short run's settings line said `hz 90, auto true`; the measure rows of those jobs
ran at 120 Hz, 8.33 ms, in the AR session as the bench asked), so the run is the 90 Hz case, not one where the quality stepped
down after a moment; the slices that moved are 59 to 71 s (13.37, 13.89 and 11.91 ms, 8 missed in the first, a 53 ms frame, chapters 3 and 4) and the last, at 226 s (11.21 ms, 5 missed). The mean 11.25
against 8.38 is the refresh rate (90 against 120 Hz), not a slower frame.

**Chart.** `/tmp/claude-0/s/554467395500/scratchpad/v376-q3x/charts/short-run-part1.png` (airports, lbi, nmd and endo, v375
beside v376: the mean, the 95th percentile, the worst frame and the missed frames a step); the other five parts of the short run
beside it as `short-run-part2.png` to `short-run-part6.png` in the same folder.

**Not tested.** Nothing only a worn headset can show: the goggles' flight flown, people's bodies in a room, the output page
open; the loader's modules loaded here by a script on a headset lying on a desk, in the studio, in an AR session in bench mode.
`building()` true was not seen (above). The loader's own resource entries were not seen (the page's buffer was full; the
replay stood in). The Quest 2s were not used.

**Verdict.** v376's short run is v375's: no step moved beyond the spread of part 91 (largest mean change +0.10 ms, largest
95th percentile change +0.69 ms in the studio's scene step, against 0.11 and 0.85), so the one loader costs no frame time. The loader works on the real headset:
`flight`, `bodies` and `out` resolve, `HOST.flight`, `HOST.bodies`, `HOST.out` and `makeIK` exist, each file is fetched from
the app's root as `?v=<fingerprint>` and is answered by the service worker's cache. `building()` is read safely and agrees with the
old expression, but a fresh open of airports or ppicell never makes it true, so its true case is still unseen on a headset; and a
whole story with automatic quality on gives no quality lines to read.

## 92. v375 on q3x: the whole airports and ppicell stories twice, against the v374 baselines (networks-v375, q3x, plan row MR)

**Why.** v375 (pushed 17 December 18:45 UTC) changes how the shell reads a story: through a declared hook (`HOST.cur.info`,
`openStories`) instead of strings run inside the story. Airports takes the engine's own hook (info.v 1); ppicell is read
through the shell's stop-gap `legacyInfo` (info.v 0); automatic quality reads `info.building()` once a frame. Nothing should
look or behave differently, so the expected result is part 91's numbers (the same evening, v374, same headset).

**When and what ran.** q3x only, 17 December UTC, 18:50 to 19:38. The release had reached the headset when its status row
matched `| networks-v375 |` and, after the first match, three more times in a row (about 20 s apart; r187, 0 repairs, 83+ %
battery). The headset's own short run after the release (6 jobs, `after a release`) was queued and was not cancelled; our jobs
went before its queued parts by themselves, and those parts are not read here. One job at a time; nothing was woken, opened or
reloaded; no job cancelled; q3u, q2s and q2c left alone. Job ids (prefix `20261217-`):

| Job | What | Ran (UTC) |
|---|---|---|
| 185034-cczh | whole airports, run 1 | 18:51 to 18:55 |
| 185727-7aas | whole airports, run 2 | 18:58 to 19:02 |
| 190241-vwgg | whole ppicell, run 1 | 19:03 to 19:18 |
| 192217-aqwn | whole ppicell, run 2 | 19:22 to 19:37 |

Every job ended done, every step ok; every page said `networks-v375` (served `networks-v375`) and three.js r187 (0 repairs).
Settings the jobs borrowed, as in part 91: occlusion off, **automatic quality off**, 120 Hz, fov per story, view fixed
(the headset's own settings before each job had automatic quality on). This matters for the question about `building()`: the
jobs switch automatic quality off, and the whole-story result carries no automatic-quality step or moment lines, so **this
measurement does not say whether automatic quality stepped at the same moments as before**; it shows only that the frame
time with the new hook in the shell is the same. Part 91's jobs had it off too, so the comparison itself is like for like.

**1. The whole airports story** (v375 runs 1 and 2 beside v374's, part 91):

| | v374 run 1 | v374 run 2 | v375 run 1 | v375 run 2 |
|---|---|---|---|---|
| played / measured s | 233 / 190 | 234 / 190 | 233 / 190 | 234 / 190 |
| mean ms | 8.39 | 8.38 | 8.38 | 8.38 |
| missed frames a second | 0.78 | 0.63 | 0.59 | 0.59 |
| longest frame ms | 48 | 29 | 33 | 20 |
| frames over 25 ms | 2 | 1 | 2 | 0 |
| GPU busy (adb VrApi) | 76 % | 76 % | 76 % | 76 % |
| weakest chapter | 6: 8.43 ms, 1.24/s, 88 % | 5: 8.41, 1.2/s, 82 % | 6: 8.46, 1.44/s, 87 % | 6: 8.42, 0.96/s, 88 % |

Per chapter, v375 (mean ms / p95 ms / missed a second / script ms), run 1 then run 2:

| Chapter | run 1 | run 2 |
|---|---|---|
| 1 | 8.34 / 9.09 / 0.07 / 1.2 | 8.35 / 9.21 / 0.20 / 1.22 |
| 2 | 8.34 / 9.21 / 0.13 / 1.12 | 8.34 / 9.12 / 0.13 / 1.12 |
| 3 | 8.37 / 9.27 / 0.60 / 1.26 | 8.36 / 9.56 / 0.40 / 1.31 |
| 4 | 8.41 / 9.57 / 0.93 / 1.43 | 8.40 / 9.36 / 0.87 / 1.45 |
| 5 | 8.39 / 10.29 / 0.95 / 1.36 | 8.39 / 10.06 / 0.95 / 1.39 |
| 6 | 8.46 / 11.43 / 1.44 / 1.61 | 8.42 / 10.67 / 0.96 / 1.59 |
| 7 | 8.36 / 9.38 / 0.36 / 1.33 | 8.39 / 9.36 / 0.80 / 1.33 |
| 8 | 8.35 / 9.32 / 0.30 / 1.16 | 8.36 / 9.32 / 0.50 / 1.18 |
| 9 | 8.37 / 9.45 / 0.43 / 1.17 | 8.37 / 9.26 / 0.40 / 1.16 |
| 10 | 8.35 / 9.59 / 0.27 / 1.17 | 8.36 / 9.40 / 0.40 / 1.18 |

**2. The whole ppicell story:**

| | v374 run 1 | v374 run 2 | v375 run 1 | v375 run 2 |
|---|---|---|---|---|
| played / measured s | 910 / 740 | 910 / 740 | 909 / 740 | 909 / 740 |
| mean ms | 8.41 | 8.41 | 8.40 | 8.40 |
| missed frames a second | 1.18 | 1.17 | 0.97 | 1.02 |
| longest frame ms | 50 | 50 | 61 | 56 |
| frames over 25 ms | 12 | 6 | 12 | 6 |
| GPU busy (adb VrApi) | 70 % | 70 % | 70 % | 70 % |
| weakest chapter | 3: 8.44 ms, 1.93/s, 78 % | 3: 8.44, 1.87/s, 78 % | 3: 8.42, 1.47/s, 78 % | 3: 8.44, 1.76/s, 78 % |

Per chapter, v375 (mean ms / p95 ms / missed a second / script ms), run 1 then run 2:

| Chapter | run 1 | run 2 |
|---|---|---|
| 1 | 8.40 / 9.81 / 1.07 / 2.30 | 8.36 / 9.16 / 0.42 / 1.73 |
| 2 | 8.41 / 9.41 / 1.00 / 1.90 | 8.39 / 9.74 / 0.78 / 1.95 |
| 3 | 8.42 / 10.71 / 1.47 / 2.55 | 8.44 / 10.84 / 1.76 / 2.72 |
| 4 | 8.37 / 9.84 / 0.56 / 1.93 | 8.38 / 9.79 / 0.59 / 1.99 |
| 5 | 8.37 / 9.77 / 0.55 / 1.94 | 8.39 / 9.45 / 0.89 / 1.98 |
| 6 | 8.39 / 10.09 / 0.90 / 2.12 | 8.41 / 9.94 / 1.22 / 2.21 |
| 7 | 8.42 / 11.05 / 1.34 / 2.72 | 8.41 / 10.95 / 1.37 / 2.81 |
| 8 | 8.36 / 9.64 / 0.46 / 1.98 | 8.38 / 9.33 / 0.62 / 2.00 |
| 9 | 8.39 / 9.66 / 0.88 / 2.24 | 8.39 / 9.46 / 0.83 / 2.28 |

Chapters 3 and 7 are still this story's slow ones (p95 about 11 ms, script 2.7 ms), as in part 91.

**3. Against the baselines' spread.** Whole-story figures inside the spread (the range of the two v374 runs): airports mean
(8.38, 8.38 against 8.38 to 8.39), airports longest frame in run 1 (33 against 29 to 48), airports frames over 25 ms in run 1
(2 against 1 to 2), GPU in both stories (76 and 70 %), ppicell frames over 25 ms (12 and 6, the same). Outside it, both
numbers named:

- airports frames over 25 ms in run 2: 0 against 1 to 2 (lower); airports longest frame in run 2: 20 ms against 29 to 48
  (lower);
- airports missed a second 0.59 and 0.59 against 0.63 to 0.78 (lower, better); airports longest frame 20 ms (run 2) against
  29 to 48 (lower); airports frames over 25 ms 0 (run 2) against 1 to 2 (lower);
- ppicell mean 8.40 and 8.40 against 8.41 and 8.41 (0.01 ms lower; the baselines' own spread was 0.00);
- ppicell missed a second 0.97 and 1.02 against 1.17 and 1.18 (lower, better);
- **ppicell longest frame 61 and 56 ms against 50 and 50 (higher, the one figure that is worse).** In run 1, 6 of its 12
  frames over 25 ms and the 61 ms frame (60.55) fell in chapter 1, where the sets are still building (the baselines had 3
  and 1 in chapter 1; v375's run 2 had 0, its longest chapter-1 frame 23 ms). The other chapters' longest frames (25 to 56
  ms) are of the kind the baselines show (25 to 50 ms), and run 2's 56 ms is in chapter 3. The whole-story total of frames
  over 25 ms is the same as in v374 (12 and 6) and the chapter-1 count varies from 0 to 6 across the four runs of the two
  releases, so this reads as run-to-run noise in the building chapter, not as a change, but two runs a release cannot prove
  that; it is the number to look at if v376 or later shows it again.

Per chapter (mean, p95, missed a second, script ms; the baseline range is only two runs, so it is narrow and a figure a
little outside it is common):

- **Mean ms:** every cell within 0.03 ms of the baseline range (airports 20 cells: 2 above it, 7 below; ppicell 18 cells: 1
  above, 12 below; none more than 0.03 above).
- **p95:** airports 10 of 20 cells above the range, by at most 0.44 ms (chapter 6, run 1: 11.43 against 10.49 to 10.99; then
  chapter 3 run 2 9.56 against 9.30 to 9.31, chapter 5 run 1 10.29 against 9.96 to 10.13); ppicell 4 of 18 above, by at most
  0.13 ms, and 12 below, by up to 0.67 ms (chapter 3: 10.71 and 10.84 against 11.38 to 12.30).
- **Missed a second:** airports 2 of 20 cells above, by at most 0.20 (chapter 6 run 1, 1.44 against 1.12 to 1.24; chapter 7 run 2,
  0.80 against 0.48 to 0.60), 10 below, by up to 0.25; ppicell 1 above (chapter 1 run 1, 1.07 against 0.60 to 0.91), 15 below,
  by up to 0.39.
- **Script ms:** airports 10 of 20 cells above the range, by at most 0.07 ms (chapter 5 run 2 1.39 against 1.32; chapter 6
  1.61 and 1.59 against 1.54 to 1.58); the airports average over the ten chapters is 1.281 and 1.293 ms against 1.279 and
  1.248, so at most 0.05 ms more, about the size of the baselines' own run-to-run difference (0.03). ppicell 2 of 18 cells above by
  0.01, 8 below by up to 0.13; the average is 2.187 and 2.186 ms against 2.229 and 2.220 (0.04 less).

The first chapters, where sets are still building: airports chapters 1 and 2 are 8.34 to 8.35 ms, p95 9.09 to 9.21 (the
baselines 8.99 to 9.11; 0.1 to 0.2 higher), missed 0.07 to 0.20 a second (baselines 0.07 to 0.53), script 1.12 to 1.22 (the
baselines 1.11 to 1.23); ppicell chapter 1 is 8.36 and 8.40 ms (8.37 to 8.39), p95 9.16 and 9.81 (9.28 and 10.03), script 1.73
and 2.30 (1.79 and 2.33): inside, apart from the over-25-ms frames above. There is no sign that the once-a-frame `building()`
read, or the hook's `legacyInfo` for ppicell, costs script time: ppicell's script time is a hair lower, airports' a hair
higher by less than the baselines' run-to-run difference.

**Chart.** `/tmp/claude-0/s/554467395500/scratchpad/v375-q3x/charts/airports-v374-v375.png` (the mean ms of each 5 s slice of
the whole airports story, v374 run 1 beside v375 run 1, the missed frames under it).

**Verdict.** Same numbers as the baselines, in every figure that matters: means 8.38 and 8.40 ms against 8.38 to 8.41, GPU
76 and 70 % as before, script time within the baselines' own difference, missed frames lower in both stories (airports 0.59
against 0.63 to 0.78, ppicell about 1.0 against 1.17 to 1.18). The one worse figure is ppicell's longest frame (61 and 56 ms
against 50 and 50), which came from the building first chapter in run 1 and cannot be told from run-to-run noise with two
runs; it is noted, not a finding. Nothing here says the new hook costs frame time.

**Odd or left out.** No job failed; no release mismatch; q3x was idle in bench mode and untouched. Automatic quality was off
in the jobs (as in part 91), so whether it stepped at the same moments as at v374 is **not measured**: the jobs have no
step lines, and a check of that needs a run with automatic quality on (a worn or `--with auto=true` run), which was not
made. The headset's own short run after the release was queued and not read; the `dev` plan and any other story were not
run. No pictures were read (the whole job's last step took one, unread). Nothing only a worn headset can show was tested:
comfort, how it looks and feels, controllers, placement and sound are untested; frame time is at 120 Hz with occlusion off.

## 91. Baselines on v374, q3x, for group B of the modularity and code review (networks-v374, q3x, plan row MR)

**Why.** Group B of the modularity and code review (plan row MR, "Group B's plans") sends several shell releases today. Each is
judged on q3x against numbers taken before the first of them, so these are those numbers: the whole airports story, the
whole ppicell story and the `dev` plan, each twice, on v374 (pushed; q3x showed `| networks-v374 |` before the first job).
Nothing else was changed or run between the jobs.

**When and what ran.** q3x only, 17 December UTC, 17:11 to 18:44; status before the first job: q3x idle in bench mode,
`networks-v374`, r187 (0 repairs), nothing queued, 83+ % battery, 62 C. One job at a time. No headset was woken, opened or
reloaded; no job was cancelled; none of the headset's own automatic parts was queued or running at the start (`jobs`: 0 queued, 0 running). q3u, q2s and q2c were left alone. Job ids (prefix `20261217-`):

| Job | What | Ran (UTC) |
|---|---|---|
| 171136-7rx4 | whole airports, run 1 | 17:11 to 17:15 |
| 171708-zc1j | whole airports, run 2 | 17:17 to 17:21 |
| 172123-s6zk | whole ppicell, run 1 | 17:21 to 17:37 |
| 173936-v6rm | whole ppicell, run 2 | 17:39 to 17:55 |
| 175528-ibzp, 175529-rnvb, 175529-ofu6 | `run dev`, run 1 (page part, 1 of 2, 2 of 2) | 17:55 to 18:21 |
| 182137-017h, 182138-11ko, 182138-iuo4 | `run dev`, run 2 (the same three parts) | 18:21 to 18:44 |

Every job ended done and every step ok; every job's page said `networks-v374` (served `networks-v374`) and three.js r187 (0
repairs). Settings the jobs borrowed: occlusion off, automatic quality off, 120 Hz, fov per story, view fixed; q3x came to
each job at 90 Hz and went back (the report row says AR 120 Hz inside the job).

**The plan.** The docs call it `bench.mjs run dev` (`bench/plans/dev.json`, label *dev: every story, a chapter (after 2 s)
and its start played through, explore with rays, a picture*): not the short run (`after.json`, six jobs of four stories,
posted by the headset after a release) but the long run's plan, which `bench.md` says `run dev` from the cloud queues as
3 jobs (about 20 minutes). Per story it measures chapter 2 after 2 s (10 s), the start of chapter 2 played through (10 s),
the explore rays (10 s), and for airports an occlusion-on slice (5 s); the studio gets a bliss-xp measure and two edit
measures. So six jobs of this kind in all, not two: 3 jobs a run, 2 runs. The "short run of developer checks" of the brief is this plan; no plan of another name was needed.

**1. The whole airports story** (twice; job ids above):

| | run 1 | run 2 | spread |
|---|---|---|---|
| played / measured s | 233 / 190 | 234 / 190 | 1 s |
| mean ms | 8.39 | 8.38 | 0.01 |
| missed frames a second | 0.78 | 0.63 | 0.15 |
| longest frame ms | 48 | 29 | 19 |
| frames over 25 ms | 2 | 1 | 1 |
| GPU busy (adb VrApi) | 76 % | 76 % | 0 |
| weakest chapter | 6: 8.43 ms, 1.24 missed/s, GPU 88 % | 5: 8.41 ms, 1.2 missed/s, GPU 82 % | |
| ended | mode explore | mode explore | |

Per chapter (mean ms / p95 ms / missed a second / script ms), run 1 then run 2:

| Chapter | run 1 | run 2 |
|---|---|---|
| 1 | 8.37 / 9.02 / 0.53 / 1.23 | 8.35 / 9.01 / 0.07 / 1.12 |
| 2 | 8.36 / 9.11 / 0.40 / 1.11 | 8.34 / 8.99 / 0.13 / 1.12 |
| 3 | 8.37 / 9.3 / 0.65 / 1.3 | 8.38 / 9.31 / 0.65 / 1.26 |
| 4 | 8.41 / 9.36 / 1.00 / 1.42 | 8.39 / 9.46 / 0.67 / 1.37 |
| 5 | 8.43 / 10.13 / 1.20 / 1.32 | 8.41 / 9.96 / 1.20 / 1.32 |
| 6 | 8.43 / 10.99 / 1.24 / 1.58 | 8.43 / 10.49 / 1.12 / 1.54 |
| 7 | 8.37 / 9.48 / 0.48 / 1.34 | 8.37 / 9.34 / 0.60 / 1.29 |
| 8 | 8.42 / 9.53 / 1.10 / 1.17 | 8.36 / 9.34 / 0.40 / 1.16 |
| 9 | 8.38 / 9.71 / 0.70 / 1.17 | 8.37 / 9.38 / 0.56 / 1.15 |
| 10 | 8.37 / 9.26 / 0.53 / 1.15 | 8.35 / 9.35 / 0.33 / 1.15 |

Script time agrees within 0.11 ms in every chapter (largest in chapter 1, 1.23 against 1.12); chapter means within 0.06 ms.

**2. The whole ppicell story** (twice):

| | run 1 | run 2 | spread |
|---|---|---|---|
| played / measured s | 910 / 740 | 910 / 740 | 0 |
| mean ms | 8.41 | 8.41 | 0.00 |
| missed frames a second | 1.18 | 1.17 | 0.01 |
| longest frame ms | 50 | 50 | 0 |
| frames over 25 ms | 12 | 6 | 6 |
| GPU busy (adb VrApi) | 70 % | 70 % | 0 |
| weakest chapter | 3: 8.44 ms, 1.93 missed/s, GPU 78 % | 3: 8.44 ms, 1.87 missed/s, GPU 78 % | |
| ended | mode explore | mode explore | |

Per chapter (mean ms / p95 ms / missed a second / script ms), run 1 then run 2:

| Chapter | run 1 | run 2 |
|---|---|---|
| 1 | 8.39 / 10.03 / 0.91 / 2.33 | 8.37 / 9.28 / 0.60 / 1.79 |
| 2 | 8.41 / 9.62 / 1.14 / 1.91 | 8.4 / 9.62 / 1.02 / 2.01 |
| 3 | 8.44 / 12.3 / 1.92 / 2.68 | 8.44 / 11.38 / 1.86 / 2.79 |
| 4 | 8.39 / 9.83 / 0.81 / 1.95 | 8.39 / 9.64 / 0.74 / 2.05 |
| 5 | 8.38 / 9.6 / 0.65 / 1.97 | 8.42 / 9.71 / 1.20 / 2.02 |
| 6 | 8.43 / 10.11 / 1.38 / 2.12 | 8.42 / 10.15 / 1.23 / 2.2 |
| 7 | 8.42 / 11.18 / 1.46 / 2.82 | 8.43 / 11.14 / 1.57 / 2.81 |
| 8 | 8.38 / 9.51 / 0.70 / 2.05 | 8.37 / 9.45 / 0.54 / 2.04 |
| 9 | 8.4 / 9.69 / 1.01 / 2.23 | 8.4 / 9.85 / 0.97 / 2.27 |

Chapter 3 and chapter 7 are this story's slow ones in both runs (p95 11 to 12 ms, script 2.7 to 2.8 ms). The whole-story
rows carry no draws, triangles or textures; the dev plan's below do.

**3. The `dev` plan, twice** (the per-row figures of every story, both runs, are in the jobs; `show <id>`, "Measured").
Per story, the mean over its measured rows (mean ms, script ms), the worst p95 and the missed frames summed over its
rows, run 1 / run 2:

| Story | rows | mean ms | worst p95 ms | missed (sum) | script ms |
|---|---|---|---|---|---|
| airports | 4 | 8.35 / 8.39 | 9.28 / 9.41 | 11 / 28 | 1.33 / 1.37 |
| lbi | 3 | 8.38 / 8.39 | 9.57 / 9.4 | 25 / 25 | 2.37 / 2.33 |
| nmd | 3 | 8.37 / 8.39 | 9.15 / 9.23 | 17 / 19 | 1.94 / 1.88 |
| endo | 3 | 8.40 / 8.40 | 9.56 / 9.45 | 29 / 30 | 2.14 / 2.12 |
| pet | 3 | 8.38 / 8.38 | 9.06 / 9.17 | 20 / 18 | 1.25 / 1.26 |
| micro | 3 | 8.37 / 8.39 | 9.46 / 9.42 | 14 / 27 | 1.56 / 1.58 |
| ovary | 3 | 8.36 / 8.37 | 9.13 / 9.17 | 12 / 15 | 1.37 / 1.42 |
| qubits | 3 | 8.36 / 8.38 | 9.05 / 9.01 | 13 / 20 | 1.39 / 1.45 |
| mutation | 3 | 8.36 / 8.37 | 9.19 / 9.21 | 13 / 18 | 1.58 / 1.62 |
| topo | 3 | 8.37 / 8.37 | 9.01 / 9.1 | 16 / 19 | 1.37 / 1.42 |
| pass | 3 | 8.36 / 8.37 | 9.34 / 9.66 | 13 / 14 | 1.52 / 1.57 |
| soil | 3 | 8.38 / 8.41 | 9.18 / 9.4 | 21 / 29 | 1.74 / 1.74 |
| cdk5 | 3 | 8.37 / 8.39 | 9.13 / 9.19 | 17 / 24 | 1.69 / 1.80 |
| exposome | 4 | 8.40 / 8.37 | 9.39 / 9.35 | 42 / 27 | 1.59 / 1.63 |
| proteins | 3 | 8.35 / 8.37 | 9.07 / 9.03 | 8 / 17 | 1.13 / 1.16 |
| spatial | 3 | 8.37 / 8.39 | 9.05 / 9.11 | 15 / 26 | 1.63 / 1.66 |
| ppicell | 3 | 8.47 / 8.45 | 12.08 / 11.23 | 69 / 62 | 2.15 / 2.23 |
| flock | 3 | 8.36 / 8.36 | 9.26 / 9.14 | 10 / 10 | 1.20 / 1.22 |
| robots | 3 | 8.38 / 8.38 | 9.23 / 9.16 | 21 / 20 | 1.54 / 1.52 |
| tutorial | 3 | 8.37 / 8.35 | 9.19 / 9.22 | 13 / 8 | 1.78 / 1.88 |
| crowds | 2 | 8.36 / 8.38 | 9.01 / 9.12 | 9 / 12 | 1.27 / 1.29 |
| studio | 3 | 8.75 / 8.75 | 10.67 / 10.6 | 53 / 51 | 3.96 / 4.00 |

Over all 67 measured rows: mean of the means 8.393 and 8.399 ms; mean p95 9.224 and 9.221 ms; the same row differs by 0.021
ms on average in the mean (largest 0.11), 0.092 ms in p95 (largest 0.85, ppicell's rays 12.08 against 11.23), and by 2.96
missed frames on average (largest 11, airports chapter 2 with 3 against 12). The adb frame statistics of the long part: 117.9
fps average, GPU 57 % both runs; the airports occlusion-on row (the bench marks it NOT COMPARABLE, since the occlusion
switch is not the plan's own setting) 8.36 and 8.47 ms. The studio rows (bliss-xp 8.43 and 8.44 ms, edit idle 8.70 and 8.64,
edit move 9.13 and 9.18) are the slowest, as in earlier parts; the draws, triangles and textures of each row are in the
jobs' tables (airports chapter 2: 7 calls, 44 k triangles, 32 textures; ppicell rays: 20.7 calls, 108 k, 35; studio edit
idle: 47.6, 33 k, 83).

**Spread, for judging later releases** (two runs a kind, so a rough spread):

| Kind | mean ms | missed a second | over 25 ms | longest ms | GPU % |
|---|---|---|---|---|---|
| airports whole | 0.01 | 0.15 | 1 | 19 | 0 |
| ppicell whole | 0.00 | 0.01 | 6 | 0 | 0 |
| dev plan, per row (average) | 0.02 | about 3 frames a row of 10 s | not counted | not counted | about 0 |

**Odd or left out.** Each missed-frame count and over-25-ms count is a handful of frames and moves by 2 to 6 from run to
run, so the later judging should use the spread above, not one run. The `dev` plan's job 1 of 2 has a low fps minimum in its
VrApi row (5 and 8 fps at the openings of a story, such as lbi's: the page loading), not in any measure
row. The verdicts the bench itself gave: no job over or failed; the single mark NOT COMPARABLE is the airports occlusion-on
row. Not run: the headset's own short run (`after.json`, it posted none during these jobs), any room plan, the Quest 3 q3u
and the Quest 2s; no pictures were read. Frame time is measured at 120 Hz with occlusion off, automatic quality off,
so it does not say how a worn headset with its own settings feels; how it looks and feels is untested.

## 90. v373 on q3x: the whole pass story twice, and the extras' slot in a headset session (networks-v373, q3x, plan row XM)

**Why.** v373 (17 December, about 14:00 UTC) moved the spaceships out of the shell into `extras/ships/`, behind the
shell's general slot `HOST.extras` (plan row XM): the extra now loads from `extras/index.json` when a headset session
starts, the shell hands it the right stick's double click and A, and the engine's ray claim asks the slot. This part reads
the frame time of a whole story against v371's run of the same morning (part 89) and v368's r187 run (part 85), and asks
the headset whether the extra is there.

**When and what ran.** q3x only, 17 December UTC, about 14:02 to 14:21. No headset was listening at first (bench mode
off); `send open --to adb --hs q3x` put it on again, and the page came up on v373 (four matches in a row). Our jobs went
before the automatic short run after the release, which was not cancelled and not read here. Job ids (prefix
`20261217-`):

| Job | What |
|---|---|
| 140350-y053 | whole pass story, v373, first run |
| 141254-wbpx | whole pass story, v373, second run (the first had 6 frames over 25 ms) |
| 141314-dt02 | a read-only script: `HOST.extras` in the headset session (listed, loaded, holder, owners, the ships' state) |

**1. The whole pass story** (mean ms / p95 ms / missed frames a second / script ms; v371 from part 89, then v373's two runs):

| Chapter | v371 | v373, run 1 | v373, run 2 |
|---|---|---|---|
| 1 | 8.38 / 9.51 / 0.60 / 1.58 | 8.38 / 9.59 / 0.71 / 1.57 | 8.36 / 9.54 / 0.34 / 1.58 |
| 2 | 8.37 / 9.58 / 0.51 / 1.61 | 8.39 / 9.49 / 0.84 / 1.63 | 8.37 / 9.63 / 0.58 / 1.66 |
| 3 | 8.35 / 9.64 / 0.29 / 1.46 | 8.37 / 9.37 / 0.58 / 1.47 | 8.37 / 9.72 / 0.47 / 1.51 |
| 4 | 8.46 / 10.37 / 1.23 / 1.56 | 8.43 / 10.22 / 0.93 / 1.55 | 8.43 / 10.21 / 0.92 / 1.53 |
| 5 | 8.4 / 9.57 / 0.91 / 1.88 | 8.4 / 9.74 / 0.88 / 1.97 | 8.39 / 9.65 / 0.75 / 1.95 |
| 6 | 8.39 / 9.65 / 0.75 / 1.86 | 8.4 / 9.33 / 1.00 / 1.91 | 8.4 / 9.21 / 0.90 / 1.89 |

Whole runs: mean 8.40 and 8.39 ms (v371 8.40, v368 8.42), missed 0.84 and 0.70 a second (0.78 and 1.12), GPU 60 % both
(61 and 61), longest frame 51 and 34 ms (52 and 59), frames over 25 ms 6 and 3 (1 and 3), r187 with 0 repairs, both ended
in explore. Script time is within 0.1 ms of v371 in every chapter.

The first run's six frames over 25 ms (37 to 51 ms) fell at 102 s (two), 120, 286, 354 and 403 s, spread over chapters 2
to 6 and none at the session's start, where the extra loads; the second run had three (29 to 34 ms, at 237, 348 and 403 s),
as v368. Against v371's 1 alone the first run is one over gate 2's rule (over 25 ms B <= A + max(3, 2 x spread)) read
with no spread; with the spread of v373's own two runs (3 apart) both are within it, and v368 had 3. So the first run's
count is chance, not the slot.

**2. The slot in the headset session** (job `dt02`, a read-only script with the pass story's session still on):
`HOST.extras` listed one extra, `ships`, loaded it, and gave it both controls (`owner('stick2')` and `owner('a')` both
`ships`); no holder, nothing running, the ship not flying; shell 373. The bench page's own module list no longer names
`ships` (it is not a shell module any more).

**Verdict.** v373 costs nothing a headset can measure in a whole story, and the spaceships extra loads in a real headset
session from its own folder. Untested on a headset: launching and flying the ship (the double click, A, the Spaceship row
on the Settings tab), the ships in a shared room between devices on networks-80, a studio goggles item starting an extra,
and the stick-flick guard with the goggles on; the ship's sounds under their new names are unheard. The Quest 2s were not
run.

## 89. v371 and v372 on q3x: the whole pass and qubits stories, and occlusion across a sleep (networks-v371 and v372, q3x, plan rows PB, RL, PL, OL and QC)

**Why.** v371 (17 December, about 06:30 UTC) brought the room's story lock (RL), plain panel backs (PB), a story's languages
in the headset menu (PL), a story's own state version (SF) and occlusion's logging with the bench's sleep step (OL).
v372 (about 07:00) brought the qubits mode finder (QC) and the tools-only steps. This part reads their frame time on q3x
against v368's r187 runs (part 85), and the sleep job the owner chose on 16 December ("Occlusion still not working
sometimes, why?"; *Log it, test sleep*): does occlusion survive the headset sleeping and waking?

**When and what ran.** q3x only, 17 December UTC, about 06:32 to 07:10. The whole-story jobs ran on
v371 (pass) and v372 (qubits) as pushed. The sleep jobs ran after the owner restarted the adb helpers with the new sleep
step (`tools/bench/SPEC.md` 45), airports in AR, plan `bench/plans/occl-sleep.json`. The automatic short runs after each
release ran on both Quest 3s by themselves and were not read here. Nothing was cancelled. Job ids (prefix `20261217-`):

| Job | What |
|---|---|
| 063151-40i6 | whole pass story, v371 (against v368's r187 run `20261216-032220-zmyr`, part 85) |
| 070231-v36l | whole qubits story, v372 (against v368's `20261216-032218-yxjg` and `20261216-052729-5e0y`) |
| 064632-me54, 064633-h7ki | occlusion probe and sleep, `--sleep 60` |
| 064936-wn5a, 064937-wilm | occlusion probe and sleep, `--sleep 300` |

**1. The whole pass story, v371** (mean ms / p95 ms / missed frames a second / script ms; v368 then v371):

| Chapter | v368 | v371 |
|---|---|---|
| 1 | 8.39 / 9.8 / 0.87 / 1.67 | 8.38 / 9.51 / 0.60 / 1.58 |
| 2 | 8.39 / 9.74 / 0.89 / 1.75 | 8.37 / 9.58 / 0.51 / 1.61 |
| 3 | 8.35 / 9.53 / 0.31 / 1.6 | 8.35 / 9.64 / 0.29 / 1.46 |
| 4 | 8.49 / 10.97 / 1.72 / 1.75 | 8.46 / 10.37 / 1.23 / 1.56 |
| 5 | 8.42 / 9.71 / 1.23 / 2.13 | 8.4 / 9.57 / 0.91 / 1.88 |
| 6 | 8.41 / 9.74 / 1.08 / 2.11 | 8.39 / 9.65 / 0.75 / 1.86 |

Whole run: mean 8.40 ms (v368 8.41), missed 0.78 a second (0.95), GPU 61 % (60), longest frame 52 ms, 1 frame over 25 ms,
r187 with 0 repairs, ended in explore. Script time is 0.1 to 0.25 ms lower in every chapter.

**2. The whole qubits story, v372** (same columns; v368's run `yxjg`, then v372):

| Chapter | v368 | v372 |
|---|---|---|
| 1 | 8.38 / 9.35 / 0.68 / 1.38 | 8.37 / 9.2 / 0.60 / 1.32 |
| 2 | 8.37 / 9.13 / 0.51 / 1.45 | 8.37 / 9.2 / 0.51 / 1.42 |
| 3 | 8.4 / 9.84 / 1.00 / 1.92 | 8.36 / 9.46 / 0.43 / 1.76 |
| 4 | 8.38 / 10.14 / 0.65 / 1.55 | 8.37 / 9.47 / 0.55 / 1.83 |
| 5 | 8.39 / 9.39 / 0.73 / 1.67 | 8.36 / 9.23 / 0.36 / 1.66 |
| 6 | 8.4 / 9.6 / 0.97 / 1.86 | 8.36 / 9.28 / 0.45 / 1.85 |
| 7 | 8.39 / 9.62 / 0.77 / 1.91 | 8.36 / 9.37 / 0.39 / 1.85 |
| 8 | 8.38 / 9.63 / 0.67 / 1.8 | 8.39 / 9.37 / 0.80 / 1.78 |

Whole run: mean 8.37 ms (v368's two runs 8.39 and 8.37), missed 0.49 a second (0.76 and 0.46), GPU 52 % (52, 51), longest
frame 48 ms, 3 frames over 25 ms, 0 repairs, ended in explore. Chapter 4's script time is +0.28 ms: the mode finder's
work, below the 1 ms mark.

**3. Occlusion across a sleep** (airports in AR, q3x, v371):

| | `--sleep 60` | `--sleep 300` |
|---|---|---|
| What made it sleep | the sleep key (`by` "key", `slept` true; asleep: proximity DISABLED, power Asleep) | the sleep key again |
| Woke | first try | the page woke; the helper's wake check over Wi-Fi failed (`woke.ok` false after 12 tries; adb came back later) |
| Page hidden / visible | 20.3 s / 65.1 s (asleep about 45 s) | 20 s / 395 s (asleep about 375 s) |
| Same XR session | yes | yes |
| Before | granted, depth GPU in metres, 12,236 frames all valid, 0 errors | granted, depth GPU in metres (renewed once, from run 1), 27,521 frames, one invalid, 0 errors |
| After 1, 10 and 60 s | granted, renewed once, depth frames 14,720 / 15,799 / 21,794 (one invalid), 0 errors, never gave up | granted, renewed twice, 0 errors, never gave up |
| Verdict | back | back |

**What they found.**

- v371 and v372 are within every mark on q3x (a finding is over 1 ms). Pass is lighter in script time in every chapter;
  qubits' mode finder costs 0.28 ms in chapter 4 and nothing elsewhere.
- Which of the three ways puts q3x to sleep: the sleep key does; the proximity broadcasts (given back, let go as taken
  off) did not. Written into `tools/bench/SPEC.md` 45.1.
- On q3x a sleep of about 45 s or about six minutes does not lose occlusion: it is granted again, renewed, with no
  errors. The failures the owner saw are not explained by waking from sleep. Next is the owner's worn check on r187, then
  the discussion.
- After the 300 s sleep, adb over Wi-Fi took longer than the helper's 12 tries to answer. The page woke regardless.

**Untested.** The panel back is drawn only from behind and the bench sits in front, so its look and its first-frame upload
(about 0.35 MB) are untested on a headset. Worn occlusion (hands, a Sharp-text panel, r187's own depth), the room's story
lock with real people, the languages buttons in the headset menu and the qubits mode finder's feel are untested. q3u and
the Quest 2s were not measured by hand.

## 88. QR codes from the passthrough camera: what Quest Browser offers and what reading costs (networks-v370, q3u, plan row QR)

**Why.** The owner, 16 December 2026, on reading QR codes for anchors: "if its cheap lets try and test". Part 58 found that
a page gets both passthrough cameras through `getUserMedia` but no lens or pose data. This part asks whether a page can read
QR codes at all, what it costs, and whether capture timing or lens data is there. Nothing in the app changed and no
release was made; the scripts are in `tools/bench/camera/` (`qr-*.js`, README "The QR trial").

**When and what ran.** q3u (`qt3r5nuh`, Quest 3, Quest Browser `OculusBrowser/158.0.0.43.14`, Chrome 158.0.8127.107, a
newer build than part 58's), networks-v370 on r187, an AR session on the studio page, nobody wearing it (the headset on a
desk, no code in view). 16 December, about 22:02 to 22:13 UTC. The camera permission was still *granted* from part 58,
so no question was raised (every script stops before asking). jsQR 1.4.0 (`npm pack`, integrity checked against the
registry's, minified with terser, sha256 `69f13da4...`) was carried into the page's memory in two loader jobs (a job holds
64 KB) and run in a Worker; it never went into the app and was cleared at the end. Job ids (prefix `20261216-`):

| Job | What |
|---|---|
| 220227-dyri | probe: functions, formats, each camera's fields, frame-callback timing |
| 220509-8wau, 220518-7787 | jsQR loaded in two parts, sha256 checked on the headset |
| 220539-n6y7 | decode cost (its 1,280 px rows are void: a fault of the script drew them into the 640 px canvas; fixed) |
| 221143-sgk1 | decode cost again, the valid one |
| 220612-z37f | frame time, A B B A at 640 px, 5 decodes a second |
| 220815-te46 | frame time, A C B B C A at 640 px (C: the camera on, nothing decoded) |
| 221215-2y3v | frame time, A B B A at 1,280 px, 5 a second (jsQR cleared after it) |

**1. What the browser offers.**

- `BarcodeDetector` exists, but `getSupportedFormats()` returns an empty list. One can be made with `qr_code`, but every
  `detect()` fails: *NotSupportedError: Barcode detection service unavailable.* So there is no built-in QR reader: it
  must be our own decoder (jsQR or similar) in a Worker.
- Present: `MediaStreamTrackProcessor`, `VideoFrame`, `ImageCapture`, `OffscreenCanvas`, `requestVideoFrameCallback`,
  `DecompressionStream`, `XRFrame.predictedDisplayTime`.
- Each camera (*camera 1* and *camera 0*, both *facing back*): settings `width`, `height`, `aspectRatio`, `frameRate` 30,
  `facingMode` environment, `resizeMode` none, `exposureMode`, `focusMode` and `whiteBalanceMode` continuous,
  `colorTemperature` 0, `deviceId`, `groupId`. Capabilities: up to 1,728 x 1,728, 0 to 30 frames a second, colour
  temperature 2,850 to 7,000 K, `focusMode` *manual* only (while the setting says *continuous*), no `focusDistance`,
  `zoom`, `pan` or `tilt`. `ImageCapture`'s photo capabilities give only image sizes (320 to 1,728) and red-eye *never*.
  A `VideoFrame` is I420, BT.601 full range, with empty `metadata()`.
- **No lens or pose field anywhere**: no focal length, principal point, distortion, camera pose or which eye a camera is.
  A camera's place and lens would have to be calibrated by us.

**2. Capture timing.** `requestVideoFrameCallback` gives `captureTime`, `presentationTime`, `expectedDisplayTime`,
`mediaTime`, `presentedFrames`, `width`, `height` (no `receiveTime`). `captureTime` is on `performance.now()`'s clock, the
same clock as the XR session's frame time: capture to the callback 5.9 ms (median; 3.5 to 9), frames 33.8 ms apart (29.7 a
second). The XR frames' time is 4.5 ms before `performance.now()` at the callback, and `predictedDisplayTime` 20.8 ms
after it. So a decoded frame can be matched to the XR frame (and so the head pose) nearest its capture: the nearest XR
frame was within 5.2 ms of each capture (median 2.6 ms before it). Whether `captureTime` is the true exposure time, or
when the frame reached the browser, is not known.

**3. Decode cost** (job 221143-sgk1; one camera at 1,728 x 1,728; nothing in view, so jsQR found no code and ran its
full search each time; ms, median and 90th percentile):

| Frame | Shrink (`createImageBitmap`) | Read pixels in the Worker | jsQR | Whole, capture frame to answer | n |
|---|---|---|---|---|---|
| 640 px | 1.3 | 20.5 (90th 22.2) | 13.8 (18.1) | 38.3 (46.8) | 60 |
| 1,280 px | 1.5 | 68.3 (69.9) | 70.3 (96.9) | 144.2 (171.5) | 60 |
| 640 px, jsQR also trying inverted | 1.4 | 19.9 | 27.2 (31.1) | 53.9 (60.4) | 30 |
| 640 or 1,280 px, `BarcodeDetector` | 1.4 | - | fails every time | - | 20 each |

The main thread's share is small (the shrink, 1.3 to 1.8 ms); reading the pixels back (`drawImage` and `getImageData` in
the Worker's `OffscreenCanvas`) costs as much as the decode itself. A frame's luminance alone (the `VideoFrame`'s Y plane)
would skip most of that read; not tried.

**4. Frame time while decoding** (the session's own frames, measured by the script beside three.js's; VrApi rows from
the adb helper, split by each phase's times; 20 s a phase; the studio idle in AR):

| Job | Phase | Page fps | Mean ms | Missed a second | VrApi fps | CPU % | CPU level | jsQR in Worker, ms |
|---|---|---|---|---|---|---|---|---|
| te46 | A off | 114.85, 115.85 | 8.70, 8.63 | 2.9, 2.4 | 115.3, 116.3 | 40, 42 | 2.05 | |
| te46 | C camera only | 114.7, 115.1 | 8.72, 8.69 | 2.0, 1.8 | 115.1, 115.3 | 44, 44 | 2.05 | |
| te46 | B 640 px, 5 a second | 113.0, 112.7 | 8.85, 8.88 | 6.2, 6.0 | 113.5, 113.2 | 50, 50 | 2.8 | 40.7, 42.2 |
| z37f | A off | 115.05, 112.7 | 8.69, 8.87 | 3.0, 3.7 | 115.4, 112.7 | 41, 56 | 2.1, 2.5 | |
| z37f | B 640 px, 5 a second | 111.85, 98.9 | 8.94, 10.11 | 4.5, 12.0 | 112.4, 99.7 | 56, 83 | 2.8, 3 | 36.7, 45.4 |
| 2y3v | A off | 115.7, 115.05 | 8.64, 8.69 | 2.0, 2.5 | 116.3, 115.7 | 42, 41 | 2.1 | |
| 2y3v | B 1,280 px, 5 a second | 111.7, 111.55 | 8.95, 8.97 | 4.9, 5.7 | 112.2, 111.9 | 66, 66 | 3 | 140.5, 138.9 |

GPU 54 to 58 % throughout. The camera alone costs nothing that shows (+0.04 ms, as part 58 found). Reading at 640 px five
times a second costs about +0.2 ms a frame and 3 to 4 more missed frames a second, with the CPU up from about 41 to 50 %
and its level from 2 to 3; at 1,280 px about +0.3 ms and 3 more missed frames a second, CPU 66 %. z37f's second B phase
(98.9 fps, CPU 83 %, lasting into the A after it) was not repeated in te46 or 2y3v and is not explained; the clean rounds
are te46 and 2y3v. In a story that already uses the CPU heavily this extra load could cost more than here.

**What it says.**

- A page on q3u can read QR codes only with its own decoder: `BarcodeDetector` is there but has no QR service.
- jsQR in a Worker, on one camera shrunk to 640 px, answers in about 40 ms from capture (14 ms of jsQR); at 1,280 px about
  145 ms. Five reads a second cost the AR view about 0.2 to 0.3 ms a frame and a few missed frames a second: cheap
  enough for a short "look at the code" moment, not for reading all the time while a story plays.
- Capture timing is there, on the XR clock, so each read can be paired with the head pose of its moment.
- There is no lens or pose data: a code's corners come in camera pixels only. Turning them into a place in the room needs
  each camera's lens (focal length, centre, distortion) and its pose relative to the head, measured by us once per
  headset model (or per headset), for example with this same printed code held at known places.

**What it does not show.**

- No code was in view: whether codes are found at all, at what distance, and how steady the corners are, is the range
  test's (below). With a code in view jsQR may take longer than on an empty frame (it decodes as well as searches).
- Only q3u and the studio page idle; not q3x, not a Quest 2, not a story playing. A headset at rest on a desk.
- Not tried: the `VideoFrame` Y plane instead of a canvas read, a smaller search area once a code is found, two cameras.

**The range test, prepared for the owner.** A printable A4 page (two pages: code A 160 mm across at A4 width; B 108 mm at
A5 width and C 71 mm at A6 width, each 21 x 21 modules holding `networks-qr-A`, `-B`, `-C`) is written by
`node tools/bench/camera/qr-print.mjs <qrcode.js> <out.html>`; the copy of this run (HTML and PDF) was in the session's
scratch folder. With the paper upright in front of q3u at 0.5, 1, 2 and 3 m, load jsQR (two loader jobs) and send
`qr-range.js` once per distance (`--args '{"sec":20}'`): it reports, per frame size (640 and 1,280 px), the tries, the
codes found and their texts, each decode's four corners in camera pixels, the code's side in pixels, the decode time and
the capture time. A rough guess before the test (assuming about 100 degrees across 1,728 pixels, since the lens is not
known): code C at 3 m would be about 1 pixel a module at 1,728 px, too small; code A at 3 m about 2.5.

## 87. The flip, v370, on q3x: r187 for everyone (networks-v370, q3x with q3u's own short run, plan row TJ, stage 1, step 10)

**Why.** v370 (16 December, `whatsnew.json`) makes r187 the default: `three.min.js` now holds r187, and r128 stays as
`three-r128.min.js`, chosen per device with developer mode on. So every device runs r187 with no switch set; this part
reads whether it does, and whether anything looks or runs differently from v365's r187 look and gate 2's r187 arm. The
brief was `bench-10.md` (not in the repository).

**When and what ran.** Release **networks-v370** throughout (three status rows, 18:38 and about one and two minutes later;
no push came in), 16 December UTC, about 18:38 to 19:05, one Sonnet measurer on q3x. q3x's page had dropped out of bench
mode after the push and was reopened once over adb at 18:37; it then came up on v370 and r187 by itself. q3u was not
measured by hand (its own short run only, read); a long run was posted on q3u by itself and left alone. Nothing was
cancelled, pushed or deleted. Job ids (prefix `20261216-`):

| Job | q3x | q3u |
|---|---|---|
| short run after the release, parts 1 to 6 (from `auto`) | 183804-dzn8 (1), 183804-k9pb (2), 183805-g489 (3), 183805-qgrj (4, failed), 183806-2x36 (5), 183806-dbe1 (6) | 182906-1dis (1), 182907-mays (2), 182907-pz8u (3), 182908-amgz (4), 182908-abhg (5), 182909-bt3n (6) |
| `three default`, then reload | 184058-uib4 | none |
| three-look, fixed view (8 pictures) | 184146-rc4o | none |
| three-look-ar (5 pictures) | 184635-aqh3 | none |
| whole airports, whole tutorial | 185044-jxbq, 185045-ybrp | none |
| switch back: `three 128`, then reload | 190020-ifaa | none |
| budget tutorial on r128 | 190045-nr49 | none |
| `three default` (the last leaves it on r187) | 190327-xugi, 190419-m5gd | none |

All q3x jobs of ours ended *done*. In every report read: rev 187 and `three.asked` 187, 0 repairs, GL errors 0, no page or
`THREE.` errors, no `187-fallback` or `187-failed` word anywhere; the AR look on `XRWebGLLayer`, depth sensing off,
`xrSettled` 0. (The whole runs' reports were read for rev and asked only; the short runs' reports for errors and means, not
for `three.asked`.)

**Three-look** (q3x, fixed view; mean / p95 / missed frames in 5 s; the earlier r187 look is step 3's, v365,
`3-q3x/look-r187.md`). The comparison with gate 2's arm per story was not made for these rows.

| story, chapter | v365 r187 | v370 | difference |
|---|---|---|---|
| tutorial 5 | 8.39 / 9.44 / 4 | 8.41 / 9.99 / 6 | +0.02 ms, p95 +0.55, +2 missed |
| airports 6 | 8.44 / 9.38 / 7 | 8.38 / 9.26 / 3 | -0.06 ms, p95 -0.12 |
| lbi 8 | 8.40 / 9.52 / 4 | 8.38 / 9.72 / 3 | as before |
| dive 7 | 10.41 / 12.75 / 37 | 10.82 / 13.18 / 60 | +0.41 ms, p95 +0.43, +23 missed |
| starter-net 2 | 8.43 / 9.21 / 9 | 8.42 / 9.12 / 8 | as before |
| drawlab 100k | 8.36 / 8.86 / 2 | 8.34 / 8.88 / 0 | as before |
| crowds explore | 8.33 / 9.02 / 0 | 8.38 / 9.01 / 4 | +0.05 ms |
| Stories screen | 8.33 / 8.95 / 0 | 8.34 / 8.91 / 0 | as before |

Errors 0 and no queued frames in all eight rows. Dive is the only row that moved; its program count is 61 in both runs, so
none was added. Its earlier run is v365, and v369 changed dive's camera lens and shaders at load.

**The AR look** (q3x, airports AR chapter 6, occlusion on and automatic quality off, marked not comparable with the others):

| | v365 r187 | v370 |
|---|---|---|
| frames / mean / p95 / missed | 1180 / 8.55 / 9.97 / 17 | 1174 / 8.61 / 9.98 / 25 |

+0.06 ms mean, +8 missed; the worst frame 51.9 against 26.3 ms (one stall); programs 34 against 30, heap 209 against 186.
Read as about the same.

**Whole airports and tutorial** (q3x, `whole ... --pics 6 --view fixed`) against gate 2's r187 arm (B1 and B2, the earlier
runs; marks: missed frames a second B <= A + 1.0, GPU B <= A + 5 points, the weakest chapter's worst 5 s B <= A + 1.5 ms).

| story | earlier r187 (B1 / B2) | v370 | missed a second, v370 minus each | marks |
|---|---|---|---|---|
| airports | rfny 8.39 ms, 0.78 missed a s, GPU 76 %, worst 5 s 8.63 ms; i2rc 8.38, 0.71, 76 %, 8.60 | 8.40 ms, 0.93, GPU 77 %, worst 5 s 8.48 (at 81 s, 11 missed) | +0.15 / +0.22 | all pass |
| tutorial | 4bik 8.39, 0.81, 44 %, 8.45; 0frv 8.39, 0.82, 44 %, 8.42 | 8.41, 1.15, GPU 45 %, worst 5 s 8.50 (at 185 s, 13 missed) | +0.34 / +0.33 | all pass |

Chapter means moved -0.02 to +0.06 ms. Frames over 25 ms: airports 1 (earlier 5 and 2), tutorial 2 (earlier 3 and 2). No
sheet was made of these runs because no number looked off; their pictures are kept (`pic <id>`).

**The short runs after the release** (the headsets' own, `from auto`).
- q3x: five of six parts done; 19 stories at explore, errors 0, means 8.33 to 8.45 ms, p95 9.16 to 11.48 ms, missed 0 to 7
  in 5 s (highest ppicell 7, mutation 7, endo 5, airports 4). Part 4 (cdk5, exposome, proteins, spatial) *failed*: the
  page reloaded during its first step, which was our own `three default` of the same minutes. Not the flip's doing; not run
  again (q3u's short run covers those four). The status already showed r187 with 0 repairs when the measurer arrived.
- q3u: all six parts done, errors 0 in every row; 23 stories, explore means 8.33 to 8.48 ms; the most missed in 5 s:
  airports 11 (p95 15.23 ms), proteins 11, mutation 6, pass 5, topo 5, lbi 5, zoom 4, endo 4; the rest 8.33 ms with none.
  q3u's earlier r187 whole runs (part 83, `8-q3u`, H1 and H2) had means 8.38 to 8.46 ms and 0.67 to 2.04 missed a second:
  the means fall inside that range, and a 5 s slice is noisy.
- Programs in q3x's short run: airports 18, lbi 78, endo 61, dive 66, crowds 23, tutorial 30, ppicell 51, zoom 90, consistent
  with the look runs (airports 18 against 20, lbi 78 against 80, dive 66 against 61 at chapter 7). No comparison with v369's
  budget table was made (it has no program column).

**The switch back** (`three 128`, then the tutorial's budget, 190045-nr49): the page loaded `three-r128.min.js`; rev 128,
`three.asked` 128, 0 repairs, the tutorial opened (8d7378b4), no programs added, errors 0. q3x was then set back with
`three default`, and `status` shows *three* 187 (0 repairs), phase enter, held, no job running.

**Pictures.** `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/10-q3x/sheets/three-look.jpg` (8 pairs) and
`.../sheets/three-look-ar.jpg` (5 pairs), v365's r187 picture left and v370's right at the same moments; smaller copies
beside them (`small-*.jpg`); the single pictures in `.../10-q3x/look/` and `.../10-q3x/ar/`; the reports in the same folder
(`look.md`, `ar.md`, `short-*.md`, `q3u-short-*.md`), the measurer's report in
`.../stage1/work/v370-bench-report.txt`. All pairs look the same: same layout, colours and scenes; the differences are
moving parts only (the tutorial robot's arm and leg pose, the AR betweenness pillars and the airports globe at a slightly
different moment). The main conversation looked at the VR sheet itself.

**Readings (the main conversation's).**

1. *The flip does what it was for.* Both Quest 3s came up on r187 after the release with no switch set (q3u by itself;
   q3x's page was reopened once over adb and then came up on v370 and r187 by itself). Every report reads rev 187 and
   `three.asked` 187 with 0 repairs, GL errors 0, no page errors, no `187-fallback` or `187-failed`; the AR look on
   `XRWebGLLayer`, depth sensing off, settled 0.
2. *Pictures:* all eight VR pairs and five AR pairs match v365's r187 look at the same moments; only moving parts differ.
3. *Whole stories against gate 2's r187 arm:* airports and tutorial pass every mark (missed frames a second +0.15 and +0.22
   for airports, +0.34 and +0.33 for tutorial, against a mark of +1.0; GPU +1 point; the weakest chapter's worst 5 s
   within 0.1 ms).
4. *The look rows are as before but for dive chapter 7:* +0.41 ms mean and 60 against 37 missed frames in its window
   against v365. It matches the +0.8 missed frames a second dive showed in v369's round (part 86), which the owner chose to
   flip with and list for stage 2 (r187's own features one by one). Not new.
5. *The switch back works:* with `--three 128` the page loads `three-r128.min.js` (rev 128, asked 128, the tutorial opened,
   no programs added, no errors); q3x was left on the default, r187.
6. *The short runs after the release:* q3u's six parts all done, 23 stories at explore 8.33 to 8.48 ms, errors 0, as
   before. q3x's: five of six done, 19 stories 8.33 to 8.45 ms, errors 0; part 4 failed because our own `three default`
   reloaded the page during it: our doing, not the flip's, and not run again.

**Untested.** The Debug tab's three.js row and the studio offline (not reachable from the cloud); worn comfort and
controllers; sound unheard; q3x's short run for cdk5, exposome, proteins and spatial (q3u's has them); gate 2's per-story
comparison for the look rows of lbi and dive and the programs against v369's budget; q3u's own hand-run jobs (its short run
only, read); the Quest 2s were not run this round (the token budget).

**What follows.** Three.js stage 1 is done but for step 11 (r128 removed, one release later, only on the owner's word).
The owner's worn check of the flip on a headset is still to come. Dive is listed for stage 2. `main` stays at v362 until
the owner says. Logbook posts `2026-12-16-three-flip` and `2026-12-16-three-flip-measured` sent.

## 86. v369 on the Quest 3s: r187's shaders at load, the camera's lens, the protein crowd, dive (networks-v369, q3x and q3u, plan row TJ, stage 1, step 9)

**Why.** Step 8 (part 85) found r187 compiling shaders in the middle of a story (endo 8, starter-protein 4, zoom 4,
tutorial 3 programs; r128 none) and starter-protein's chapter 3 drawing half r128's triangles. v369 (16 December,
`whatsnew.json`) builds every r187 shader at load, and in a headset it lets the camera a story draws with keep its own
lens, as on r128 (r187 copied the eye's into it, so the protein crowd chose coarser balls); r128 is unchanged. The brief
was `bench-v369.md` (not in the repository). Nothing is fixed here: the agents measure, read and mark.

**When and what ran.** Release **networks-v369** throughout (no push came in), 16 December UTC, from 14:04 to about
15:50, two Sonnet measurers at once, one a headset: q3x (the verdict: the budget of all 32 stories on r187 against step
8's r128 arm, then whole stories in the order A B B A; A is r128, B is r187) and q3u (the second sample, order B A A B, no
budget). The whole round is `three-ab whole:endo,starter-protein,dive,drawlab,crowds --pics 4 --view fixed`; each arm
posts the five stories in that order. All 20 jobs a headset ended *done*, each on its arm's revision, 0 repairs, GL
errors 0 in every run. Both headsets were left on r128; nothing was cancelled, pushed or deleted. Job ids (prefix
`20261216-`):

| Arm | q3x | q3u |
|---|---|---|
| switch to r187 | 140405-qz1b | 140504-ppud |
| budget on r187, 32 stories | 140621-0vir to 140646-j8z9 (the list is `bench/9b-q3x/ids-budget-187.txt`; qubits 140626-i2s6, starter-protein 140644-q3h6) | none |
| 1 | A r128: endo 144544-f87k, starter-protein 144545-6y0n, dive 144545-2zmh, drawlab 144546-a3da, crowds 144547-4e34 | B r187: endo 140633-06qw, starter-protein 140634-0wj3, dive 140636-8ikz, drawlab 140636-c9if, crowds 140637-zumh |
| 2 | B r187: endo 150146-v3gc, starter-protein 150146-iywz, dive 150147-ndjc, drawlab 150148-p6li, crowds 150149-vi2s | A r128 (switch 142241-qv70): endo 142306-dmob, starter-protein 142307-k1vn, dive 142308-uc00, drawlab 142309-ok2e, crowds 142309-1l2q |
| 3 | B r187: endo 151818-ox3e, starter-protein 151819-aey8, dive 151820-ul12, drawlab 151820-ngk8, crowds 151821-rvwb | A r128: endo 143938-4vjd, starter-protein 143939-96cf, dive 143940-nx3u, drawlab 143940-8ahe, crowds 143941-ck54 |
| 4 | A r128: endo 153425-qdn4, starter-protein 153426-1ymi, dive 153427-bf57, drawlab 153427-4khw, crowds 153428-rmon | B r187: endo 145538-m8mz, starter-protein 145539-dm1a, dive 145539-srxi, drawlab 145540-5r3c, crowds 145541-nzf9 |
| `three default` | after the budget 144454-gvoy, and the round's own at its end | at the round's end |

q3x ran its budget before the round (its A arm waited for the budget's end). The q3u arm-1 and arm-4 switch ids were not
kept. `budget --read` printed its table to stdout (`--md` is ignored); the measurer saved it to `bench/9b-q3x/budget-all.md`.

**The pass marks** (q3x decides; q3u is the second sample).

| mark | q3x | q3u |
|---|---|---|
| Revision right in every job, 0 repairs; GL errors 0 | pass | pass |
| Programs built after a story opened: r187 at most r128's + 2 in every story | pass, and better: r187 at most r128's in every story, no OVER anywhere | no budget run |
| Draws an eye on r187 equal or fewer | pass except robots chapter 2, 11 against 10 (triangles equal; the live robots, as in step 8) | not recorded |
| Uploads within +10 % in every run row | pass: the only rises are robots +333 KB, tutorial +50 KB and starter-protein +127 KB, all under 0.3 % | not recorded |
| Frame time, step 8's marks (missed frames a second B <= A + 1.0, GPU B <= A + 5 points, weakest chapter's worst 5 s B <= A + 1.5 ms) | all five stories pass | all five pass on missed frames (the GPU and worst-5 s rows are not in `three-ab`'s table) |
| Frame time, gate 2's H5 (missed/s B <= A + max(0.5, 2 x spread); longest B <= A + max(30, 2 x spread); over 25 ms B <= A + max(3, 2 x spread)) | all five pass | all five pass (dive's longest and over-25-ms rows only through its wide spread) |
| Pictures: the crowd as detailed as r128's, nothing missing or doubled | pass (sheets starter-protein, endo looked at; dive's pair 2 below) | pass (starter-protein looked at; the other sheets not) |

**The budget** (q3x; r187 of v369 against r128 of v368's step 8 arm; 32 stories, every chapter and explore row and a run
row each). **No OVER anywhere**: the one `OVER` in the output is the legend. Programs built after a story opened, r187
against r128: 0 against 0 in endo, starter-protein, zoom, tutorial, hello, lbi, ovary, qubits, soil, starter-cell,
starter-data, starter-zoom and every other story not named here (step 8: endo +8, tutorial +3, starter-protein +4, zoom
+4, and 1 or 2 more in nine stories); micro 2 and 2, exposome 2 and 2, drawlab 6 and 6, dive 1 and 1, starter-net 1 and
1 (equal on both copies); nmd 0 against 1. Draws an eye are equal in every row but robots' chapter 2 (11 against 10) and
airports' chapter 1 (7 against 8, fewer).

starter-protein, r187 of v369 against r128 (and against v368's r187):

| row | draws r187 / r128 | triangles r187 (v368) / r128 |
|---|---|---|
| chapter 3 | 11 / 11 | 383.4k (192.6k) / 401.6k |
| explore | 9 / 9 | 235.6k (123.5k) / 235.5k |
| run, uploads | | 54731 KB (60950 KB, +11.6 %) / 54604 KB: +127 KB, +0.2 % |

Its 32 KB byte buffer (`Uint8Array` `bufferSubData`) is uploaded 52 times on r187 against 53 on r128 (v368: 295). Chapters
1, 2 and 4 are equal on both copies.

**The frame-time tables.** A is the mean of the two r128 runs, B of the two r187 runs; spread is the larger of the two
arms' run-to-run differences; the means are the 120 Hz floor on every story but drawlab and dive.

q3x (the verdict; A / B; GPU busy % and the weakest chapter's worst 5 s from the whole jobs):

| story | mean ms | missed a s | B - A (spread) | longest ms | over 25 ms | GPU % | worst 5 s ms |
|---|---|---|---|---|---|---|---|
| endo | 8.42 / 8.41 | 1.34 / 1.33 | -0.01 (0.14) | 45.4 / 44.4 | 3.5 / 4.5 | 71 / 70 | 8.58 / 8.57 |
| starter-protein | 8.37 / 8.38 | 0.71 / 0.77 | +0.06 (0.27) | 33.8 / 34.7 | 1.5 / 1.5 | 56.5 / 56 | 8.41 / 8.42 |
| dive | 9.13 / 9.21 | 4.95 / 5.74 | +0.79 (0.64) | 326.9 / 185.5 | 5 / 3.5 | 91 / 91 | 12.73 / 13.05 |
| drawlab | 9.65 / 9.54 | 11.6 / 10.8 | -0.8 (2.0) | 131.9 / 93.3 | 3.5 / 4.5 | 82.5 / 82.5 | 9.65 / 9.54 |
| crowds | 8.39 / 8.38 | 0.85 / 0.70 | -0.15 (0.20) | 28.8 / 29.0 | 0.5 / 1.0 | 59 / 59 | 8.40 / 8.39 |

q3u (the second sample):

| story | mean ms | missed a s | B - A (spread) | longest ms | over 25 ms |
|---|---|---|---|---|---|
| endo | 8.45 / 8.44 | 1.87 / 1.71 | -0.16 (0.23) | 47.6 / 48.5 | 4 / 4 |
| starter-protein | 8.40 / 8.39 | 1.11 / 0.91 | -0.20 (0.06) | 32.9 / 35.5 | 2 / 1 |
| dive | 10.14 / 10.03 | 18.3 / 16.9 | -1.41 (3.3) | 243.3 / 366.7 | 9.5 / 18 |
| drawlab | 9.70 / 9.78 | 13.1 / 13.9 | +0.8 (3.4) | 103.7 / 148.7 | 5 / 5.5 |
| crowds | 8.38 / 8.36 | 0.75 / 0.60 | -0.15 (0.10) | 29.2 / 30.0 | 0.5 / 1 |

Dive's missed frames a second per run on q3x: A 5.27 and 4.63, B 5.75 and 5.73 (gate 2, part 83: A 4.64, B 5.57, +0.93).
q3u's dive sits at 17 to 18 a second on both copies, another baseline: it is not compared with gate 2's.

**Pictures** (r128 left, r187 right, same moments, mean brightness in the corner; the first run of each arm).
q3x: `sheet-endo.jpg` 5 pairs, brightness 0.0 apart; `sheet-starter-protein.jpg` 4 pairs, -0.1, +0.7, 0.0, 0.0 (the
crowd, picture 2, shows the same surface detail on both); `sheet-dive.jpg` 5 pairs, four within 0.3, pair 2 33.3 against
61.2 (reading 4); `sheet-drawlab.jpg` and `sheet-crowds.jpg` one pair each (12.8 / 12.8 and 7.6 / 7.6). q3u:
`sheet-endo.jpg` 5.7/5.7, 6.3/6.2, 5.6/5.5, 7.4/7.2, 5.2/5.2; `sheet-starter-protein.jpg` 6.9/6.9, 34.6/34.7, 4.4/4.4,
9.5/9.5 (the same rough, craggy proteins beside the smooth balls on both copies, looked at); `sheet-dive.jpg` pair 3 53.3
against 54.7 (not looked at); drawlab 12.4 / 12.4 and crowds 7.2 / 7.2 (not looked at). The main conversation looked at
q3x's starter-protein sheet itself: the same crowd on both sides.

**Readings (the main conversation's).**

1. *v369 does what it was for on the Quest.* Programs built after a story has opened: on r187 now at most r128's in every
   story (0 in endo, starter-protein, zoom, tutorial, hello, lbi and the rest; micro, exposome, drawlab, dive and
   starter-net equal on both copies; nmd 0 against 1); no OVER anywhere. Endo's long frame is gone (longest 44.4 ms on
   r187 against 45.4 on r128; step 8 had 100 against 46).
2. *starter-protein on r187 draws r128's crowd:* chapter 3 11 draws and 383.4k triangles (r128 11 and 401.6k; v368
   192.6k), explore 9 and 235.6k (r128 9 and 235.5k); uploads +0.2 % (v368 +11.6 %), the 32 KB byte buffer 52 times
   (r128 53). The pictures show the same rough proteins on both copies on both headsets.
3. *Frame time:* all five stories pass step 8's marks and gate 2's H5 on q3x; q3u agrees (no contradiction by more than
   twice its spread). Dive on q3x: 4.95 against 5.74 missed frames a second (+0.79, spread 0.64; gate 2 had +0.93), mean
   +0.08 ms: the camera change did not move it. It is within the marks this time because this round's spread is wider,
   not because it shrank: the owner's answer stands (flip and list it for stage 2). Dive's longest frame (a load stall of
   about 330 ms on three of four runs on q3x, 153 to 408 ms on q3u on both copies) is noise from loading, not r187.
4. *Dive's picture pair 2 on q3x differs* (33.3 against 61.2) because each run caught a different moment of "Through the
   skin"; the second runs show the opposite pair. Not a fault.
5. *Robots chapter 2 still has one draw more on r187* (11 against 10; triangles equal), the live robots, as in step 8.

**Pictures' paths.** `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/9b-q3x/` (`sheet-endo.jpg`,
`sheet-starter-protein.jpg`, `sheet-dive.jpg`, `sheet-drawlab.jpg`, `sheet-crowds.jpg`, every picture under `pics/`,
`ab.md`, `budget-all.md`, `ids-budget-187.txt`, `notes.md`) and `.../bench/9b-q3u/` (the same sheets, `ab.md`, `notes.md`,
`pics/` for the first runs only). Logbook post `2026-12-16-three-v369-measured` sent.

**Untested.** Worn comfort, controllers in the hand, sound unheard; q3u's draws, programs and uploads (no budget there);
q3u's GPU busy and weakest-chapter figures (not in `three-ab`'s table); q3u's dive, drawlab and crowds sheets and q3x's
second-run pictures not looked at; load time of micro and endo on r187 (each builds one shader more at load, v369's
`whatsnew`); the Quest 2s were not run.

**What follows.** The flip (step 10, v370: r187 the default on `dev`, r128 a per-device choice in developer mode) is built
and under review; it is released once its review and fix round are in, then measured on both Quest 3s (`bench-10.md`).

## 85. Every story whole on r187 against r128 on the Quest 3s (networks-v368, q3x and q3u, plan row TJ, stage 1, step 8)

**Why.** Gate 2 (part 83) and part 84 measured four stories closely (airports, lbi, tutorial, dive). Step 8 plays every
other story whole once on each copy, so that no story flips to r187 unseen: the 28 stories of the two halves **H1**
(nmd, endo, pet, micro, ovary, qubits, mutation, topo, pass, soil, cdk5, exposome, proteins, spatial) and **H2** (ppicell,
flock, robots, cellstress, crowds, drawlab, hello, starter-body, starter-cell, starter-data, starter-net, starter-protein,
starter-zoom, zoom). The brief was `bench-8.md` (not in the repository). Nothing is fixed here: the agents measure, read
and mark.

**When and what ran.** Release **networks-v368** throughout (no push came in), 16 December UTC, two Sonnet measurers at
once, one a headset: q3x (the verdict, order A H1, B H1, B H2, A H2; A is r128, B is r187) from 03:18 (its last quarter posted at 08:04) and q3u (the
second sample, order B H1, A H1, A H2, B H2) from 03:22 to 08:36. Every quarter is a `whole <half> --three <arm> --pics 4
--view fixed` of 14 stories (an hour to two hours); 56 whole jobs a headset, every one ended *done*, every job's revision
matched its arm, 0 repairs. q3x then ran the budgets of all 32 stories on both copies (about 08:44 to 09:24 UTC) and, after reading the table, the
re-run below (10:11 to 10:22). Both headsets were left on r128; nothing was cancelled,
pushed or deleted. Job ids (prefix `20261216-`; story ids in the order of the halves above):

| Quarter, arm, half | q3x | q3u |
|---|---|---|
| arm switch | r128 031745-caw5 | r187 031748-dbj0 |
| 1: H1 | A r128: nmd 031810-hcc3, endo 031811-3p2r, pet 031811-dntp, micro 031812-sgk3, ovary 031812-eh2h, qubits 031813-xg1j, mutation 031814-0wxb, topo 031815-j37c, pass 031815-1hvh, soil 031816-5hn8, cdk5 031817-lleu, exposome 031817-uxbw, proteins 031818-sao3, spatial 031819-1mk9 | B r187: nmd 032215-o6av, endo 032216-6ukk, pet 032216-4ggw, micro 032217-zne2, ovary 032218-dar4, qubits 032218-yxjg, mutation 032219-wtni, topo 032220-ovcb, pass 032220-zmyr, soil 032221-lxd9, cdk5 032222-pfqn, exposome 032222-ba41, proteins 032223-smit, spatial 032224-dnji |
| arm switch | r187 052701-ke3m | r128 (inside `whole`, id not captured) |
| 2: H1 | B r187: nmd 052726-jwo9, endo 052726-r599, pet 052727-zsb2, micro 052728-9dhz, ovary 052728-8c8v, qubits 052729-5e0y, mutation 052730-aual, topo 052730-1fg0, pass 052731-caa8, soil 052732-64bp, cdk5 052732-9sg9, exposome 052733-tl6u, proteins 052733-v5fp, spatial 052734-wt9l | A r128: nmd 051909-2m14, endo 051909-oeao, pet 051910-34m2, micro 051911-50j8, ovary 051911-mkol, qubits 051912-zqk6, mutation 051913-uy7u, topo 051913-6zky, pass 051914-brs3, soil 051915-vkiq, cdk5 051915-9an6, exposome 051916-2z60, proteins 051917-gmku, spatial 051917-lak2 |
| arm switch | r187 072424-mbc0 | r128 071710-19sh |
| 3: H2 | B r187: ppicell 072449-vhlj, flock 072450-1874, robots 072451-rqvu, cellstress 072451-knup, crowds 072452-no3a, drawlab 072453-v2f1, hello 072453-k0zu, starter-body 072454-yag1, starter-cell 072455-5fnr, starter-data 072456-qkl9, starter-net 072456-ukiz, starter-protein 072457-64ca, starter-zoom 072458-wldr, zoom 072458-rwy1 | A r128: ppicell 071735-mbv0, flock 071736-zbr8, robots 071737-pnqu, cellstress 071738-42dy, crowds 071738-rxpo, drawlab 071739-ufw0, hello 071740-j6bq, starter-body 071741-xb26, starter-cell 071741-d32g, starter-data 071742-nbjk, starter-net 071743-ow0k, starter-protein 071743-o994, starter-zoom 071744-yr25, zoom 071745-jwcv |
| arm switch | r128 080419-hvtf | r187 075652-658d |
| 4: H2 | A r128: ppicell 080444-xsrp, flock 080445-urud, robots 080445-6ipt, cellstress 080446-aqag, crowds 080447-4t9u, drawlab 080448-f8gz, hello 080448-ouq8, starter-body 080449-nl2s, starter-cell 080450-r2yc, starter-data 080450-ae1u, starter-net 080451-kmcs, starter-protein 080452-m8as, starter-zoom 080452-xisr, zoom 080453-nik2 | B r187: ppicell 075718-vjl3, flock 075718-0mar, robots 075719-0eyc, cellstress 075720-cite, crowds 075720-fjm9, drawlab 075721-sihe, hello 075722-vcca, starter-body 075723-8jjc, starter-cell 075723-evqu, starter-data 075724-0es2, starter-net 075725-yicn, starter-protein 075726-zbd6, starter-zoom 075727-v0mr, zoom 075727-0049 |
| budget r128 (32 stories) | arm switch 084404-n8t4; jobs 084429-gtz1 to 084452-nuzl | none |
| budget r187 (32 stories) | arm switch 092326-fw4p; jobs 092351-liq4 to 092414-59zg | none |
| `three default` | 100329-ecfj | 083631-xiw1 |
| re-run, A B B A (`three-ab whole:cellstress,drawlab`) | A 101135-bw9g (cellstress), 101136-9ogu (drawlab); B 101600-3r6k, 101601-6pr0; B 101746-x5gp, 101747-n58v; A 101932-73rw, 101933-v2ib; switches 101110-6ass, 101535-n3yh, 101721-gdfm, 101907-olwp; default 102052-yvu7 | none |

q3u's own `from auto` jobs 031212-9qsk (lost before ours) and 031744-1gkf were not touched. A whole job does not record
the session rows (`xrSettled`, layer kind, `hasDepthSensing`, foveation) nor draws, programs or uploads: those come from
parts 83 and 84 and, for the counts, from q3x's budgets. `whole --read` took `--against` as one comma-joined value, and
wrote its table to stdout (the measurers saved it and paired the arms by story).

**The pass marks** (q3x decides; q3u is the second sample).

| mark | q3x | q3u |
|---|---|---|
| H1 revision right in every job, 0 repairs | pass: r128 on every A job, r187 on every B job | pass (the same) |
| H1 page and GL errors 0; every story reaches explore mode | pass: `errs` 0 and GL 0 in every chapter, 56 of 56 in explore | pass: `errs` 0 in all 56, 56 of 56 in explore |
| H1 `xrSettled` 0, layer `XRWebGLLayer`, `hasDepthSensing` false | not recorded by whole jobs (read in parts 83 and 84: all as marked) | not recorded |
| H3 no `OVER` in the budget | **OVER in programs only**, four stories: endo +8, tutorial +3, starter-protein +4, zoom +4 (no chapter row OVER) | no budget run |
| H3 draws an eye on r187 equal or fewer | pass except robots chapter 2, 11 against 10 (a live simulation; below the budget's own limit) | not recorded |
| H3 uploads at most +10 % a kind | run totals within -6 % to +0.4 % except starter-protein +11.6 % (54604 to 60950 KB; the baseline holds no per-kind figures) | not recorded |
| H4 pictures: nothing missing, flipped, doubled, stuck opaque; brightness within 5 % | pass by eye on the pairs looked at; 24 of 28 stories within 5 % in every pair; the outliers are live scenes at other moments (reading 1) | pass by eye on sheets H1-1, H2-1, H2-2 and by numbers on the rest |
| frame time, a story at a time (missed frames a second B <= A + 1.0, GPU B <= A + 5 points, weakest chapter's worst 5 s B <= A + 1.5 ms) | 26 of 28 pass; **cellstress +1.50 and drawlab +1.60 missed a second fail by the letter**, both pass the re-run below | 28 of 28 pass (drawlab +1.00 exactly, at the limit; cellstress -0.40) |

**The stories on q3x** (A r128 / B r187; mean ms and missed frames a second, then the longest frame in ms, GPU busy in
percent, draws an eye summed over the chapters and explore, programs, uploads in KB; whole jobs, 28 stories; the counts
from the budgets). The means are the 120 Hz floor (8.35 to 8.45 ms) on every story but drawlab.

| story | mean ms | missed a s | longest | GPU % | draws | programs | uploads KB (change) | verdict |
|---|---|---|---|---|---|---|---|---|
| nmd | 8.37 / 8.37 | 0.58 / 0.65 | 34 / 66 | 80 / 80 | 135 / 135 | 1 / 1 | 145724 / 145709 (-0.0 %) | pass |
| endo | 8.42 / 8.42 | 1.35 / 1.34 | 46 / 100 | 71 / 70 | 153 / 153 | 0 / 8 | 161680 / 161447 (-0.1 %) | pass on frame time; programs +8 |
| pet | 8.37 / 8.38 | 0.61 / 0.65 | 50 / 50 | 73 / 72 | 71 / 71 | 0 / 0 | 83252 / 78453 (-5.8 %) | pass |
| micro | 8.38 / 8.38 | 0.70 / 0.70 | 60 / 58 | 65 / 64 | 109 / 109 | 2 / 3 | 119010 / 119010 | pass |
| ovary | 8.37 / 8.37 | 0.58 / 0.63 | 39 / 38 | 55 / 56 | 96 / 96 | 0 / 1 | 123260 / 123260 | pass |
| qubits | 8.38 / 8.37 | 0.60 / 0.46 | 42 / 42 | 51 / 51 | 124 / 124 | 0 / 1 | 135159 / 135417 (+0.2 %) | pass |
| mutation | 8.38 / 8.38 | 0.68 / 0.65 | 50 / 38 | 47 / 47 | 76 / 76 | 0 / 0 | 144866 / 145472 (+0.4 %) | pass |
| topo | 8.38 / 8.38 | 0.73 / 0.73 | 34 / 49 | 63 / 63 | 81 / 81 | 0 / 0 | 361974 / 361022 (-0.3 %) | pass |
| pass | 8.40 / 8.41 | 0.82 / 0.95 | 35 / 42 | 60 / 60 | 77 / 77 | 0 / 0 | 179067 / 177959 (-0.6 %) | pass |
| soil | 8.37 / 8.38 | 0.60 / 0.64 | 51 / 33 | 68 / 68 | 127 / 127 | 0 / 1 | 113650 / 108850 (-4.2 %) | pass |
| cdk5 | 8.37 / 8.37 | 0.51 / 0.53 | 31 / 43 | 52 / 52 | 130 / 130 | 0 / 0 | 152428 / 152389 | pass |
| exposome | 8.37 / 8.37 | 0.50 / 0.47 | 50 / 42 | 65 / 65 | 78 / 78 | 2 / 2 | 111346 / 111354 | pass |
| proteins | 8.37 / 8.36 | 0.52 / 0.43 | 38 / 45 | 47 / 47 | 86 / 86 | 0 / 0 | 121248 / 121248 | pass |
| spatial | 8.37 / 8.39 | 0.58 / 0.79 | 31 / 30 | 59 / 58 | 226 / 226 | 0 / 0 | 123599 / 123595 | pass |
| ppicell | 8.41 / 8.41 | 1.15 / 1.23 | 50 / 100 | 71 / 70 | 139 / 139 | 0 / 0 | 122452 / 122452 | pass |
| flock | 8.37 / 8.37 | 0.55 / 0.55 | 21 / 32 | 41 / 40 | 20.5 / 20.5 | 0 / 0 | 79802 / 79717 (-0.1 %) | pass |
| robots | 8.36 / 8.38 | 0.46 / 0.71 | 19 / 28 | 52 / 51 | 64 / 65 | 0 / 0 | 199636 / 199814 (+0.1 %) | pass; chapter 2 draws +1 |
| cellstress | 8.35 / 8.45 | 0.30 / 1.80 | 16 / 35 | 64 / 64 | 18 / 18 | 0 / 0 | 17728 / 17728 | fail by the letter; passes the re-run |
| crowds | 8.39 / 8.38 | 0.90 / 1.00 | 25 / 35 | 59 / 59 | 8 / 8 | 0 / 0 | 23162 / 22782 (-1.6 %) | pass |
| drawlab | 9.63 / 9.75 | 11.40 / 13.00 | 120 / 148 | 82 / 82 | 8 / 8 | 6 / 6 | 51477 / 51477 | fail by the letter; passes the re-run |
| hello | 8.37 / 8.36 | 0.47 / 0.42 | 27 / 17 | 44 / 43 | 53 / 53 | 0 / 2 | 133491 / 133199 (-0.2 %) | pass |
| starter-body | 8.37 / 8.37 | 0.47 / 0.61 | 40 / 47 | 60 / 60 | 51 / 51 | 0 / 0 | 62863 / 62863 | pass |
| starter-cell | 8.38 / 8.35 | 0.76 / 0.31 | 28 / 18 | 49 / 49 | 54 / 54 | 0 / 1 | 51487 / 51487 | pass |
| starter-data | 8.37 / 8.35 | 0.61 / 0.24 | 25 / 17 | 43 / 42 | 68 / 68 | 0 / 1 | 62121 / 62121 | pass |
| starter-net | 8.40 / 8.39 | 1.18 / 0.91 | 31 / 32 | 49 / 49 | 20 / 20 | 1 / 1 | 30607 / 30607 | pass |
| starter-protein | 8.37 / 8.37 | 0.70 / 0.48 | 20 / 33 | 56 / 53 | 31.0 / 27.1 | 0 / 4 | 54604 / 60950 (+11.6 %) | pass on frame time; programs +4, uploads +11.6 % |
| starter-zoom | 8.36 / 8.38 | 0.65 / 0.69 | 30 / 40 | 50 / 49 | 43 / 43 | 0 / 1 | 62481 / 62481 | pass |
| zoom | 8.38 / 8.39 | 0.69 / 0.81 | 49 / 54 | 55 / 54 | 208 / 208 | 0 / 4 | 172248 / 172284 | pass on frame time; programs +4 |

The weakest chapter's worst 5 s differs by -0.08 to +0.14 ms in every story but cellstress (+0.09) and drawlab (+0.12),
all inside +1.5. Frames over 25 ms: 0 to 11 on both copies (ppicell 11 / 13 the most). The largest differences in the 26
passing stories are +0.25 missed a second (robots) and +0.21 (spatial); the longest frames of nmd (34 / 66), endo (46 /
100) and ppicell (50 / 100) are single hitches, endo's probably the compiled programs (reading 3).

**q3u in short** (the second sample; mean, missed a second A / B, GPU busy equal within 3 points). Every story's mean is
8.36 to 8.43 ms on both copies, except drawlab 9.67 / 9.76. Missed frames a second B minus A: -0.59 (starter-net) to
+0.54 (endo, 1.50 to 2.04, its weakest chapter 3 at 5.17 missed a second on r187 with GPU 88 %), spatial +0.28, drawlab
+1.00 (12.6 / 13.6, GPU 82 / 81, longest 163 / 150: heavy on both copies already). cellstress -0.40, crowds -0.30. Longest
frames swing both ways (endo +30, robots +25, flock -33), single hitches. No story fails; drawlab sits at the limit.
q3u disagrees with q3x on cellstress (q3x +1.50, q3u -0.40), which is why q3x's was named for a re-run alone.

**The budget** (q3x; the r128 arm of this release is the baseline, not `tools/bench/budgets/quest-3.json`; `budget --read
<r187 ids> --against budget-all-r128-q3x.json`, its output saved from stdout to `budget-all.md`). 32 stories, 256 chapter
and explore rows and 32 run rows: 284 rows ok, **5 OVER, all in the programs column of four stories**, none in a chapter or
explore row; calls and triangles flag nothing. Run rows of the four: endo 8 against 0 programs, tutorial 3 against 0,
starter-protein 4 against 0, zoom 4 against 0 (uploads equal except starter-protein). r187 also compiles 1 program in lbi,
micro, ovary, qubits, soil, starter-cell, starter-data and starter-zoom and 2 in hello, all within the limit of +2. r128
compiles 0 programs during the run in every story. Draws an eye are equal in every row but robots' chapter 2 (10 against
11) and starter-protein's (fewer: chapter 3 11 against 9). The command exited 1 because of the four.

**Brightness and pictures.** Mean grey of the 640 px pictures, r187 against r128: every pair within 5 % in 24 of 28
stories on q3x and all but a few on q3u. Outside, all live or timing: **robots** (q3x pictures 3 to 5 +49 %, +31 %, +31 %;
q3u -7.9 %, -22.7 %, -22.4 %, picture 2 +6.7 %), pass (q3x picture 2 -42.5 %, q3u -11 %: the fish are a live simulation),
ppicell picture 3 (q3x +24.7 %, q3u -18.6 %: another moment of the cell, the rest of its pairs 0.0 %), cdk5 picture 4 (q3x
+23 %: another panel and time), proteins picture 4 (q3x -10 %: a moment later), hello picture 4 (q3u +12.4 %: a panel
button on one arm only), starter-net picture 3 (q3u +9.4 %), starter-zoom picture 3 (q3x +6.8 %), ovary picture 2 (q3x
-6.4 %, q3u +5.7 %), starter-protein (q3u picture 3 +4.6 %, picture 5 -3.6 %). The scenes are dark (means 4 to 16 of
255), so a small pixel change is a large percentage. Nothing missing, flipped, doubled or stuck opaque in the pairs looked
at (q3x: the outlier pairs only; q3u: sheets H1-1, H2-1 and H2-2 whole). Not looked at: lbi's and ppicell's see-through
order near the eye, drawlab's crowds and starter-net's labels got no dedicated look; the Stories screen's miniatures were
not examined (made on r128 by design until step 11).

**The re-run of cellstress and drawlab** (q3x, 10:11 to 10:22 UTC, `three-ab whole:cellstress,drawlab --order abba --pics
2 --view fixed`; `bench/8r-q3x/ab.md`). All 8 jobs done, each on its arm, 0 repairs, GL errors 0. B minus A, with the
spread (the larger of one arm's two runs apart):

| measure | cellstress A / B | B - A | spread | drawlab A / B | B - A | spread |
|---|---|---:|---:|---|---:|---:|
| mean ms | 8.36 / 8.39 | +0.03 | 0.03 | 9.61 / 9.55 | -0.06 | 0.1 |
| missed a second (limit +1.0) | 3.60 / 4.35 | +0.75 | 0.5 | 11.2 / 11.4 | +0.2 | 1.2 |
| GPU busy % (limit +5) | 70 / 71 | +1 | 2 | 73 / 74 | +1 | 2 |
| weakest 5 s, mean ms (limit +1.5) | 8.365 / 8.38 | +0.015 | | 9.61 / 9.545 | -0.065 | |
| script ms | 1.305 / 1.36 | +0.055 | | 1.915 / 1.805 | -0.11 | |
| longest frame ms | 23.11 / 29.74 | +6.6 | 13.7 | 83.35 / 40.82 | -42.5 | 80 |
| frames over 25 ms | 0 / 0.5 | +0.5 | 1 | 5 / 2.5 | -2.5 | 1 |

Missed a second per run: cellstress A 3.4 and 3.8, B 4.6 and 4.1; drawlab A 11.2 and 11.2, B 12.0 and 10.8 (drawlab's
first A run had one 123 ms frame; cellstress's one r187 run had a single 36.6 ms frame). The pictures of both stories
look alike on both copies (the pairs bw9g / 3r6k picture 2 and 9ogu / 6pr0 picture 1 looked at).

**Readings (the main conversation's).**

1. *Robots' pictures differ only where the live robots stand.* On q3x two r128 moments show no robot in shot and their
   r187 pairs do; on q3u three r187 moments show none and their r128 pairs do; the floor map and the cleaned trail are
   drawn the same on both copies (`bench/8-q3x/outliers-H2.jpg`, `bench/8-q3u/chk-robots.png`). Not a fault.
2. *cellstress and drawlab pass.* Over the missed-frames mark by the letter in step 8's single runs (+1.50 and +1.60 on
   q3x), they pass an A B B A round on q3x (+0.75 with a spread of 0.5, +0.2 with a spread of 1.2; GPU, script and worst
   5 s all within). Step 8's single runs were noise.
3. *The budget's programs are not a measuring artefact* (gate 2 guessed so): r128 compiles 0 programs during the run in
   every story, r187 compiles some (endo 8, starter-protein 4, zoom 4, tutorial 3; lbi, micro, ovary, qubits, soil,
   starter-cell, starter-data, starter-zoom 1; hello 2). It is a real difference: r187 compiles shaders mid-story. An
   Opus builder is fixing it for release v369 (step 9's reserve; its first finding: r187 keys a program by whether its
   material is opaque, so a fade that turns a material see-through compiles a second program); being fixed. Endo's
   longest frame on q3x, 46 to 100 ms, is probably that.
4. *starter-protein on r187 draws half the triangles in chapter 3* (401.6k on r128, 192.6k on r187; draws 11 and 9;
   explore 235.5k and 123.5k) and uploads 11.6 % more (almost all one 32 KB byte buffer uploaded 295 times against 53):
   being looked into with the same fix; its pictures (q3u's pairs within 5 %) show no missing part at sheet size.
5. *Panel uploads look doubled in the budget's `by` list on r187 only by the counter's split* (r128 counts the panel's
   upload as texImage2D plus texSubImage2D, r187 as texSubImage2D twice): the bytes are equal.
6. *The owner's answers before the flip* (16 December, about 10:30 UTC, multiple choice): dive's +0.93 missed frames a
   second on q3x, *Flip and list it*; r187's mid-story shaders if the fix leaves one to three in a story, *Flip if frame
   time passes*.

**Pictures** (r128 left, r187 right). q3x, `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/8-q3x/`:
`sheet-H1-pic3-1.jpg`, `sheet-H1-pic3-2.jpg`, `sheet-H2-pic3-1.jpg`, `sheet-H2-pic3-2.jpg` (picture 3 of each story, 7
stories a sheet), `outliers.jpg` (pass, cdk5, proteins, ovary), `outliers-H2.jpg` (robots 3 and 4, ppicell 3, starter-zoom
3), every picture under `pics-r128-H1/`, `pics-r187-H1/`, `pics-r128-H2/`, `pics-r187-H2/`; tables `paired.txt`,
`whole-H1.out`, `whole-H2.out`, `budget-all.md`, `budget-all-r128-q3x.json`. q3u, `.../bench/8-q3u/`: `sheet-H1-1.png`
to `sheet-H1-3.png`, `sheet-H2-1.png` to `sheet-H2-3.png` (picture 3 and 5 of each, 5 stories a sheet), `chk-robots.png`,
`chk-pass-ovary-pic2.png`, `cmp-H1.md`, `cmp-H2.md`, `pics-128-H1/` and the like. Re-run: `.../bench/8r-q3x/` (`ab.md`,
`pics/`). Logbook post `2026-12-16-three-every-story` sent.

**Untested.** Worn comfort, controllers in the hand, sound unheard; `xrSettled`, layer kind, `hasDepthSensing` and
foveation of these jobs (whole jobs do not record them; parts 83 and 84 read them on the same release); q3u's draws,
programs and uploads (no budget there); the Stories screen's miniatures; lbi's and ppicell's see-through order near the
eye, drawlab's crowds and starter-net's labels by eye; q3x's sheets H1-pic3-1 and the others were not all viewed whole;
the Quest 2s were not run.

**What follows.** v369 (the shader fix and starter-protein) measured on q3x (the budgets of the touched stories, their
frame-time rows), then the flip (step 10: r187 the default on `dev`), with dive's row listed for stage 2.

## 84. v367 and v368 on the Quest 3s: the studio's tags, the eyes' order, the standard material, gate 2's unread rows, the budgets (networks-v368, q3x and q3u, plan row TJ, stage 1, step 9)

**Why.** v367 (the studio's editing tags, finding of part 81) and v368 (r187's standard material lit as r128's; r128's
order of the eyes behind `COMPAT.eyeOrder`, off, for Dive's +0.7 ms) were pushed together at 02:12 UTC on 16 December.
This round measures them, reads the rows gate 2 (part 83) left unread, and runs the budgets again. The brief was
`bench-v368.md` (not in the repository). Nothing is fixed here: the agents measure, read and mark.

**When and what ran.** Release **networks-v368** throughout, 02:15 to 03:10 UTC on 16 December (no push came in), two
Sonnet measurers at once, one a headset: q3x (the verdict, order abba; it needed one `send reload` as the stale shell
showed v366) and q3u (the witness, order baab). Parts: **T** the studio's tags (`studio-edit`, `--view fixed`, r128 then
r187), **E** the eyes' order (r187 only, probe `eyes`, 2 rounds of 10 s, dive, tutorial, lbi), **M** the standard material
(`three-ab`, zoom, hello, starter-data, lbi, dive), **G** gate 2's unread rows (read from the jobs, no headset time) and
**B** the budgets again (q3x only). Both headsets were left on r128; nothing was cancelled, pushed or deleted. Job ids
(prefix `20261216-`):

| Part, arm | q3x | q3u |
|---|---|---|
| T A r128 / B r187 | 021952-wm7c / 022652-z5is | 022106-xlwh / 022749-1sd7 |
| E dive, tutorial, lbi | 023248-vxvh, -ba6x, -q43y | 023402-hmj9, 023404-01q5, 023405-c012 |
| M A1 / B1 / B2 / A2 | 024050-vss1 / 024427-vfqm / 024759-xiek / 025133-klt5 | B1 024241-cvzg / A1 024617-wryx / A2 024952-9bbt / B2 025327-70eb |
| B budget r128 (airports, lbi, tutorial, hello) | 025602-lp6a, 025603-ole7, -mx1b, 025604-k8zh | none |
| B budget r187 | 030316-jbbe, 030317-v83w, -6uum, 030318-wn1l | none |
| G (read only) | the 24 gate 2 jobs of part 83 | the same, q3u's |

**T. The studio's tags.** 35 of 35 steps ok on both arms on both headsets (idle, point, select, cycle, cubes, move, Undo
twice, size, panel, near idle and near move), both at 120 Hz in AR. Frame means r128 / r187 in ms. q3x: idle 8.79 / 8.55,
point 9.24 / 9.00, select 9.21 / 8.85, cycle 9.35 / 9.12, cubes 9.23 / 9.04, move 9.30 / 9.23, size 9.33 / 9.00 (panel not
read). q3u: viewing 8.37 / 8.43, edit idle 8.77 / 8.85, point 9.29 / 9.55, select 9.32 / 9.41, cycle 9.51 / 9.73, cubes
9.41 / 9.62, move 9.37 / 9.70, size 9.38 / 9.60, panel 9.22 / 9.43, near idle 8.38 / 8.43, near move 8.53 / 8.59 (q3u's
r187 up to +0.3 ms in the edit steps, q3x's 0.04 to 0.36 lower).

| tag | r128 | r187, v368 | r187, v366 (part 81) |
|---|---|---|---|
| names above items ("Cloud - 1.6k" and its dark box, "Entry (everyone, once) - stays", "Clippy") | readable | the same, readable | garbled |
| small tags round items (Title: Mac, Wallpaper, Welcome screen, Boot screen, Hourglass) | readable | the same | garbled, mirrored |
| hover and selection label ("Startup swell", the Item pane) | readable | the same | garbled strip at the top |

Read by eye, q3x with a close-up crop (r128 above, r187 below): the tags are **gone** (the garbling), not smaller; the
only other difference is the cloud model, a little lighter on r187.

**E. The eyes' order, r187 only** (`'eye'` = a, `'object'` = b; q3x abba, q3u baab; the spread is the larger range of one
arm's own stretch means; a saving is real above twice the spread). Arm b never fell back (frames above `n`, misses 0, `why`
empty, the probe's own `kept` says `eye`).

| story, headset | a mean | b mean | b - a | spread | p95 a / b | missed a / b | js a / b | calls | b frames / n |
|---|---:|---:|---:|---:|---|---|---|---|---|
| dive q3x | 8.97 | 8.85 | -0.12 | 0.06 | 10.66 / 10.34 | 103 / 129 | 1.52 / 1.50 | 14 / 14 | 5042 / 4537 |
| tutorial q3x | 8.36 | 8.34 | -0.02 | 0.05 | 9.17 / 9.17 | 14 / 6 | 1.97 / 1.94 | 19 / 19 | 5348 / 4808 |
| lbi q3x | 8.33 | 8.33 | 0.00 | 0.02 | 9.04 / 8.98 | 2 / 0 | 1.44 / 1.45 | 7 / 7 | 5347 / 4808 |
| dive q3u | 10.74 | 10.40 | -0.34 | 0.90 | 15.38 / 14.96 | 1203 / 1095 | 1.43 / 1.42 | 14 / 14 | 4272 / 3866 |
| tutorial q3u | 8.36 | 8.34 | -0.02 | 0.06 | 9.21 / 9.19 | 14 / 4 | 2.07 / 2.06 | 19 / 19 | 5355 / 4813 |
| lbi q3u | 8.33 | 8.35 | +0.02 | 0.09 | 9.07 / 9.06 | 0 / 10 | 1.46 / 1.50 | 7 / 7 | 5342 / 4801 |

Dive on q3x: every b stretch (8.83 to 8.89) is under every a stretch (8.95 to 8.99), but the saving is exactly twice the
spread and arm b missed more frames (129 against 103), nowhere near the +0.7 ms the setting was meant to return. On q3u
dive ran at about 10.5 ms with 25 to 30 % of frames missed on both arms, so its +0.7 ms is not reproduced either. Tutorial
and lbi are at the 120 Hz floor on both. No saving that counts anywhere.

**M. The standard material, A/B** (mean grey of the 640 px picture, PIL `L`, mean of the two runs of an arm; r187 against
r128). q3x: zoom t60 6.35 / 6.36 (+0.08 %), hello t40 4.60 / 4.60 (-0.01 %), starter-data t25 15.07 / 15.07 (0.00 %), lbi
t300 6.08 / 6.08 (-0.01 %), dive t120 55.39 / 55.39 (-0.01 %). q3u: zoom 6.35 / 6.35 (+0.02 %), hello 4.59 / 4.59
(-0.01 %), starter-data 15.06 / 15.06 (-0.01 %), lbi 6.08 / 6.08 (+0.03 %), dive 55.39 / 55.40 (+0.01 %). All within 0.1 %
against the 1 % mark; zoom and starter-data are no longer about 1.2 % darker. Most frames are mostly black (means 4.6 to
15), so the figure weighs less there; by eye nothing differs. Frame means r128 / r187 in ms (B - A, spread): q3x zoom
8.38 / 8.39 (+0.01), hello 8.40 / 8.34 (-0.06), starter-data 8.34 / 8.34 (0), lbi 8.35 / 8.36 (+0.01), dive 8.86 / 9.05
(+0.19, spread 0.13); q3u zoom 8.47 / 8.40 (-0.06), hello 8.39 / 8.33 (-0.06), starter-data 8.33 / 8.33, lbi 8.36 / 8.38
(+0.02), dive 9.03 / 9.09 (+0.06, spread 0.07). Missed frames a second r128 -> r187: q3x dive 3.76 -> 2.78, zoom 2.1 ->
0.7; q3u dive 4.0 -> 2.3. GL errors 0 throughout.

**G. Gate 2's unread rows** (read with `show --json` from the 24 jobs of part 83 on each headset). Same on both arms and
both headsets: `xrSettled` 0, layer `XRWebGLLayer`, GL and page errors 0, no `THREE.` text (q3x's records keep no console
text at all), `hasDepthSensing` false on r187 (absent on r128), **foveation read back 0.5 on q3u** (q3x's job records have
no such field), the refresh rate 120 Hz in every measured stretch (W jobs do not set it; vrapi fps about 118 to 119).
GPU busy, equal on the two copies on both headsets: airports 76 to 77 %, lbi 61 to 62, tutorial 44 to 45, dive 88 to 91,
S 55 to 56 (q3x) and 65 (q3u), AR 81 to 82 (q3x) and 89 to 90 (q3u). Script ms r187 against r128: about 0.1 higher in the
whole stories (q3x airports 1.08 to 1.12 / 1.01, lbi 1.94 to 2.04 / 1.91 to 1.92, tutorial 1.88 / 1.73 to 1.79, dive 1.69 /
1.50 to 1.57; q3u airports 1.10 to 1.13 / 1.09, dive 1.70 to 1.76 / 1.57 to 1.58). The longest frame in the first 10 s after
an open (approximated from the first stretch): q3x 16 to 27 ms in W except lbi B1 at 50 ms and dive 36 to 45; q3u 15 to
26 ms in W and S, one AR r128 frame of 49 ms (a one-off). Hello's 200 more cubes (S), the cadence:

| headset, arm | frames a second in the 200 stretch | mean ms | js ms | missed a second |
|---|---:|---:|---:|---:|
| q3x r128 | 106 to 108 (vrapi 113.9 / 114.5) | 9.26 to 9.39 | 4.5 to 4.6 | 0.2 to 0.6 |
| q3x r187 | 116 to 117 (vrapi 118.8 / 119.1) | 8.48 to 8.57 | 2.9 to 3.0 | 2.9 to 3.7 |
| q3u r128 | 96 (946 to 970 frames in 10 s; vrapi 108.8 / 109.0) | 10.40 to 10.50 | 5.5 | 1.45 / 2.19 |
| q3u r187 | 116 (1158 to 1159; vrapi 118.0 / 118.4) | 8.64 to 8.69 | 3.0 | 3.30 / 3.93 |

The refresh setting was 120 Hz on both arms (the 0-ball stretch ran 120 frames a second on both); r128 under that load
falls to a slower steady cadence, so its frames come evenly and few count as missed, while r187 stays near 120 Hz and its
extra misses are single drops on the faster cadence.

**B. The budgets again** (q3x; `three default` reload first, then r128 and r187 budgets of airports, lbi, tutorial,
hello; `budget.md` written from stdout, nothing into `tools/bench/budgets/`). Draws an eye are equal in every chapter,
**airports' chapter 1 now 8 and 8** (gate 2: 7 against 8); triangles equal (lbi chapter 10 -0.1 k). Shader programs
r187 against r128 (run rows): airports 0 / 0, lbi +1, tutorial +3 (**OVER**, limit +2), hello +2; r128 added 0 programs
in every story, even straight after the reload. Uploads: airports +5868 KB, lbi +30, tutorial -5200, hello -871 (ok). No
chapter row OVER.

**Readings (the main conversation's).**

1. *T: the studio's editing tags are drawn right on r187 on both Quest 3s* (gone, not smaller), every edit step passes on
   both arms. The finding of part 81 is closed.
2. *E: `COMPAT.eyeOrder` `'object'` gives no saving that counts.* Dive -0.12 ms on q3x (exactly twice its spread, with
   more missed frames in arm b, 129 against 103) and -0.34 ms on q3u (spread 0.90); tutorial and lbi equal; arm b never
   fell back. Kept at `'eye'`, r187's own order; the code stays in compat, off.
3. *M: r187's standard material is as bright as r128's on both headsets* (every moment within 0.1 %). Closed.
4. *G: gate 2's H1 and H2 pass.* Session rows, layer kind, depth sensing (false on r187), page errors, foveation (0.5, from
   q3u), refresh rate 120 Hz, GPU busy equal; script ms about 0.1 ms higher on r187 in the whole stories. The hello
   stretch is a cadence difference, r187 better (about 116 to 117 frames a second against 96 to 107, script 3.0 against
   4.5 to 5.5 ms); its extra missed frames are drops on a faster cadence.
5. *B: airports' chapter 1 draws now agree; the programs still differ* (tutorial 3 against 0, OVER by one; lbi +1, hello
   +2): r187 keys a program by whether its material is see-through (`tools/three/README.md`, "Programs"), so the count is
   r187's own, not a fault; listed for the owner.
6. *What stays beyond the pass marks:* dive's missed frames a second on q3x (+0.93 against a limit of +0.6; q3u +0.22),
   which nothing in compat holds (the eye order did not help). By the plan it goes to the owner as one multiple-choice
   question at the flip (flip and list it, recommended under 1 missed frame a second). Everything else goes on: step 8
   (every story whole on both copies) next.

**Pictures** (r128 left, r187 right unless said). q3x, `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/9-q3x/`:
`sheet-T.png` (columns r128, v368 r187, v366 r187; rows pictures 3, 4, 6, 9), `crop-T-tags.png` (r128 above, r187 below),
`sheet-T-3.png`, `-4`, `-6`, `-9`, `sheet-M-1.png` and `sheet-M-2.png`, singles under `edit-r128/`, `edit-r187/`, `std-A1/`
to `std-A2/`; tables `edit-r128.md`, `edit-r187.md`, `std.md`, `E-table.txt`, `G-table.txt`, `budget.md`. q3u, the same
under `.../bench/9-q3u/`: `sheet-T-pic3.png`, `-pic4`, `-pic5`, `-pic8`, `sheet-M-1.png` to `sheet-M-5.png`,
`sheet-M-all.png`, `g-summary.txt`, `brightness-M.txt`. Logbook post `2026-12-16-three-fixes-measured` sent.

**Untested.** Worn comfort, controllers in the hand, the studio's grips and arrows in a hand (the tags were read only in
the bench's fixed view); sound unheard; foveation on q3x (no field in its records); the Quest 2s were not run.

**What follows.** Step 8: every story whole on both copies; then the flip (step 10), with dive's missed frames as the
owner's one question.

## 83. Gate 2: r128 against r187 as they are, on the Quest 3s (networks-v366, q3x and q3u, plan row TJ, stage 1, step 7)

**Why.** Gate 2 of stage 1: the same release on both arms, A r128 and B r187, A/B on both Quest 3s, to decide whether
r187 may become the default without the owner's worn check. Pass marks H1 to H5 (errors and session, foveation, counts,
pictures, frame time), read on q3x; q3u is the witness (a mark counts as contradicted only where q3u's B minus A differs
by more than twice q3u's own spread). The brief was `bench-7.md` (not in the repository). Nothing is fixed here: the
agents measure, read and mark.

**When and what ran.** Release **networks-v366** throughout (no push came in), from 23:05 UTC on 15 December to 02:11 UTC
on 16 December, two Sonnet measurers at once, one a headset (q3x decides, order abba; q3u witness, order baab). The cloud
machine restarted at about 00:50 and a second pair of agents carried on from the first pair's state files. q3x's dive B2
whole-story run failed when bench mode's twelve hours ended (job 20261215-235526-67rk) and was run again at 00:56
(`three 187` 20261216-005555-u65t, whole dive 20261216-005620-y4h3; its rows are computed by hand from the job's table,
`w-dive-b2.md`, its longest frame is the rounded 33 ms, and its pictures were not fetched). Parts: **W** whole stories
(airports, lbi, tutorial, dive; `three-ab whole:... --pics 6 --view fixed`), **S** stretches (`three-gate` plan), **AR**
(`three-look-ar`, airports chapter 6), the glow devshots once an arm, and the **budget** (q3x only, eight stories a copy).
Both headsets were left on r128 (q3x `three default` 20261216-021052-04ej, q3u 20261216-014119-m9do); nothing was
cancelled, pushed or deleted. Job ids (prefix `20261215-` or `20261216-`; every job's revision matched its arm, 0 repairs):

| Part, arm | q3x | q3u |
|---|---|---|
| W A1 / B1 (r128 / r187) | A1 230501-yzlh, -vbv2, -9fnm, -45la (airports, lbi, tutorial, dive); B1 233020-rfny, -djte, -4bik, -6xr6 | B1 2305xx (czny, gq0g, eccn, 7o4n); A1 233017-9wn3, -l0jw, -o67a, -ifj7 |
| W B2 / A2 | B2 235524-i2rc, -ufie, -0frv (dive 67rk failed, rerun y4h3); A2 20261216-002206-kgjp, -mrmr, -qeyp, -bcsp | A2 235535-obff, -kvwc, -zzix, -21p7; B2 002053-veqy, -h1i7, -sb4x, -q8uj |
| S (three-gate) | A1 004826-oit9, B1 010357-1upc, B2 011204-zijy, A2 012015-dy6t | B1 004704-dfbv, A1 005621-p4zw, A2 010429-xru1, B2 011238-4fp5 |
| AR (three-look-ar) | A1 012953-fxdw, B1 013258-on77, B2 013558-nyfz, A2 013857-9k39 | B1 012057-m1rv, A1 012330-ho2x, A2 012604-cn9p, B2 012837-q5lx |
| Glow (plan, devshot) | r128 014455-fm7e, 014642-xvn0; r187 014716-0v2f, 014918-wuxi | r128 013259-avii, 013438-4yfl; r187 013829-taor, 014054-w9i6 (first try 013515-sgat, 013740-u4ot) |
| Budget r128 | 015022-zseb (airports), -jki1, -hry6, -0vyo, -4cbo, -1uck, -5053, -a87o (hello) | none (q3x only) |
| Budget r187 | 020041-6jzz (airports), -j2us, -tk7b, -wfdb, -du7e, -kwkg, -yubb, -7ev7 (hello) | none |

The glow recipe in the brief (a devshot while the plan's last wait runs) cannot work: the adb helper refuses a screenshot
while a job runs (SPEC 41.5). Both agents took the devshots about 20 s after each plan job ended, with airports still in
AR explore (a q3x devshot job taken while a plan ran, 014535-zlqw, and q3u's 013426-8hx6 failed on purpose or by this rule).

**Pass marks, q3x (decides) and q3u (witness).**

| Mark | q3x | q3u (witness) |
|---|---|---|
| H1 errors and session | **Pass on what was read, partly not read.** Every job on its arm's revision, GL errors 0 in every W, S and AR row, all 8 whole-story runs end in explore mode, no `THREE.` text in 9 jobs scanned. **Not read:** `xrSettled`, layer kind, `hasDepthSensing`, page-error lists (not in three-ab's tables). | Same, 12 whole runs explore; the same rows not read. |
| H2 foveation | **Not read** (no foveation figure in the jobs). | Not read. |
| H3 counts | **Fail by the letter, probably an artefact.** One OVER: tutorial programs 0 on r128 against 3 on r187 (+3, limit +2); lbi 0 against 1, hello 0 against 2 (within the limit); dive, drawlab, starter-net 1, 6, 1 on both. Draws an eye equal in every row but airports chapter 1 (8 on r187, 7 on r128: more, so a small finding). Triangles equal (lbi chapter 10 -0.1 k). Uploads (KB, r187 / r128): airports 128,758 / 121,289 (+6.2 %), lbi 212,266 / 216,987 (-2.2 %), tutorial 125,756 / 130,942 (-4 %), hello 133,761 / 133,532, dive, drawlab, starter-net equal, crowds 23,154 / 23,162: all within +10 %. | No budget on q3u. |
| H4 pictures | **Pass with one outlier and the glow not comparable.** 28 whole-story pairs, S (4 pairs twice) and AR (5 pairs twice): nothing missing, flipped or doubled, nothing stuck opaque; brightness within 5 % except tutorial picture 6 (+14.1 %, 6.03 to 6.89: a timing difference, reading 1 below). Dive -1.4 to +0.7 %, lbi -0.7 to +0.2 %, airports -0.9 to +0.7 %, S -0.3 to 0.0 %, AR -0.4 to +0.9 %. Lbi's see-through order not seen at contact-sheet size. | 27 pairs within +2.2 % (airports picture 5 the largest, then +1.0 %); tutorial picture 6 +0.2 %. Glow looks alike, not comparable by number. |
| H5 frame time | **Fail by the letter in two rows** (reading 2 below): dive missed frames a second 4.64 / 5.57 (+0.93, limit +0.6); S hello with 200 more cubes, missed +2.87 and +3.02 a second (limits +1.98 and +1.4). Every mean ms and every over-25-ms row is within the rule. Not read per row: GPU busy (whole-story GPU %: airports 76, lbi 61, tutorial 44, dive 91, equal on both), script ms, the longest frame in the first 10 s after an open. | Dive missed +0.22 (spread 0.47) pass; hello 200 b4 missed +2.59 (spread 1.25, limit 2.5, over by 0.09), b2 +1.0 (pass); all other rows pass; GPU busy, script ms, first 10 s not read. |

q3u contradicts nothing of q3x's by more than twice q3u's spread (a witness note: its dive missed-frames row is within
its spread, its hello rows are the same direction as q3x's).

**Part W, whole stories** (A = mean of two r128 runs, B = mean of two r187 runs, spread = the larger of |A1 - A2| and
|B1 - B2|). q3x first, q3u after the slash:

| Story, row | A | B | B - A | spread |
|---|---|---|---|---|
| airports mean ms | 8.39 / 8.40 | 8.38 / 8.40 | -0.01 / 0.00 | 0 / 0.02 |
| airports missed/s | 0.80 / 0.99 | 0.74 / 1.07 | -0.06 / +0.07 | 0.06 / 0.24 |
| airports longest ms | 30.74 / 35.99 | 29.79 / 38.49 | -0.95 / +2.50 | 8.81 / 15.75 |
| airports over 25 ms | 4.5 / 4 | 3.5 / 3 | -1 / -1 | 3 / 2 |
| lbi mean ms | 8.39 / 8.40 | 8.39 / 8.41 | 0 / 0 | 0 / 0.01 |
| lbi missed/s | 0.81 / 1.08 | 0.79 / 1.11 | -0.02 / +0.03 | 0.07 / 0.13 |
| lbi longest ms | 43.31 / 46.33 | 50.05 / 49.52 | +6.74 / +3.19 | 0.22 / 8.24 |
| lbi over 25 ms | 7.5 / 8.5 | 10.5 / 15.5 | +3 / +7 | 5 / 7 |
| tutorial mean ms | 8.38 / 8.41 | 8.39 / 8.42 | +0.01 / +0.01 | 0 / 0.01 |
| tutorial missed/s | 0.68 / 1.13 | 0.81 / 1.24 | +0.13 / +0.11 | 0.09 / 0.14 |
| tutorial longest ms | 34.97 / 27.96 | 33.80 / 33.37 | -1.17 / +5.41 | 1.84 / 13.87 |
| tutorial over 25 ms | 1.5 / 0.5 | 2.5 / 2 | +1 / +1.5 | 1 / 1 |
| dive mean ms | 9.07 / 9.45 | 9.135 / 9.46 | +0.065 / +0.01 | 0.01 / 0.03 |
| dive missed/s | 4.64 / 10.32 | 5.57 / 10.54 | +0.93 / +0.22 | 0.30 / 0.47 |
| dive longest ms | 40.14 / 49.82 | 35.83 / 49.76 | -4.31 / -0.07 | 8.67 / 17.08 |
| dive over 25 ms | 2 / 7 | 2.5 / 7.5 | +0.5 / +0.5 | 3 / 5 |

GL errors 0 in every row. Lbi's longest frame on q3x is 50 ms on both r187 runs against 43 on r128 (spread 0.22);
q3u's is also higher (49.5 / 46.3, inside its spread of 8). Unexplained; not one of the marks (the first 10 s after an open
was not read), and lbi's see-through order near the eye (known in advance) could not be seen at sheet size.

**Part S, stretches** (three-gate; mean ms / missed a second; B - A), q3x then q3u, the rows that are not flat:

| Stretch | q3x A / B | q3x B - A | q3u A / B | q3u B - A |
|---|---|---|---|---|
| drawlab hidden c100k b2 (heaviest) | 20.18 / 20.44 ms; 61.99 / 65.55 | +0.26 ms (+1.3 %); +3.56 (spread 1.9, pass) | 20.43 / 20.61; 67.45 / 68.0 | +0.18; +0.55 (spread 0.8) |
| hello.many=200 (b2) | 9.34 / 8.53; 0.40 / 3.27 | -0.81 ms; +2.87 (spread 0.79) | 10.52 / 8.65; 2.3 / 3.3 | -1.87; +1.0 (spread 1.0) |
| hello.many=200 (b4) | 9.28 / 8.53; 0.40 / 3.42 | -0.76 ms; +3.02 (spread 0.5) | 10.38 / 8.68; 1.34 / 3.93 | -1.70; +2.59 (spread 1.25) |

Every other S row (drawlab a, b1, ab1, c; crowds explore; starter-net whole network; hello.many=0 twice; studio bliss-xp) has
a mean within 0.03 ms on q3x and within 0.02 ms on q3u, missed a second within +/-0.4, frames over 25 ms 0 or -0.5 to
0, GL errors 0. The studio's stretch has no picture, so the studio's garbled tags (fixed in v367) could not show.

**Part AR** (airports chapter 6): q3x mean 8.56 / 8.56 ms (B - A 0, spread 0.04), missed 2.44 / 2.33 (-0.11, spread 0.69),
p95 9.93 / 9.90, over 25 ms 1.5 / 0.5, GL 0; q3u 8.59 / 8.57 (-0.02), missed 2.08 / 2.03, p95 10.12 / 10.04, over 25 ms
0.5 / 0, GL 0. Pass on both.

**Dive's chapters** (q3x, A2 against B2 mean ms): chapter 3 10.42 to 10.59 (+0.17; missed 20.5 to 23.17, GPU 97 %),
chapter 7 9.10 to 9.37 (+0.27; missed 2.2 to 5.07), chapter 10 10.40 to 10.59 (+0.19), chapter 2 9.53 to 9.56, chapters 5,
6 and 11 +0.08 to +0.09, chapters 4 and 12 -0.07 and -0.01. The weakest chapters on r187 are dive 3, airports 6 (8.43 ms,
1.43 missed), lbi 2 (8.43 ms, 1.33) and tutorial 2 (8.40 ms, 1.0); other chapters of airports, lbi and tutorial are within
0.05 ms. Worst 5 s: dive 42 s, 11.01 ms and 134 missed frames on r187. q3u's dive chapters: chapter 2 +0.13, 3 +0.28 and
+0.22, 6 +0.33 and +0.23, 10 +0.18 and -0.43, 11 -0.27 and -0.13 ms; worst 5 s r187 13.27 ms / 190 missed at 203 s against
13.40 / 203 on r128. This is the known dive item (part 78: +0.7 ms; here the whole-story mean is only +0.065 ms).

**Brightness** (mean luma, r187 against r128). q3x: airports -0.9 to +0.7 %, lbi -0.7 to +0.2 %, tutorial -0.6 to +0.9 %
except picture 6, dive -1.4 to +0.7 %, S -0.3 to 0.0 %, AR -0.4 to +0.9 %. q3u: airports -0.1 to +2.2 %, lbi -0.5 to +0.1,
tutorial 0.0 to +0.2, dive -0.2 to +0.2. No sign of the 4 % darkening of r187's standard material in these views
(v368 changes the material's lighting anyway; part 84 measures it).

**Budget** (q3x, `bench.mjs budget`, eight stories a copy, one OVER, reading 3 below): programs r187 / r128 airports 0 / 0,
lbi 1 / 0, tutorial 3 / 0 (OVER), dive 1 / 1, drawlab 6 / 6, crowds 0 / 0, starter-net 1 / 1, hello 2 / 0; draws an eye
equal but airports chapter 1 (8 / 7); uploads as in the H3 row.

**Glow devshots** (airports, AR, over passthrough): not comparable. q3x: r128 clean (mean luma 11.01); r187's caught the
"What is new in v366" shell panel in front of half the view (once after a reload; 15.72); the plans' own 640 px pictures
are equal (6.81 / 6.81). q3u: r128 8.39; r187 try 1 19.63 (the same panel), retry 10.93 with the globe nearer and larger
(about 1.3 times the glow area). By eye, where visible, the glow's colour and ring edge look alike on both headsets; no
missing glow, no hard edge, nothing stuck opaque. A retake with a fixed head pose is not possible from the cloud.

**Readings (the main conversation's).**

1. *Tutorial picture 6 on q3x (+14.1 % on r187) is a timing difference, not a render fault.* q3x's r187 picture was taken
   a moment earlier in the guide's "Powering down" ending (its light strips still lit, the credits not yet shown). q3u's
   pair of the same moment is alike on both copies (+0.2 %, both dark).
2. *H5 on q3x fails by the letter in two rows, neither a clear cost.* Dive's missed frames a second (A 4.64, B 5.57,
   +0.93 against a limit of +0.6) with the mean only +0.065 ms (chapters 3, 7 and 10 about +0.2 ms); q3u +0.22, within its
   spread, so no contradiction by the witness rule. Part S's hello with 200 more cubes: missed +2.9 and +3.0 a second on
   r187, but its mean is 0.8 ms lower on r187 on q3x and 1.7 to 1.9 ms lower on q3u: probably a different refresh cadence
   on r128 under that load (r128 sits on a 10.4 ms step, r187 at 8.65 ms), being checked in the v368 round.
3. *H3's one OVER is probably the measuring.* The r128 budget most likely ran in a page whose programs were already
   linked (0 programs in tutorial, lbi and hello), the r187 one right after a reload; to be run again in the v368 round.
   H1's session rows (`xrSettled`, layer kind, depth sensing), H2's foveation, GPU busy, script ms and the first 10 s after
   an open were not read by gate 2's agents (they read only three-ab's tables); the v368 round reads them from the jobs.

**Pictures** (r128 left, r187 right, same moment). q3x, `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/7-q3x/`:
`sheet-W-airports.png`, `sheet-W-lbi.png`, `sheet-W-tutorial.png`, `sheet-W-dive.png`, `sheet-S-A1B1.png`,
`sheet-S-A2B2.png`, `sheet-glow.png`, `tut6.png` (the tutorial pair alone), single pictures under `pics/`. q3u, the same
under `.../bench/7-q3u/`: `sheet-W-airports.png`, `-lbi`, `-tutorial`, `-dive`, `sheet-glow.png`, `sheet-glow2.png`, the
single pictures under `pics/` and `glow-r128.jpg`, `glow-r187.jpg`, `glow-r187b.jpg`; q3u's pair of tutorial picture 6 is
`.../stage1/work/q3u-tut6.png`. Numbers: `w.md`, `w-dive-b2.md`, `w-chapters.md`, `s.md`, `ar.md`, `budget.md`, the
brightness files. Logbook post `2026-12-16-three-gate-2` sent.

**Untested.** Worn comfort, controllers in the hand, the real feel of the head's motion; sound unheard; the glow over
passthrough judged by eye only in non-matching framings; lbi's see-through order at full size; the studio's tags (no
studio picture in these parts; v367); the Quest 2s were not run.

**What follows.** v367 (the studio's tags) and v368 (r187's standard material lit as r128's; r128's order of the eyes
behind `COMPAT.eyeOrder`, off, for the probe `eyes`) were pushed at 02:12 UTC on 16 December. Their headset round
(part 84) measures the tags, the eyes' order in dive, the tutorial and lbi, the standard material's brightness, gate 2's
unread rows and the budgets again; then the verdict and step 8.

## 82. The shared rooms with r187 beside r128 on the Quest 3s (networks-v366, q3x and q3u, plan row TJ, stage 1, step 6)

**Why.** Step 6 of stage 1 (no release; run on **networks-v366**, `dev`, the evening of 15 December 2026, before gate 2):
does a shared room still work when one headset runs r187 and the other r128, and does a single headset on r187 pass the
`rooms` plan? Part 69 (v363) is the presenter record to match: 59 steps on the actor, 54 on each seer, 23 sync points.

**What ran.** One Sonnet measurer, both Quest 3s, about 22:42 to 23:00 UTC; release v366 throughout. The plans
`together` and `presenter` (one headset acts, the other sees) three times, then `rooms` on q3x alone. Job ids (prefix
`20261215-`; the first is the acting headset):

| Run | Arm | together | presenter |
|---|---|---|---|
| 1 | both r128 | 224214-xd9s (q3x), 224214-n54n (q3u) | 224409-j9ib (q3x), 224409-0541 (q3u) |
| 2 | q3x r187, q3u r128 | 224555-p24f (q3x), 224555-vf7u (q3u) | 224735-icvq (q3x), 224735-eqw0 (q3u) |
| 3 | q3u r187, q3x r128 | 225433-fbf2 (q3u), 225433-98l7 (q3x) | 225557-n1dc (q3u), 225557-fw4n (q3x) |
| 4 | q3x r187 alone | `rooms` part 1 225746-v9mz, part 2 225903-pflj | |

One send failed and was sent again: a run 3 `together` (224923-5oi9 and i0c6) stopped at step 4 with "at most 4 bench
rooms at once: each goes 600 s after it empties", four earlier rooms still open. That is the relay's limit, not three.js;
the measurer waited to 22:54 and sent it again (the run 3 row). Plans that open a room must be at least 10 minutes apart
from the fifth room on. The revision of each arm was read from `status` (the `show` output has no `rev` field). Both
headsets were left on r128, idle (last `three default` on q3x 230009-dqu0).

**Result.**

| Run | Plan | Steps passed (acting, seeing) | Sync points met | Page / `THREE.` errors | Fallback |
|---|---|---|---|---|---|
| 1, 2, 3 | together | 50/50, 38/38 | 16/16 | 0 | none |
| 1, 2, 3 | presenter | 59/59, 54/54 | 23/23 | 0 | none |
| 4 | rooms (q3x alone, r187) | 33/33 (part 1), 37/37 (part 2) | none (one headset) | 0 | none |

Runs 2 and 3 (mixed) match run 1 (both r128) step for step; every step was "yes", no soft failure, no sync point "not
reached" or "differs". The presenter numbers are those of part 69 on v363. The beam from an r187 actor is drawn on an
r128 seer. Nothing fell back to r128. `rooms` was not run on r128, so run 4 has no like-for-like reference (the last
`rooms` record, `docs/headset-runs-2026-12-06.md` part 1 on v293, differs in plan and shell, not a three.js comparison).

**Frame time** (mean ms, p95; one 10 s stretch each, noted, not a verdict):

| Stretch | Run 1 (both r128) | Run 2 (q3x r187) | Run 3 (q3u r187) |
|---|---|---|---|
| hello together, acting | q3x 8.36, 9.13 | q3x 8.36, 9.15 | q3u 8.36, 9.33 |
| hello together, seeing | q3u 8.34, 9.43 | q3u 8.35, 9.42 | q3x 8.35, 9.06 |
| studio together, acting | q3x 14.89, 16.41 (679 missed) | q3x 13.09, 14.63 (533) | q3u 13.08, 14.72 (550) |
| studio together, seeing | q3u 14.35, 16.2 | q3u 14.49, 16.26 | q3x 12.44, 13.92 |

The studio in a room is over 8.33 ms on both copies; r187 is about 13.1 against 14.9 ms on the acting headset, from single
samples, so not read as an improvement.

**Pictures.** `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/6-rooms/`: `sheet-together.jpg` (top q3x,
bottom q3u, runs 1 to 3 left to right: the "Room calibrated" card and the orange calibration crosses, alike on every arm),
`sheet-presenter-pic1.jpg`, `-pic2.jpg`, `-pic3.jpg`, `-pic23.jpg` (the presenter's beam and end ball, the "Six
handshakes" panel, "Presenter mode is off", the Experiments arc: alike), `sheet-rooms-r187.jpg` (7 pictures of the
`rooms` plan, readable). Per-job `.md`, `.show` and `.log` files are in the same folder. Logbook post
`2026-12-15-three-rooms-on-r187` sent.

**Untested.** Name signs, bodies and hands as r187 draws them: none is in any picture (the bench headsets lie still and
the `together` plan takes no picture in its studio stretch), so they were not judged; talk; the studio's editing tags in
a room (garbled on r187, part 81); worn comfort, controllers in the hand, real room alignment between two worn headsets;
sound unheard. A Quest 2 was not used. The pictures are small and dark, so a thin name sign could be missed.

## 81. The studio on r187 beside r128 on the Quest 3s (networks-v366, q3x and q3u, plan row TJ, stage 1, step 5)

**Why.** Step 5 of stage 1 (release **networks-v366**, `dev`, pushed about 21:55 UTC on 15 December 2026; docs at
`5934e5c5`; the state of it is `docs/now.md`'s 21:45 line) built the studio per copy: its 14 add-ons as r187's own, the
studio's core, converter and editor chosen by revision, no compat repairs left. This part measures the studio on r187
against r128 on both Quest 3s.

**What ran.** Two Sonnet measurers, one headset each, at the same time, about 21:55 to 22:35 UTC. Each waited for
`| networks-v366 |` four times in a row, then ran arm A on r128 (the plans `studio-edit`, `datanet`, `studio-look`),
switched (`three 187`: **0 repairs**, as expected after v365's 5), ran arm B and switched back. Studio build id 017c26ea
on both arms. The headsets' own auto jobs were not cancelled. Job ids (prefix `20261215-`):

| | q3x r128 | q3x r187 | q3u r128 | q3u r187 |
|---|---|---|---|---|
| studio-edit | 215354-wven | 220823-5l4c | 215959-l8cf | 221736-p64b |
| datanet (2,000 nodes, 6,000 links) | 215942-fr6v | 221337-4h6b | 220548-rfyj | 222327-ygxi |
| studio-look | 220426-nedc | 221821-zj7m | 221346-cj2t (first try i3om missed its pictures) | 222844-i1i5 |

Switch jobs on q3x: `three 187` 220756-jpbn, back to r128 222045-xh2c. Both headsets were left on r128 (`r128 (0
repairs)`, idle). All jobs `done`, every step passed on both arms, `errs` (GL errors) 0 in every measured row, page
errors none. A devshot cannot be taken while a job runs (known), so the r187 devshots were taken after the jobs (q3x's
returned "No device screenshots"; q3u's r128 and r187 pair is in the folder).

**studio-edit, q3x** (mean ms / worst ms / missed; r128 then r187):

| segment | r128 | r187 |
|---|---|---|
| viewing | 8.40 / 16.1 / 13 | 8.42 / 16.1 / 14 |
| edit idle | 8.70 / 18.6 / 10 | 8.65 / 15.6 / 11 |
| point | 9.00 / 20.6 / 6 | 9.10 / 19.3 / 8 |
| select | 9.00 / 25.8 / 8 | 9.18 / 28.2 / 7 |
| cycle (20 s) | 9.18 / 32.1 / 44 | 9.36 / 31.5 / 42 |
| cubes | 9.07 / 20.0 / 17 | 9.11 / 19.0 / 10 |
| move | 9.08 / 23.1 / 10 | 9.30 / 20.2 / 12 |
| size | 9.24 / 17.5 / 7 | 9.17 / 16.9 / 3 |
| panel | 9.13 / 16.5 / 7 | 9.00 / 16.2 / 8 |
| near idle | 8.36 / 15.1 / 4 | 8.35 / 16.0 / 2 |
| near move | 8.46 / 25.0 / 19 | 8.52 / 22.7 / 29 |
| viewing again | 8.38 / 16.2 / 11 | 8.46 / 16.0 / 23 |

p95 within about 0.5 ms; JS time a frame about equal. VrApi over the whole job: r128 112.7 fps, GPU 53 %, CPU 40 %; r187
112 fps, 50 %, 40 %.

**studio-edit, q3u** (mean ms / missed; r128 then r187): viewing 8.44 / 17 and 8.43 / 15; edit idle 8.90 / 6 and 8.75 / 10;
point 9.50 / 11 and 9.31 / 13; select 9.40 / 8 and 9.24 / 7; cycle 9.75 / 51 and 9.51 / 56; cubes 9.65 / 19 and 9.40 / 17;
move 9.68 / 11 and 9.50 / 11; size 9.65 / 7 and 9.36 / 3; panel 9.49 / 7 and 9.26 / 9; near idle 8.39 / 12 and 8.44 / 14;
near move 8.54 / 38 and 8.55 / 36; viewing again 8.50 / 27 and 8.55 / 31. JS time a frame about 0.2 ms lower on r187 in the
edit segments. Draws alike (about 35 viewing, 50 editing); programs alive 28 to 31 on r128 against 35 to 39 on r187 (noted).
Edit segments on the two copies are within 0 to 0.3 ms on both headsets.

**datanet.** Flat at 8.33 ms on both arms and both headsets (q3x r128 8.33 to 8.39, r187 8.33 to 8.35; q3u r128 8.33 to
8.36, r187 8.33 to 8.38); p95 about 8.9 to 9.0; uploads alike (q3u 22,016 KB on both); the pick, selection, card-carried and
Back probes passed on both. Single hitches: q3u r187 one 53 ms frame (r128 had a 25 ms one), q3x r128 worst 24 to 38 ms
in its ray rows, r187 at most 25 ms. q3x live textures and geometries 30 to 40 and 31 to 33 on r128, 24 to 35 and 24 to 26 on r187.

**studio-look.** The studio and bliss-xp open on r187 on both headsets. q3x: studio start 8.33 ms on both; bliss-xp 8.41
(p95 9.64, 15 missed) on r128 against 8.46 (10.19, 22) on r187. q3u: studio start 8.58 (38 missed) on r128 against 8.33
(0) on r187; bliss-xp 8.54 (33) against 8.59 (40). Noise.

**The finding: the editing tags are garbled on r187, on both Quest 3s.** While editing, the item tags drawn at the top of
the view differ: r128 draws dark boxes with light text ("Entry [everyone, once] - stays", "Cloud - 1.6k", "Clippy", the
small tags round the bliss screen such as "Title: Ntsc 1.2k"); r187 draws the same tags as white text on the scene with
the dark box missing, stretched and clipped, other words ("Recycle Bin: reading & Door outsi" where r128 reads "Entry
[everyone, once] - stays"), "Cloud - 1.6k" missing, and the small tags as black bars or wrong words. Before editing (the
first picture) the two are alike; from "edit point" on they differ, every time. It looks like a tag atlas drawn from the
wrong region or page on r187 (an immutable texture re-used at a new size, or a sub-upload r187 treats differently); step
3 fixed the shell's and the engine's, the studio's own tag code was not looked at. Headless did not catch it (the smoke
block "edit speed" passed on r187; the studio's r187 picture identity cannot run, `xrsame` and `panelsame` refuse
`--three` for the studio). q3x's measurer saw it as "minor, picture only"; q3u's measurer wrote "no differences" and was
wrong: the main conversation read q3u's pictures 3, 4 and 6 and found the same fault. Everything else in the pictures
(bliss wallpaper, window, taskbar, cloud, panel, arrows, selection outline, data network labels and the 898 picture card)
is alike on both arms. A fix is being built as release v367, to be measured on both Quest 3s after gate 2.

**Pictures.** q3x `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/5-q3x/`: `pair-pic3.jpg` (r128 left, r187
right, the clearest), `pairs-small.jpg`, `sheet-edit.jpg` (r128 top row, r187 bottom, edit pictures 1, 3, 4, 6, 8),
`sheet-datanet.jpg`, `sheet-look.jpg`, `studio-r128.jpg`. q3u `.../5-q3u/`: `sheet-edit.jpg`, `pairs-small.jpg`,
`sheet-datanet.jpg`, `sheet-look.jpg`, `sheet-devshots.jpg`, `studio-r128.jpg`, `studio-r187.jpg`. The finding's text:
`.../threejs/stage1/bench/5-findings-studio-tags.md`. Logbook post `2026-12-15-three-studio-on-r187` sent.

**Untested.** Worn comfort; the grips and arrows in a real hand (the pretend hand moved an object 20 cm and Undo restored
it on both arms); sound (unheard); the studio with the owner's own scenes (GLB and KTX2 loads, Convert on a laptop);
`xrSettled` and the page's console lines (the bench reports carry only `errs`, 0); the studio on a Quest 2 (not measured).

## 80. The stories' own code on r187's names on the Quest 3s (networks-v365 with step 4, q3x and q3u, plan row TJ, stage 1, step 4)

**Why.** Step 4 of stage 1 (commit `55fd2c0b`, pushed to `dev` at about 19:28 UTC on 15 December 2026, package only, so the
release stayed **networks-v365**; `needs` 365 for 15 stories) moved the stories' own code to r187's names: update ranges
in 10 stories, robots' copy in r187's order, `needsUpdate` on drawlab's and nmd's data textures, lbi's morph flags on r128
only and its `vColor` shader errors fixed on r187, the four story-own engine copies' lights times `COMPAT.LIGHT`,
drawlab's `boundingSphere` NaN and its swallowed errors. r128 is unchanged (the headless identity proofs). This part looks
again at the four things part 79 left open.

**What ran.** Two Sonnet measurers, one headset each, at the same time, about 19:30 to 20:00 UTC: q3x and q3u. Each waited
for `| networks-v365 |` three times in a row, sent `reload` (q3x job 20261215-193346-whvd, q3u 20261215-193142-8zz7, the
latter taken after about 200 s behind the headset's own auto job), then ran arm A on r128, switched (`three 187`, 5
repairs), ran arm B and switched back. The headsets' own auto jobs ran meanwhile and were not cancelled. One run an arm,
5 s a stretch, 120 Hz, view fixed. Job ids (prefix `20261215-`):

| | q3x | q3u |
|---|---|---|
| three default (r128) | 193535-vit2 | 194059-np1f |
| three-look r128 | 193956-9hl1 | 194154-j48v |
| three-look-ar r128 | 194444-ztzn | 194711-m2b3 |
| three 187 (5 repairs) | 194722-j0p0 | 194951-v40x |
| three-look r187 | 194750-s4wg | 194957-p9zu |
| three-look-ar r187 | 195235-ns59 | 195513-yb2d |
| three default (back to r128) | 195511-2hzm | 195753-im8p |

Everything ran; no stop; nothing cancelled. Both headsets were left on r128 (`r128 (0 repairs)`, idle). Page facts on
r187: rev 187, repairs 5 (as before step 4), layer `XRWebGLLayer`, `errs` 0 and `errlist` empty in every stretch; `glErr`
0 in all measures (look 8 + 8, AR 1 + 1 on q3x). Work files:
`/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/4-q3x/` and `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/4-q3u/`.

**q3x** (mean ms / missed / worst ms / draws a frame / programs; before = part 79's v365 run before step 4):

| story | r128 now | r187 now | before r128 | before r187 |
|---|---|---|---|---|
| tutorial | 8.42 / 6 / 17.3 / 17.5 / 19 | 8.36 / 3 / 16.9 / 18 / 24 | 8.35 / 1 / 16.7 / 18.6 / 18 | 8.39 / 4 / 17.2 / 18.4 / 24 |
| airports | 8.37 / 3 / 17.2 / 10.5 / 18 | 8.39 / 4 / 17.5 / 10.5 / 21 | 8.45 / 9 / 30.3 / 10.5 / 17 | 8.44 / 7 / 27.5 / 10.5 / 21 |
| lbi | 8.37 / 3 / 16.5 / 16.6 / 77 | 8.39 / 4 / 17.6 / 16.7 / 81 | 8.36 / 2 / 16.9 / 16.7 / 76 | 8.40 / 4 / 17.7 / 16.7 / 81 |
| dive | 9.92 / 15 / 14.5 / 14.8 / 59 | 10.60 / 42 / 15.8 / 14.6 / 61 | 9.80 / 16 / 14.1 / 14.5 / 58 | 10.41 / 37 / 16.1 / 14.2 / 61 |
| starter-net | 8.42 / 9 / 32.1 / 12.8 / 20 | 8.48 / 16 / 33.8 / 12.8 / 23 | 8.41 / 6 / 26.3 / 12.8 / 19 | 8.43 / 9 / 27.2 / 12.8 / 23 |
| drawlab c100k | 8.33 / 0 / 9.6 / 5 / 38 | 8.33 / 0 / 10.6 / 5 / 42 | 8.37 / 6 / 15.2 / 5 / 37 | 8.36 / 2 / 14.3 / 5 / 42 |
| crowds | 8.33 / 0 / 10.4 / 5 / 18 | 8.33 / 0 / 10.6 / 5 / 20 | 8.33 / 0 / 10.8 / 5 / 17 | 8.33 / 0 / 10.5 / 5 / 20 |
| Stories screen | 8.41 / 5 / 27 / 25 / 15 | 8.33 / 0 / 9.6 / 25 / 16 | 8.34 / 0 / 9.8 / 25 / 14 | 8.33 / 0 / 10.2 / 25 / 16 |

AR look (airports, 10 s, not comparable with the look): r128 8.52 ms, 17 missed, 26 programs; r187 8.53 ms, 18 missed, 30
programs. GPU busy and uploads were not read this time.

**q3u** (mean ms / missed / programs / draws a frame; before = mean only):

| story | r128 now | r187 now | before r128 / r187 |
|---|---|---|---|
| tutorial | 8.37 / 3 / 18 / 18.9 | 8.37 / 3 / 24 / 18.8 | 8.38 / 8.37 |
| airports | 8.37 / 2 / 17 / 10.5 | 8.40 / 5 / 21 / 10.5 | 8.51 / 8.41 |
| lbi | 8.39 / 4 / 76 / 16.7 | 8.46 / 10 / 81 / 16.8 | 8.43 / 8.42 |
| dive | 10.06 / 25 / 58 / 14.8 | 10.77 / 48 / 61 / 14.6 | 10.04 / 10.86 |
| starter-net | 8.49 / 13 / 19 / 12.7 | 8.44 / 10 / 23 / 12.8 | 8.53 / 8.45 |
| drawlab c100k | 8.33 / 0 / 37 / 5 | 8.33 / 0 / 42 / 5 | 8.33 / 8.33 |
| crowds | 8.33 / 0 / 17 / 5 | 8.33 / 0 / 20 / 5 | 8.33 / 8.33 |
| Stories screen | 8.33 / 0 / 14 / 25 | 8.33 / 0 / 16 / 25 | 8.33 / 8.33 |

Programs are unchanged from before step 4 on both arms. p95 about 9 to 10 ms except Dive (12.5 / 13.2). One-off hitches:
lbi r187 35.8 ms, starter-net 32 to 33 ms on both arms. AR (airports, 10 s, occlusion depth): r128 8.58 ms, 23 missed, 24
programs; r187 8.60 ms, 25 missed, 28 programs; GL and page errors 0.

**The four items.**

1. **The tutorial's nodes: as bright on r187 now.** q3x: mean grey of the hexagon crop 5.62 on r128 and 5.61 on r187
   (before step 4: 5.61 / 5.61); q3u: 7.43 on both, the same top 1 % value (128). The earlier "a shade darker" is gone. The
   two q3x pictures differ in the guide's pose and a small menu card (animation phase), not in rendering.
2. **lbi on r187: no errors, as bright.** GL errors 0, `errs` 0, no `vColor` shader error, programs 81 (r128 76 or 77, the
   same as before step 4). The picture matches r128 (q3x mean grey 5.637 on both, RMSE 0.010). q3u's 10 missed frames and
   one 35.8 ms hitch are one run's noise (before: 6).
3. **GL errors 0 everywhere, no 4 % darkening seen.** Every measured story, both headsets, both arms; nothing missing,
   doubled, flipped or stuck opaque (starter-net and drawlab's hidden balls included: 99,836 points on both). Brightness
   r187 against r128 in these eight views: lbi equal, starter-net +0.1 %, the dive -0.3 %, whole-picture grey on q3u -0.2
   to +0.6 % (largest on the animated dive); pixel RMSE 0.009 to 0.021. This is a small set, not a proof for every story.
   **Dive is still +0.7 ms on r187** (q3x 10.60 against 9.92, 42 against 15 missed; q3u 10.77 against 10.06, 48 against
   25), GPU-bound (98 % earlier), the same as before step 4 (known, gate 2; not new).
4. **r128 unchanged.** Means within 0.15 ms of before step 4 everywhere (q3x dive +0.12); missed frames -6 to +6 (noise);
   draws unchanged. Pictures differ from the part 79 ones only in live content (q3x pixel RMSE 0.006 to 0.033; the
   tutorial 0.070 and the dive 0.111 are the guide's and the camera's phase, the dive pair differs by the same 0.11 on
   r187). A screenshot statistic, not a formal pixel check.

**Pictures** (r128 left, r187 right; a row a story: tutorial, airports, lbi, dive, starter-net, drawlab, crowds, Stories
screen). q3x: `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/4-q3x/sheets/look-sheet.jpg`, `ar-sheet.jpg`, `tutorial-pair.jpg`,
`lbi-pair.jpg`. q3u: `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/4-q3u/sheet-look-v365s4-r128-left-r187-right.jpg`, `sheet-ar-v365s4-r128-left-r187-right.jpg`,
`sheet-tutorial-nodes-r128-left-r187-right.jpg`. Logbook post `2026-12-15-three-stories-on-r187` sent.

**Untested.** Worn comfort and controllers; sound (unheard); the per-story THREE console lines (only the `errs` column,
0, was read); foveation read-back on q3u; GPU busy and uploads this time; the stories not in the look plan (robots, pass,
nmd, pet, cdk5 and others), which come whole in step 8; a picture is not a worn check. A Quest 2 was not measured.

## 79. The shell and the engine on r187's own calls on the Quest 3s (networks-v365, q3x and q3u, plan row TJ, stage 1, step 3)

**Why.** Step 3 of stage 1 (release **networks-v365**, `dev`, about 14:45 UTC on 15 December 2026) moved the shell and the
shared engine to r187's own calls: compat's repairs for them are gone (8 -> 5 on r187), lit sets on r187 are at r128's
brightness, crowds' balls are drawn again (compat's empty draw range now binds the buffers) and LABELD's far pages are
fixed. r128 is unchanged (the headless identity proofs). This part looks again at what part 78 found.

**What ran.** Two Sonnet measurers, one headset each, at the same time, after the release (15:00 to 15:10 UTC is the end):
q3x and q3u (page `qt3r5nuh`). Both waited for `| networks-v365 |` three or more times in a row (q3u: 4, 14:47 to 14:50;
the release did not change during the run), then ran arm A on r128, switched (`three 187`, 5 repairs), ran arm B, and
switched back. The headsets' own after-release jobs ran meanwhile and were not cancelled; ours went before their next
parts. One run an arm, 5 s a stretch, 120 Hz, view fixed. Job ids (prefix `20261215-`):

| | q3x | q3u |
|---|---|---|
| three default (to r128) | 145136-ku65 | 145133-om83 |
| three-look r128 | 145206-9u29 | 145213-rf9j |
| three-look-ar r128 | 145728-dm5f | 145732-cn3q |
| three 187 (5 repairs) | 150010-gkxc | 150014-7gc3 |
| three-look r187 | 150017-h7cj | 150020-5xj7 |
| three-look-ar r187 | 150535-bhsw | 150538-se3a |
| three default (back to r128) | 150856-sz0e | 150850-pt3h |

Everything ran; no stop. r187 started, `xrSettled` 0, layer `XRWebGLLayer` on both arms, `depthSensing` null on r128 and
false on r187, foveation read back 0.5 on q3x; `COMPAT` repairs 0 on r128 and 5 on r187 (v364: 8). **GL errors: 0 in every
stretch of both arms on both headsets** (v364 r187: 1281 and 1282). Both headsets were left on r128 (`r128 (0 repairs)`).
Work files: `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/3-q3x/` and `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/3-q3u/` (`look-r128.md`, `look-r187.md`, `ar-*.md`, the pictures in `look-*/` and `ar-*/`).

**q3x** (mean ms / missed / worst ms / draws a frame / programs / GPU busy %; v364 from part 78's run):

| story | r128 v365 | r187 v365 | v364 r128 | v364 r187 |
|---|---|---|---|---|
| tutorial | 8.35 / 1 / 16.7 / 18.6 / 18 / 60 | 8.39 / 4 / 17.2 / 18.4 / 24 / 59 | 8.41 / 6 / 16.5 / 18.8 / 18 / 61 | 8.39 / 4 / 18.2 / 18.8 / 24 / 60 |
| airports | 8.45 / 9 / 30.3 / 10.5 / 17 / 84 | 8.44 / 7 / 27.5 / 10.5 / 21 / 82 | 8.39 / 3 / 17.1 / 10.5 / 17 / 83 | 8.46 / 9 / 35.9 / 10.5 / 21 / 82 |
| lbi | 8.36 / 2 / 16.9 / 16.7 / 76 / 83 | 8.40 / 4 / 17.7 / 16.7 / 81 / 82 | 8.43 / 7 / 18.0 / 16.5 / 76 / 83 | 8.42 / 6 / 16.7 / 16.6 / 81 / 82 |
| dive | 9.80 / 16 / 14.1 / 14.5 / 58 / 98 | 10.41 / 37 / 16.1 / 14.2 / 61 / 98 | 10.04 / 22 / 17.1 / 14.8 / 58 / 98 | 10.74 / 54 / 16.6 / 14.7 / 61 / 98 |
| starter-net | 8.41 / 6 / 26.3 / 12.8 / 19 / 50 | 8.43 / 9 / 27.2 / 12.8 / 23 / 50 | 8.44 / 9 / 32.9 / 12.8 / 19 / 52 | 8.45 / 10 / 28.6 / 12.8 / 23 / 50 |
| drawlab c100k | 8.37 / 6 / 15.2 / 5 / 37 / 69 | 8.36 / 2 / 14.3 / 5 / 42 / 69 | 8.33 / 0 / 9.7 / 5 / 37 / 70 | 8.33 / 0 / 9.9 / 5 / 42 / 70 |
| crowds | 8.33 / 0 / 10.8 / 5 / 17 / 59 | 8.33 / 0 / 10.5 / 5 / 20 / 59 | 8.33 / 0 / 9.8 / 5 / 17 / 60 | 8.33 / 0 / 9.9 / 5 / 20 / 41 |
| Stories screen | 8.34 / 0 / 9.8 / 25 / 14 / 41 | 8.33 / 0 / 10.2 / 25 / 16 / 40 | 8.42 / 6 / 33.3 / 25 / 14 / 42 | 8.33 / 0 / 9.9 / 25 / 16 / 41 |

Programs and triangle counts are the same as v364 on both arms. r128 v365 against v364 r128: every mean within 0.1 ms
except Dive (0.24 ms lower); missed frames move by -6 to +6 (one run's noise; drawlab's 15.2 ms worst is one stall).
AR look (airports, occlusion on, 10 s, not comparable with the look): r128 8.59 ms, 24 missed, worst 66 ms, 30
programs; r187 8.55 ms, 17 missed, worst 16.5 ms, 30 programs; both near v364's AR row.

**q3u** (page `qt3r5nuh`; mean ms, missed, worst ms, draws a frame, programs; v364 means):

| story | r128 v365 | r187 v365 | v364 r128 / r187 |
|---|---|---|---|
| tutorial ch5 | 8.38, 3, 17.2, 18.5, 18 | 8.37, 3, 16.3, 18.7, 24 | 8.45 / 8.39 |
| airports ch6 | 8.51, 12, 53.5, 10.5, 17 | 8.41, 5, 16.9, 10.5, 21 | 8.39 / 8.47 |
| lbi ch8 | 8.43, 7, 17.1, 16.7, 76 | 8.42, 6, 16.6, 16.5, 81 | 8.42 / 8.43 |
| dive ch7 | 10.04, 35, 53.5, 14.8, 58 | 10.86, 56, 54.2, 14.8, 61 | 10.18 / 10.74 |
| starter-net ch2 | 8.53, 15, 40.3, 12.8, 19 | 8.45, 10, 38.7, 12.8, 23 | 8.50 / 8.43 |
| drawlab c100k | 8.33, 0, 9.65, 5, 37 | 8.33, 0, 9.8, 5, 42 | 8.33 / 8.33 |
| crowds explore | 8.33, 0, 10.5, 5, 17 | 8.33, 0, 10.3, 5, 20 | 8.33 / 8.33 |
| Stories screen | 8.33, 0, 9.65, 25, 14 | 8.33, 0, 9.0, 25, 16 | 8.34 / 8.33 |

p95 about 9 to 10 ms except Dive (12.9 / 13.0); js 0.9 to 1.8 ms; heap r128 84 to 249 MB, r187 137 to 334 MB. r128 v365
against v364 r128 is within 0.07 ms except Dive (-0.14); the airports and Dive 53.5 ms worst frames are one hitch each.
AR look (airports ch6, 10 s): r128 8.56 ms, 21 missed, 28 programs; r187 8.65 ms, 23 missed, 29 programs; glErr 0.

**The four items.**

1. **Crowds on r187: fixed.** The balls are drawn (pts 99836, the same as r128), GL error 0 (v364: 1282 and an empty wire
   box); q3x's GPU busy is 59% against 41% at v364, now equal to r128's. Same on q3u.
2. **The tutorial's guide: drawn** on both headsets (the robot and its small network, pic-1). Not run as a script job, as
   the guide is visible. On q3x the network's hexagon nodes at the lower right look a shade darker on r187 than on r128:
   minor, not tested further; the shell's lights are step 4's (own lights), where it is to be settled.
3. **GL 1281 in starter-net and drawlab: gone**, 0 on both arms and in `glBefore`; starter-net's "Node N" tags and
   drawlab's box (c100k, 99836 points) are drawn on both.
4. **Dive: still slower on r187, not fixed.** q3x 10.41 ms and 37 missed against r128 9.80 and 16 (+0.6 ms; v364 +0.7,
   54 missed); q3u 10.86 against 10.04 (+0.8; v364 10.74 against 10.18). GPU busy 98% on both arms (q3x): Dive is
   GPU-bound; draws are the same, programs 61 against 58; q3x's VrApi fps in the step 99.3 on r128 and 90.2 on r187. Finding
   for a later step.

**Pictures** (r128 left, r187 right, a row a story: tutorial, airports, lbi, dive, starter-net, drawlab, crowds, Stories
screen). q3x: `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/3-q3x/sheets/look-sheet.jpg`, `ar-sheet.jpg` (airports and lbi), `tutorial-pair.jpg`,
`dive-lbi-pair.jpg`. q3u: `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/3-q3u/sheet-look-v365-r128-left-r187-right.jpg`, `sheet-ar-v365-r128-left-r187-right.jpg`. Lit sets (lbi, the dive) look as bright
on both arms (the dive differs only in camera and animation phase). Nothing missing, flipped, doubled, stuck opaque or
darker, apart from the tutorial's hexagons above. Logbook post `2026-12-15-three-shell-on-r187` sent.

**Untested.** Worn comfort, controllers and sound (unheard); foveation read-back on q3u and the per-story THREE console
lines (not in the record, so not read); uploads (not in the record); the r128 v365 pictures were not compared pixel by
pixel with v364's (they match r187's and look as v364's did); name signs and bodies (step 6); a picture is not a worn
check. A Quest 2 was not measured.

## 78. The first r187 look on the Quest 3s (networks-v364, q3x and q3u, plan row TJ, stage 1, step 2)

**Why.** Step 2 of stage 1 put r187 beside r128 in the app (release **networks-v364**, `dev`): the same stories, the same
views, both versions on one headset. This is the first look at what r187 does to frame time, drawing and looks. No
verdicts at this step; step 3 fixes what shows.

**What ran.** Two Sonnet measurers, one headset each, at the same time, the morning of 15 December 2026 (UTC): q3x (page
`zxtw6v8v`, all jobs done) and q3u (page `qt3r5nuh`, **stopped early** on r187, see below). Both waited for three status
matches of `networks-v364`, then ran arm A on r128 (the default), switched to r187 (`three 187`, compat repaired 8
things), ran arm B, and switched back (`three default`). One run an arm, 5 s a stretch, 120 Hz, view fixed. Job ids (prefix
`20261215-`):

| | q3x | q3u |
|---|---|---|
| three default (to r128) | 070138-uhcb | 070325-9k4r |
| three-look r128 (52 steps, 204 s) | 070155-wv5s | 070507-rrbf |
| three-look-ar r128 | 070716-1pef | 071039-cer1 |
| sharp r128 / glow-ar r128 | 071030-h954 / 071257-cxd6 | 071322-3cq0 (devshot try 071446-pwgn) / 071659-vkyj |
| three 187 (8 repairs) | 071602-xcm0 | 071927-5vlq |
| three-look r187 | 071610-azgm | 071955-wmsj (52 steps, 205 s) |
| three-look-ar / sharp / glow-ar r187 | 072124-vh0t / 072429-7jvd / 072731-lkrm | not run (stop) |
| depth probe (zdepth, 15 steps, 128 s) | 073035-fqre | skipped (q3x's) |
| three default (back to r128) | 073442-q8hr | 072445-qg8m |

Both headsets were left on r128, idle. The release never changed. No page or console errors in any stretch (errs 0). The
layer was `XRWebGLLayer` on both arms; foveation read back 0.5 on both; `xrSettled` 0; no 128-fallback; `COMPAT.repairs`
0 on r128 and 8 on r187; `depthSensing` null on r128 and false on r187 (the report has no `hasDepthSensing` field; the
value is each measure's `three.depthSensing`). The record has no "uploads" figure, so uploads are **not read**. Work
files: q3x `/tmp/claude-0/s/752934113924/scratchpad/threejs/stage1/bench/2-q3x` (`look-r128.md`, `look-r187.md`, `ar-*.md`,
`glow-*.md`, `sharp-*.md`, `zdepth.md`, the `.json.out` records, `notes.txt`); q3u `.../bench/2-q3u/` (`look-*-tab.txt`,
`look-*.json`, `notes.md`).

**q3x, r128 -> r187** (mean ms / p95 / worst ms / missed frames a stretch / draw calls a frame / programs / GPU % from
VrApi; the triangle counts are the same on both arms):

| Story | r128 | r187 |
|---|---|---|
| tutorial ch5 | 8.41 / 9.55 / 16.5 / 6 / 18.8 / 18 / 61 | 8.39 / 9.49 / 18.2 / 4 / 18.8 / 24 / 60 |
| airports ch6 | 8.39 / 9.25 / 17.1 / 3 / 10.5 / 17 / 83 | 8.46 / 9.39 / 35.9 / 9 / 10.5 / 21 / 82 |
| lbi ch8 | 8.43 / 9.36 / 18.0 / 7 / 16.5 / 76 / 83 | 8.42 / 9.44 / 16.7 / 6 / 16.6 / 81 / 82 |
| **dive ch7** | 10.04 / 12.38 / 17.1 / 22 / 14.8 / 58 / 98 | **10.74 / 12.94 / 16.6 / 54** / 14.7 / 61 / 98 |
| starter-net ch2 | 8.44 / 9.38 / 32.9 / 9 / 12.8 / 19 / 52 | 8.45 / 9.40 / 28.6 / 10 / 12.8 / 23 / 50 |
| drawlab c100k | 8.33 / 8.91 / 9.7 / 0 / 5 / 37 / 70 | 8.33 / 8.86 / 9.9 / 0 / 5 / 42 / 70 |
| crowds explore | 8.33 / 9.13 / 9.75 / 0 / 5 / 17 / 60 | 8.33 / 8.94 / 9.9 / 0 / 5 / 20 / 41 (balls not drawn) |
| Stories screen | 8.42 / 9.22 / 33.3 / 6 / 25 / 14 / 42 | 8.33 / 9.17 / 9.9 / 0 / 25 / 16 / 41 |

Dive is the only slower story: mean +0.7 ms, missed 22 -> 54, frames drawn in 5 s 503 -> 468 (VrApi 97 -> 91.2 fps).
Programs run 2 to 6 higher on r187 in every story.

**q3u, the same table** (mean ms; missed frames a second; longest ms; draws; programs; one run an arm):

| Story | mean | missed /s | longest | draws | programs |
|---|---|---|---|---|---|
| tutorial ch5 | 8.45 / 8.39 | 1.6 / 0.8 | 16.9 / 17.0 | 18 / 18 | 25 / 24 |
| airports ch6 | 8.39 / 8.47 | 0.8 / 1.8 | 16.4 / 37.3 | 10.5 / 10.5 | 24 / 21 |
| lbi ch8 | 8.42 / 8.43 | 1.2 / 1.4 | 17.7 / 17.3 | 16.6 / 16.6 | 82 / 81 |
| **dive ch7** | 10.18 / 10.74 | 4.2 / 12.2 | 75.4 / 14.5 | 14.9 / 14.6 | 64 / 61 |
| starter-net ch2 | 8.50 / 8.43 | 2.6 / 1.8 | 33.3 / 32.1 | 12.8 / 12.8 | 25 / 23 |
| drawlab c100k | 8.33 / 8.33 | 0 / 0 | 9.7 / 9.5 | 5 / 5 | 43 / 42 |
| crowds explore | 8.33 / 8.33 | 0 / 0 | 11.0 / 9.9 | 5 / 5 | 22 / 20 (balls not drawn) |
| Stories screen | 8.34 / 8.33 | 0 / 0 | 9.7 / 9.4 | 25 / 25 | 19 / 16 |

Each cell is r128 / r187. p95 is within about 0.4 ms everywhere except dive (12.2 -> 13.1). GPU busy over the whole job: 64
% -> 61 %; VrApi 112.2 -> 111 fps; headset temperature 41 -> 43 C. Both headsets agree: **Dive is the only visible
difference** (+0.56 ms on q3u, +0.7 on q3x). q3u's r128 dive stretch had one 75 ms hitch; the headset's own VrApi shows
dive below 120 fps on both arms. The Quest 3 baseline is q3x's; no verdict.

**AR look** (airports ch6, occlusion depth, 10 s; the lbi stretch is pictures only). q3x: r128 mean 8.66, p95 10.24, worst
65.6, 30 missed, 12.2 calls, 25 programs, GPU 89 %; r187 mean 8.58, p95 9.96, worst 25.4, 22 missed, 12.2 calls, 30
programs, GPU 88 %. q3u r128 only: mean 8.59, p95 10.09, worst 21.2, 27 missed, 30 programs (marked not comparable with
the look run, occlusion depth). **Glow** (5 s, occlusion off; airports globe in AR): q3x r128 8.34 / 8.97 / 9.9, 0 missed;
r187 8.35 / 9.23 / 15.7, 1 missed; 8 draws and the same triangles. q3u r128 8.35 / 9.22, 1 missed, 29 programs.

**The depth probe (q3x, step 9, r187).** Three 10 s measures on airports, 1,200 frames each: ours (depth off) mean 8.33,
p95 9.13, worst 10.26, 0 missed, 8 calls, 31 programs; then after `set three.zdepth ours -> three` (the job accepted it)
mean 8.33, p95 9.13, worst 9.63, 0 missed, identical to the first, `depthSensing` still false; then ours again 8.37 / 9.24
/ 16.16, 4 missed. So r187's own depth did **not** switch on in the running session: the switch needs a new session
(a restart or re-enter), and the report cannot say so itself (the shell's own depth state read `granted`, occlusion off,
at the start and after the switch). GL errors 0. The devshot was taken after the job and shows the default state, so
r187's own occlusion in a real room is **untested**.

**Faults.**
1. **Crowds draws no balls on r187 (a finding for step 3).** On both headsets the 100,000 protein balls are missing, only
   the wire box shows. q3x: GL error 1282 (INVALID_OPERATION) once in the crowds stretch (`glBefore` 1 is the carry-over
   from the drawlab stretch); q3u the same (`glErr` 1, code 1282). 1282 is not on the expected list (only 1281s). Draws are
   5 on both arms and programs 20 against 22, so a draw call fails. Pictures: `2-q3x/look-r128/` and `look-r187/` pic 7,
   `2-q3u/look-r128/bench-20261215-070507-rrbf-pic-7.jpg`, `2-q3u/look-r187/bench-20261215-071955-wmsj-pic-7.jpg`.
2. **Dive is slower on r187** (see the tables): the one frame-time difference, both headsets.
3. **The tutorial's guide figure is not drawn on r187** (known, expected until v365). Pic 1 of both arms.
4. **starter-net's 1281 once** (the expected `DataTexture` error); `glBefore` 1 at the start of drawlab, crowds, the Stories
   screen and q3x's glow r187 is that error carried over (read once at a stretch's start), not a new one. r128 had no GL
   error at all.

**Pictures, what differs.** Contact sheets, r128 left, r187 right: `2-q3x/sheets/look-sheet.jpg` (rows tutorial, airports |
lbi, dive | starter-net, drawlab | crowds, Stories screen), `ar-sheet.jpg`, `devshots-sheet.jpg`, `zdepth-sheet.jpg`; q3u's
`2-q3u/sheet-look-r128-left-r187-right.jpg` (1204x2528, halves `v1.jpg` and `v2.jpg`). The airports globe, lbi network,
dive lobules, starter-net, drawlab block, Stories screen cards, the AR globe, its routes and the glow look alike; the glow
brightness and edge match in the q3x devshots; no flipped, doubled, stuck-opaque, darker or brighter content (the
darkening seen in part 77's bare test page does not show in the app). The sheets are small: fine text and glow edges are
not judged by them.

**Not answered.**
- **Sharp text.** The relay refuses a devshot while a job runs on the headset ("a job runs on this headset: no screenshot
  now"), also for about 10 s after one ends. Shots came only after a job, with the borrowed settings already put back, so
  q3x's "Sharp text" shots show the default layer panel; q3u's r128 shot came from a standing plan (`sharp2.json`) and
  was not confirmed to still have `sharp=text`. Whether Sharp text looks as sharp on r187 is **not answered**. A `send set`
  outside a job is put back at once, so it cannot hold a setting.
- **q3u r187:** the AR look, Sharp text and glow runs, and its devshot pairs (the stop rule on the 1282).
- **Uploads**, and the `hasDepthSensing` field (absent). A q3u measurer used a bare `sleep` once (no harm).
- **Untested, worn:** comfort, controllers, the AR passthrough look on r187, r187's own occlusion in a room, and the sharpness of text.

**What step 3 takes from it.** (a) Find the 1282 in crowds (a draw call the r187 renderer refuses; the 100,000-ball
instancing path) and fix it, then look at crowds again. (b) Dive's +0.7 ms: find what it does that r187 draws dearer (its
programs are 3 higher; both headsets). (c) The tutorial guide (v365). (d) Sharp text needs a way to hold the setting for a
shot: a devshot allowed during a job, or a plan step that shoots itself. (e) A depth probe needs a new session after
`three.zdepth`: switch, restart, then measure. (f) An uploads figure in the report. The LBI tour's two shader errors and the
label pages' 1281s (plan row TJ) stay on the list.

## 77. The three.js move's probes on the Quest 3s (networks-v363, q3x and q3u, plan row TJ, stage 1, slice 0)

**Why.** Before any app change, stage 1 of the three.js move (r128 to r187) needed facts from real headsets: can the
classic layer stay, what do panels cost beside r187's projection layer, what does r187's own depth sensing do, and what
else differs. The probes are rows of the test page `bench/exp/multiview/mv.html`, chosen by `probe=` (22 rows; no app file
changed, release **networks-v363**).

**What ran.** Two Sonnet measurers, one a headset, at the same time, late evening of 14 December 2026 (UTC): q3x
(`mvtest01`) and q3u (`mvtest02`). Quest Browser 158, immersive AR, 120 Hz, 20 s a row (about 2,400 frames), jobs report,
measure, VrApi (the headset's own CPU and GPU busy share) and shot. Both pages first served the old page without the new
rows; `send open --to adb` then go.js brought the fixed page (a `set name=go` reload did not). Source: the measurers'
reports as relayed; the raw JSON was **not** re-read (the one gap).

**Noise floors** (same row twice): missed frames 0 to 3, CPU and GPU busy +-0.01, p95 +-0.06 ms, js +-0.1 ms. Anything
inside these is noise. Both headsets agree on every question.

**The one line.** Nothing r187 needs costs frame time: the mean is 8.33 to 8.39 ms (120 Hz) in every row. The costs show
in js, render and VrApi busy. The one real risk is r187's own depth occlusion, which hid the seven test posts and cut the scene's edges in both shots.

Cost per row (q3x / q3u; js and render ms, VrApi CPU and GPU busy as a fraction):

| Row | Variant | js | render | CPU | GPU | missed |
|---|---|---|---|---|---|---|
| 1 | r128 | 0.82 / 0.82 | 0.67 / 0.67 | .24 / .24 | .45 / .45 | 0 / 4 |
| 2, 15 | r187 | 0.89 / 0.89 | 0.64 / 0.63 | .24 / .25 | .44 / .44 | 0 to 3 |
| 4 | layers without asking | 0.90 / 0.87 | 0.65 / 0.62 | - | - | 3 / 3 |
| 6 | classic layer plus quads | 0.95 / 0.90 | 0.75 / 0.70 | .27 / .25 | .46 / .45 | 0 / 1 |
| 7, 10 | no quad (twin) | 0.94 / 0.96 | 0.69 / 0.72 | .24 / .25 | .44 / .44 | 2 / 1 |
| 8 | quad behind | 1.00 / 0.98 | 0.72 / 0.70 | .27 / .26 | .46 / .45 | 3 / 2 |
| 9 | quad in front | 0.98 / 0.99 | 0.71 / 0.72 | .26 / .26 | .46 / .45 | 1 / 2 |
| 11 | quad written at 10 Hz | 1.03 / 1.11 | 0.76 / 0.81 | .28 / .28 | .48 / .48 | 14 / 10 |
| 12 | its twin, no quad | 1.03 / 1.01 | 0.78 / 0.75 | .27 / .26 | .47 / .46 | 2 / 0 |
| 13 | view scale 0.7 | 1.45 / 1.40 | 0.66 / 0.61 | .29 / .28 | .42 / .43 | 0 / 3 |
| 14 | scale 0.7, foveation 0.9 | 1.39 / 1.43 | 0.61 / 0.62 | .28 / .29 | .42 / .42 | 6 / 2 |
| 16 | second render (loading card) | 0.98 / 0.93 | 0.65 / 0.61 | - | - | 2 / 1 |
| 17, 21 | depth off (baseline) | 0.94 / 0.94 | 0.70 / 0.69 | .26 / .25 | .45 / .45 | 0 / 1 |
| 18, 20 | our depth read, r187's nulled | 1.51 / 1.51 | 1.26 / 1.25 | .33 / .32 | .47 / .47 | 1 / 1 |
| 19 | r187's own depth | 1.51 / 1.49 | 0.74 / 0.71 | .33 / .33 | .50 / .49 | 1 / 2 |
| 22 | quads and our depth read (slice 3 style) | 1.63 / 1.71 | 1.35 / 1.43 | .34 / .34 | .50 / .49 | 7 / 6 |

**Findings, by question.**
1. **Layers.** r187's projection layer can be created and used without asking for the `layers` feature (row 4: 3360x1760,
   both eyes given, cost as row 2). A raw `{baseLayer}` in a session that has the layers feature **throws** (row 5,
   InvalidStateError; held, nothing measured): the page must use the layers list. The classic layer kept beside quads
   (row 6, list of quads plus the `XRWebGLLayer`) works with no throw and no GL error, and costs the same as the projection
   layer within noise. This is stage 1's route.
2. **Sharp-text quads** (rows 8, 9 against 7, 10). Text of 9 px legible, fine hatching visible, a clean hole behind (no
   black box), equally sharp in front; the scene intact. Cost: 0 to 0.03 CPU and 0 to 0.02 GPU, none in frame time.
   Written at 10 Hz (row 11) a quad costs about 0.1 ms js, +0.02 CPU and GPU, and 10 to 14 missed frames per 2,400 (0.4 to
   0.6 %) against 0 to 2 for the twin, on both headsets: real, small, the only visible frame-time effect among the quads.
   The writes themselves are cheap (0.08 to 0.10 ms); the cause was not probed. The first quad write is not special.
3. **View scale** (rows 13, 14). The browser gives no recommended scale; a requested 0.7 is honoured from the first frame
   (eyes 1175x1232 of 1680x1760). It costs about +0.5 ms js and +0.04 CPU a frame for a request each frame, and saves only
   0.02 GPU on this light scene. Only worth it for a GPU-bound story.
4. **The loading card's second render** (row 16). The scene stays drawn under it; the feared lost picture did not occur.
   r187 uses the multisampled render-to-texture extension, so no blit.
5. **Depth.** Our own depth read (what the app does today for occlusion) costs +0.5 ms js, +0.5 ms render, +0.07 CPU. r187's
   own path is as dear in js but 0.5 ms cheaper in render, and Quest Browser raises **no** GL error for it (the headless
   expectation was one). But the shots (both headsets, alike) show it **hiding all seven test posts** and cutting the
   ring's end in ragged hard stair-steps (depth is 320x320); the main scene stays drawn. Whether that is right occlusion by a real room or a fault cannot be told
   from a black-background shot. 60 s awake: no throw (about 23,000 calls on q3x); the sleep case is untested.
6. **Slice 3 style** (row 22, quads plus our depth read): no error, scene and panels intact, the busiest row (CPU .34, GPU
   .50, 6 to 7 missed).
7. **Foveation.** 0.5 holds on r128 through the layer and on r187 through three.js's `setFoveation`, read back correctly,
   late set included; asked 0 gives 0.
8. **Head position.** r128: the group sits 3.85 cm (q3x) and 3.94 cm (q3u) toward the left eye from the mid-eye point,
   confirming the plan's "about 4 cm". r187: the group sits at the left eye. The seam must allow for it, since a close view
   is fitted to the seat.
9. **Extensions.** Offered: `WEBGL_multi_draw`, `OVR_multiview2`, `OCULUS_multiview`, float and half-float colour buffers,
   ASTC, anisotropic filtering, `WEBGL_multisampled_render_to_texture`. **Not** offered: `KHR_parallel_shader_compile`,
   `EXT_disjoint_timer_query_webgl2`. So r187's shader link time cannot be overlapped (its cost on a story is slice 1).
   Context: 4 samples, 8192 textures; stencil true on r128, false on r187.

**Other findings.** Colour: the same scene is **much darker** on r187 than on r128 (navy sphere, dull colours) in the row 1
and 2 shots; stage 1 must check colour management and lights on every story (the headless table did not see it). GL errors:
one only, INVALID_OPERATION on r128 in row 1, not traced; none on r187. Programs: 7 on both, 8 with a second render or r187's
occlusion. Both headsets: 120 Hz, no counted-frame loss, every frame drawn, no uncaught errors.

**What it means for stage 1** (keep the classic layer, hide r187's projection layer, r187's own depth off, the session
behind one seam): the classic `XRWebGLLayer` works on r187 at the same cost; never pass a raw `baseLayer` while layers is
granted; keep depth reading off unless a story needs it (+0.5 ms js); foveation carries over; mind the head origin and the
darker look.

**What it means for stage 2** (projection layer plus Sharp-text quads, `setFoveation`, view scale, r187's own depth):
quads beside the projection layer are clean and cheap; no change to the session request is forced; view scale for heavy
stories only; **do not turn on r187's own depth** until a person checks in a headset whether its cutting is correct; the
quads plus depth rows are the busiest, so headroom on a heavy story is slice 3's question; watch the 0.5 % missed frames of
a 10 Hz quad.

**Not measured.** Row 5 (held, as predicted). VrApi for rows 4 and 16. The depth sleep case. Occlusion against a real room
(no passthrough in the shots). Both eyes (the shots are a mono crop; row 4 reads the viewports, row 16 the scene). Quad in
front with depth, our depth beside r187's, `occlusion.js`'s own draw, link time on a story. The cause of the 10 Hz misses and
of row 1's one GL error. On q3u the headset was back on the bench page after one status row (not the three matches a
release needs), and a queued report for mvtest02 (`20261214-223229-kz7l`) was never taken nor cancelled. **Untested:** all
of it as worn.

## 76. The aging ovary's cold open before and after the typed shape builder (networks-v363, q3x and q3u, plan row M5)

**Why.** Part 74 traced the aging ovary's cold-open stall: a first opening stalls the renderer's main thread for about
90 ms, about 6 s after the open, most likely the section set building its slice-built objects. The fix is the shape
builder in `packages/ovary/src/sets/look.js` on fixed typed blocks of 4,096 vertices instead of grown arrays, every
attribute the same to the bit (headless proof: 53 meshes, 258 attributes). It was merged into `dev` as `9b9f97e1` and
pushed, a package-only release, so the shell stayed networks-v363. This part is the headset A/B the plan asked for.

**What ran.**
- Two Sonnet agents, one a headset, at the same time on 14 December 2026: the before side about 20:14 to 20:23 UTC, the
  after side 20:27 to 20:33 UTC. **q3x** (`zxtw6v8v`, the verdict) and **q3u** (`qt3r5nuh`), both Quest 3s in AR, not
  worn, 120 Hz in the job, occlusion off, automatic quality off, fixed view. Each is compared only with itself.
- Three **true cold opens** a side on each headset. The plan (`ab/cold.json` in the scratchpad) is `report`, `open
  tutorial`, `reload`, `open ovary`, `measure 20`, run with `--systrace`. The `open tutorial` before the `reload` is part
  74's lesson (the bench's `reload` keeps the place). Every open line reads `load N ms, build N ms`, never *already
  open*: before q3x load 1,108 to 1,123 ms, build 813 to 829; before q3u load 1,061 to 1,105, build 818 to 831; after q3x
  load 1,062 to 1,085, build 776 to 782; after q3u load 1,018 to 1,075, build 777 to 788.
- The after side's open steps all name the package fingerprint `ovary 173213b5` (the fixed package, last change
  `13676b37`). The before side did not print the old fingerprint; it is the package before the merge.
- Retries: on the before side the first try of each headset was lost after the reload (q3x `20261214-201423-yrzu`,
  `-201449-bwzp`, `-201450-wpio`; q3u `-201449-xr1q`, `-201452-4dnv`) and was run again once as try 1b. Nothing else was
  lost, nothing was cancelled or pushed during the runs, and the after side needed no retry.
- Page numbers are the measure step's 20 s. *Stall* is perfrun's summed run of consecutive frames over 12.5 ms. Every
  job read 0 errors, 13.6 calls, 113k triangles, 52,951 points, 26 textures.
- The agents' trace columns are not the same number everywhere: some took the longest **frame** of the renderer main thread
  in the trace's *frames over 20 ms* table (a frame can hold several runs), some the longest **run** of the thread on a
  CPU; each cell says which where the agents said. I did not re-read the traces, only the agents' reports.

**Table** (20 s, 120 Hz; main = the renderer main thread in the system trace, ms at trace time, trace time counted
from the trace start, about 2.3 s of it the open; every job id has the prefix `20261214-`):

| headset, side, try | open / trace job | frames | mean | p95 | worst | missed | stall | heap MB | longest main-thread frame in the trace | the run about 6 s after the open |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| q3x before 1 | `201744-ur1x` / `201746-ejol` | 2,360 | 8.49 | 9.61 | 39.27 | 48 | 48.7 | 108 | 84.3 ms at 8.82 s | the same run, 84.3 ms (main ran 63.0) |
| q3x before 2 | `201950-imj7` / `201951-97ue` | 2,367 | 8.49 | 9.49 | 36.62 | 55 | 59.3 | 108 | 95.5 ms at 2.02 s (the open) | 74.0 ms at 11.89 s |
| q3x before 3 | `202153-knty` / `202154-y2b2` | 2,369 | 8.46 | 9.55 | 38.69 | 45 | 46.5 | 108 | 114.5 ms at 1.82 s (the open) | 88.0 ms at 11.62 s |
| q3x after 1 | `202841-8ncx` / `202842-fy0r` | 2,371 | 8.45 | 9.74 | 24.44 | 36 | 47.3 | 102 | 60 ms at 3.54 s | none (22.3 ms at 6.95 s) |
| q3x after 2 | `203046-z7yc` / `203047-wf29` | 2,365 | 8.46 | 9.33 | 25.13 | 36 | 42.0 | 125 | 65.4 ms at 2.32 s | none (nothing over 20 ms from 5 to 8 s) |
| q3x after 3 | `203248-j6ts` / `203249-v2za` | 2,383 | 8.43 | 9.75 | 25.03 | 30 | 41.3 | 110 | 76.5 ms at 1.77 s | none (44.4 ms at 6.03 s) |
| q3u before 1b | `201744-tn0h` / `201746-9zk0` | 2,373 | 8.46 | 9.66 | 59.25 | 44 | 76.2 | 106 | 128.5 ms at 2.27 s (main ran 91.4) | 105.4 ms at 10.93 s (main ran 90.6) |
| q3u before 2 | `201944-3ltl` / `201946-hn8g` | 2,364 | 8.47 | 9.48 | 41.2 | 43 | 62.5 | 104 | 89.0 ms at 11.89 s (the longest) | the same, main ran 67.9 |
| q3u before 3 | `202140-hggg` / `202142-8lmu` | 2,354 | 8.52 | 9.76 | 35.64 | 52 | 46.3 | 104 | 103.8 ms at 11.64 s (main ran 77.3) | the same |
| q3u after 1 | `202842-vqfe` / `202844-anx0` | 2,376 | 8.43 | 9.56 | 21.7 | 34 | 41.8 | 102 | 45.2 ms at 2.36 s | none over 60 ms |
| q3u after 2 | `203050-fgii` / `203051-k4bs` | 2,378 | 8.42 | 9.56 | 23.34 | 28 | 36.9 | 101 | 59.4 ms at 2.72 s | none (51 ms at 3.59 s, not near 6 s) |
| q3u after 3 | `203251-3own` / `203253-doir` | 2,371 | 8.44 | 9.42 | 24.09 | 37 | 41.8 | 106 | 70.1 ms at 6.60 s | **yes: 70.1 ms** (main ran 50.0; ThreadPool 77.5 ms beside it) |

The tutorial-and-reload jobs that ran before each open: before q3x `201717-8ewe`, `201923-f8qy`, `202126-xhq2`; after q3x
`202730-rn62`, `203019-rkji`, `203221-uc7i`; after q3u `202730-tjz7`, `203023-giu6`, `203226-jo3n`; the before q3u
report named only try 1b's open and trace jobs (its pre-reload job ids are not in it).

**Reading.**
- **The worst frame fell on both headsets.** q3x 36.6 to 39.3 ms before, 24.4 to 25.1 ms after; q3u 35.6 to 59.3 ms
  before, 21.7 to 24.1 ms after. **Missed refreshes** fell too: 45 to 55 before and 30 to 36 after on q3x; 43 to 52
  before and 28 to 37 after on q3u. The stall (summed slow run) fell less: q3x 46.5 to 59.3 down to 41.3 to 47.3, q3u 46.3
  to 76.2 down to 36.9 to 41.8. The mean (8.42 to 8.52 ms) and the p95 (9.3 to 9.8 ms) did not move.
- **The run about 6 s after the open is gone in 5 of 6 tries.** Before it was in every try on both headsets, 74 to 105 ms
  (q3x 84, 74, 88; q3u 105, 89, 104; part 74 had 93 and 87 ms). After, none of 60 ms or more at about 6 s except q3u
  try 3, 70.1 ms at 6.60 s with the thread pool busy beside it and a D sleep in `rwsem_down_write_slowpath`: the same
  place, smaller (70 against 89 to 105 on q3u), not removed.
- **Where "about 6 s" sits is soft.** In part 74 the run was 6.1 s after the open ended. Here the agents report it at 8.8 s
  of trace time in q3x try 1 and at 10.9 to 11.9 s in the other five before tries, and each took the open to end about
  2.3 s into the trace, which gives 6.5 to 9.6 s after the open; the open's offset in the trace was not pinned in either
  report (the after q3x agent says so too). So the before run is one event on the same side of the open each time, its
  time to the second not established.
- **The early frames are still there.** Every after try has a 45 to 76 ms main-thread frame at 1.8 to 3.6 s (inside the
  open's first second), with the renderer's thread pool busy beside it; before had 61 to 128 ms there. I did not match
  them to a cause. The fix did not aim at them.
- **The heap did not fall**: 101 to 125 MB after against 104 to 108 before (q3x after 2 read 125). The numbers in the
  headless table of the fix (the section's allocation 336 to 130 MB, the biggest heap jump 14.6 to 5.3 MB) are **JS heap
  only** (`usedJSHeapSize` leaves typed-array stores out, so part of that fall is the arrays leaving the measured heap) and
  were taken in **desktop Chromium with software GL**, not a Quest. What holds there is the work (the section's objects
  phase 407 to 301 ms median), the slices over 2.5 ms (29 to 14) and the summed overrun of the 1 ms budget (194 to 102 ms).
  The review's block count (206 blocks, 14 % of their capacity unused, about 55 MB while the builders live) was measured
  headless too.
- **The traces end early**: the system trace buffer filled at 13 to 16 s of the 20 s on every job (q3x 16 s before, 15.6 to
  15.9 s after; q3u 13.3 to 14.7 s before), so trace figures cover the first 13 to 16 s only. The page numbers cover all 20 s.
- Device state, both sides: thermal status 0, 42 C battery temperature, battery 72 to 79 % on AC and not charging (the
  port gives too little), GPU 66 to 67 % busy, 72 % at most. The after q3x agent read the CPU at 73 C before its traces and 67 C
  after; the before q3u agent read 87 C before try 1b's trace. The two sides' heat was not compared, so a heat difference is
  not ruled out.

**What is left.**
- **The section's `stain()` and `noise3` garbage.** The fix's allocation profile (headless) puts the section's
  garbage there, `stain()` about 96 MB, the `noise3` closure about 30 MB, `Math.hypot` about 15 MB, against the builder's
  own `add()` about 12 MB. `look.js` says so in a comment. This is the next place to look, not yet touched.
- **The early 45 to 76 ms frames at 1.8 to 3.6 s**, in every after try, cause not named; a trace read of what the main thread
  runs there would be the next step (the frames sit in the open's first second, where the story loads).
- **Not measured**: whether the owner or a worn headset sees the stall at all, a heat comparison, the Quest 2s (not run),
  chapter 2 and explore (M2b's 58 ms explore frame still not seen).

**Verdict and confidence.** The typed builder helped: a first opening's worst frame fell from 36 to 59 ms to 22 to 25 ms on
both Quest 3s, and the long run about 6 s in is gone in 5 of 6 tries and smaller in the sixth. It did not remove all of the
cold open: 28 to 37 missed refreshes remain, and the early frames are unchanged in kind. Confidence: **good for the worst
frame and the missed count** (the same direction in all 12 tries, three a side on two devices, no overlap between the sides
on q3x or q3u); **moderate for the 6 s run** (it is in a system trace read by agents, one residual case, and its timing is
not pinned); low for the early frames and the heap (not explained). The after side is one session of about six minutes; a
repeat is cheap if a number must be firmer. Untested: how it feels in a worn headset. Checked here: the numbers of the
table against the agents' JSON and their reports; **not checked**: the raw traces, the before side's package
fingerprint, and the exact time of the push (the brief gave about 20:35 UTC; the after jobs began at 20:27 and already
served `173213b5`, so that time is approximate or the clock is not the relay's).

## 75. three.js r187's WebGPURenderer on real WebGPU against its WebGLRenderer in a headset session (q3x and q3u, the three.js move, plan row TJ)

**Why.** The owner asked on 14 December: "ok, about the three js move, why not use the new webgpu renderer?" Part 73 showed that the Quest Browser 158 offers `XRGPUBinding`. The owner then chose a WebGPU test page beside the 1 December trial, measured on q3x and q3u. The page is `bench/exp/multiview/` on `dev` (README, "Real WebGPU (14 December 2026)"). The plan has 17 rows, with WebGL and WebGPU taken in turns (scratch `/tmp/claude-0/s/752934113924/scratchpad/wgpu/plan.md`).

**What ran.**
- Two Sonnet agents, one a headset, at the same time on 14 December 2026, 19:25 to 19:47 UTC.
- **q3x** (page `mvtest01`, the verdict) and **q3u** (page `mvtest02`). Each is compared only with itself.
- Both Quest 3s: Quest Browser 158, immersive AR, 120 Hz, not worn.
- The scene: 17 objects, 118,036 triangles for both eyes, plus `n` extra cubes (122,836 at n=200). Draws were 34 at n=0 and 434 at n=200; with multiview 17 and 217.
- Each row:
  - `measure sec=20` on the test page, about 2,400 frames, with no GL-counting window inside (`glCountedFrames` 0 in all 34 rows);
  - then `vrapi sec=25` from the adb helper;
  - a device screenshot after rows 1 to 10 (q3u: rows 1 to 6, 8, 10, 15, 16);
  - `trace sec=10` at n=200 for r=gl and r=webgpu, apart from the measured rows.
- Battery and heat stayed steady: q3x 79 % and 42 to 43 C, q3u 72 % and 41 to 42 C, both on AC power but not charging.
- Nothing was refused: no `r=webgpu` row refused, no page held, no `NotAllowedError`, no AR fallback to VR needed.
- Both Quests were sent back to the app's bench page (q3x `20261214-194645-vfdk`, q3u `20261214-194700-cc6z`, both done). Status then showed `zxtw6v8v` and `qt3r5nuh` idle in AR on networks-v363.
- For those 22 minutes neither Quest ran its automatic plans.
- Nothing was cancelled or pushed, and no repository file was changed.
- Every job id below starts `20261214-`.

**WebGPU was real.** Every one of the six `r=webgpu` rows on both headsets read the same:
- `active` true, `backend` WebGPU, `sessionFeature` true, `bindingUsed` true;
- `errors` 0, `firstError` and `lost` empty, `drawn` true, `refused` empty, `compatibilityMode` false;
- adapter qualcomm adreno-7xx, `preferredFormat` rgba8unorm;
- the XR texture rgba8unorm, 1680 x 1760, 2 array layers, one layer an eye.

The layers side by side:

| variant | layer | size | foveation (`fov`) | depth | MSAA (`target.samples`) |
| --- | --- | --- | --- | --- | --- |
| r187 `WebGLRenderer` (`r=gl`) | XRProjectionLayer, asked RGBA8 / DEPTH_COMPONENT24, scale 1 | 3360 x 1760, one layer | 0.5 | ignoreDepth true | 4 (0 at aa=0) |
| r187 `WebGPURenderer` on WebGPU (`r=webgpu`) | XRProjectionLayer through XRGPUBinding, colour rgba8unorm | 1680 x 1760 x 2 | null (`fovSupported` false: not set) | three.js's own, none given to the compositor | 4 (0 at aa=0), `webgpu.samples` the same |
| r187 `WebGPURenderer` on WebGL 2 (`r=gpu`) | XRProjectionLayer | 3360 x 1760 | 0 | ignoreDepth true | 4 |
| the same with `mv=1` | XRProjectionLayer, texture array | 1680 x 1760 x 2, multiview on | 0 | ignoreDepth true | 4 |
| r128 | XRWebGLLayer | 3360 x 1760 | 0 (the layer's own) | ignoreDepth true | - |

- Pixels: the same count an eye in every variant.
- MSAA rule: `webgpu.samples` equals the `r=gl` twin's `target.samples` in both pairs (4 and 4, 0 and 0), so every pair compares.
- ts=1 rule: rows 8 and 10 give GPU ms only and are left out of the script, mean, p95 and missed comparisons.

**q3x (the verdict).** Frames are those delivered in 20 s; script is the whole XR frame callback (p95 in brackets); render is the time inside `renderer.render`; CPU and GPU are VrApi's busy shares.

| row | variant | measure job | frames | mean | p95 | worst | missed | script | render | VrApi job | CPU % | GPU % | fps |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 1 | gl n0 | `-192528-bfyq` | 2405 | 8.34 | 8.81 | 10.41 | 0 | 0.87 (1.2) | 0.61 | `-192557-682a` | 24 | 46 | 120.3 |
| 2 | webgpu n0 | `-192709-yb08` | 2393 | 8.39 | 10.94 | 24.63 | 68 | 1.93 (4.8) | 1.11 | `-192735-km7a` | 36 | 68 | 120.1 |
| 3 | gl n200 | `-192830-8a6q` | 2409 | 8.34 | 9.01 | 14.75 | 1 | 2.56 (3.1) | 2.32 | `-192858-iphm` | 35 | 67 | 120.4 |
| 4 | webgpu n200 | `-193029-8i3y` | 2312 | 8.66 | 10.73 | 67.77 | 71 | 3.10 (3.9) | 2.72 | `-193055-h7ay` | 41 | 77 | 117.3 |
| 5 | gl n200 aa=0 | `-193222-0nws` | 2399 | 8.34 | 8.99 | 14.87 | 3 | 2.62 (3.3) | 2.38 | `-193250-p3u7` | 36 | 56 | 120.3 |
| 6 | webgpu n200 aa=0 | `-193344-yec5` | 2346 | 8.53 | 10.86 | 31.50 | 63 | 2.99 (3.9) | 2.55 | `-193412-8hok` | 41 | 74 | 118.0 |
| 7 | r128 n0 | `-193508-piuf` | 2405 | 8.34 | 8.81 | 21.42 | 3 | 0.81 (1.1) | 0.65 | `-193535-tyjs` | 28 | 51 | 120.3 |
| 8 | webgpu ts=1 n0 | `-193627-qzkj` | 2392 | 8.39 | 9.90 | 36.14 | 34 | (1.78) | 1.10 | `-193653-wc1h` | 39 | 69 | 120.1 |
| 9 | r128 n200 | `-193744-rhdj` | 2398 | 8.35 | 9.03 | 17.04 | 4 | 3.53 (4.5) | 3.38 | `-193810-1xmu` | 41 | 69 | 120.2 |
| 10 | webgpu ts=1 n200 | `-193904-93ub` | 2305 | 8.68 | 10.65 | 38.13 | 75 | (3.03) | 2.62 | `-193933-etae` | 43 | 76 | 116.7 |
| 11 | gpu n0 | `-194028-euxh` | 2403 | 8.34 | 8.89 | 19.04 | 5 | 1.27 (1.6) | 1.08 | `-194057-nknn` | 29 | 55 | 120.2 |
| 12 | gpu n200 | `-194126-k01t` | 2346 | 8.53 | 10.07 | 16.81 | 45 | 3.20 (4.1) | 3.01 | `-194154-gkwi` | 39 | 73 | 118.6 |
| 13 | gpu mv=1 n0 | `-194222-qixl` | 2404 | 8.34 | 8.81 | 19.71 | 2 | 1.20 (1.5) | 1.01 | `-194251-6hnu` | 24 | 47 | 120.4 |
| 14 | gpu mv=1 n200 | `-194319-gc14` | 2398 | 8.35 | 9.06 | 16.87 | 3 | 2.72 (3.4) | 2.51 | `-194347-k0mb` | 36 | 69 | 120.1 |
| 15 | gl n200 | `-194415-73nj` | 2395 | 8.35 | 8.99 | 16.99 | 5 | 2.74 (3.3) | 2.49 | `-194445-tcr9` | 33 | 58 | 120.2 |
| 16 | webgpu n200 | `-194514-865t` | 2313 | 8.66 | 11.14 | 29.18 | 70 | 2.88 (3.7) | 2.46 | `-194542-uyke` | 42 | 77 | 117.1 |
| 17 | gl n200 | `-194610-n56v` | 2397 | 8.35 | 8.98 | 16.53 | 4 | 2.75 (3.4) | 2.51 | `-194638-r3hk` | 32 | 58 | 120.3 |

CPU level was 3 in every webgpu row and 2 in every other row; GPU level was 2 throughout.

**q3u.**

| row | variant | measure job | frames | mean | p95 | worst | missed | script | render | VrApi job | CPU % | GPU % | fps |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 1 | gl n0 | `-192528-n5vo` | 2405 | 8.35 | 8.81 | 31.42 | 3 | 0.86 (1.1) | 0.60 | `-192602-xgih` | 25 | 44 | 120.5 |
| 2 | webgpu n0 | `-192708-o1ng` | 2388 | 8.39 | 8.95 | 30.57 | 14 | 1.53 (1.9) | 1.13 | `-192736-0kyz` | 33 | 61 | 119.4 |
| 3 | gl n200 | `-192834-ybgx` | 2406 | 8.35 | 9.05 | 16.83 | 5 | 2.73 (3.3) | 2.47 | `-192858-hck9` | 36 | 57 | 120.2 |
| 4 | webgpu n200 | `-193031-6vez` | 2290 | 8.76 | 10.22 | 35.22 | 50 | 3.03 (3.9) | 2.67 | `-193057-xsl0` | 39 | 71 | 114.2 |
| 5 | gl n200 aa=0 | `-193229-9dlw` | 2410 | 8.34 | 8.85 | 19.57 | 3 | 2.73 (3.3) | 2.48 | `-193257-86ai` | 33 | 48 | 120.4 |
| 6 | webgpu n200 aa=0 | `-193350-vc0j` | 2295 | 8.71 | 10.42 | 41.99 | 64 | 3.22 (4.1) | 2.84 | `-193418-f1tp` | 38 | 65 | 115.3 |
| 7 | r128 n0 | `-193519-yv4m` | 2404 | 8.34 | 8.82 | 14.12 | 2 | 0.79 (1.1) | 0.63 | `-193543-l2me` | 25 | 44 | 120.6 |
| 8 | webgpu ts=1 n0 | `-193611-whws` | 2396 | 8.37 | 8.95 | 19.56 | 8 | (1.56) | 1.15 | `-193637-h8cd` | 35 | 62 | 120.0 |
| 9 | r128 n200 | `-193739-xnaw` | 2395 | 8.37 | 9.14 | 19.97 | 10 | 3.93 (4.9) | 3.79 | `-193803-64rr` | 39 | 59 | 120.0 |
| 10 | webgpu ts=1 n200 | `-193833-op14` | 2249 | 8.92 | 10.43 | 33.26 | 18 | (3.17) | 2.76 | `-193859-j06s` | 40 | 70 | 112.6 |
| 11 | gpu n0 | `-193954-dnac` | 2402 | 8.34 | 8.83 | 22.45 | 3 | 1.34 (1.7) | 1.13 | `-194020-7pls` | 26 | 49 | 120.4 |
| 12 | gpu n200 | `-194050-onlo` | 2291 | 8.77 | 10.24 | 16.57 | 66 | 3.49 (4.4) | 3.30 | `-194118-87oo` | 36 | 61 | 114.3 |
| 13 | gpu mv=1 n0 | `-194148-3oih` | 2402 | 8.34 | 8.85 | 22.56 | 2 | 1.32 (1.7) | 1.10 | `-194214-32ht` | 27 | 50 | 120.2 |
| 14 | gpu mv=1 n200 | `-194244-xqt3` | 2397 | 8.34 | 8.94 | 16.68 | 3 | 2.94 (3.6) | 2.75 | `-194312-ebbw` | 35 | 61 | 120.2 |
| 15 | gl n200 | `-194341-hams` | 2410 | 8.34 | 8.92 | 14.22 | 1 | 2.51 (3.0) | 2.27 | `-194409-yh0r` | 35 | 57 | 120.5 |
| 16 | webgpu n200 | `-194504-tscw` | 2287 | 8.77 | 10.24 | 30.93 | 27 | 3.13 (4.0) | 2.77 | `-194532-xd6d` | 40 | 71 | 114.3 |
| 17 | gl n200 | `-194628-vvbu` | 2410 | 8.34 | 8.94 | 16.0 | 1 | 2.67 (3.2) | 2.44 | `-194656-d8cr` | 34 | 57 | 120.4 |

CPU level was 3 in rows 4, 10 and 16, and 2 in every other row.

**The noise floor** comes from rows 3, 15 and 17, three runs of the same `r=gl n=200` row:

| | q3x | q3u |
| --- | --- | --- |
| script | 2.56 to 2.75 ms (0.19) | 2.51 to 2.73 ms (0.22) |
| p95 | 8.98 to 9.01 | 8.92 to 9.05 |
| missed | 1 to 5 | 1 to 5 |
| frames | 2395 to 2409 | 2406 to 2410 |
| CPU busy | 32 to 35 % | 34 to 36 % |
| GPU busy | 58 to 67 % | 57 % in all three |

**Read, each headset against itself.**
- **n=200, WebGPU against WebGL** (rows 4 and 16 against 3, 15 and 17). Both headsets are on the same side, far outside the noise floor:
  - Frames lost: q3x 82 to 97 fewer in 20 s (about 4 %), q3u 116 to 123 fewer (about 5 %).
  - Missed: q3x 70 and 71 against 1 to 5; q3u 50 and 27 against 1 to 5.
  - p95: q3x 10.73 and 11.14 against 9.0; q3u 10.22 and 10.24 against 8.9 to 9.05.
  - VrApi fps: q3x 117.1 to 117.3, q3u 114.2 to 114.3, against 120.2 to 120.5.
  - GPU busy: q3x 77 against 58 to 67 %; q3u 71 against 57 %.
  - CPU busy: q3x 41 to 42 against 32 to 35 %; q3u 39 to 40 against 34 to 36 %. This is despite VrApi raising the CPU level to 3 in every q3x webgpu row and in q3u's n=200 rows.
  - Script, the exception: about 0.3 ms more (q3x 2.88 and 3.10, q3u 3.03 and 3.13), at the edge of the noise floor on q3x and just past it on q3u.
- **n=0** (row 2 against row 1):
  - Script: q3x 1.93 against 0.87, q3u 1.53 against 0.86.
  - Missed: q3x 68 against 0, q3u 14 against 3.
  - GPU busy: q3x 68 against 46 %, q3u 61 against 44 %.
  - Before anything heavy is drawn, WebGPU already costs about 0.7 to 1 ms of script and 17 to 22 points of GPU busy.
- **aa=0 pair** (rows 6 and 5), the same direction:
  - Missed: q3x 63 against 3, q3u 64 against 3.
  - Frames: q3x 2346 against 2399, q3u 2295 against 2410.
  - GPU busy: q3x 74 against 56 %, q3u 65 against 48 %.
  - MSAA is not the cause.
- **r128** (rows 7 and 9):
  - n=0 is the same as r187 GL: 0.81 and 0.79 ms against 0.87 and 0.86.
  - At n=200, r187 GL needs 25 to 35 % less script: q3x 3.53 against 2.56 to 2.75; q3u 3.93 against 2.51 to 2.73.
  - r128 still keeps its frames (4 and 10 missed, 2398 and 2395 frames). WebGPU at n=200 has less script than r128 but loses frames that r128 does not.
- **GPU timestamps** (ts=1 rows; three.js's own render passes, Chrome rounds to 100 µs):

  | headset | row | samples | mean | p50 | p95 | max | ts asked / got |
  | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
  | q3x | 8, n0 | 1558 | 1.86 | 1.18 | 4.46 | 5.05 | 2061 / 2060 |
  | q3x | 10, n200 | 1173 | 2.25 | 1.64 | 4.59 | 5.44 | 1689 / 1687 |
  | q3u | 8, n0 | 1243 | 1.52 | 1.25 | 2.69 | 4.26 | 1709 / 1707 |
  | q3u | 10, n200 | 1128 | 2.34 | 1.77 | 4.33 | 4.98 | 1616 / 1614 |

  - `ts.err` was empty in all four rows.
  - three.js's passes take about 2 ms of an 8.33 ms frame, so most of VrApi's 70 to 77 % GPU busy is outside them (the compositor and passthrough among it).
  - The WebGL rows have no timestamps, so GPU ms cannot be compared across renderers; only VrApi's busy can.
- **Traces at n=200** (10 s each, apart from the measured rows; traced times read higher). Both headsets agree to a few per cent:

  | | q3x gl `-192928-803k` | q3x webgpu `-193123-tkec` | q3u gl `-192929-n1g8` | q3u webgpu `-193127-87w5` |
  | --- | ---: | ---: | ---: | ---: |
  | frames in 10 s | 1203 | 1100 | 1197 | 1101 |
  | page main thread busy | 73.6 % (6.19 ms a frame) | 46.1 % (4.24) | 73.5 % (6.15) | 45.1 % (4.15) |
  | script a frame | 2.85 ms | 3.39 ms | 2.79 ms | 3.29 ms |
  | main thread blocked in 10 s | 2993 ms (GPU fence 2560) | 186 ms (swap-chain image 179) | 3014 ms (GPU fence 2582) | 180 ms (swap-chain image 171) |
  | GPU process main thread busy | 2558 ms, 25.3 % (2.13 ms a frame) | 3928 ms, 38.8 % (3.57) | 2576 ms, 25.7 % (2.15) | 4021 ms, 39.7 % (3.65) |
  | of it the command buffer (`PutChanged`) | 2127 ms | 3335 ms | 2153 ms | 3388 ms |
  | browser's BeginFrame blocked | 616 ms | none | 621 ms | none |
  | events / lost | 357,194 / 0 | 281,455 / 0 | 355,166 / 0 | 282,684 / 0 |

  WebGPU frees the page's main thread from the wait for the GPU fence, but fewer frames come out. This is a reading, not proven:
  - the browser's GPU process spends about 1.5 ms more CPU a frame handling WebGPU's commands (3.6 against 2.1 ms);
  - script is about 0.5 ms more a frame;
  - the GPU is 10 to 14 points busier.

  So the frame is limited by the GPU process and the GPU instead of the page.
- **The WebGL-backend rows (`r=gpu`) and 1 December.** 1 December ran on q3u, so q3u's rows compare with it directly. The numbers repeat within about 0.3 ms:

  | variant | 1 December (Browser 157) | 14 December |
  | --- | --- | --- |
  | `r=gpu` n0 / n200 script | 1.28 / 3.16 ms | 1.34 / 3.49 ms |
  | `r=gpu` missed at n200 | 74 | 66 |
  | `mv=1` n0 / n200 script | 1.23 / 2.86 ms | 1.32 / 2.94 ms |
  | `mv=1` missed at n200 | 3 | 3 |
  | r128 n200 script | 3.65 ms | 3.93 ms |
  | r187 GL n200 script | 2.51 ms | 2.51 to 2.73 ms |

  - The review's doubt: 1 December's `r=gpu` rows may have run at the layer's default foveation. Today's records read `fov` 0 on every `r=gpu` and `mv=1` row of both headsets, so those rows ran without fixed foveation, almost certainly as on 1 December.
  - This does not explain their missed frames: `mv=1` runs at the same 0 and misses 3.
  - What it does touch is GPU busy against `r=gl` at 0.5: q3x 73 against 58 to 67 %, q3u 61 against 57 %.
  - 1 December's reading stands: `WebGPURenderer` on WebGL 2 without multiview loses frames at n=200, and multiview halves its draws and triangles and brings it back to the GL level.
  - At n=200 the missed frames follow `WebGPURenderer`'s own frame on both backends (`r=gpu` 45 and 66, `r=webgpu` 27 to 71), and only multiview removes them.

**A fault of the page (found in the reading; the page is unchanged).**
- The page sets foveation on `session.renderState.layers[0]` straight after `setSession` (`bench/exp/multiview/mv.js` 449-451).
- At that moment the layer is probably not there yet: three.js hands it over with `updateRenderState`, which takes effect at the next frame.
- That fits both records:
  - `r=gpu` keeps the 0 that r187 leaves there (its `setFoveation` runs before its layer exists, `three.webgpu.js` 20912);
  - `r=webgpu` reads `fovSupported` false and `fov` null.
- The WebXR Layers draft puts `fixedFoveation` on every XRProjectionLayer. So "the WebGPU layer has no foveation" is not shown: it was never tried.
- It cannot account for the result:
  - foveation off costs `r=gpu` about 4 points of GPU busy on q3u (61 against 57 %), against WebGPU's 14 (71 against 57 %);
  - the GPU process's extra 1.5 ms a frame has nothing to do with fill.
- A fair GPU comparison would set foveation on the first XR frame.

**Device screenshots** (`send devshot n=1`; contact sheets `/tmp/claude-0/s/752934113924/scratchpad/wgpu/sheet.jpg` for q3x and `sheet-q3u.png` for q3u).
- q3x rows 1 to 10: `-192621-rqqj`, `-192740-zclh`, `-192903-z0b4`, `-193059-8rm7`, `-193255-g6bd`, `-193417-f3ff`, `-193540-134r`, `-193657-33ul`, `-193815-lqta`, `-193937-dqb5`.
- q3u rows 1 to 6, 8, 10, 15, 16: `-192607-596r`, `-192740-oab6`, `-192903-5ocm`, `-193102-5253`, `-193302-ofsi`, `-193422-hwir`, `-193641-ol43`, `-193904-fz9y`, `-194413-zw14`, `-194536-7owc`.
- On both renderers everything drew, with passthrough behind:
  - both panels;
  - the three sprite dots;
  - the line rings;
  - the solids;
  - the point clouds;
  - the 200 cubes.
- On WebGPU the points are 1 px: a faint, thin cloud where WebGL draws fat square dots. This is r187's WebGPU limit, which our 116 uses of big points would meet.
- r128's colours are brighter, as its colour handling gives.
- The ts=1 panels read:
  - q3x row 8 "GPU 1.39 ms (p95 2.49, 425 frames)", row 10 "GPU 2.12 ms (p95 3.28, 284 frames)";
  - q3u row 8 "GPU 1.44 ms (p95 2.69, 303 frames)", row 10 "GPU 2.3 ms (p95 4.26, 283 frames)".

**Verdict.**
- Real WebGPU runs in a Quest 3's AR session today:
  - binding used, both eyes drawn, no error and no lost device on either headset;
  - sprites, lines, panels and solids all drawn;
  - points only at 1 px.
- It does not draw a headset frame cheaper than r187's ordinary `WebGLRenderer`. On both Quest 3s, at n=0 and n=200, with MSAA on and off, it delivers 4 to 5 % fewer frames at n=200, with:
  - 25 to 70 missed in 20 s against 1 to 5;
  - p95 about 10.2 to 11.1 against 9.0 ms;
  - 10 to 14 more points of GPU busy and 5 to 9 more of CPU busy;
  - about 0.3 ms more script at n=200 and 0.7 to 1 ms more at n=0.
- The page's main thread is freer: no fence wait. The browser's GPU process and the GPU pay for it.
- Confidence:
  - high on the direction: two devices, every pair, the same-row twins agreeing, far beyond the noise floor;
  - medium on why: one trace a side, and foveation not set on the WebGPU layer.
- For the three.js move this confirms the owner's choice: r187's `WebGLRenderer`.

**What is next.**
- Nothing for the move.
- WebGPU stays a later question, worth asking again when:
  - three.js offers multiview in WebGPU XR (r187: "WebGPU XR does not support multiview yet");
  - or a Quest Browser release changes the WebGPU path.
- Then, the same 17-row plan, about 22 minutes on both Quest 3s, after one small page fix: set foveation on the first XR frame, so that `r=webgpu` and `r=gpu` run at 0.5 like `r=gl`.
- Even a faster WebGPU would still need our 266 custom shader materials rewritten as node materials, and big points drawn some other way (part 73).

## 74. The aging ovary's cold-open stall traced on both Quest 3s (networks-v363, q3x and q3u, plan rows M5 and M2b)

Two Sonnet agents measured at the same time, one for each headset, on 14 December 2026 from 17:54 to about 18:17 UTC. They used **q3x** (`zxtw6v8v`, the verdict) and **q3u** (`qt3r5nuh`). Both are Quest 3s, both were in AR and not worn, both ran networks-v363 on OculusBrowser 158, at 120 Hz in the job, with occlusion off, automatic quality off and the fixed view. Each headset is compared only with itself. Nothing was cancelled or pushed, and no repository file was changed. The records are in the scratchpad `/tmp/claude-0/s/752934113924/scratchpad/ovary/` (`q3x/`, `q3u/`, `q3x-<job>.json`), and the headless checks are in `.../ovary/hl/`.

**What was run.** The same plan ran 12 times on each headset:
- six system-trace cold opens (`plan.json`: job 1 `report, reload`, job 2 a 25 s gate, `open ovary`, `measure 20`; `--systrace`);
- three browser-traced runs of the same plan (`--trace`, whose window is 25 to 45 s after the open);
- three system-traced chapter-2 runs (`plan-ch2.json`: the same open, then `seek` chapter 2 playing, `wait 2`, `measure 12`).

The system trace is armed in the gate and starts as the open begins (SPEC 38.2), so trace time is roughly time since the open began. The open took 2.7 to 2.8 s on a real first opening and 1.3 s otherwise.

**A plan fault: only the first try on each headset was a cold open.** The bench's `reload` step is `HOST.live.reload('bench')`, which keeps the place: the page comes back on the story it showed (`HOST.live.restoring()`, `index.html` about line 7009; SPEC line 122, *the place kept*). It does not come back on the tutorial.
- Try 1 opened the ovary after a reload that brought back the story before it (zoom on q3u): `load 1574 ms, build 1210 ms` on q3x and `load 1572, build 1205` on q3u.
- Every later try's reload brought the page back on the ovary. Those opens read `load - ms, build 880 to 988 ms (already open)`; the build figure is the boot's own, finished about 25 s before the gate ended.
- So tries 2 to 6, the browser-traced runs and the chapter-2 runs measured a page whose ovary had been built about 27 s earlier.
- They also measured later moments of the story, because the kept place kept playing. These were the same moments on both headsets try by try (q3x and q3u: 184 and 185k triangles in try 3, 66k in try 4; from try 6 on, a steady 10 calls and 114k).
- A true cold open needs `open tutorial` before the `reload`.

**Page numbers** (20 s; frames' worst ms, missed refreshes; *stall* is perfrun's longest run of consecutive frames each over 1.5 refresh periods, 12.5 ms at 120 Hz, summed: `perfrun.js:238-239`; heap MB at the end):

| try | q3x job | q3x worst / missed / stall / heap | q3u job | q3u worst / missed / stall / heap |
| --- | --- | --- | --- | --- |
| sys-1 (**cold**) | `20261214-175512-dtia` | **39.13 / 56 / 43.8 / 144** | `20261214-175512-s7r8` | **37.79 / 48 / 83.3 / 143** |
| sys-2 | `-175723-wpke` | 25.96 / 12 / 26.0 / 95 | `-175721-3nio` | 20.21 / 13 / 20.2 / 88 |
| sys-3 | `-175922-rf4b` | 17.05 / 11 / 17.0 / 99 | `-175919-3d5g` | 21.04 / 17 / 45.9 / 88 |
| sys-4 | `-180118-g0fy` | 17.14 / 9 / 17.1 / 101 | `-180116-017k` | 16.93 / 16 / 16.9 / 96 |
| sys-5 | `-180315-bcmk` | 20.21 / 13 / 35.9 / 95 | `-180315-4otx` | 20.84 / 14 / 36.5 / 94 |
| sys-6 | `-180513-pmqq` | 18.45 / 3 / 18.4 / 98 | `-180510-plsw` | 20.09 / 4 / 32.2 / 90 |
| br-1 | `-180711-37yf` | 20.7 / 3 / 36.9 / 96 | `-180708-4f5q` | 18.3 / 2 / 18.3 / 91 |
| br-2 | `-180855-nzbs` | 18.45 / 1 / 18.5 / 97 | `-180857-bkxj` | 18.41 / 4 / 45 / 92 |
| br-3 | `-181038-juov` | 17.9 / 2 / 17.9 / 97 | `-181043-oct3` | 14.26 / 3 / 14.3 / 93 |
| ch2-1 (12 s) | `-181222-bvxe` | 16.9 / 5 / 33.4 / 96 | `-181229-z21w` | 17.06 / 9 / 17.1 / 91 |
| ch2-2 | `-181408-7tfy` | 16.74 / 5 / 16.7 / 97 | `-181414-0u1i` | 18.57 / 4 / 36.2 / 93 |
| ch2-3 | `-181550-euwc` | 16.25 / 1 / 16.2 / 97 | `-181600-gyg6` | 16.8 / 3 / 16.8 / 92 |

- Mean frame time was 8.34 to 8.51 ms everywhere. Only the cold open was slow: 48 to 56 missed against 1 to 17.
- The cold open's heap ended 42 to 56 MB above the warm tries' 88 to 101 MB.
- Trace jobs, q3x: `-175513-f6qu`, `-175725-g29n`, `-175923-0t2u`, `-180120-gak5`, `-180317-zf1r`, `-180514-qumy`, browser `-180714-zb00`, `-180858-aq3d`, `-181041-t8y7`, chapter 2 `-181224-23q7`, `-181409-dqo9`, `-181552-495a`.
- Trace jobs, q3u: `-175513-jc09`, `-175723-2hk9`, `-175921-zqpv`, `-180118-iev8`, `-180317-0ni6`, `-180512-mj4w`, browser `-180712-kp2b`, `-180900-2wxx`, `-181046-0deh`, chapter 2 `-181230-ha2r`, `-181416-v3ln`, `-181601-n4x2`.
- Every job prefix is `20261214-`, and every job ended done.

**What the system traces show.**
- **The cold open, the same on both.** The traces have 22 runs of the renderer's main thread over 20 ms on q3x and 24 on q3u.
  - First, a cluster during the open and its first second: q3x 2.28 to 3.16 s and 4.16 to 4.37 s; q3u 2.05 to 2.66 s and 3.28 to 4.15 s. Runs were 23 to 63 ms, the main thread running 12 to 55 ms of each.
  - Then **one long run about 6.1 s after the open ended**: q3x 93.4 ms at 8,906 ms, q3u 87.1 ms at 8,766 ms.

    | | q3x | q3u |
    | --- | ---: | ---: |
    | main thread ran (ms) | 72.3 | 64.2 |
    | runnable (ms) | 3.9 | 10.4 |
    | asleep (ms) | 17.2 | 12.5 |
    | Chromium's renderer thread pool, beside it (ms) | 103 | 101 |
    | CrGpuMain (ms) | 7 | 7.1 |
    | big cores (MHz) | 2,056 | 2,279 |
    | GPU busy | 65 % | 66 % |

    The GPU clock was 456 MHz on both. D sleep and reclaim were 0.

  - On q3u the page's own stall, 83.3 ms of consecutive slow frames, is this run. On q3x the worst frame was 39.13 ms.
  - It sits at the same moment on two devices, so it is a fixed piece of work after a first opening, not scheduling.
- **The warm tries.** Each trace has one or two runs of 41.9 to 82.3 ms at no fixed time:
  - q3x: 8.38, 8.05, 8.52 to 8.54, 5.17 / 13.39 / 17.21 and 14.93 s;
  - q3u: 4.29, 6.55, 12.63, 5.73, 1.58 / 15.35 s.

  Again the main thread was mostly running (runnable 0.3 to 10.6 ms), with the thread pool beside it (17 to 63 ms), and no D sleep, reclaim or GPU clock change.
  - The trace's "frame" is a wake-up after at least 1.5 ms asleep (SPEC 38, `frame`), so one run can be several page frames with no sleep between them.
  - On the page these were 2 to 3 slow frames: worst 17 to 26 ms, stall 26 to 46 ms (q3x sys-2: 67.6 ms in the trace, 25.96 ms worst; q3u sys-3: 56.3 ms, stall 45.9).
  - The ovary had been built long before, so this is not the story's build. Most likely these are garbage collections: the browser traces show V8 mark-compact marking on the thread pool (q3x and q3u, 8 to 14 ms a worker) and 25.7 to 38.1 ms of main-thread GC in 20 s.
- **Browser traces** (25 to 45 s after the open, warm, no stall in them):
  - main thread 57 to 59 % busy, script 21.9 to 22.6 % (1.8 to 1.9 ms a frame), GPU process 13.0 to 13.5 %;
  - the longest wait was the GPU fence (`OnFrame > GetGpuFenceHandle`, longest 2.96 to 3.64 ms);
  - nothing long by name: no layout, decode, compile or upload.
- **Chapter 2 (M2b).** No long page frame in six runs (worst 16.25 to 18.57 ms). Chapter 2 itself is light: 6.4 calls and 11k triangles. The system traces' single 42.5 to 82.3 ms runs (q3x 7.0 and 8.2 s; q3u 7.18, 1.40 and 6.15 s) did not show on the page, the same pattern as the warm tries. Every chapter-2 run was warm.
  - M2b's 58 ms frame was in **explore** (part 45: 58.4 ms on q3x, in one of three jobs), not in chapter 2, so it was neither looked for nor seen here.
  - Chapter 2's 52.96 ms in part 50 came from the dev plan. That plan opens the ovary, seeks chapter 2, waits 2 s and measures 10 s, so it measures about 3 to 13 s after a first opening, which spans the 6 s run above.

**What runs 6 s after a first opening: the section set building between frames** (`packages/ovary/src/sets/section.js`).
- In chapter 1 the story shows only the body and the ovary (`e3_story.js:215`). The organ is built in the load (`early(30)`, `e7_app.js:87`), and the charts have no slices. So the section is the only hidden set still building.
- The engine gives it 1 ms a frame while a headset presents (`buildMs`, `buildTurn`, `tools/engine/e2_scene.js:54-61`).
- Its jobs run in order: the young section's stain (1024 x 1024, `section.js:78-117`, `tex: 1024` at :266), that section's objects (`objects()`, :179-258), then the old section's stain (512 x 512, :268) and objects.
- When the young stain ends, `compileLate(slab)` (:116) sends the 4 MB texture with its mipmaps in that frame.
- `objects()` yields once an object (:241). It places every vessel, macrophage, scar and follicle into four builders (`L.builder()`, `look.js:83-156`). Those builders grow plain JS arrays by `push`: position 3, normal 3, colour 3, centre 3, object 4 and edge 1, which is 17 numbers (8-byte doubles) a vertex (`look.js:103-117`). They are copied to Float32Arrays in 196,608-number chunks at the end (`toF32`, :125-129).
- The young section's four meshes come to 339,804 vertices (129,528, 172,032, 4,560 and 33,684), the old one's to 193,068.

Headless (Chromium with SwiftShader on this machine, the section sliced at 1 ms right after the load, five runs):
- The section's work after the load was 753 to 910 ms in 507 to 609 slices.
- The young stain ended at slice 366 to 390 (423 to 446 ms of work), and its texture took 3.3 to 4.7 ms.
- The slices of the young section's objects that came next, about slices 366 to 480, overran the 1 ms budget again and again, the worst by 11.6 to 16.9 ms.
- In one run with the heap read per slice, a single slice added 2.2 to 13.6 MB to the heap, and young-generation collections freed 17 to 25 MB every 3 to 6 slices. The overruns sit on those jumps (array growth copies and collections), not on the arithmetic.
- The old section's objects overran by up to 7.2 ms.

Assume the Quest does this work 1.5 to 2 times slower than this machine (q3x's cold build was 1,210 ms against 884 ms here, part of both in capped slices). Then the young stain ends 550 to 780 frames after the first story frame, 4.6 to 6.5 s, and its objects follow at once. The long run came 6.1 s after the open on both headsets. V8 runs its parallel scavenges and concurrent marking on Chromium's thread pool, which fits the 101 to 103 ms beside the main thread. It also fits the heap still 42 to 56 MB higher at the end of the cold try.

**Verdict.**
- The ovary's cold-open stall comes only on the story's first opening on a page. That is why it came "1 in 3" before: only the first open of the ovary in a page is cold.
- It is one fixed moment about 6 s after the open: main-thread work with Chromium's thread pool busy beside it, not starvation, reclaim, heat or the GPU.
- On the evidence it is the section set's slice-built objects job, right after the young section's stain. Its "1 ms" slices allocate megabytes each into the builders' plain arrays, and those slices plus the collections they cause run long.
- Confidence:
  - high: first opening only, the fixed moment, and the thread kinds (q3x and q3u agree to 0.15 s);
  - medium: that the section's objects are the work (the timing estimate and the headless allocations; no headset trace names it).
- The same build lands inside the dev plan's "chapter 2" stretch, so part 50's 52.96 ms is most likely the same thing and not chapter 2.
- The warm tries' trace runs are two or three slow frames, most likely collections, and need nothing.
- M2b's rare 58 ms explore frame stays open: not caught, and not chased here.

**The smallest fix the evidence supports.** Give `look.js`'s builder typed, growable storage: Float32Arrays doubled by `set` when full, with `geometryGen` handing over trimmed copies, and no plain-array `push`.
- `toF32` already rounds to 32-bit floats, so the numbers, and so the pixels, stay the same.
- It removes about two thirds of the bytes and the repeated reallocation of multi-megabyte arrays, and keeps them out of V8's collected heap.
- organ and charts use the same builder: the organ in the load, the charts at once.
- It is a package change only (ovary's `src/sets/look.js`, then its build), with a headless check first: the slicing script `hl/time4.mjs` should show the per-slice heap jumps gone and the worst slice near 1 ms.

**What is next.** One A/B on the headsets settles cause and fix together:
- `bench.mjs overlay put ovary --build` with the fix, on q3x (the verdict) and q3u beside it, compared each with itself;
- a corrected plan: `report`, `open tutorial`, `reload`, then `open ovary`, `measure 20`;
- three true cold opens each way, untraced (traced jobs add 11 to 14 missed frames), reading worst, missed and stall around 6 s after the open;
- one system-traced cold open each way.

If the stall stays with the fix, the next step is a browser trace aimed at the open (a manual `send trace --to adb job=<id> step=<open>` after a 12 s wait) to name the work.

## Part 152: the cat over a story, one to five of them (q3u, 24 December 2026)

Script jobs on q3u in a throwaway copy of the story (`catlab`, an overlay, never committed), the cat drawn over *One ordinary
morning* (`exposome3d`, networks-v404) while it plays, 3 to 6 s a row; ms between frames, 120 Hz. Every cat has a coat, a place and a life of its own.

| what | mean | p95 | worst | note |
| --- | ---: | ---: | ---: | --- |
| the story alone | 8.40 to 8.43 | 9.5 to 9.6 | 16 to 20 | three rows of the same job |
| one cat at 0.8 m, 9 layers of fur | 8.43 | 10.25 | 16.8 | nothing to tell from the story alone |
| five at 1.2 m | 9.60, then 8.72 | 12.4, 10.3 | 16.9, 16.6 | 104 and 115 frames a second |
| five at 0.6 m, filling the view | 8.84 | 10.7 | 16.3 | 113 frames a second |

Job `20261224-231701-v3pm`, after the fur was made thinner with the distance (3 to 11 layers, before 5 to 11). Before that, the same five
in a heavy moment of the story took 14.2 and 13.2 ms (job `20261224-231402-cuwz`), under the 72 the owner asks for, and
8.6 and 8.8 ms in a light one (`20261224-231527-0qe0`): the story's own moment decides, so rows of different jobs are not compared to a tenth.
The cat's own code takes about 0.45 ms a frame alone and 0.7 ms with four of others'. Not measured: AR with real planes, a real shared room, wearing it.

## Part 153: the cat's final mesh, and how many layers of fur five of them can have (q3u, 25 December 2026)

Script jobs as in part 152 (the overlay `catlab`, cleared afterwards), the cat of 8,000 triangles over *One ordinary morning* (`exposome3d`,
networks-v404), 5 s a row, 120 Hz, battery 75 %, thermal 0. Mean and p95 are ms between frames.

**What a layer costs** (jobs `20261225-013450-oac8`, `-013545-7tqc`; five cats before the eyes, every cat the same number of layers):

| layers each | mean, four rows | p95 |
| ---: | --- | --- |
| 0 | 8.90, 8.72, 8.75, 8.65 | 10.9 to 12.4 |
| 3 | 8.72, 9.38, 8.66, 8.61 | 10.3 to 11.6 |
| 7 | 13.29, 14.49, 11.40, 14.37 | 14.3 to 22.0 |

Three layers are next to free, seven are not: so the layers are now shared out by how many cats are within 1.3 m of the eyes
(`FUR_N`, `FUR_O`), where before each began with many and gave them up as frames came late.

**The state left** (jobs `-014317-5v9f`, `-014411-68co`, `-014507-2z1k`, `-014601-cpof`; four rows each, old and new in turns, the cats side by side):

| what | mean, four rows | on average | p95 |
| --- | --- | --- | --- |
| the story alone | 8.33 to 8.35 | 120 a second | 9.2 to 9.8 |
| one cat at 0.5 m | 8.58, 10.13, 9.17, 9.22 | 108 | 10.8 to 13.2 |
| five at 1.3 m, new sharing | 8.63, 8.89, 9.44, 11.47 | 104 | 10.3 to 16.1 |
| five at 1.3 m, before | 8.74, 9.67, 10.53, 10.48 | 101 | 10.6 to 14.1 |
| five at 0.7 m, new sharing | 13.11, 11.05, 11.39, 12.82 | 83 | 12.8 to 19.0 |
| five at 0.7 m, before | 11.39, 13.78, 12.22, 11.66 | 82 | 13.1 to 19.4 |

- **New against before is within the spread**: kept because it starts right, not because it was shown to be faster.
- **Five cats at arm's length over the heaviest story do not hold 90**, and single seconds may fall under 72. Everything else does on average.
- The headset kept its GPU on level 2 through every run (VrApi), 80 % busy with the story alone, 96 to 99 % with five cats near. On another
  story, or with the clock raised, there is more room; neither was measured.
- **Two mistakes of the lab, so nobody repeats them.** The cats are shown before the eyes by a matrix, so the cat's own rule of distance did not know
  how near they were (rows before `-013800` had 5 or 6 layers, not the many of a near cat). And the others were placed about the lead cat's own
  heading, so one swung to 17 cm from the eyes whenever it turned: 55 a second for some seconds (jobs `-013800-vn3t` to `-014047-lkf1`, not used).
  An earlier commit on this branch ("With several cats near you each starts with fewer layers of fur") quotes only the good rows of its job
  (2 to 8 late frames); the same job had two rows with 181 and 113 late. That rule was taken out again.
- Not measured: AR with real planes, a real shared room, wearing it.

## Part 154: The stowaway and The one that got away, whole, on their own branches (q3x, 24 and 25 December 2026)

Run by the session that made them, on each story's last commit; read from the relay's jobs and written up at the merge. The whole
story from its first second with its voice (`bench.mjs whole`), networks-v404, 90 Hz (a frame has 11.1 ms), eye 1680 x 1760, not worn.

**The stowaway** (`infection`, job `20261224-221743-23xc`, AR as it comes up):

| chapter | pictures a second | ms, p95 | worst frame | refreshes missed (seconds measured) |
| --- | ---: | ---: | ---: | ---: |
| Intro | 90.0 | 12.08 | 22.4 | 1 (25 s) |
| The wave | 89.9 | 12.18 | 25.98 | 2 (45 s) |
| One link | 89.8 | 11.99 | 26.59 | 3 (20 s) |
| One breath | 89.9 | 12.31 | 22.84 | 3 (25 s) |
| The way in | 89.8 | 12.13 | 22.55 | 4 (20 s) |
| The lawn | 89.7 | 12.82 | 30.2 | 14 (35 s) |
| The door | 89.8 | 12.39 | 22.82 | 7 (25 s) |
| The ride | 89.0 | 13 | 26.54 | 16 (35 s) |
| The copy room | 89.7 | 12.71 | 26.7 | 13 (40 s) |
| The ring | 89.8 | 12.35 | 22.47 | 4 (25 s) |
| Cut one link | 89.5 | 13.46 | 26.57 | 11 (50 s) |

**The one that got away** (`soil3d`, job `20261225-041120-rnhn`, drawn as in full VR: `XR.clear` set, which draws the lighter shapes and the sky):

| chapter | pictures a second | ms, p95 | worst frame | refreshes missed (seconds measured) |
| --- | ---: | ---: | ---: | ---: |
| Intro | 88.0 | 14.35 | 23.35 | 31 (20 s) |
| Under the wheat | 89.4 | 12.37 | 22.59 | 21 (35 s) |
| The relay | 89.6 | 12.31 | 66.25 | 18 (35 s) |
| Two ways out | 89.1 | 12.79 | 40.79 | 16 (25 s) |
| Holding on | 89.3 | 14.13 | 22.27 | 12 (30 s) |
| The trial | 89.4 | 12.43 | 54.07 | 24 (40 s) |
| The crowd | 89.8 | 12.29 | 56.8 | 10 (40 s) |
| One that didn't | 87.9 | 14.74 | 45.28 | 25 (30 s) |

- By the headset's own count (VrApi) the soil story's slowest second was 77, its GPU 84 % busy on level 2, 42 C; its first opening took 23 s.
- That session also reports 83 as the slowest second of The stowaway drawn as in full VR, and 78 for the soil story in AR on the build before
  its last fixes: no job of the first was found in the relay's last hundred, so the number stands on that session's word.
- Single frames of 41 to 66 ms remain in the soil story, in five of its eight chapters; their cause is not named.
- Not measured: worn, controllers in explore mode, two people in a room; voice and sounds unheard.

## Part 155: The stowaway and the cat as released, networks-v405 (q3x and q3u, 25 December 2026)

From the test site, not worn. The whole story (`bench.mjs whole`) on q3x at 90 Hz, drawn as in full VR (job `20261225-064929-jezz`), and on
q3u at 120 Hz in AR (job `20261225-064853-xa2j`); pictures a second, and in the slowest 5 s slice of each chapter.

| chapter | q3x, 90 Hz | its slowest 5 s | q3u, 120 Hz | its slowest 5 s |
| --- | ---: | ---: | ---: | ---: |
| Intro | 89.8 | 90 | 118.1 | 117 |
| The wave | 89.9 | 89 | 118.5 | 117 |
| One link | 89.9 | 90 | 118.1 | 116 |
| One breath | 89.7 | 89 | 99.1 | 87 |
| The way in | 89.7 | 89 | 99.5 | 82 |
| The lawn | 89.6 | 88 | 88.6 | 64 |
| The door | 89.3 | 88 | 81.4 | 69 |
| The ride | 89.0 | 88 | 91.8 | 63 |
| The copy room | 89.8 | 89 | 84.0 | 71 |
| The ring | 89.8 | 90 | 94.4 | 80 |
| Cut one link | 89.6 | 89 | 94.0 | 78 |

- **At 90 Hz, the rate a headset starts with, it holds**: 89 to 90 in every chapter, slowest second 84 by the headset's own count, GPU 81 % on level 2.
- **At 120 Hz it does not**: from *One breath* on it runs at 81 to 99, with 5 s at 63 to 64 in *The lawn* and *The ride* (a frame that misses 8.3 ms
  waits for the next refresh, so 60 is what remains) and single seconds at 49. Whoever sets 120 has the app's own ladder step down by itself (`xrAuto`, off here). *One ordinary
  morning* holds 117 at 120 (part 151), so there is something to win here if 120 is wanted.
- Its first opening took 18 to 20 s on both.
- **The released cat** over this story on q3x at 90 Hz (job `20261225-065816-qrws`, called by a script): 11.13 ms a frame without it, 11.16 with it, 5 refreshes missed in 8 s.
  Not measured: the chooser by hand, the cat in AR with real planes, two people in a room.

## Part 156: The one that got away as released, with its lighter load (q3x and q3u, 25 December 2026)

From the test site (`dev` 2427fe1e, package `8753931b`, shell 405), not worn. The whole story (`bench.mjs whole`) on q3x at 90 Hz, drawn as in full VR (job
`20261225-083910-iwf0`), and at 120 Hz in AR on q3x (`20261225-082927-pq4w`) and q3u (`20261225-082927-pioc`); pictures a second, and in the slowest 5 s slice of
each chapter.

| chapter | q3x, 90 Hz | its slowest 5 s | q3x, 120 Hz | its slowest 5 s | q3u, 120 Hz | its slowest 5 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Intro | 88.0 | 89 | 93.6 | 80 | 91.6 | 80 |
| Under the wheat | 89.8 | 90 | 98.2 | 88 | 92.3 | 76 |
| The relay | 89.8 | 89 | 110.5 | 94 | 107.0 | 94 |
| Two ways out | 89.0 | 88 | 103.6 | 98 | 98.6 | 78 |
| Holding on | 89.2 | 86 | 111.1 | 96 | 105.8 | 79 |
| The trial | 89.4 | 89 | 109.9 | 114 | 105.9 | 78 |
| The crowd | 89.9 | 90 | 113.9 | 113 | 110.6 | 96 |
| One that didn't | 87.8 | 88 | 95.6 | 80 | 87.1 | 71 |

(The slowest slice is the one with the most missed refreshes, so its mean can lie a little above its chapter's.)

- **At 90 Hz, the rate a headset starts with, it holds**, as before its load was lightened (part 154): slowest single second 77 by the headset's own count, GPU
  at most level 2, 42 C. Three single frames of 42 to 66 ms remain; their cause is not named.
- **At 120 Hz it does not**: 87 to 114, single seconds down to 70 on q3x and 55 on q3u.

**The opening, the old program against the new**, on q3x at 90 Hz, each from a page loaded afresh (the old one, `4b6bf220`, by `bench.mjs overlay`; read from the
load's own list, `LOAD.ms`):

| job | program | opening | building | steps over 12 ms | longest step | slowest second |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `20261225-084905-qk6n` | new | 20.8 s | 6.3 s | 1 | 15 ms | 76 |
| `20261225-085055-ooeb` | new | 20.5 s | 6.2 s | 1 | 15 ms | 80 |
| `20261225-085204-ka8h` | old | 21.0 s | 6.9 s | 19 | 24 ms | 65 |
| `20261225-085316-wr05` | old | 20.9 s | 6.8 s | 16 | 54 ms | 84 |
| `20261225-085426-0ooe` | new | 20.9 s | 6.3 s | 1 | 16 ms | 84 |

- The lighter load does what it was made for: no long step is left. The opening is not shorter in time, since each step waits for the headset's next frame.
- **Open: an opening can still stall.** The two openings before these (jobs `pq4w` and `iwf0` above, and `pioc` on q3u) took 27 to 28 s, about 8 s of them near the
  end at 13 to 23 pictures a second, with the processor at 40 % and the GPU at 25 %: the wearer sees the loading card judder. *The stowaway* did the same in its first
  opening on both headsets (part 155's jobs), and *One ordinary morning* in part 151. What fits is the browser making graphics programs it does not have in its
  store; not shown by a trace. The old program was not caught in such an opening here, so nothing is said about it.
- After a reload at 08:46 UTC q3u did not come back into its session, its adb helper silent since about the same minute: it needs a look at the laptop.
- Not measured: worn, controllers in explore mode, two people in a room; voice and sounds unheard.

## Part 157: Twelve 3D stories whole before networks-v407, and what the software estimate is worth (q3x, 26 December 2026)

From the test site (`dev` f0b67ad7, networks-v406, r187), not worn, a page the cable helper opened, AR at 120 Hz, the `fixed` view (`bench.mjs whole <key> --any-fp`). It is the
*before* of networks-v407, which moved the light, the load and the frame of these stories into shared parts.

**Drawn at 0.9 of the full size, an eye 1512 x 1584**: the app's automatic quality had set it after a long heavy stretch of an earlier session, and nobody asked for it. So these
numbers are not to be set beside runs at 1680 x 1760 (part 158).

| story | job | pictures a second | missed a second | longest frame, ms | GPU % | weakest chapter |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| *The stowaway* (infection) | `20261226-102836-4r75` | 115 | 1.87 | 34 | 87 | chapter 8 (244 s): 8.92 ms, 3.86 missed/s, GPU 90 % |
| *The one that got away* (soil3d) | `20261226-102836-lmfw` | 112 | 4.84 | 42 | 88 | chapter 8 (282 s): 9.51 ms, 6.77 missed/s, GPU 96 % |
| *One ordinary morning* (exposome3d) | `20261226-102837-uuc1` | 119 | 1.11 | 38 | 74 | chapter 11 (489 s): 8.41 ms, 1.63 missed/s, GPU 83 % |
| *The living ovary* (ovary3d) | `20261226-102837-8bho` | 118 | 1.6 | 42 | 82 | chapter 5 (182 s): 8.61 ms, 2.84 missed/s, GPU 89 % |
| *The living muscle* (muscle) | `20261226-102838-iouk` | 117 | 1.43 | 38 | 77 | chapter 3 (90 s): 8.49 ms, 3.1 missed/s, GPU 78 % |
| *The future, remade* (future) | `20261226-102839-if76` | 116 | 2.6 | 59 | 77 | chapter 10 (423 s): 8.72 ms, 6.13 missed/s, GPU 79 % |
| *Faster than the shark* (pass3d) | `20261226-102839-8pa9` | 119 | 1.3 | 134 | 67 | chapter 1 (3 s): 8.51 ms, 3 missed/s, GPU 67 % |
| *The living body* (pet3d) | `20261226-102840-nbor` | 119 | 0.88 | 141 | 67 | chapter 3 (83 s): 8.43 ms, 1.58 missed/s, GPU 83 % |
| *The living neuron* (cdk5live) | `20261226-113528-a96m` | 119 | 0.96 | 100 | 76 | chapter 8 (225 s): 8.43 ms, 1.8 missed/s, GPU 81 % |
| *The living tissue* (topo3d) | `20261226-113529-uy9e` | 119 | 0.65 | 32 | 79 | chapter 9 (262 s): 8.41 ms, 0.93 missed/s, GPU 88 % |
| *The coldest map* (qubits3d) | `20261226-113531-24kj` | 119 | 0.89 | 31 | 81 | chapter 12 (298 s): 8.44 ms, 1.35 missed/s, GPU 79 % |
| *The living network* (airports3d) | `20261226-113532-b3uf` | 115 | 5.92 | 151 | 81 | chapter 6 (108 s): 8.85 ms, 7.28 missed/s, GPU 82 % |

- **All twelve ran to their end** with the GPU at level 2, 67 to 88 % busy. The slowest is the last chapter of *The one that got away*: 105, GPU 96 %.
- *The living network* misses the most refreshes, some 6 a second.

**The software estimate against the headset.** `tools/story/cost.mjs` counts what an eye has to draw and gives milliseconds. Its moments (one every 6 s) were set beside the
headset's own GPU share in the 5 s slices of these runs, 726 slices in twelve stories.

- **They have next to nothing in common.** Correlation within a story: -0.32 (muscle) to 0.44 (pet3d); over all of them -0.10. Shifting one against the other by up to 30 s does not mend it (0.63 at best, in pet3d; most stay under 0.4).
- The dearest estimate, 20.5 ms at 292 s of *Faster than the shark* (2.7 million triangles by the count), is a moment where the GPU was 70 % busy, about 6 ms. *The living body*: 13.0 against 6.4.
- New prices do not help: fitted to eleven stories and tried on the twelfth, the correlation is 0.05. So the counts themselves do not hold what the headset spends its time on.
- What follows: the tool, its README and the author's guide now say to read what is drawn, not the milliseconds nor their order. **The five stories it had called too dear are not** (pass3d, pet3d, cdk5live, infection, airports3d).
- Not explained: what does take the time. The headset's GPU share is one number a second and holds the room's picture and the compositor too.

**Three places nearer than 0.35 m to the face** (`tools/story/seat.mjs`), in pictures from the headset (job `20261226-120206-6blx`): *The living neuron* at 249 to 255 s (the membrane runs
under the chin), *The living tissue* at 299 to 305 s (the slide, lower right), *The coldest map* at 265 to 271 s (the chip board with its wires, there at once). How they feel, only a worn
headset can say.

## Part 158: networks-v407 against v406, and the two small new films (q3x, 26 December 2026)

From the test site (`dev` 7f2995fe, networks-v407, r187), not worn, AR at 120 Hz, 41 to 43 C, GPU level 2 throughout.

**Old and new in turn, on one page and at one eye size (1680 x 1760).** The four heaviest stretches; the old packages of `dev` f0b67ad7 put over the new ones (`bench.mjs overlay put infection
soil3d --root <folder>`), so the shell is v407's in both. Mean ms between frames, old, new, new, old (jobs `20261226-142648-4u7y`, `143148-c8bg`, `143533-d94u`, `143907-a7ae`):

| stretch | old | new | new | old |
| --- | ---: | ---: | ---: | ---: |
| *The stowaway*, 213 to 241 s | 10.49 | 10.47 | 10.46 | 10.48 |
| *The stowaway*, 318 to 344 s | 10.37 | 10.32 | 10.32 | 10.33 |
| *The one that got away*, 22 to 50 s | 11.27 | 11.30 | 11.29 | 11.28 |
| *The one that got away*, 287 to 305 s | 11.04 | 11.01 | 11.03 | 11.06 |

- **The shared film layer costs nothing.** The GPU is 97 to 98 % busy in all sixteen, script 0.05 to 0.2 ms less in the new one. The graphics programs of *The stowaway*, read at two moments, differ in a
  few rewritten lines; drawings and triangles are the same.

**Every story whole** (`bench.mjs whole`). *Before* is part 157, **drawn at 0.9 of the size**, so where the GPU is full the two columns are not to be compared: the new runs have 23 % more pixels.

| story | job | before, at 0.9 | now, pictures a second | missed a second | longest frame, ms | GPU % | weakest chapter |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| *The stowaway* (infection) | `20261226-125340-1cvg` | 115 | 111 | 2.43 | 42 | 90 | chapter 10 (337 s): 9.24 ms, 4.16 missed/s, GPU 93 % |
| *The one that got away* (soil3d) | `20261226-125341-i0t1` | 112 | 107 | 6.08 | 45 | 91 | chapter 8 (281 s): 10.22 ms, 12.57 missed/s, GPU 98 % |
| *One ordinary morning* (exposome3d) | `20261226-125343-qnl3` | 119 | 119 | 1.61 | 44 | 75 | chapter 11 (490 s): 8.46 ms, 2.55 missed/s, GPU 85 % |
| *The living ovary* (ovary3d) | `20261226-125344-gsnm` | 118 | 116 | 1.78 | 48 | 83 | chapter 1 (4 s): 8.61 ms, 2.6 missed/s, GPU 92 % |
| *The living muscle* (muscle) | `20261226-125346-9ybz` | 117 | 116 | 1.64 | 66 | 79 | chapter 3 (90 s): 8.59 ms, 4.47 missed/s, GPU 80 % |
| *The future, remade* (future) | `20261226-125347-z6x5` | 116 | 115 | 3.26 | 49 | 78 | chapter 10 (423 s): 8.8 ms, 6.7 missed/s, GPU 80 % |
| *Faster than the shark* (pass3d) | `20261226-125349-pu99` | 119 | 119 | 1.42 | 133 | 68 | chapter 1 (4 s): 8.54 ms, 3.72 missed/s, GPU 69 % |
| *The living body* (pet3d) | `20261226-125350-56tt` | 119 | 119 | 0.84 | 142 | 68 | chapter 3 (83 s): 8.4 ms, 1.65 missed/s, GPU 83 % |
| *The living neuron* (cdk5live) | `20261226-125355-y3xf` | 119 | 119 | 1.31 | 90 | 78 | chapter 8 (225 s): 8.48 ms, 3 missed/s, GPU 82 % |
| *The living tissue* (topo3d) | `20261226-125356-87ot` | 119 | 119 | 0.85 | 48 | 80 | chapter 9 (261 s): 8.53 ms, 1.47 missed/s, GPU 90 % |
| *The coldest map* (qubits3d) | `20261226-125358-infd` | 119 | 119 | 1.04 | 34 | 82 | chapter 11 (268 s): 8.4 ms, 1.68 missed/s, GPU 82 % |
| *The living network* (airports3d) | `20261226-125359-73u0` | 115 | 115 | 5.36 | 149 | 84 | chapter 7 (140 s): 8.78 ms, 6.36 missed/s, GPU 81 % |
| *Why a leaf is green* (greenleaf) | `20261226-125352-nyn0` | - | 114 | 5.14 | 25 | 82 | chapter 2 (28 s): 9.43 ms, 10.2 missed/s, GPU 93 % |
| *Four seats for oxygen* (starter-film) | `20261226-125353-13c6` | - | 107 | 8.02 | 25 | 84 | chapter 3 (47 s): 10.47 ms, 15.87 missed/s, GPU 90 % |

- **Seven of the twelve do not notice the larger picture** (pass3d, pet3d, cdk5live, topo3d, qubits3d, airports3d, exposome3d). *The one that got away* and *The stowaway* do, by 4 to 5 pictures a second.
- **How it was nearly misread.** Set side by side, v407 looked 6 to 10 % slower in the heavy chapters. The reports of the jobs gave the reason: `eyeW` 1512 before, 1680 after. The app draws the next
  session at 0.9 after a long heavy stretch (`xrAqScale`), and the reload for the release had brought the full size back. `whole --read --against` says so now.

**The two small new films, for the first time in a headset** (pictures: job `20261226-141248-eq9e`).

- *Why a leaf is green*: 114 pictures a second, 106 in its second chapter.
- *Four seats for oxygen*: 107, but **83 to 85 from 47 to 63 s**, where the haemoglobin stands close (12 ms, GPU 98 %): that does not hold 90 either. It is the starter every new film is copied from, so it should be
  made lighter. At 36 s blood cells drift in front of the text panel.

***Faster than the shark* in VR** (black there until v406), after the owner had allowed VR in Quest Browser once: drawn at all nine moments pictured (job `20261226-153751-6fb3`), and whole at 8.38 ms, 119 pictures a
second, GPU 68 % (job `20261226-153949-s80q`).

**Not measured:** anything worn, sounds and voices.

## Part 159: why the haemoglobin of *Four seats for oxygen* was slow, and what the haze hides (q3x, 26 December 2026)

networks-v407, AR at 120 Hz, eye 1680 x 1760, the story held still. **One drawing hidden at a time at 55 s** (job `20261226-154629-scbe`; mean ms, all of it 11.6): without the 13,659 balls of the far crowd **8.34**, without the
300 nearer copies 8.91, without the ground 11.25, the glass 11.26, the four seats 11.53. So the subject costs next to nothing and its surroundings everything. Of those balls the haze leaves
about 350 to be seen: with none of them the picture is the same.

**Only what the haze leaves is drawn** (`FX.seen`, tried by a script on v407 before it was built: job `20261226-155528-mapz`), mean ms without and with it, and how many of the balls are drawn:

| at | without | with | balls |
| ---: | ---: | ---: | ---: |
| 36 s | 8.33 | 8.35 | 13,659 |
| 44 s | 9.31 | 8.33 | 6,765 |
| 46.5 s | 11.94 | 10.00 | 2,406 |
| 48.5 s | 16.76 | 8.63 | 451 |
| 55 s | 11.65 | 8.34 | 376 |
| 62 s | 12.03 | 8.33 | 341 |

The pictures with and without it differ by 0.5 % at every moment, at 36 s too, where nothing is left out: that is the drift of the crowd.

**As released, networks-v408** (whole, `bench.mjs whole`, the same eye size as before): *Four seats for oxygen* 8.40 ms, 119 pictures a second (v407: 9.33, 107), its third chapter 8.40 (10.47), 1.0 missed a second (8.0) (job
`20261226-164352-z3v1`). *Why a leaf is green* 8.67 (8.78), its second chapter unchanged at 9.46 (job `20261226-164353-qjdx`).

**The text panel, seen only on the headset.** A ball before the panel is drawn smaller since v408 (`fxAside`), and in the pretend headset the panel was free; on q3x five or six half balls still stood out of it (job
`20261226-164355-vpdh`). A ball is a disc across the line of sight at the ball's front, and the panel is seen at a slant, so half of the disc came through. Tried on the headset by a script that changed the shader's line: 0.65
of the room beside and behind left slivers (job `20261226-165103-zvfv`), 0.65 beside and 0.5 behind left nothing at 33, 36, 39 and 42 s (job `20261226-165252-x06y`): networks-v409.

***Why a leaf is green* at 31 s** (job `20261226-155353-n2b7`, 10.95 ms): no one drawing is to blame. Each of the groups of piles gives back 0.2 to 0.5 ms; the skins between them and the dust were not tried.
Left as it is.

## Part 160: the full body explorer for the first time in a headset, and how many triangles it may have (q3x, 26 December 2026)

*Inside us* (`packages/inside`, branch `fullbodyexplorer`, served as an overlay on networks-v408), a first rough version, 90 Hz (full speed 11.11 ms), the hall drawn as in VR, occlusion off. The owner: "test
them on the quest headsets, i think we can do more triangles". All triangle counts here are for one eye.

**How many triangles** (job `20261226-171718-hhvm`): the closed figures in the hall, with copies of a figure added until it slowed down.

| triangles, one eye | 192k | 292k | 392k to 412k | 492k | 692k | 892k | 1.09M | 1.41M |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mean ms | 11.11 | 11.87 | 12.9 | 13.57 | 15.05 | 16.69 | 18.03 | 20.34 |

About .75 ms for each 100,000. The owner was right: the budget went up to 300,000 an eye, 400,000 while two levels hand over (`packages/inside/src/SPEC.md`, section 6). Pixels are the scarcer thing.

**What the opened view is made of** (job `20261226-171828-66lc`, 120 Hz, one part hidden at a time): 13.74 ms in all; the hall 5.14, both insides 2.05, both skins 2.0. The hall is to come down to 2.5 ms.

**Places** (jobs `20261226-171517-a5b2`, `20261226-173647-2flu`, `20261226-173648-2ta4`; the last two with the globe, Vienna and the heart joined in):

| place | log10 m a unit | mean ms | missed | triangles, one eye |
| --- | ---: | ---: | ---: | ---: |
| the globe | 6.8 | 11.11 | 0 | 69k |
| the park, the meadow, the roof, through it | 2.8 to .6 | 11.11 | 0 | 46k to 149k |
| the hall, both closed | home | 11.11 | 0 | 92k |
| the hall, both opened | home | **12.74** | | 220k |
| the liver in the open body | -.4 | **11.94** | | |
| the heart in the chest | -1.3 | 11.11 | 0 | 176k |
| its wall, its cell | -3.3, -5.2 | 11.11 | 0 | 120k, 97k |
| its rods | -6.9 | **12.60** | 0 | 80k |
| its motor | -7.85 | 11.11 | 0 | 65k |
| the liver's lobules, its cell | -3, -5 | 11.11 | 0 | 98k, 136k |
| the liver's nucleus | -7 | 11.26 | 4 of 223, longest 41 ms | 100k |

At 5.75, 4.6 and 3.6 Vienna had not been built yet in that job. Measured again with a script that waits for it (job `20261226-174144-8qq9`):

| place | log10 m a unit | there after | mean ms | missed | longest ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Austria from space | 5.75, 5, 4.6 | 4.3 s, 1.4 s, 1.2 s | 11.19, 11.17, 11.23 | 2, 2, 3 of about 230 | 21, 33, 25 |
| the city | 3.6 | 2.1 s | 11.32 | 5 of 221 | 33 |
| above the park | 3 | 50.9 s, and still an empty grey view | 11.87 | 17 of 214 | 46 |
| the park | 2.4 | not in 60 s: a bare hole round the hall | 11.22 | 4 of 224 | 30 |

So the way down from above has a fault: the park never comes, though it stood at once when the job went straight from the globe to 2.8.

**The same way after the first repairs** (two joins later, 26 December, about 18:00 UTC; jobs `20261226-175417-emz1`, `20261226-175922-9tlh`, ten stops in one visit). The cause: over 200 MB the story let go of the very
part one stood in and built it again for ever; now nothing is let go that was on show in the last six seconds, and the limit is 260 MB. Every stop stood at once and came back: Austria, the city, the park and the
liver's nucleus 11.11 to 11.12 ms with no frame missed (up to 126k triangles an eye), the roof 11.22 (3 of 225 missed, 211k), the heart's cell 11.33 (3 of 222). Still wrong: the ground is black for the first ten
seconds, since the shapes come before their pictures.

**The hall's new materials for a headset** (job `20261226-175924-kfjh`, 120 Hz): with both figures opened **8.81 ms, before 13.74**; closed 8.78, with 16 of 290 frames missed. At the first opening the hall
stuttered (job `20261226-175417-emz1`: 36 of 223 missed, the longest 92 ms); not at the second.

**The globe, the opened body, the brain and the networks** (seventh join, 26 December, about 18:08 UTC; jobs `20261226-180630-viex`, `20261226-180632-682h`, the older figures and organs still):

| place | log10 m a unit | mean ms | missed | triangles, one eye |
| --- | ---: | ---: | ---: | ---: |
| the globe, just arrived | 6.8 | 11.53 | 6 of 219, longest 37 ms | 70k |
| Europe under one | 6.2 | 11.11 | 0 | 79k |
| the hall, both opened | home | 11.11 (before the new materials 12.74) | 0 | 197k |
| the liver in the open body, just arrived | -.55 | 11.67 | 9 of 216 | 196k |
| the brain: opened head, cortex, cells, finer cells, synapse | -.9, -2.4, -4.1, -5.1, -6 | 11.11 each | 0 | 64k to 182k |
| the body's network, closed and glass | home | 11.11, 11.16 | 0, 1 | 111k, 261k |
| the proteins' network in the nose's cell | -5, -5.3 | 11.60, 11.12 | 5 of 221, 0 | 137k, 112k |

What is missed is missed in the first seconds at a place whose parts have just come. Seen: the opened head is empty, the cortex floats as a slab in the dark, and the brain's tissue ends about 25 degrees under
the level with black below.

**The rebuilt figures, the outdoors and the heart** (eighth join, `4379f677`, 26 December, about 18:28 UTC; jobs `20261226-182552-m6qh`, `20261226-182553-oef5`; what each part of the heart costs: `20261226-183521-qpcc`, 120 Hz):

| place | log10 m a unit | mean ms | missed | triangles, one eye |
| --- | ---: | ---: | ---: | ---: |
| the hall, closed, just opened | home | 11.39 | 6 of 222 | 130k |
| both opened for the first time | home | 12.12 | 19 of 207, longest 99 ms | 211k |
| the glass look (the figures are not glass yet) | home | 11.10 | 0 | 282k |
| her liver, his liver, her chest, her head | -.55 to -.9 | 11.11 | 1 of 226, 0, 0, 0 | 116k to 211k |
| Vienna, the city, the park, the roof, the roof window | 3.6, 3, 2.4, 1.5, .8 | 11.11 | 0 at all five | 122k to 238k |
| the heart's cells, just arrived | -5.2 | **17.32** (standing 10.47) | 83 of 147, longest 207 ms | 84k |
| a rod of muscle | -6.3 | **15.29** (standing, at 120 Hz: 16.04) | 24 of 166 | 143k |
| the motors, just arrived | -6.9 | **16.10** (standing 9.73) | 71 of 160, longest 200 ms | 43k |
| one motor | -7.4 | 11.11 | 0 | 68k |

Two causes. At -6.3 one mesh of long thin rods lying over one another costs 7.3 of the 16 ms: pixels, not triangles. At -5.2 and -6.9 the picture itself is cheap, but the levels below are fetched and made in those seconds, in steps of up to
200 ms. Both are under the floor of 72 frames a second and are being mended before anything else there. Seen: the river has water, the grey band above the roof is gone; the hall turns brown when one stands close.

**Whole rides, down and back up** (`f3964eae`, 26 December, about 19:06 UTC; jobs `20261226-190505-wjqs`, `20261226-190507-iukk`; the normal pace, a first visit, measured in slices of 1.5 s, about 137 frames each):

| ride | seconds | in the first seconds | on the way |
| --- | ---: | --- | --- |
| the hall to DNA in the liver | 54 | 14 and 17 missed; at -1.1 **51**, longest 130 ms | 0 to 6 missed a slice, 9 on arriving |
| back to the hall | 35 | | 0 to 6 |
| the hall to a motor in the heart | 35 | 12, longest 38 ms | 0 to 4; at -5.5 **48** (16.65 ms: the rods); 13 on arriving |
| the hall to the virus in the nose | 32 | **59 and 107** missed, longest 321 ms | 0 to 5, once 9 |
| back to the hall | 21 | | 1 to 5 |
| the hall to a synapse in the brain | 30 | 1 | 0 to 2 |

So the ride itself holds 90 frames a second. What does not is setting off for the first time while the parts of the way are still being fetched and made: towards the nose the picture stands still several times, for up to a third of a second.

**Everything joined: whole brain, his new organs, glass, networks, the golden evening** (`6e6e95c6`, 26 December, 20:00 to 20:13 UTC; jobs `20261226-200031-ldu9`, `20261226-200032-ern4` the rides, `20261226-200033-u6y5`, `20261226-200035-a8du`,
`20261226-200036-astt` standing; 90 Hz, a first visit with nothing in the browser's memory; triangles for one eye):

| ride | seconds | in the first three seconds | on the way |
| --- | ---: | --- | --- |
| the hall to DNA in the liver | 54 | 59 and 41 missed, longest 205 ms | 0 to 5 missed of 135; 22 once, at -1.7 |
| back to the hall | 35 | | 0 to 6 |
| the hall to a motor in the heart | 35 | 61 and 63, longest 157 ms | 0 to 7; the rods at -6 now 3 |
| the hall to the virus in the nose | 33 | 72, 94 and 96, longest 311 ms | 0 to 7 |
| back to the hall | 21 | | 1 to 5 |
| the hall to a synapse in the brain | 32 | 3 and 2 | 0 to 3; 14 at -5.7, longest 78 ms |

| place | log10 m a unit | mean ms | missed | triangles, one eye |
| --- | ---: | ---: | ---: | ---: |
| the hall, closed; both opened | home | 11.11, 11.19 | 0, 2 of 270 | 130k, 266k |
| her brain in the opened head | -.9 | 11.11 | 0 | 236k |
| her liver, his liver | -.55 | 11.87, 11.24 | 5, 5 of 260 | 237k, 236k |
| the opened nose, just arrived | -.9 | 12.36 | 23 of 248, longest 98 ms | 221k |
| the heart: a rod, a cell, the wall | -6.3, -5.2, -2.2 | 11.11 each (the rod before: 16.04) | 0 of 270 each | 247k, 101k, 66k |
| the brain: folds, the lit cell with its network, the synapse | -2.4, -3.6, -6.4 | 12.22, 11.11, 11.11 | 25 of 249, 0, 0 | 228k, 209k, 320k |
| the liver with its networks: cells, proteins, the gene's machine | -3.2, -5, -6.8 | 13.12, 11.12, 11.10 | 42 of 239 (longest 119 ms), 1, 1 | 133k, 163k, 119k |
| a gate in the nucleus of the nose's cell, just arrived | -6.85 | 11.95 | 16 of 255 | 225k |
| the roof, the park, Vienna, Austria, the Earth | .8 to 6.37 | 11.11 | 0 or 1 of 270 | 67k to 215k |

The rods of the heart, 16 ms on the last run, hold 90 now: opaque shapes in place of see-through ones. What is still missed is missed while something is fetched or made. On a second visit (job `20261226-201158-r79x`, the story's own list of
its longest frames) a ride's first nine seconds miss 23 (nose), 21 (liver) and 32 (heart) of about 790, the longest 64, 37 and 82 ms: the heart's files are unpacked in single steps of up to 74 ms, the liver spends 10 to 18 ms a frame
outside the steps the list knows, the nose waits on the graphics side.

Two faults only the headset showed. **Glass was an empty picture**: a data file its organs ask for had never been built, and the error stopped every frame; a late file that cannot be fetched is left out now (`1f3c7d1f`). And **above the
roof the park was not there** at .8 and 1.6: the hall stood in grey, though its wing said it was ready. Also seen: the cut head's neck is torn, the heart stands in black, black stepped seams in the synapse, the network of the liver's cells
is as small as a stamp from the seat.

**Glass, once it draws** (`1f3c7d1f`, 26 December, 20:22 UTC, job `20261226-202140-i7gp`, 90 Hz; the trunk's vessels and bones not in yet; triangles for one eye):

| place | mean ms | missed | longest ms | triangles, one eye |
| --- | ---: | ---: | ---: | ---: |
| both in glass, just switched | 17.96 | 105 of 170 | 156 | 688k |
| the same with the network, just switched on | 16.60 | 87 of 183 | 159 | 700k |
| the same, standing | 12.49 | 29 of 244 | 79 | 700k |
| his liver in glass, just arrived | 12.17 | 12 of 249 | 125 | 578k |
| her brain in glass | 11.19 | 2 of 269 | 22 | 371k |
| her chest in glass with the network | 11.11 | 0 of 279 | 13 | 390k |

Up to about 390k an eye glass holds 90; both figures at 700k do not. The skin is drawn twice (248k), the organs (272k) and the brains (150k) in their full forms: each needs its lighter form in glass.

**Lighter glass, the way out of the hall, and what the first ride really waits for** (`894af7c2`, 26 December, 21:27 to 21:34 UTC, 90 Hz; jobs `20261226-212719-ih4c` first rides, `20261226-212722-vtxa` whole rides, `20261226-212723-7wns` glass,
`20261226-212725-43am` outdoors, `20261226-213133-2bd6` the way back; triangles for one eye):

| place | mean ms | missed | triangles, one eye |
| --- | ---: | ---: | ---: |
| both in glass, just switched; with the network | 11.11, 11.67 | 1 of 272, 14 of 261 (before: 105 of 170, 87 of 183) | 388k, 400k |
| his liver, her brain, her chest with the network, in glass | 11.11, 11.11, 11.91 | 0 of 272, 0 of 271, 21 of 255 (longest 90 ms, just arrived) | 480k, 294k, 299k |
| above the hall, the roof, the park, Vienna, Austria | 11.49, 11.11 each | 9 of 265 (just arrived), then 0 or 1 of 270 | 67k to 239k |

The park stands above the roof now. **First rides with nothing in the browser's memory** still halt: in their first nine seconds 280 of 532 frames missed towards the nose (longest 308 ms), 211 of 594 towards the liver (208 ms), 186 of 613
towards the heart (163 ms). The story's own work is 4 to 6 ms in every one of those frames; each halt follows a part's first drawing. It is the first link of its graphics program, 35 to 152 ms each on this headset (part 141), which a page
cannot do beside the picture. The proof is the next job: with the programs known, whole rides miss 0 to 5 frames of 135 a slice (hall to synapse 32 s, back 22 s, hall to virus 35 s, virus to DNA through the hall 62 s; once 11, at -4.0). So the
programs are to be linked while the view stands still in the hall, never during a ride.

A fault no measurement had shown: from a place entered at once, *The hall* did nothing, because the way back up was the one the view stood on already and its new goal was forgotten. Mended with a test (`4f9b30e1`; 36 cases failed before).

**Every way step by step, and pictures whose smaller copies were empty** (26 December, 21:45 to 22:32 UTC, 90 Hz; jobs `20261226-214527-2hkw`, `-214531-we4e`, `-214533-gdnk`, `-214535-dw53` the bodies, nose, brain and heart; `-220923-tvp1`
the laboratory; `-221150-ymnl` the liver mended; `-221928-fa87` outdoors; `-222400-bfzl`, `-222401-8r00` first rides and bodies on `35bd1040`):

- Standing still, 71 of 75 places (nose 13, brain 13, heart 14, liver 11, outdoors 12, bodies 12) missed at most 1 frame of about 140. The four others: the heart at -2.6 (3 of 127) and -3.6 (3 of 114, mean 13.2 ms, 280k triangles an eye), her
  nose at -0.9 (2 of 132) and the globe entered at once (38 of 106, its first drawing).
- **A fault only the headset has**: the nucleus was a black hole, the walls behind the DNA were flat facets with rectangles in them, and every surface of the liver lost its grain further off. Read back from the graphics card, the array pictures
  (`TEXTURE_2D_ARRAY`: `d3 grain`, `nucleus grain`) had zeros in their smaller copies. The story makes these copies itself, a piece at a time, to spare the ride a halt of 26 ms. **`blitFramebuffer` into a layer of an array picture leaves zeros on
  the Quest 3's driver, without an error**; flush, finish, new framebuffers and level limits change nothing. Plain pictures are right. What works: draw the copy into a plain picture and copy it over (`copyTexSubImage3D`), level for level the same
  as `generateMipmap`. Mended in `sets/wings.js` (`sendPic`, `2b1dc8dc`). The rectangles were the headset's foveation: another resolution reads another copy.
- Two wrong guesses on the way: half precision (the shader has none), and a script whose replacement matched nothing. Such a script must say how many places it changed.
- First rides after a fresh copy, nine seconds each: nose 22 of 794 missed (47 ms), liver 148 of 649 (206 ms), heart 50 of 744 (126 ms), brain 75 of 741 (122 ms). Before: 280 of 532, 211 of 594, 186 of 613; the brain not measured.
  Whether the headset had kept the nose's programs from earlier runs is not known.

**First rides with the programs made ahead** (`ad00348a`, 26 December, 22:37 UTC, 90 Hz, straight after a fresh copy; job `20261226-223650-5f46`, eleven seconds each): the graphics programs of the wings are made one by one while one stands in the
hall, and a ride waits where it is until those of its way are there.

| first ride to | missed before | longest | missed now | longest on the way |
| --- | ---: | ---: | ---: | ---: |
| the liver | 148 of 649 | 206 ms | 23 of 957 | 29 ms |
| the heart | 50 of 744 | 126 ms | 31 of 925 | 39 ms (115 while it still stood in the hall) |
| the nose | 22 of 794 | 47 ms | 31 of 957 | 31 ms |
| the brain | 75 of 741 | 122 ms | 16 of 979 | 89 ms (one frame, something drawn without having been sent) |

**The same on `28631f97`** (23:16 UTC, with the reworked man, one organ a step and the heart joined; job `20261226-231559-zs4f`): brain 12 of 976 missed (one frame of 66 ms at -.46), liver 86 of 890, heart 64 of 890, nose 26 of 969, arm 110 of
902. On the way nothing is longer than 30 ms but that one frame; the misses come while the view still stands and programs are linked, single frames of 100 to 222 ms with 3 to 5 ms of our own script in them. Aim: most of them behind the loading card.

**What a graphics program costs, step by step** (27 December, 00:15 and 00:16 UTC, twice, 90 Hz; jobs `20261227-001502-lzfo`, `-001559-n1wj`; twelve of the story's programs with a number changed in their text, so that no store knows them): the vertex
text, the fragment text, the numbers' places and the first and second drawing take 4 to 17 ms each. **Only the link costs, 91 to 366 ms, and it is one block in which no picture comes.** The browser does not offer `KHR_parallel_shader_compile`. Eight
links asked for at once: one halt of 1.4 to 1.5 s. The cost follows the length of the vertex text more than the fragment's:

| program | letters, vertex and fragment | link |
| --- | ---: | ---: |
| the nose's virus | 17,870 and 9,176 | 300 to 366 ms |
| the liver's cell | 11,677 and 2,223 | 199 to 212 ms |
| the liver's lobule | 10,983 and 1,708 | 213 to 223 ms |
| the heart's motors | 10,532 and 11,499 | 132 to 143 ms |
| the brain's block | 6,629 and 8,748 | 91 to 113 ms |

So spreading them out does not help: fewer programs, shorter vertex texts, or a moment at which nobody looks.

**All 174 programs of the story, one by one** (27 December, 01:27 UTC, `b2647751`, job `20261227-012709-xbtf`): 9.1 s together, once. The nose 47 programs and 2.7 s, the heart 39 and 2.0 s, the liver 30 and 1.6 s, the globe 29 and 1.5 s, the brain 19 and 0.8 s, Vienna 10 and 0.5 s;
the longest 197 ms (the numbers are smaller than in the table above: there eight or twelve new texts came close behind each other). **A second link of the same text takes 2 to 4 ms**: the browser keeps them, by the translated text, so a changed remark is not a new
program. A program linked in a Worker's own context halts the page just as long (121 to 354 ms), and is then in the store too. So the price is paid once per headset, not once per visit: the story will do it behind the loading card on the first visit.

**First rides on `ec2b14a8`, all lists current** (00:27 UTC, job `20261227-002631-se3c`, twenty seconds each): all four leave the hall and ride. Heart 119 of 1,627 missed, liver 73 of 1,722, nose 79 of 1,718, all while standing in the hall (134 to 310 ms); on the way at most 21 ms.
The brain 146 of 1,668, two halts of them on the way: 250 ms at -1.19 and 213 ms at -1.51, programs that stand on no list.

**First rides on `fe601c9a` and `8ae89f80`** (26 December, 23:43 UTC, job `20261226-234325-lrly`; 27 December, 00:17 UTC, job `20261227-001601-abu2`; eleven seconds each):

| first ride to | `fe601c9a` missed | longest (all standing in the hall) | `8ae89f80` missed | longest |
| --- | ---: | ---: | ---: | ---: |
| the brain | 8 of 989 | 99 ms | 13 of 980 | 38 ms |
| the liver | 82 of 907 | 188 ms | 3 of 981 | 19 ms, but **it had not left the hall after eleven seconds** |
| the heart | 70 of 909 | 129 ms | 69 of 897 | 142 to 160 ms on the way, at -1.53 |
| the nose | 116 of 876 | 310 ms | 41 of 941 | 66 ms, but **it had not left the hall after eleven seconds** |

The second row of numbers is flattered: another script had opened the story just before, so the browser's store knew its programs. The lists of programs to make ahead (`data/links_<wing>.bin`) stood behind their wings for the globe, the heart, the liver
and the nose after the joins (`programs.mjs --check`); they are made again after every join from now on.

**The heart's way made anew, and the organs made whole** (27 December, 01:47 to 01:54 UTC, `a025bb36` and `302078c8`, 90 Hz, closed panel of the new kind; jobs `20261227-014656-qzvz`, `-015156-hjpn`; triangles of both eyes together):

| place | ms a frame | missed | triangles | place | ms a frame | missed | triangles |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| heart -0.75, first | 11.9 | 11 of 128 | 260,000 | hall, opened | 11.4 | 2 of 89 | 418,000 |
| heart -1.3 | 12.8 | 0 of 118 | 583,000 | hall, glass | 11.7 | 4 of 86 | 422,000 |
| heart -1.7 to -2.9 | 11.1 to 11.3 | 0 to 2 | 282,000 to 323,000 | her liver -0.55 | 11.5 | 4 of 89 | 451,000 |
| heart -3.6 | 12.5 | 0 of 128 | 451,000 | her stomach -0.6 | 11.5 | 4 of 89 | 825,000 |
| heart -4.1, -4.6, -5.6 | 11.1 | 0 | 158,000 to 425,000 | her womb -0.6 | 11.8 | 6 of 93 | 795,000 |
| heart -6.1 | 11.1 | 0 of 143 | 572,000 | his lungs -0.4 | 11.7 | 3 of 86 | 835,000 |
| heart -6.6, -7.86 | 11.4 | 3 of 132 each | 537,000, 212,000 | her liver -1.2 | 12.2 | 0 of 83 | 563,000 |

First arrivals still halt once: the heart 144 ms, the liver in glass 136, the womb and the stomach at -0.9 73, the liver 54. The heart has 17 graphics programs in place of 39. The lifted organs are over the budget (up to 420,000 triangles an eye);
the womb is too small to be found, and his lungs do not stand out from the heart. One motor, the heart's last stop, hides half behind the panel.

**Builders photograph their own versions now** (from 02:05 UTC): one tool sends a builder's worktree to the q3x, takes twelve places in about three minutes and gives frame times, triangles, what did not load and the page's errors; one at a time.
Its first run found an unfinished nose that threw an error in every frame and stood still for 1.5 s.

**The second pass, joined, for the first time in the headset** (27 December, 05:36 to 05:40 UTC, `5d1c1f84`, VR, 90 Hz, one second a place; jobs `20261227-053622-xknl` and `20261227-053739-lvxs`): seventeen places,
all at 11.1 to 12.0 ms on average, thirteen of them with at most one missed frame of about 98 (liver -2, -3.05, -4.95; nose -2, -2.9, -3.9, -4.65; brain -1.2, -1.9, -2.4; heart -2.9; the park; the hall closed). Missed right after an
arrival: the hall in glass 8 of 84 (longest 38.9 ms), her heart at -.8 7 of 85 (39.7 ms), his lungs 2 of 89 (32.3 ms), the hall opened 2 of 97. 100,000 to 272,000 triangles an eye, 16 to 68 draws both eyes counted. The new hall
closed: 153,000 an eye, 0 missed. Seen only there: the whole liver out of focus behind the cut piece has torn edges; the heart's net of cells ends at a flat board; a tag's words lie under the scale board. The liver's rows at -3.05
make a fingerprint (mended in fb94f4ca, not yet seen there).

**The very first visit, every graphics program new to the headset** (27 December, 05:44 UTC, `ded242d8`, VR, 90 Hz; job `20261227-054425-joa0`): the story stands after about 20 s, 10.4 s of them the 130 programs behind the
loading card, no halt over 0.3 s in it, no error. Then straight into the nose and the liver (14 s each): 11.3 ms on average, 23 of 1,238 and 24 of 1,239 frames missed, the longest 78 and 77 ms, both one program of the new
tissue whose list was not made again yet (`fb94f4ca`); without them the longest is 28 and 43 ms.

**The networks at every size** (27 December, 05:57 UTC, `2f30a057`, VR, 90 Hz; job `20261227-055718-26ik`): ten places with the network on, the hall, liver, brain and heart in glass, the liver at -2.6 and its cell at -4.95, the
nerve cell at -3.6, the nose's cell and nucleus at -4.95 and -5.8. Nine without a missed frame or with two at most, 11.1 to 11.4 ms; the nose's cell missed 8 of 86 on arrival (46 ms, the map of the proteins). 172,000 to
262,000 triangles an eye. Beside her head the organs' names lie on top of one another (with its builder).

**The new hall, the lid and the page's first view** (05:50 UTC, `2f30a057`, job `20261227-055031-bk3d`): eight places, 11.1 to 12.2 ms; six without a missed frame, the brain 3 of 96, the nose 6 of 83 (25 ms) on arrival. Opened from
the bench and touched by nobody (job `20261227-054724-mr3j`, AR) the two stand upright: the lean of 12 degrees is gone. The liver's rows at -3.05 still make a fingerprint in the headset.

**The second pass in AR** (27 December, 06:21 UTC, `210076e4`, 90 Hz; job `20261227-062126-7nhp`): thirteen places, 11.1 to 12.0 ms. Eight with at most one missed frame; right after an arrival her brain at -.7 missed 9 of 85
(50 ms), his liver in glass with the network 6 of 92 (68 ms), the park at 1.9 6 of 85, the flu virus 5 of 94, the hall in glass 3 of 87. No cracks at the synapse any more, and the hall has its roof. 69,000 to 283,000 triangles an eye.

**Down to the molecules** (06:16 UTC, `ab558a2d`, VR, thirteen places by their builder): no missed frame of 98 from -6.3 to -8.7 and at the virus; -6.1 5 of 87 (first use); -5.7 is the heaviest place of the story, 781,000 triangles for
both eyes, with three sets on at once (being thinned).

**The way out to the whole Earth and back** (06:01 UTC, `1f4147f2`, VR; job `20261227-060120-f4sd`): 34 s each way, 11.4 ms and 74 of 3,000 frames missed out (the longest 66 ms: the globe is made in one piece of 53 ms), 11.1 ms and 2 of
3,063 back. Standing at seven heights from 1.9 to 7.05 no frame is missed.

**Out of memory, not hot** (27 December, 06:54 to 07:26 UTC, q3x, AR, 90 Hz). From 06:54 on, places that had missed no frame missed 13 to 60 of 90, with the processor at 93 to 99 % and our own frame code at 3 to 5 ms. The first guess, heat, was wrong: 40 to 43 C and the graphics clock at level 2 throughout. The headset's page had been open since 05:33, and each of some 24 openings of the story left memory behind: 2,221 MB free at 05:36 (the bare page), 1,210 to 1,369 with the story up, 638 at 06:21, 325 at 06:49, 136 at 07:12, so about 70 to 90 MB an opening. Under about 330 MB free the system works at its memory instead of our frames. The same had happened the night before (195 MB at 02:02, 62 of 80 seconds over 85 %), minutes before the headset's system hung. Loaded anew at 07:22 (35 s, the helper pressed Enter AR): his kidneys -0.9 0 missed in 22 s (24 of 86 before), one motor -7.7 0 after the arrival's second (18 of 95 before; job `20261227-072337-e1l5`). What stays behind at an opening is being looked for; until then the bench loads the page anew every fourth copy.

**What a hot headset leaves** (reckoned, not measured hot). With the room in view the graphics chip runs at most at level 2, 456 MHz; under severe throttling the most drops by one level, to 350 MHz, and the processor from 1.65 to 1.38 GHz (Meta's page on CPU and GPU levels, 30 November 2026). 72 frames at 350 MHz leave 4.86 million cycles a frame, 90 at 456 MHz 5.07. So a place that uses at most 88 % of the graphics chip in our 90 Hz runs should hold 72 on a hot headset. Of 182 places and views measured since 26 December, 11 were over 90 %: the brain at -7.25 to -7.6 (97) and -1.35 (96), the heart at -1.3 to -2.5 (94 to 97), the nose at -4.65 (93), the liver at -1.1 (93) and his at -0.95 closed (91). It goes with pixels more than with triangles: about 5 points per 100,000 for both eyes.

**In AR for the first time** (26 December, 23:54 UTC, `d3230142`, 90 Hz, eleven places; job `20261226-235229-w40b`): 0 to 3 missed of about 98, but 6 of 89 in glass (66 ms) and 11 of 89 at her heart (133 ms, its first drawing). The figures stand well
in a real room. Two faults: seen from the park (2.0) the hall is an open pit without a roof, and at the synapse (-6.4) there are cracks between the cells through which the room would show (in VR they are dark red).

**The liver's new tissue** (26 December, 23:50 UTC, `57240b07` out of its builder's worktree; job `20261226-234830-i22m`): from -2.3 down to -5.2 eight places without a missed frame, 197,000 to 296,000 triangles an eye; -1.9 missed 28 of 69 at its first
drawing (123 ms).

**The ride from the hall to the virus in the nose** (job `20261226-172020-zowd`): 29.5 s at about 11.1 ms, 6 frames missed of about 1,550, the longest 21.8 ms; back 21.8 s, 7 missed. The files were
probably in the headset's cache. First opening: liver 12.8 s, heart 7.5 s, nose 7.8 s.

**What only the headset showed**: it sees far past the edge of a flat picture. The panel covers the left half of the scene; the heart cell's neighbour hangs in front of the panel; the cut chest has holes
where the bones should be; the park floats as an island in the sky; Vienna came more than fifteen seconds late, with empty dark until then. All are with their builders. Nobody has worn it yet.

## Part 161: the body explorer with the heart's wall, the nerve's ending and the networks new, on both Quest 3 (q3x, q3u, 30 December 2026)

*Inside us* on `fullbodyexplorer` (fc571de4b), each place opened for itself and stood at for 2 to 14 s at 90 Hz (full speed 11.11 ms) with `docs/body-explorer/tools/headset/shoot.mjs`. Triangles for one eye. Nobody
wore the headsets.

| place | chip | late | draws | triangles |
| --- | --- | --- | --- | --- |
| hall; with the network | .83; .81 | 4 of 269; 11 of 261 | 21; 29 | 209k; 228k |
| brain -3.4; -5.3 | .72; .68 | 2 of 1262; 0 of 540 | 15; 15 | 257k; 74k |
| heart -1.14; -4.5; -5.3 | .89; .86; .91 | 2 of 269; 5 of 2526; 0 of 279 | 17; 11; 10 | 180k; 152k; 108k |
| heart -6.73 with the network | .89 | 6 of 266 | 24 | 253k |
| nose -4.68 | .86 | 0 of 549 | 15 | 120k |
| liver -2.4 | .84 | 0 of 270 | 17 | 244k |
| nerve's ending -3.9; -4.2; -4.45 | .82; .91; .94 | 0; 1; 1 of 188 | 15 | 178k |
| nerve's ending -4.9 to -7.9 (eight places) | .79 to .84 | 0 to 5 of 180 | 13 to 29 | 102k to 236k |
| nerve's ending -6.7 and -6.6 with its network | .79 to .84 | 0 to 3 of 362 | 32 | 237k to 242k |

**While other organs load**: the brain's ten late frames at -5.3 are gone since the graphics programs are made ahead for every part again. Building steps of 80 to 215 ms (timed on a computer slowed four times) are cut
up. What is left is one stop of 120 to 360 ms, once a visit, as the city's pictures reach the card (the script takes 2 to 4 ms of it): `packages/inside/src/notes/open.md` says what was seen.

**On `dev` (networks-v410), the copy from the test site**: the headsets' own round after a release opened every listed story, *Inside us* now among them, on both: explore mode in the hall, five seconds at 120 Hz, 8.48 ms and
8.39 ms a frame, 1 and 0 frames missed, 123 draws, 2.54 million triangles, no error. Loading took 20.8 s and 20.6 s (building 12.7 s and 12.6 s); in the same round `ovary3d` 28 to 31 s, `soil3d` 30 s, `future` 22 s, `muscle` 20 s, `infection` 18 s.
Four places of the same copy at 90 Hz (q3x): the hall .67 of the chip, 3 frames missed of 141; the heart's wall -3.2 .83, 0 of 143; the liver's blocks -3.3 with the network switched on .81, 2 of 142; the arm's engine -6.2 with its network .82, 0 of 144.
Where the loading goes (q3u, a script that notes every report of the loading card, after another story): first time 20.3 s, of it 153 graphics programs 11.8, the scenes to the card 4.7, building 3.6, 26 files of 5.1 MB from the store under 1; straight after, again: 6.2 s, the programs .7. The 21 s above came after a round through all stories, which had pushed the programs out of the browser's store.

## Part 162: Inside us with six new networks and the two people made anew (q3x, q3u, 31 December 2026)

The joined branch (ac70ebfaa, then its new lists of graphics programs), 90 Hz, 1.5 s a place, `docs/body-explorer/tools/headset/shoot.mjs`, nobody wearing it. Chip: the share of the graphics chip's time; the limit we set ourselves is .88.

| Place (width lw) | Chip | Late frames | Draws | Triangles an eye |
|---|---|---|---|---|
| hall closed; opened; glass; with the network | .55; .71; .61; .78 | 8 of 3,602 (40 s); 1; 2; 0 of 144 | 11; 19; 29; 35 | 57k; 125k; 148k; 151k |
| Vienna's lines 4.4; 3.85; 3.3 | .80; .72; .83 | 0 | 18; 20; 30 | 100k; 78k; 190k |
| the park 2.3 | .81 | 0 | 32 | 214k |
| brain opened -.8; -1.25 | .76; .82 | 3; 0 of 143 | 13; 17 | 153k; 233k |
| the brain's bundles -.9; -1.0; -1.05 (his) | .80; .77; .79 | 1; 1; 8 of 140 | 23 | 214k to 241k |
| brain -2.6; -3.95 | .72; .82 | 5; 8 of 131 | 14 | 184k; 229k |
| heart -.75, with the network; his at -1.0 | .80, .82; .85 | 3, 2; 0 | 15 to 19 | 142k to 183k |
| the beat -3.6; the seam -4.8, its network -6.2 | .83; .88, .82 | 0; 0, 1 | 12 to 14 | 161k; 163k, 103k |
| liver, his -1.05 opened; glass; hers -3.3 with the network; -5.2 | .88; .83; .81; .85 | 0; 1; 0; 1 | 11 to 18 | 115k to 223k |
| arm -.85; -1.1 with the network; the nerve's ending -4.3; -6.35 with its network | .82; .81; .91; .82 | 0; 0; 3; 2 | 13 to 35 | 120k to 238k |
| the fibre's skin -6.45 with its network; one post -7.98 | .82; .75 | 0 | 12 to 14 | 193k |
| nose -.8; the opened virus -7.2 with its network | .83; .82 | 5; 1 | 17; 29 | 151k; 205k |
| prostate, kidneys, womb, lungs, spleen, stomach (glass) | .81 to .84 | 0 or 1 | 17 to 21 | 104k to 175k |

One place is over the limit, as before: the nerve's ending at -4.3 (.91). In the first run the hall stopped twice (144 and 112 ms) as the glass bodies went to the card: the lists of graphics programs were still those of
the old figures. With the new lists the longest picture in 40 seconds there took 23 ms.

## Part 163: Inside us with its panel made anew and the brain down to one nerve cell (q3u, 1 January 2027)

The joined branch (368b0e8b5, the hall after 957fdd3a4), 90 Hz, 1.5 s a place, `docs/body-explorer/tools/headset/shoot.mjs`, nobody wearing it. q3x took no part: its system hangs since the evening of 31 December (only its home is in front, `devshot` gives no
picture, two `send open --to adb` changed nothing); a hand has to restart it.

| Place (width lw) | Chip | Late frames | Draws | Triangles an eye |
|---|---|---|---|---|
| hall closed; opened; glass; glass with the network | .54; .71; .66; .64 | 0; 2; 0; 3 of 141 | 11; 19; 29; 35 | 57k; 125k; 147k; 152k |
| the small pair at 0; her heart and his liver at -.5 | .59; .80, .80 | 0; 1, 0 | 11; 22 | 57k; 218k |
| airline routes 6.75; Vienna's lines 4.4, 3.85; the park 2.3 | .72; .80, .75; .85 | 5 of 132; 0 | 24; 18, 20; 32 | 78k; 100k, 78k; 214k |
| her brain -.8; -1.25; -1.55; -1.9; -2.2 | .67; .81; .87; .87; .86 | 3; 0 | 13 to 17 | 114k to 190k |
| her brain -2.55; -2.95; -3.2; -3.6; -3.85 | .84; .85; .85; .84; .86 | 0 | 13 to 16 | 163k to 243k |
| her brain -3.97; -4.25; -4.7; -5.2 | **.92**; .85; .81; .88 | 0 | 11 to 17 | 176k to 217k |
| his brain -1.75; -1.95 | **.92**; .88 | 0 | 16; 13 | 159k; 114k |
| the brain's bundles -1.0; -2.95 with the network | .82; .85 | 1; 0 | 23; 14 | 224k; 163k |
| her heart -.75, with the network; the beat -3.6; one cell -5.45 | .79, .82; .83; .88 | 3, 3; 0; 1 | 12 to 19 | 116k to 161k |
| her liver -1.05; -3.3 with the network; -5.2 | .86; .81; .85 | 0 | 11 to 15 | 115k to 223k |
| the opened virus -7.1 and the fibre's skin -6.6 with their networks; one motor -8.2 | .84; .85; .83 | 0 | 29; 14; 26 | 206k; 194k; 210k |
| her kidneys; his lungs | .75; .74 | 0 | 26; 24 | 182k |

Two places are over the limit of .88. The late frames are at the beginning of a visit, while other organs are still being built (`brain:br_cell made`, 2.5 to 3.9 ms a step).

**What the evening taught.** From 21:50 UTC on no builder's picture run gave anything: *did not start within 90 s*. It was no fault of the story: bench mode had switched itself off after its twelve hours. One `send open --to adb` brought q3u back at 00:18.

## Part 164: the nose and the arm made anew, joined (q3u, 1 January 2027, 06:20 UTC)

The joined branch, 90 Hz, 1.5 s a place, `docs/body-explorer/tools/headset/shoot.mjs`, nobody wearing it, q3x still hanging. Nothing was being built or tested beside it, but the lists of graphics programs were still the old ones.

| Place (width lw) | Chip | Late frames | Draws | Triangles an eye |
|---|---|---|---|---|
| her nose -.45 (arriving); -1.05; -1.5; -1.75 | .82; .83; .85; .83 | 7 of 131; 0 | 23; 17; 12; 12 | 218k; 134k; 133k; 109k |
| the airway -2.1; the fold cut open -2.45, -2.7 | .84; .84, .83 | 0 | 12; 14 | 96k; 133k |
| the lining -3.55; -3.9; the lawn -4.45; -5.1 | .80; .83; .79; .85 | 2; 0; 1; 1 | 16 to 28 | 190k to 235k |
| the nucleus -5.7; under the virus -6.6; the virus -7.1; opened with its network -7.28 | .80; .81; .84; .87 | 0 to 1 | 17; 31; 30; 33 | 127k; 219k; 212k; 208k |
| his nose -1.5; -2.1; -7.28 | .87; .86; .87 | 0 | 12; 12; 31 | 133k; 96k; 209k |
| her arm -.75; -.98; -1.2; the cut -1.6; -2.0; -2.45 | .80; .82; .82; .84; .83; .85 | 2; 0 | 9 to 13 | 44k to 215k |
| one bundle -2.95; -3.35; one fibre -3.9 | .83; .81; .87 | 0; 1; 0 | 9 to 12 | 135k to 183k |
| inside the fibre -4.3; -5.0; -5.2 | **.89**; **.91**; **.91** | 0 | 9 to 10 | 89k to 104k |
| one pulling piece -5.75; motors -6.6 | .85; .84 | 10 of 127; 0 | 15; 18 | 237k; 174k |
| elbow's network -1.0; one nerve's fibres -3.1 | .82; .85 | 0 | 14; 16 | 104k; 216k |
| his arm -1.5; -4.3 | .86; **.89** | 0 | 12; 10 | 129k; 89k |

Over the limit of .88: inside the fibre only. The ten late frames at -5.75 came while the heart's wall was being loaded (`heart:ht_wall files`, one of 46 ms), not from what stands there.

## Part 165: Inside us after the last look over the whole story (q3x and q3u, 1 January 2027, 15:10 to 16:17 UTC)

The joined branch (f2e901e8e), 90 Hz, 1 s a place, `docs/body-explorer/tools/headset/shoot.mjs`, some 140 places on both Quest 3 at once, nobody wearing them, a real room behind (AR). q3x measures again since about 14:55 UTC.

| Place (width lw) | Chip | Late frames (of some 98) | Draws | Triangles an eye |
|---|---|---|---|---|
| the Earth 6.4; 5.75; Austria 5.1; Vienna 4.4; 4.0 | .79; .73; .81; .82; .76 | 4; 3; 0; 1; 5 | 13 to 19 | 49k to 106k |
| the town 3.0; the park 1.8; over the hall .9; the hall .3 | .84; .84; .81; .86 | 1; 0; 0; 0 | 18 to 32 | 94k to 233k |
| the two, opened; glass; opened with the body's network | .82; .73; .81 | 3; 1; 4 | 19; 29; 24 | 122k; 148k; 126k |
| heart: hers -.75; his -1.1; hers -1.42; -1.9; his -2.5 | .81; .84; .82; .82; .83 | 4; 0; 1; 0; 0 | 11 to 15 | 112k to 154k |
| heart -3.35; the beat -3.9; one cell -4.5; -5.45; a rod -6.12; motors -7.0 | .81; .87; .83; **.92**; .84; .83 | 0; 0; 5; 0; 0; 0 | 8 to 25 | 116k to 256k |
| the seam -4.9; -6.3; -6.38 with its network | **.94**; .81; .82 | 0; 0; 1 | 12 to 15 | 232k; 114k; 114k |
| liver -.75; -1.05; -1.3; his -1.65; -1.75; -2.9 | .83; .86; .84; .81; .72; .82 | 0 | 11 to 14 | 100k to 134k |
| liver -4.3; -4.7; the nucleus -6.1; the gene -7.5 with its network | .82; .82; .82; .74 | 0; 0; 0; 2 | 12 to 22 | 132k to 221k |
| brain -.75; -1.25; -1.5; -1.72; his -1.25; -1.5; -1.72; -1.85 | .79; .79; .83; .82; .83; .86; .85; .81 | 3; 3; 0 | 13 to 18 | 104k to 199k |
| brain -2.0; -2.6; -3.2; -4.3; -5.2; -5.28; the synapse -6.2; its network -7.25 | .86; .86; .86; .82; **.91**; .81; .68; .80 | 0 or 1 | 8 to 17 | 35k to 204k |
| nose -.75; his -1.2; -2.45; -3.1; -3.9; the lawn -4.5; -4.68; the nucleus -5.7 | .83; .83; .83; .81; .83; .83; .85; .79 | 1; 3; 0; 0; 1; 0; 0; 1 | 14 to 25 | 108k to 228k |
| arm -.8; his -.98; -1.19; -1.35; -1.5; his -1.6; -1.85; -2.45 | .83; .82; .86; .81; .80; .82; .87; .85 | 0 | 9 to 12 | 99k to 215k |
| arm -2.95; -3.9; -4.3; -5.0; -5.2; a pulling piece -5.75; motors -6.6 | .83; .87; .86; **.91**; **.90**; .84; .84 | 0 | 9 to 18 | 66k to 237k |
| the fibre's skin -6.5 with its network; one post -7.98; the nerve's end -4.3; -5.9; -7.75 | .81; .77; .81; .84; .82 | 0 | 12 to 27 | 136k to 223k |

Over our own limit of .88, all between two stops and all still at 90 pictures a second: the seam at -4.9, one heart cell at -5.45, the brain at -5.2, the fibre at -5.0 and -5.2.

**What the join had broken.** Taken together, the new faces and the way into the brain stood at .97 to .98 from -1.25 to -1.72, and only 83 of 98 pictures came. Each part had been under the limit alone. Hidden one at a time on the headset, one part was it: the skin
of the head. The skull's cap, once it is off, was still sent, and each of its pixels went through the whole program of the new hair before it was thrown away. It is no longer sent (`bald` in `sets/shell.js`), as the trunk's front and the head's near half were not already. Now .79 to .86.

**Sixteen rides** of up to 14 seconds (the camera's own, normal speed): 1 to 12 late pictures of some 1,260, one ride 20; 46 on the very first, out to the Earth, while the town was still coming onto the card. The longest single picture 62 ms (into the liver's nucleus).

**Every stop where the story rests** (38 places at 15:47, the ten organs without a way in of their own among them, in glass): .70 to .86, and no stop over our limit but one: the opened virus with its network, -7.28, at .89 (again at 16:17: .88 hers, .87 his). Late pictures 0 to 2, but 5 of 88 at the nose's first stop and 8 of 82 at the whole virus, both while the next files were loading.

**The nose's first stop was wrong.** Pressing *Nose* came to rest at -.38, where one sees two whole people and no nose: that way had never been given a width to rest at, so it took the spare one. It is -.75 now (.81 hers, .82 his): the whole cut head in profile, clear of the card, on a wide page too.

## Part 166: what the sharp pictures showed, mended (q3x and q3u, 1 January 2027, 17:33 to 19:00 UTC)

The pictures for the end (3,200 by 1,800, every stop) were looked at one by one, and nine things mended: the liver's cut, the enzyme's cut, the strands beside the motor, the nose's first stop and the lines in its lining, the patch under the nerve's ending, the power stations at the seam, the two people seen through the roof light
(two white pegs until then), the cloud decks beyond Austria, the hair where a head is cut through. Measured as in part 165.

| Place (width lw) | Chip | Late frames (of some 98) | Draws | Triangles an eye |
|---|---|---|---|---|
| heart -8.12; arm -8.12 (new strands) | .82; .80 | 2; 1 | 24; 24 | 236k; 233k |
| liver -1.3; -1.6 (the cut) | .83; .83 | 0; 0 | 13; 12 | 63k; 99k |
| liver -7.75; -8; -8.25 (the enzyme, finest net) | .82; .80; .86 | 0; 0; 0 | 19; 19; 27 | 184k; 205k; 214k |
| nose -.75; -2.8; -3.1; -3.8 | .81; .78; .81; .82 | 0; 0; 0; 0 | 14 to 16 | 108k to 168k |
| the seam -5.6 | .84 | 0 | 14 | 110k |
| nerve -4.5; -4.6; -4.7; -4.85; **-4.9**; -5.05 | .82; .81; .88; .83; **.86**; .83 | 0 each | 13 to 15 | 143k; 143k; 147k; 92k; **100k**; 102k |
| over the hall .95; the two, opened | .79; .81 | 0; 5 | 28; 21 | 157k; 144k |
| the heads, cut: hers -.75, his -.75, hers -1.0; the brain's -.72, hers and his (19:00 UTC) | .81, .82, .84; .81, .82 | 0, 4, 0; 1, 1 | 13 to 17 | 108k to 146k |
| the clouds: 6.1; 5.75; 5.4; 5.1; 4.7; 4.4; 4.0 (18:20 UTC) | .60; .73; .78; .79; .84; .83; .80 | 4; 4; 0; 1; 0; 0; 0 | 12 to 19 | 44k to 109k |

The five late ones at the two people came while an organ's net was being sent to the card. **The nerve's stop**: 193,000 triangles before the fibre's window was made to close on the way there, 100,000 since; the headset's own picture had shown its torn rim standing alone in the whole skin, which a page is too narrow to show.

## Part 167: the weak spots mended, two rounds joined (q3x, 2 January 2027, 17:05, 17:25 and 17:45 UTC)

`docs/body-explorer/fourth-pass.md`. Two runs of 19 places each on the joined state (nobody wearing it, one's own room behind; `docs/body-explorer/tools/headset/shoot.mjs --sec 1.5`), the second after the last changes to the liver and with the lists of graphics programs written anew. "Before" is the run of the morning
(11:45 UTC, the state on `dev`).

| Place (width lw) | Chip before | Chip now | Late frames (of some 140) | Triangles an eye |
|---|---|---|---|---|
| her liver -1.15; -1.3; -1.45; -1.5; -1.6; -1.74; -1.84; -2.3; -2.6 | -; .84; the rest - | .83; .85; .82; .83; .85; .84; .82; .82; .81 | 0 to 1 | 103k to 118k |
| his liver -1.3 (two readings) | - | .87; .81 | 0 | 106k |
| her arm -.95; -1.0; -1.03; **-1.08** | - | .82; .82; .82; .82 | 4; 1; 0; 0 | 129k; 126k; 126k; **47k** |
| his arm -1.03; -1.16; -1.19 | -; -; .84 | .84; .85; .81 | 0 | 126k; 49k; 49k |
| his head -.72; -.9; her head -.9 | - | .84; .82; .85 | 1; 5; 0 | 149k |
| nerve -4.9; -5.2; -5.36; -5.4 | - | .82; .84; .83; .82 | 0; 0; 0; 1 | 114k; 106k; 226k; 226k |
| one post -7.1; -7.98 | - | .81; .80 | 4; 2 | 205k |
| **the seam -4.9; -5.45** | .93; .94 | .84; .83 | 0 | 173k; 114k |
| **the brain -3.97; -5.2** | .92; .94 | .85; .81 | 0 | 207k; 204k |
| **the fibre -5.1** | .92 | .82 | 0 | 104k |
| the heart -1.42 | .82 | .83 | 1 | 112k |
| his nose -.75; her nose -.6; the hall -.35; -.2 opened | - | .81; .81; .78; .83 | 3; 1; 0; 0 | 57k to 149k |
| third run, 17:45 UTC, after the hair's last changes: her head -.72; -.9; his -.8; his nose -.75; hers -.75; the hall -.2 closed | - | .82; .82; .83; .80; .81; .76 | 5; 0; 0; 5; 0; 0 | 57k to 150k |

The late frames came while another organ was being made or sent to the card. All places are within .86 but for one reading of his liver (.87, .81 when read again).
