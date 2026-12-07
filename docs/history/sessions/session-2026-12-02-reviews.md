# The reviews of the session of 2 and 3 December 2026

A record. Every piece of work in that session (`docs/history/sessions/session-2026-12-02.md`) had one review round: a first reader an area, then a second reader who tried to refute each finding. This file keeps every finding with its verdict, the confirmed ones and the rejected ones, so that a later reader can see what was looked at. The confirmed ones were fixed in the release that followed, unless the session file says otherwise. File paths that begin with a scratch folder were clean copies made for the review and are gone. The dive's look round has its own records in `docs/dive-look/`.

## The clean-up release networks-v263 (the Take all stories button in the headset menu, all.mjs, old paths, docs)

### Area: row

#### A take that never starts leaves the menu button stuck on greyed 'Taking all…'

- Confirmed, low; shared.js:5293
- Finding: takeRow returns fn:null for the s.want state ('Taking all…'). index.html HOST.offline.take() sets O.want=true before post(), and post() can return false (no active worker or controller) or never resolve (SW.ready pending when no registration exists). Nothing ever clears want, and the 15 s re-ask in index.html (line ~6403) fires only when msg.state==='run'. The menu button therefore stays greyed with no way to press it again until the page reloads. The page's own button, by contrast, stays clickable here because it guards only 'run'. Suggest a retry path: let the 'Taking all…' state press again, or clear want when post() fails.
- Second reader: shared.js 5295: s.want gives fn:null. index.html 6405 sets O.want=true before post() (6391-6397), which returns false with no worker, and nothing clears want. The 15 s re-ask (6416) needs msg.state==='run'. In practice the worker answers with a run message at once, so this needs a missing worker or a pending SW.ready: narrow, and it clears on reload.
- Fix: In index.html take(), set O.want=false when post() resolves false (or let the 'Taking all…' row keep fn:go).

#### Pressing the button in done, full, off or failed states gives no feedback

- Not confirmed, low; shared.js:5290
- Finding: The m.state checks (full, off, done) come before the s.want check. After a press O.want becomes true, but O.msg still holds the old message, so the label keeps showing 'Too little room', 'Offline: try again' or 'Take again: n left' (or 'All stories here') until the worker's next message arrives. The 'Taking all…' state is only reachable from idle or no message. A press looks dead, and the signature does not change, so no redraw happens.
- Second reader: shared.js 5291-5294 do show the old label until the worker replies, but takeAll answers with a run message straight away (index.html 6410 redraws via show/signature), so the dead look lasts a moment. Cosmetic, not a defect to act on.

#### Menu canvas redrawn and uploaded in full on every percent of the take

- Confirmed, low; shared.js:4912
- Finding: The signature includes takeSig() on the Settings tab, so each 1% step changes the label and triggers drawPanel's whole-canvas clear and redraw. cver bumps, so the full menu canvas (about 5.5 MB, per the v136 comment) is re-uploaded, up to about 100 times during a take while a story plays. There is no partial patch such as the Debug tab's STRIP. This is bounded and only happens while the Settings tab is open, so the cost is small. The rule against whole-card uploads should still be named in the doc, or the label could be drawn as a strip. When HOST.xr.setFps is absent, takeSig also includes r.note, which changes with every file message ('n of m files, x of y MB'), so the 'at most once a percent' claim in the commit and doc is false in that branch.
- Second reader: shared.js 5299: takeSig() = label + fn + (no setFps ? r.note : ''). The label carries the percent, so the whole menu canvas is redrawn about 100 times during a take. In the no-setFps branch r.note ('n of m files...') changes at every file message, so the 'at most once a percent' claim is false there. It is bounded, only on the Settings tab, and the no-setFps branch is rare in a headset.
- Fix: Quantise the percent in takeSig (e.g. every 5%) and drop r.note from it, or fix the doc and commit wording.

#### Greyed button beside Frame rate does not say why

- Confirmed, low; shared.js:5538
- Finding: When there is no service worker (not HTTPS, or file:), takeRow gives fn:null with the note 'Not here: it needs the app over HTTPS'. Beside Frame rate the note is never drawn (only the button), so the user sees a greyed 'Take all stories' with no reason. Only the no-Frame-rate branch shows the note. The same applies to the full, off and failed notes, which carry the byte counts.
- Second reader: shared.js 5538: beside Frame rate only the button is drawn, never ta.note. With O.can() false (5287) the user sees a greyed 'Take all stories' with no reason; the full and off notes with byte counts are likewise lost. Headsets are normally on HTTPS, so reach is small.
- Fix: In the fps branch, when ta.fn is null and the note is a reason, draw it in place of the Frame rate note, or hide the button when O.can() is false.

#### A broken-off take whose state arrived from an earlier page load is not re-asked and cannot be pressed

- Not confirmed, low; index.html:6403
- Finding: The 45 s re-ask requires O.want, but O.want is false when a 'run' message reaches a fresh page from a worker that was already taking. The menu button is greyed during 'run' (fn:null), so if the worker is stopped by the browser the label sits on 'Taking all: n%' with no way to resume, apart from the 20 s automatic take on an installed app or pkgAll device. Existing behaviour on the page, but the menu button now lacks even the page's click path (the page guard also blocks it, so both are stuck).
- Second reader: index.html 6412 and 6416 behave the same as before v263 (the page button has the same guard); the v263 diff only adds the menu row. Pre-existing and outside this change; a worker stopped mid-take is picked up by the 20 s automatic take on installed or pkgAll devices.

#### No test covers the new button

- Confirmed, low; tools/smoke.mjs:14678
- Finding: The existing take-all block (v190) exercises only the Stories screen's #btnTakeAll. Nothing drives the 'takeall' id through HOST.collab.menuTab('settings') and menuFind('takeall'), so takeRow's states and the fps/no-fps layout branches are unprotected. The hooks panelOpen, menuIdle, menuTab, menuFind, menuVis and menuIds do exist (shared.js 14396 to 14519). The limited menu has no Settings tab (limitedPage), so the button is absent there, which agrees with Frame rate and the other device settings. No listeners or timers are added by this change, no state(), collab or room key carries it, and the layout (bw is about 918 px) has ample room for the longest label.
- Second reader: The existing smoke take-all block only drives #btnTakeAll. takeRow's states and the fps/no-fps layout branches in shared.js 5284-5299 and 5534-5545 have no check, though menuTab and menuFind hooks exist. A gap rather than wrong behaviour.
- Fix: Add a smoke check that opens the Settings tab through HOST.collab.menuTab('settings'), finds 'takeall' with menuFind and checks its label for idle and run.

### Area: docs

#### Migration status claims spatial's rewrite was started, but the committed tree holds nothing of it

- Confirmed, low; docs/packages-migration.md:59
- Finding: The 'Done at v263' paragraph says 'spatial's was started on 2 December 2026'. In fe82c93 packages/spatial/src holds only layout.mjs, minis.js and props.json, which are the old contents, and no other line of the doc or of 'Left for later' says a rewrite began. The only start is another builder's uncommitted work in the main checkout, which this release does not carry. The sentence claims something the tree does not hold and will mislead the next builder.
- Second reader: The clause 'spatial's was started on 2 December 2026' was added in this range (diff line 35 of the doc diff). packages/spatial has no change in e50d903..fe82c93, and src holds only layout.mjs, minis.js and props.json. The only start is the other builder's uncommitted work. The doc therefore says something the tree does not hold, but the reach is small.
- Fix: Cut the clause from docs/packages-migration.md line 59, or let the commit that carries the spatial work add it.

#### README.txt's description of the headset menu's Settings tab omits the new Take all stories button

- Confirmed, low; README.txt:660
- Finding: README.txt lists the Settings tab's contents (line 660: 'Frame rate, My body, Developer mode, My menu and Real world hides, this headset's own ...'), and line 386 lists the settings by name. v263 adds the button there and neither line mentions it. Line 885 says 'Take all stories takes the rest' but never says it is now in the headset menu as well as on the Stories screen. AGENTS.md asks that README.txt stay in step with structural changes.
- Second reader: README.txt line 660 lists the Settings tab contents without Take all stories. Lines 885 and 386 mention Take all stories only as a Stories-screen action. The button was added in v263 (shared.js takeRow, around line 5284).
- Fix: Add 'Take all stories' to the Settings list in README.txt line 660, and have line 885 say it is also in the headset menu.

#### 'fourteen built stories' left standing next to the changed all.mjs wording

- Confirmed, low; docs/agents/stories.md:85
- Finding: v263 reworded the all.mjs sentences in stories.md line 94 and testing.md line 28 so they no longer count stories. stories.md line 85 ('The fourteen built stories') and line 127 ('now in all fourteen') still do. layout.md line 272 ('the fourteen built stories share') and line 274 ('rebuilds ... every story that uses them') do the same. `all.mjs --check` now covers more than fourteen, so a reader can no longer tell which number is right.
- Second reader: v263 reworded the all.mjs sentences in stories.md and testing.md so they no longer say fourteen. stories.md lines 85 and 127 and layout.md lines 267 and 272 still say fourteen, so the docs disagree with each other. Only the count is stale; the text is not misleading about behaviour.
- Fix: Change 'fourteen' to 'the built stories' in those lines, or note that fourteen is the historical count.

#### The shared-rooms Settings-tab passage keeps the pixel claim but no longer says what the Frame rate note was

- Not confirmed, low; docs/agents/shared-rooms.md:1370
- Finding: The old text said Frame rate had 'a note beside it'. The new text says only that, when alone, 'either keeps its note beside it'. In shared.js the Frame rate note ('This headset's own: frames a second, triangles and draw calls') is shown only when takeRow() returns null. When both buttons are present, the Frame rate note is dropped and the Take all note is never shown. The doc does not say the Frame rate note is lost when the two sit side by side. The '1885 px of 1920' figure is unsupported in the diff and is not tied to a test.
- Second reader: shared.js lines 3690 and 5533 carry the same 1885 px figure as a code comment. The doc passage says 'alone, either keeps its note beside it', which matches the code comment at line 5533. The omission of the old Frame rate note is a wording preference, not a defect.
- Fix: Say that the notes appear only when a button stands alone. Say where the 1885 figure was measured.

### Area: build

#### all.mjs build order will build pass before a future spatial build

- Confirmed, low; tools/engine/all.mjs:18
- Finding: The new discovery appends packages/*/src/build.mjs after the order.json list, which puts pass (index 10) before spatial (index 15). pass/src/build.mjs takes packages/spatial/main.js as PASS_SPATIAL, as it stands (line 34 of that build). Today spatial is hand-written, so this is harmless. Once packages/spatial/src/build.mjs appears and writes main.js, all.mjs will build pass from the old spatial main.js, and a later --check will report pass out of date. Neither the code nor the header comment says that readers (pass, and exposome, endo, soil, cdk5 and others reading owners' sources) must come after their owners.
- Second reader: all.mjs lines 19-22: the packages/ scan is sorted by name, so pass would build before spatial, and pass/src/build.mjs line 34 reads packages/spatial/main.js as PASS_SPATIAL. But there is no packages/spatial/src/build.mjs today (spatial is hand-written), so nothing is wrong now. The commit's header comment (lines 5-6) claims order.json order comes first, and the code does not do that: the scan is alphabetical, and S.list comes from tools/stories.mjs. The hazard is only for a future builder.
- Fix: Add one line to the header comment and to docs/agents/stories.md saying that a build whose main.js another build reads must sort ahead of it. When spatial gets a build, put it first, either by listing the owners explicitly in all.mjs or by sorting the discovered builds.

#### all.mjs summary line and detection are loose

- Confirmed, low; tools/engine/all.mjs:28
- Finding: The summary says '23 stories checked' but the count includes the miniatures build, so it is 22 packages plus lowpoly. The run exits 1 on any failure, which is correct, and a package with no src/build.mjs is skipped silently (airports, proteins, spatial). The `uses()` filter is a substring match on three path spellings, so a built story whose build does not use the parts is skipped without any message. That is a miss only for a future builder.
- Second reader: all.mjs line 31 prints `${keys.length} stories`, and keys is builds, which includes the lowpoly miniatures build pushed on line 24. A package whose build does not match the uses() text patterns on line 16 is skipped without a message. Exit status is right (bad is counted and the process exits 1). Nothing is wrong on any device.
- Fix: Change the word 'stories' to 'builds' in the summary on line 31.

#### Header comment in all.mjs still describes the old per-tools loop

- Confirmed, low; tools/engine/all.mjs:2
- Finding: Line 2 still says 'runs each tools/<key>/build.mjs', yet no such directories remain and the file now builds packages. The tools/ scan and the S.list concat are dead for the current tree: both only produce duplicates that the dedupe filter removes. The new packages/ scan alone covers everything.
- Second reader: Line 2 says 'runs each tools/<key>/build.mjs'. Line 19 still scans tools/ for build.mjs, and line 20 still adds S.list builds. Lines 5-8 describe the new packages scan, so the header contradicts itself. The tools/ and S.list branches are probably redundant now, but the dedupe filter on line 22 makes that harmless.
- Fix: Reword line 2 to say it runs each package's src/build.mjs, and either drop the dead tools/ and S.list branches or add a comment saying they are kept on purpose.

## spatial rebuilt on the shared engine (commit 29ace62)

### Area: lost

#### Sound effects lost their place in the cell: every cue now sounds from the cell's middle

- Confirmed, medium; packages/spatial/src/engine/e7_app.js:20
- Finding: The story's cues and explore's actions all pass no set and a protein or organelle as the place, for example sfxCue(t, 'link', null, 'EGFR@pm') and sfxAct('pick', null, X.selCopy). The old story's own sfxPos (old main.js 4733) read that place: a copy's index, 'SYM' or 'SYM@place', {org:k} or [x,y,z]. It turned it into a position through nodePos and GL.orgAnchor. The new e7_app.js takes the shared engine's sfxPos by //#use. That version only looks up a set's anchor. With set null it puts every sound at GL.world's origin and ignores `at`. If a set were named instead, the cell set offers only the anchors centre and nucleus, so a protein key would fall back to [0,0,0] as well. The result is that the proteins' stereo pan on a page and the 3D position in a headset are gone. All about 20 story cues and all explore sounds (pick, step, ping, whoosh, snap, pulse) come from the middle. The rule that sound-effect lines stay the same in every story is kept, but the behaviour of the cues is not. The 'at' argument is also still stored in the 'at' field of SFXQ cues and spans.
- Second reader: OLD packages/spatial/main.js lines 4733-4742: sfxPos resolves `at` (a copy index, 'SYM' or 'SYM@place' via CP(at) and nodePos, {org:k} via GL.orgAnchor, or [x,y,z]) and then applies GL.world.matrixWorld. NEW packages/spatial/src/engine/e7_app.js line 20 pastes the shared sfxPos (tools/engine/e7_app.js lines 196-205). That version does `set && GL.sets[set]`. Every spatial call passes set null (src/engine/e3_story.js lines 166, 229-245 and e4_explore.js lines 62-64, 210, 241-242, 334), so it always returns GL.world's origin and never reads `at`. If a set were passed, anchorOf would look `at` up in SETS.cell's anchors, which hold only centre and nucleus (sets/cell.js line 155), so a protein key such as 'EGFR@pm' would also fall back to [0,0,0]. The result is that stereo pan on a page and 3D position in a headset are lost for about 20 story cues and all explore sounds (pick, step, ping, whoosh, snap, pulse). The shared sfxWhere then still returns an `at` position, so a sound plays but from the cell's middle.
- Fix: In packages/spatial/src/engine/e7_app.js drop `sfxPos` from the //#use list and define the old story-side sfxPos there (the old main.js lines 4733-4742: CP(at) for a string, nodePos for a copy index, GL.orgAnchor for {org}, an array as is, then GL.world.matrixWorld). The call signature is the same, so nothing else changes.

### Area: frame

#### Extra draw call an eye is a probe mesh that could be saved

- Not confirmed, low; packages/spatial/src/sets/cell.js:55
- Finding: The look() hook (light direction, point size) hangs on a separate degenerate Mesh with its own MeshBasicMaterial (colorWrite false), at renderOrder -100. That adds one draw, one extra program and a state switch per eye every frame. The scene already draws several meshes and points of the same set (G.dots, the organelle meshes). The hook could hang on one of them. An always-drawn object exists in every chapter (G.dots, drawn in story and explore), so the probe is only needed if every candidate can be hidden. In a headset only the rig's rotation is read, so XR could also do the work in update(). The AGENTS.md rule that a hook never calls getWorld* on the camera is kept (it reads cam.matrixWorld).
- Second reader: The builder's own list of known differences already names 'one more draw call an eye'. The old main.js has no onBeforeRender, colorWrite or hlScale match, so this is the known engine difference, and the finding itself says it is low and only a suggestion.
- Fix: Put onBeforeRender on G.dots (or the first visible organelle mesh) instead of the probe, or compute the XR branch of look() in update() and keep the hook only for the page. Then measure on the headset as the draw-call rule requires.

#### Chapter 6 (Signals): per-frame DOM writes and allocation, and a first-part panel signature, all inherited

- Not confirmed, low; packages/spatial/src/engine/e3_story.js:395
- Finding: In the signal chapter updateStoryDOM runs ST.hopEnds.filter(...) (a new array) every frame and writes $('#steps').textContent and $('#stepsWord').textContent every frame, even when unchanged. Each write replaces a text node. sigMainS (e6_panels.js:7) reads $('#steps').textContent and puts it in the FIRST part of the main panel signature (before \u0001), so each step change repaints and uploads the whole 1024 x 1200 card, about 6 times in the chapter. The rule in stories.md says to send only bands. The old file did the same (old main.js 2268-2270 and 4032), so this is inherited, not added. What chapter 6 turns on, from the CH keys: the path highlight tube (additive, hops), cell_focus (points 1.6x bigger for reached proteins), close camera views at 2.5 above the surface with a spin, the travelling-protein list, and setFocus on entry. The old story did the same work. Nothing found that the rewrite added there, apart from the probe draw above. The most likely cost is fill from the larger focused points and the tube at close range.
- Second reader: The finding itself says the old file did the same (old main.js 2268-2270, 4032) and that nothing the rewrite added was found. Not a regression, not a rule broken by this commit.
- Fix: Write #steps and #stepsWord only when n changes (keep the last n), count steps with a loop instead of filter, and move the step count after the \u0001 or into a panelPatch.

#### Cell build is one long load step, and the model is made at factory time outside any step

- Not confirmed, low; packages/spatial/src/engine/e2_scene.js:5
- Finding: CM = SPATIAL_CELL(...) runs when the factory runs, before the loading card and any 40 ms step budget: network, layout, curves. Then the set's buildScene(null) (sets/cell.js:17) runs whole in the single step 'Building the scenes' (buildSet, flagged as a scene step), followed by sliced shader warming. There is no BUILD/buildTurn slicing, and the 249 proteins, the routes and the tubes are all built in one task. The old story also built everything in one 'Setting up the scene' step, so it is not a regression. I could not time it. A headset only draws the loading card between steps, so a long step shows as a frozen card and a garbage burst a few seconds into the story.
- Second reader: The finding says the old story also built everything in one step and could not time it. No evidence of a regression or a lost feature.
- Fix: Time buildScene in a headset (LOAD.ms). If it is over about 40 ms, split it (dots, routes, organelles, tubes) into several load steps, and move the CM creation into the first step.

#### hlScale(1.4) rebuilds every highlight tube synchronously when a headset session starts

- Not confirmed, low; packages/spatial/src/engine/e5_xr.js:25
- Finding: xrOnEnter calls GL.sets.cell.hlScale(1.4), which disposes and rebuilds all highlight tubes (tubeGeometry for ex, cue, path, xcue, sel, xpath and each new material) in the session-start frame, and does it again at xrOnEnd. That is work in the frame the session opens, against the stories.md rule to do the work in load steps. The old story also rebuilt them (old main.js 3650 and 3714), so it is inherited. The tubes are fixed-size geometry, so a shader radius scale uniform would avoid the rebuild.
- Second reader: The finding admits the old story rebuilt the tubes the same way (old main.js 3650, 3714). Inherited behaviour, not introduced by this commit.
- Fix: Use a radius uniform in the highlight shader scaled by 1.4 in a headset, or at least rebuild them in a short timer step after the session's first frames.

#### The 123,389 KB upload figure comes from the shell's and engine's whole-card panel repaints, not this story's sets

- Not confirmed, low; bench.js:1026
- Finding: run.upKB is the sum of every texImage2D, texSubImage2D and bufferData byte the budget run sends (bench.js 976, 1026) across 10 chapter seeks and explore. The story's own buffers are small (setActors uploads three buffers of 8 points; the aFocus attribute only on chapter change). A full 1024 x 1200 RGBA card is about 4.9 MB, so a seek (full repaint of the main panel through the first part of sigMain) and the shell's cards account for the order of magnitude. The identical number for old and new points the same way: the panel code is the engine's equivalent of the old hand-written panel code. I did not run it; this is by reading. Nothing in the new sources makes a large CanvasTexture and sends it every frame (needsUpdate appears only in e5_xr.js:297 for small labels, e6_panels.js:133 and 164 for the panel send paths).
- Second reader: The finding says it was not run, only read, and that old and new give the same number. It points at bench.js, which is not part of this commit. No defect is shown.
- Fix: To confirm, print upBytes per call type in a budget run (texImage2D against bufferData) and per chapter. No story fix is needed if it is panel uploads at seeks.

#### setActors uploads three buffers every frame even when no protein travels, and set update allocates closures and objects each frame

- Not confirmed, low; packages/spatial/src/sets/cell.js:125
- Finding: update() calls O.setActors(list) every frame, which sets needsUpdate on position, aCol and aA (small, 8 points) even when list is empty. It also creates a closure (hl) and, for each of the organelles and moves, uses forEach closures; the story path pushes {from, to, x, a, col, fail} objects per travelling protein, and exploreStep (e4_explore.js:20) builds a tg object and a MOVES.forEach closure per frame. This is the same as the old applyUniforms/storyActors/exploreStep, so it adds nothing, but the garbage rule (reuse in update) is not kept.
- Second reader: The finding says this equals the old applyUniforms/storyActors/exploreStep, so it adds nothing. The uploads are 8-point buffers. It is not a regression and has no demonstrated cost.
- Fix: Skip setActors when the list was empty last frame and is still empty, and reuse the travel record objects and the tg object.

### Area: rules

#### Headset drag lost the cos(latitude) compensation in the turn

- Confirmed, low; tools/engine/e5_xr.js:458
- Finding: The old hand-written dragGlobe (old main.js:3378) turned the longitude by da*kd/max(0.3, cos(lat)), so the surface point under the ray stayed under it at high latitudes. The shared engine's dragGlobe (e5_xr.js:458, now spatial's) turns the azimuth by da*kd with no division. Dragging the cell in a headset above about 45 degrees latitude therefore lags the ray, and the lag grows towards the poles. This is not in the builder's list of differences. It is untested on a device.
- Second reader: The old main.js:3378 has orbit.cur[1] -= da * kd / Math.max(0.3, Math.cos(orbit.cur[0] * D2R)). The shared dragGlobe (tools/engine/e5_xr.js:~458, listed in spatial's e5_xr.js //#use line 9) has orbit.cur[0] -= da * kd with no division. So the old compensation is gone from the new sources and from the engine. It is not on the builder's list. The effect is a lag of the surface under the ray at high elevation, in a headset only (untested on a device).
- Fix: Say it in the known differences. If the owner wants it back, divide the azimuth step by Math.max(0.3, Math.cos(orbit.cur[1] * D2R)) in spatial's e5_xr.js override of dragGlobe.

#### collabSetView takes any finite distance, and the headset placement no longer clamps it

- Not confirmed, low; packages/spatial/src/engine/e4_explore.js:350
- Finding: The shared view's range is unchanged (page zoom stops at 0.35 above the surface), but the old story's xrPlaceGlobe clamped the scene size to 0.72 to 2.0 times baseR. The engine's xrPlace clamps its factor to 0.12 to 10, so R can reach 3.6 m. collabSetView only checks Number.isFinite, so a published view with a small or negative distance above the surface (for example 0.1, or -0.5) makes d tiny and the cell large enough to enclose the head at 1.24 m. Values a real client sends are safe: at the page minimum d is 1.35, R about 0.83 and the gap about 0.41 m, and in a headset the stick and footer stop at d 1.9. A forged or corrupt view is not. The 0.35 m rule is not met for it, because the cell has no keepClear and xrCap is the base one.
- Second reader: The code at e4_explore.js:351-356 only checks Number.isFinite, as described. But the first reviewer's own numbers show that every value a real client publishes is safe: page zoom stops at 0.35 above the surface, and the stick and footer stop at 1.9. Only a forged or corrupt view reaches the unsafe range. That is hardening, not a regression in behaviour, and no AGENTS.md rule requires clamping a received view here. I could not show a realistic failure for a user.
- Fix: None needed. Optionally clamp v[2] to 0.35..5 in collabSetView.

#### collab.mjs reads the explore camera's first two slots as lat and lon, which are now azimuth and elevation

- Confirmed, low; tools/collab.mjs:10414
- Finding: collab.mjs:4565 records the view as orbit.cur[0] and calls it the turn. Line 10414 does o.cur[1] += 25 to turn the cell for the shared-view round. In the new spatial, orbit.cur is the engine's [az, el, dist, ...], so [0] is the azimuth and [1] the elevation, and the round now tilts the cell instead of turning it. The expected values are derived from the view at run time, so the round probably still passes, but it no longer exercises a longitude change or the wrap-around in collabView. The docs say the collab expressions for spatial are unchanged and keep their names.
- Second reader: tools/collab.mjs:10414 does o.cur[1] += 25 on HOST.cur.peek('orbit'). In the old story cur[1] was the longitude. In the new engine orbit.cur is [az, el, dist, ...] (e4_explore.js:498-500), so the round now changes the elevation, not the longitude. The expectations are derived from collab.view() at run time, so the round probably still passes. It no longer exercises longitude wrap-around in collabView, and that is a loss of test coverage, not an app fault.
- Fix: In tools/collab.mjs change the round to turn o.cur[0] (azimuth) for spatial, or branch on the story. Fix the doc line that says the collab expressions are unchanged.

### Area: build

#### version.json not regenerated: still has the old spatial and pass fingerprints

- Confirmed, medium; version.json:78
- Finding: node tools/release.mjs --check is red in the new tree ("version.json is out of date"). packages/index.json has the new fps (spatial 65c7d724e8fcc824, pass b3d4409de55458aa) but version.json still has spatial 16473b1d8cf20589 (line 78) and pass 039913a948170278 (line 58). It is the same file in the old tree, which --check passes. The commit changed two packages, so it needed node tools/release.mjs, and the whatsnew check also needs a release note if the shell changed. Live updates and the update test read these fps.
- Second reader: Ran node tools/release.mjs --check in the new tree: it prints 'version.json is out of date: run node tools/release.mjs'. The other checks are current (packages/index.json, sw.js, whatsnew). version.json lines 58 (pass) and 78 (spatial) carry fingerprints that no longer match the rebuilt packages. Live updates and tools/update.mjs read these.
- Fix: Run node tools/release.mjs and commit version.json. No VERSION bump is needed for a package-only change.

#### Docs and comments still say the story is hand-written, or that pass cuts the cell out of packages/spatial/main.js

- Confirmed, low; relay/docs/operations.md:1205
- Finding: Statements the code no longer bears out, all outside the files the commit changed:
- relay/docs/operations.md:1205 and relay/server.mjs:1866: "the pass story ... cuts the globe and the cell out of the airports and cell map stories" and `packages/spatial/main.js`. Pass now takes packages/spatial/src/sets/model.js (the relay's pkgsOf regex still finds it via the packages/spatial/src/ string in pass's build.mjs, so the code works; the text is wrong).
- packages/pass/src/sets/cell.js:2: header says "packages/spatial/main.js ... cut out of that story".
- HANDOVER.md:37 (spatial row: `packages/spatial/main.js (hand-written)`, "laid out at load time", but the layout is now stored), :58 ("airports, proteins and spatial are hand-written") and :508.
- docs/agents/stories.md:52 ("three hand-written stories (airports, proteins, spatial) ... no build"), :119 (spatial does not use the engine parts) and :177 ("three hand-written stories carry copies of compileLate/pickMemo ... spatial ...").
- docs/agents/shell.md:229, :1309, :2355, :2364 and :2373 ("the hand-written three" keep their own loadStep/warm, parts pasted by hand).
- docs/agents/packages.md:246 ("Wrapping a hand-written story (airports, proteins, spatial)").
- docs/packages-migration.md:17 ("R1 to R3 dropped for now") and :115-117 ("Today. The three are wrapped ... about 1,500 lines of WebXR each"), which contradict line 78 and the new R1 text.
- docs/props.md:85 (print-out).
AGENTS.md itself is right: the story table, the "airports and proteins are hand-written" line and the Rebuild line are updated.
- Second reader: packages/pass/src/sets/cell.js lines 1-3 still say 'packages/spatial/main.js ... cut out of that story at build time'. docs/agents/stories.md:52 and :177 say 'three hand-written stories (airports, proteins, spatial)'. docs/agents/shell.md:229 does the same. docs/agents/packages.md:246 lists spatial as a wrapped hand-written story. AGENTS.md itself is updated (lines 20, 182, 249), so these are leftovers. Only comments and docs are wrong, hence low and not medium. I did not check the HANDOVER.md, relay/server.mjs and relay/docs lines.
- Fix: Change each to 'two hand-written stories (airports, proteins)' and point the pass cut-out text at packages/spatial/src/sets/model.js. Edit the sources, then run node tools/docs/toc.mjs for the docs/agents files.

#### A spatial-only edit to model.js always reaches pass

- Not confirmed, low; packages/pass/src/build.mjs:36
- Finding: Pass's ORIGINALS entry uses `rest: '// Spatial interactome data'`, which takes everything from that marker to the end of model.js. The 15 helpers sit after the old camera section, so any later edit to model.js (the model.js header and src/README.md say so) changes pass's main.js and fingerprint and forces a pass republish. There is no way to make a spatial-only change. The README does say "never edit it without rebuilding both", but nothing in the pass build or AGENTS.md says a spatial-only change cannot be isolated; test-cell.mjs checks only spatial's own main.js.
- Second reader: This is a documented design choice. model.js's header (lines 10-12) and src/README.md (lines 17-18) both say pass pastes the same lines and that both stories must be rebuilt after an edit. packages/pass/src/build.mjs:36-39 takes everything from '// Spatial interactome data' to the end, as the finding says. Nothing is wrong in behaviour. It is a preference about isolating changes, and the docs already state the coupling.
- Fix: None needed.

#### layout.mjs --check could not be run in the clean copy

- Not confirmed, low; packages/spatial/src/layout.mjs:13
- Finding: It fails with ERR_MODULE_NOT_FOUND for 'playwright' in the scratch copy (no node_modules). The old tree fails the same way, so this is the environment and not the commit. LAYOUT_DATA currency in model.js is therefore unverified here; test-cell.mjs does pass and includes a stored-layout check. The layout.mjs logic (markers `^// Spatial interactome data` and `^const LAYOUT_DATA`, a write into model.js only) reads correctly.
- Second reader: This is an environment limit (no Playwright in the scratch copy), the old tree fails the same way, and the finding itself finds no defect in the commit. It is not a defect to fix.
- Fix: None. The owner or main checkout can run it once.

## proteins rebuilt on the shared engine (commit e1147cd)

### Area: rules

#### Picking a protein flies to the wrong distance (unit mix-up in the pick's flyTo)

- Confirmed, medium; packages/proteins/src/engine/e4_explore.js:193
- Finding: The line is flyTo(NET.lat[i], NET.lon[i], Math.min(Math.max(orbit.cur[2], 1.6), 2.6)). In the old file (main.js line 1341) orbit.cur[2] was the distance above the cell's surface. In the new engine view orbit.cur[2] is the distance from the cell's middle, i.e. above-surface + 1, while flyTo/toView still expects above-surface and adds 1. Example: a user zoomed to 1.0 above the surface (orbit.cur[2] = 2.0). The old story flew to max(1.0, 1.6) = 1.6 above. The new one flies to min(max(2.0, 1.6), 2.6) = 2.0 above, so the picked protein is framed farther out than before. The two agree only at the ends: zoomed in to 0.35 above, and zoomed out to 3.5 or more above. The same mix-up does not occur in the other uses (orbitZoom, the drag speed, xrZoom, xrMinD subtract the 1 correctly). The README's claim that explore keeps the hand-written behaviour does not hold for this pick.
- Second reader: New e4_explore.js:193 passes Math.min(Math.max(orbit.cur[2],1.6),2.6) to flyTo. flyTo (e4_explore.js:436) hands that value to toView, which returns c[2]+1 (e3_story.js:315). So orbit.cur[2] is distance from the cell's middle (above-surface + 1; fromView returns v[2]-1 to confirm). The old main.js:1341 had the same expression, but there cur[2] was above-surface. A user at 1.0 above the surface (cur[2]=2.0) now flies out to 2.0 above, where the old story flew to 1.6. Only the clamp ends agree, so it is a small behaviour change on every pick.
- Fix: In packages/proteins/src/engine/e4_explore.js:193 use orbit.cur[2] - 1 inside the clamp, then rebuild with packages/proteins/src/build.mjs and run the scan.

#### Several texts still call proteins hand-written or say it cannot be arranged

- Confirmed, low; README.txt:1088
- Finding: Only AGENTS.md, stories.md (partly) and packages-migration.md were updated. Still stale: README.txt:1088 says 'packages/airports/ and proteins/ are hand-written: main.js is their source' (the spatial half of that sentence was already fixed). docs/agents/layout.md:346 says '`packages/airports/`, `proteins/` - the two hand-written stories ... no build'. docs/agents/stories.md:52 still says 'The three hand-written stories (airports, proteins, spatial) were wrapped in v187 ... with no build; edit it'. tools/engine/SPEC.md:10 says the hand-written ones (airports, proteins, cell map) cannot be arranged, but proteins now returns arrange: ARR_API. tools/narration.mjs:112 and tools/pace.mjs:13 say proteins' NARRATION_SYNC lives in packages/proteins/main.js / stories/proteins.js, but it is now in src/engine/e3_story.js (the README in src/ says narrate.mjs writes it there). docs/agents/packages.md:246 lists proteins among wrapped stories (history, fine). A future agent following these edits the built main.js by hand.
- Second reader: Confirmed stale: README.txt:1088 (airports and proteins hand-written), docs/agents/layout.md:346 (two hand-written stories, no build), docs/agents/stories.md:52 (three hand-written stories, edit main.js), tools/engine/SPEC.md:10 (proteins cannot be arranged), tools/narration.mjs:112 (NARRATION_SYNC for proteins is in main.js), tools/pace.mjs:13 (proteins uses stories/<story>.js). NARRATION_SYNC now lives in packages/proteins/src/engine/e3_story.js:11. tools/pace.mjs has no special case for proteins, so check whether its --write finds the new source file.
- Fix: Edit those lines to say proteins is built like spatial (source in packages/proteins/src/). Make pace.mjs --write and narrate.mjs target src/engine/e3_story.js for proteins, then run node tools/docs/toc.mjs.

### Area: lost

#### README.txt still says proteins is hand-written

- Confirmed, low; README.txt:1088
- Finding: README.txt says 'packages/airports/ and proteins/ are hand-written: main.js is their source'. After this commit proteins' main.js is built from packages/proteins/src/ by build.mjs, so a person who follows this line and edits main.js loses the change on the next build. AGENTS.md says README.txt must be kept in step with structural changes.
- Second reader: README.txt:1088 reads 'packages/airports/ and proteins/ are hand-written: main.js is their source'. Proteins now has packages/proteins/src/ and a build.mjs that writes main.js, so a person who follows the line and edits main.js loses the edit on the next build. The same sentence already lists spatial/src/ as built.
- Fix: In README.txt line 1088 change it to 'packages/airports/ is hand-written' and add proteins to the built list: packages/proteins/src/, where node packages/proteins/src/build.mjs writes main.js.

#### tools/engine/SPEC.md says proteins cannot be arranged, but the new story returns arrange: ARR_API

- Confirmed, low; tools/engine/SPEC.md:10
- Finding: The spec says 'the hand-written ones (airports, proteins, cell map) and the studio cannot [be arranged]'. The rebuilt proteins pastes //#use ARR and its factory returns arrange: ARR_API (e7_app.js), so it can be arranged now. The same line counts 'the fourteen built stories', which is now out of date.
- Second reader: tools/engine/SPEC.md:10 says 'the hand-written ones (airports, proteins, cell map) ... cannot' be arranged. packages/proteins/src/engine/e7_app.js:106 has //#use ARR and line 124 returns arrange: ARR_API. The 'fourteen built stories' count on the same line is also out of date.
- Fix: In tools/engine/SPEC.md line 10 remove proteins and the cell map from the hand-written list (only airports remains) and correct the count of built stories.

#### docs/agents/stories.md and layout.md still describe proteins as hand-written

- Confirmed, low; docs/agents/layout.md:346
- Finding: layout.md:346 calls proteins one of 'the two hand-written stories ... its own source, no build'. stories.md:52 opens 'The three hand-written stories (airports, proteins, spatial) ... no build; edit it', although lines 75 onward of the same file describe the proteins build. docs/agents/packages.md:246 lists proteins under 'Wrapping a hand-written story'. All three contradict the new layout and the AGENTS.md table.
- Second reader: docs/agents/layout.md:346 says 'the two hand-written stories ... its own source, no build' for airports and proteins. docs/agents/stories.md:52 says 'The three hand-written stories (airports, proteins, spatial) ... no build; edit it', while stories.md:75 onward describes the proteins build. docs/agents/packages.md:246 is a historical note on the v187 wrapping, so it is accurate as history and is not a defect.
- Fix: Edit layout.md:346 and stories.md:52 to name only airports as hand-written and to say proteins and spatial have src/ and a build. Leave packages.md:246 alone. Then run node tools/docs/toc.mjs.

### Area: frame

#### Per-frame garbage added: the label position arrays (headset) and the camera's arrays (story and room)

- Confirmed, low; /home/user/airportnetworks/packages/proteins/src/sets/cell.js:100
- Finding: The old story put a label's position into a Vector3 inline, with no allocation. Now every label's `at` is a closure that calls `labelAt(i, h)`, which returns a new 3-element array. In a headset `placeLabelXR` calls `labelPos` then `anchorOf` for each visible label every frame, so explore with pillars on (up to 8 labels, plus the selected one) makes about 10 arrays a frame, about 70 KB a second at 120 Hz. `pickPos`, called from `xrBallHit`, adds one more array and a `clone()` for each controller that points at a protein. The story's camera also allocates more: `storyCam` runs `toView(camAt(t))` every frame, which makes `U`, `Nn`, `E`, `d` (the `map` and its closure), the result array and a `push`. That is about 5 arrays more than the old camera, in story mode, every frame, in the headset too. In a shared room at a station in explore mode, `collabView` calls `fromView` every frame from shared.js `viewSync`, which makes a new `Vector3`, `t`, `u`, `U`, `Nn` and the result. The rule in stories.md 'Garbage and load' says to reuse arrays and vectors in update, panel and pick code. The cost is small (young-generation collections, not the 5 to 6 missed frame collections the rule describes) but it is new, and the old file had none of it. Fix: `labelAt(i, h, out)` writing into a kept array or Vector3, and kept scratch arrays in `toView`, `camAt` and `fromView`.
- Second reader: Confirmed in the new tree. sets/cell.js:100-103 `labelAt` returns a new 3-element array on every call. The labels' `at` closures (engine/e3_story.js:337, e4_explore.js:408) and `pickPos` (e4_explore.js:518) call it each frame in a headset. `toView` (e3_story.js:310-317) builds U, Nn, E and a mapped d, and `storyCam` (line 329) adds a push, every frame in story mode. `fromView` (line 319) allocates a Vector3, t, u and U for each `collabView` call. stories.md:1497-1499 says to reuse arrays and vectors in update, panel and pick code. The volume is small: about 10 small arrays a frame, which young-generation collection absorbs. It is a new addition and breaks the rule's letter, but the reach is small.
- Fix: In sets/cell.js give `labelAt(i, h, out)` an optional kept array, or write into a kept Vector3 as `sfxPos` in e7_app.js:24 already does, and pass it from `at`/`pickPos`. In engine/e3_story.js keep module-level scratch arrays for `toView`/`camAt`/`fromView` and reuse them in `storyCam`.

#### Page labels: `placeLabels` allocates every frame (page and phone only)

- Not confirmed, low; /home/user/airportnetworks/packages/proteins/src/engine/e3_story.js:180
- Finding: The old page path called `placeLabel` per label with no allocation. The engine's `placeLabels`, which the story now uses, builds a new `vis` array and a `[L, x, y]` tuple per visible label, runs `vis.sort`, and creates a closure and `_placed.find` per label per pass. In explore with pillars on and the story's chapters with several labels, that is roughly 20 to 40 small allocations a frame at 60 Hz on laptops and phones. It also runs `GL.world.updateMatrixWorld(true)` after the render on pages. The old story did not. This is the engine's cost for every built story, and the builder lists the placement change as a visible difference, but not the frame cost. It is not a headset cost, since headset labels use `placeLabelXR`. It is worth one line only because phones are the slow end of the page path.
- Second reader: This is the shared engine's `placeLabels` cost, which every built story pays. The builder's list already names the switch to `placeLabels` as a known difference. It is page-only, and the finding itself says the headset uses `placeLabelXR`. stories.md:1508 already records that labels are placed every frame. It is not a defect in this commit: the proteins sources just paste the engine part. A pooling change would belong to the engine as a whole, not to a proteins fix round.
- Fix: Reuse the `vis` and tuple storage (a kept pool) in the engine's placeLabels, or accept it as the engine's known cost for all built stories.

### Area: build

#### lbi's data extractor can no longer read the protein network and throws

- Confirmed, medium; packages/lbi/src/data/extract_proteins.mjs:16
- Finding: The script reads packages/proteins/main.js and slices from 'const PPI = ' to the first 'const $ = s =>'. Run against the new tree it fails with 'markers not found: the layout of packages/proteins/main.js changed' (the built main.js now has the engine's own `const $` before the model). It also evaluates HOP_DIST, LIFT, NARRATION_SYNC and CH from that slice, and the chapters and narration table now live in src/engine/e3_story.js, so a pointer to src/sets/model.js alone would still lack CH. It still works on the old tree. docs/data-and-permissions.md line 69 and packages/lbi/src/README.md line 21 and SPEC.md line 160 name this script as the way to regenerate lbi's data/proteins.json, then gen_int.mjs, and the commit does not mention it.
- Second reader: packages/lbi/src/data/extract_proteins.mjs:14-16 slices packages/proteins/main.js from 'const PPI = ' to the first 'const $ = s =>' and throws if b < a. In the new built main.js, `const $` is at line 12 and `const PPI` at line 278, so b < a and it throws 'markers not found'. In the old tree PPI was at line 6 and `$` at line 79, so it worked. Line 19 also evaluates NARRATION_SYNC and CH. These now live in src/engine/e3_story.js (lines 11 and 31), not in src/sets/model.js (which has PPI, HOP_DIST and LIFT). The proteins README.md:19 says 'Nothing else reads it', which is wrong for this script.
- Fix: In extract_proteins.mjs read packages/proteins/src/sets/model.js for PPI, HOP_DIST, STATS and COMM_*. Take CH (and NARRATION_SYNC, if needed) from src/engine/e3_story.js, or drop them if unused. Update the 'source:' string at line 88. Fix the README's 'Nothing else reads it' line.

#### Places outside the commit still call proteins hand-written or name packages/proteins/main.js as its source

- Confirmed, low; HANDOVER.md:36
- Finding: Still stale after the commit: HANDOVER.md:36 ('packages/proteins/main.js (hand-written)'), :58 and :508; README.txt:93 and :1088 ('airports/ and proteins/ are hand-written: main.js is their source'); README.md:235 and :438; NOTICE.md:36 (the data's source is now packages/proteins/src/sets/model.js); docs/agents/layout.md:346 ('the two hand-written stories ... airports/, proteins/'; no entry for proteins/src/); docs/packages-migration.md:17 ('The three hand-written stories') and the 'Today.' paragraph at about line 122 ('The three are wrapped, not rewritten ... each main.js is its old hand-written file'); docs/setup-and-release.md:256; tools/narration.mjs:112 and tools/pace.mjs:13 (user-facing text saying where airports, proteins and spatial narration lives); tools/packages/SPEC.md:214; tools/engine/SPEC.md:10 (says the hand-written ones, 'airports, proteins, cell map', cannot be arranged); tools/bench/SPEC.md:329, 803 and 2147 (lists proteins among stories without the bench hooks; now untrue, since built stories have them); docs/agents/shell.md:229, 839, 2212, 2352; docs/agents/stories.md:197-198 and 1385 and 1507 ('the three hand-written stories carry copies ...'); docs/agents/shared-rooms.md:2601 (proteins grouped with airports; fine for state shape, but check wording).
- Second reader: Statements that are now false remain in the new tree. docs/agents/layout.md:346 calls proteins/ one of 'the two hand-written stories' and has no entry for proteins/src. tools/engine/SPEC.md:10 says the hand-written ones, including proteins, cannot be arranged. README.txt:93 and :1088 name main.js as proteins' source. NOTICE.md:36 names packages/proteins/main.js as the data's source, which is now src/sets/model.js. tools/narration.mjs:112 says the same in a user-facing message. This is the same class of fault the spatial review found (5).
- Fix: Edit those lines (layout.md, tools/engine/SPEC.md, README.txt, NOTICE.md, tools/narration.mjs and pace.mjs messages, HANDOVER.md and the packages-migration 'Today' text) to say proteins is built from packages/proteins/src/, with the data in src/sets/model.js. Leave historical v187 wording as it is.

## airports rebuilt on the shared engine (commit 4e7281d)

### Area: lost

#### Picking an airport in explore mode flies to the wrong distance (orbit.cur[2] units not converted)

- Confirmed, medium; packages/airports/src/engine/e4_explore.js:178
- Finding: selectAirport keeps the old line `flyTo(lat, lon, Math.min(Math.max(orbit.cur[2], 1.6), 2.6))`. In the old story orbit.cur[2] was the height above the surface; now it is the distance from the globe's middle (1 + height; toView/fromView add and subtract 1), while flyTo's third argument is still a height (toView adds 1). Examples: a view at height 1.8 (cur[2] 2.8) used to stay at 1.8 and now flies out to 2.6. A view at height 1.0 (cur[2] 2.0) used to fly out to 1.6 and now goes to 2.0. A view at height 0.5 now gets 1.6 only by luck. The zoom-limit helpers orbitZoom, xrZoom and the drag factor were converted. This line was not.
- Second reader: New e4_explore.js:178 still reads flyTo(lat, lon, Math.min(Math.max(orbit.cur[2],1.6),2.6)), identical to old main.js:1379. In the old story cur[2] and flyTo's third argument were the same unit. In the new story flyTo (e4_explore.js:425) passes dist through toView, which adds 1 (e3_story.js:267), while orbit.cur[2] is 1+height (orbitZoom at line 440 and fromView at line 268 both treat it that way). So a pick from height 1.8 flies out to 2.6, and from height 1.0 it goes to 2.0 instead of 1.6. This hits every pick from the search box, the lists and the map.
- Fix: In e4_explore.js:178 use Math.min(Math.max(orbit.cur[2] - 1, 1.6), 2.6), then rebuild. Grep the engine files for any other raw orbit.cur[2] passed to flyTo.

#### Per-frame garbage from label positions, in a headset too

- Confirmed, low; packages/airports/src/engine/e3_story.js:284
- Finding: Every visible label allocates new arrays each frame. `at: () => GL.sets.globe.top(...)` (line 280, and e4_explore.js:395 for the extra labels) returns a fresh [x, y, z] on each call. It is called twice per label per frame: once through labelShows -> anchorOf (e3_story.js:284), and once more in labelPos. placeLabelXR (e5_xr.js:18) calls labelShows for every label on every headset frame. placeLabels also pushes new `vis` and `_placed` arrays each frame (lines 316 and 326). The old placeLabel kept scratch vectors. AGENTS.md's frame-time rules list garbage as a measured fault in a headset.
- Second reader: sets/globe.js:96-99 top() returns a new [x,y,z] array on every call. Story labels use at: () => GL.sets.globe.top(...) (e3_story.js:280), and labelShows (e3_story.js:284) calls it again through anchorOf. The label code therefore allocates new arrays per visible label per frame, and more than once, in a headset as well as on a page. The old code kept scratch vectors.
- Fix: Make top(i, h, lift, out) fill a preallocated array or Vector3 per label (cache it on the label in e3_story.js and e4_explore.js) and compute it once per label per frame. Do the same for the vis and _placed arrays.

#### Stale text: airports/spatial still named as hand-written stories whose main.js is the source

- Confirmed, low; tools/narration.mjs:112
- Finding: The generated docs/narration.md text says to change NARRATION_SYNC "in packages/<key>/main.js for the airports, proteins and spatial stories". Airports now has NARRATION_SYNC in src/engine/e3_story.js, and main.js is generated, so a hand edit there is overwritten by the next build. The same stale wording is in: packages/pass/src/sets/globe.js:1, packages/pass/src/engine/e1_head.js:5, packages/pass/src/props.json (lines 283, 566 and 597: "cut out of packages/airports/main.js at build" / "globe cut out unchanged"), packages/exposome/src/sets/globe.js:2, and the header comments in packages/lbi/src/data/extract_airports.mjs. That extractor still works, because main.js still holds `const NET_B64="..."`, but its comments name the old source.
- Second reader: tools/narration.mjs:112 still says to change NARRATION_SYNC in packages/<key>/main.js for the airports, proteins and spatial stories. Airports' NARRATION_SYNC now lives in src/engine/e3_story.js, and main.js is generated, so a hand edit there is lost at the next build. tools/pace.mjs:13 carries the same wording. No script reads the airports tables from main.js (narrate.mjs refuses airports because it has a human recording), so the effect is on the docs and comments only.
- Fix: Reword the airports entries in tools/narration.mjs:112 and tools/pace.mjs:13 to name packages/airports/src/engine/e3_story.js, regenerate docs/narration.md, and update the pass and exposome globe comments to name sets/model.js.

### Area: rules

#### A pick flies to the wrong distance: selectAirport reads orbit.cur[2] as height above the surface

- Confirmed, medium; packages/airports/src/engine/e4_explore.js:178
- Finding: The old story clamped the camera's height above the surface (old orbit.cur[2], old main.js line 1379) to 1.6..2.6 and passed it to flyTo. In the rebuilt story orbit.cur[2] is 1 + height (the distance from the middle: toView adds 1, flyTo adds 1 again), but the call is unchanged: flyTo(lat, lon, Math.min(Math.max(orbit.cur[2], 1.6), 2.6)). The target is therefore 1 unit too far out for every start below 3.6 above the surface. Examples: a camera 1.0 above flew to 1.6 above in the old story and now flies to 2.0 above; 2.0 above flew to 2.0 and now flies to 2.6. Zoomed-in picks (page, headset keyboard, headset ray press, a room's apply of sel) no longer keep the zoom. Fix: clamp(orbit.cur[2] - 1, 1.6, 2.6). This is the same class of fault as proteins' pick. The other uses of cur[2] in this story are correct: orbitZoom, the drag step, xrZoom and flyTo's own +1.
- Second reader: e4_explore.js:178 still calls flyTo(..., clamp(orbit.cur[2],1.6,2.6)); old main.js:1379 was identical but there cur[2] was height. New toView (e3_story.js:267) adds 1 to the height, so cur[2] is 1+height and flyTo adds 1 again; every pick flies 1 unit too far out when below 3.6 above the surface.
- Fix: In e4_explore.js selectAirport use Math.min(Math.max(orbit.cur[2] - 1, 1.6), 2.6).

#### Headset thumbstick zoom now ranges 1.9..40 from the middle and goes into the shared view; the old story kept 0.9..5 above the surface

- Confirmed, medium; packages/airports/src/engine/e5_xr.js:35
- Finding: Only xrMinD (1.9) and xrZoom (0.9..5 above the surface) were adapted. The engine's xrPoint (tools/engine/e5_xr.js:949) clamps the stick's zoom to xrMinD()..40 on the distance from the middle, and the story defines no maximum. The old story stopped at 5 above the surface (old main.js line 2247). A stick held out zooms the globe away to 39 above the surface (0.04 m in the room). collabView then publishes that distance (collabView, e4_explore.js:339). The old shared view ranged from 0.35 or 0.9 up to 5 above the surface, so the value range of the shared view has widened without a FORMAT change, and a page that receives it (collabSetView, no clamp) sits far outside its own 0.35..5 zoom range. The footer's Zoom buttons then snap from 40 back to 6 in one press. The builder counts the stick as the engine's; the unlimited range is the part that is worse than that.
- Second reader: Engine tools/engine/e5_xr.js:949 clamps the stick zoom to xrMinD()..40; the story's e5_xr.js:35 only defines xrMinD=1.9 and no maximum. Old main.js:2247 stopped at 5 above the surface. collabView publishes this height and collabSetView (e4_explore.js:345) does not clamp, so a room can carry values far outside the page's 0.35..5 range and the footer Zoom buttons snap back in one press. The unbounded range is worse than the builder's note about engine stick zoom.
- Fix: Cap the stick zoom at 1+5 (e.g. an xrMaxD used by the engine's xrPoint, or clamp orbit.cur[2] to xrMinD()..6 in the story's frame) and clamp collabSetView's dist to 0.35..5.

#### A shared view from a page (down to 0.35 above) is placed in a headset with no clearance from the head

- Confirmed, low; packages/airports/src/engine/e4_explore.js:345
- Finding: The old headset placing kept the globe's middle at R/size + 0.62 m, so its surface stayed at least 0.62 m from the origin at any zoom, and capped R at 0.72. The engine's xrPlace puts the middle at a fixed 1.2 m and takes R0 = 0.36*(3.6/d)^0.85 with d = v[2] and no cap, because the globe is not a keepClear set (xrCap is the identity). The headset's own zoom stops at d = 1.9 (R 0.62, surface 0.58 m from the origin). collabSetView accepts any distance the room sends, including a page's 0.35 above the surface, i.e. d = 1.35. That gives R about 0.83 and a surface about 0.37 m from the origin, only just over the 0.35 m rule. A view sent with dist below 1.35 (nothing here clamps it) puts the head inside or against the globe, and the hands' resize multiplies it again.
- Second reader: collabSetView (e4_explore.js:345-351) accepts any finite dist with no clamp; the story's xrMinD is 1.9 but a page can send d=1.35, and the engine's xrPlace puts the middle at a fixed 1.2 m with R growing as d shrinks, bringing the surface to about 0.37 m from the head; below 1.35 it enters the 0.35 m limit. The old story kept the surface at least 0.62 m away.
- Fix: In collabSetView clamp dist to at least xrMinD()-1 when presenting in a headset (or define xrCap).

#### Per-frame garbage: each label allocates two arrays, in placeLabels and in placeLabelXR

- Confirmed, low; packages/airports/src/engine/e3_story.js:284
- Finding: labelShows calls anchorOf(L.set, L.at), and L.at is () => GL.sets.globe.top(...), which returns a new 3-element array. labelPos then calls the same function again, so every visible label allocates two arrays per frame on a page (e3_story.js:295 and 298) and in a headset (e5_xr.js:18 and 21, at 120 Hz). The camera conversion adds more per frame: camAt, toView and the push in storyCam (e3_story.js:271) each allocate an array, and placeLabels allocates one more array per visible label for vis and _placed. The stories.md rule on garbage in a headset is the reason to avoid this; the headset measure (8.43 against 8.40 ms) shows no harm yet.
- Second reader: The label anchor function L.at returns a new array and is called twice per visible label per frame (labelShows then labelPos; e3_story.js:284-298, e5_xr.js:18-21), plus toView/camAt allocations per frame in storyCam. The headset mean is unchanged at 8.43 ms, so reach is small.
- Fix: Let the globe set's top() write into a reused out vector, or cache the label point once per frame and share it between the fade and the position.

#### Texts elsewhere still say the globe is cut out of the airports story's main.js

- Confirmed, low; packages/pass/src/sets/globe.js:1
- Finding: Stale after the commit: packages/pass/src/sets/globe.js:1 and packages/pass/src/engine/e1_head.js:5 (and the two built files) say the globe is cut out of packages/airports/main.js; packages/pass/src/props.json lines 283, 566 and 597 say the same (the catalogue, so docs/props.md too); packages/exposome/src/sets/globe.js:2 says the globe comes from packages/airports/main.js by c-cut.mjs, but c-cut.mjs now reads src/sets/model.js; tools/narration.mjs:112 still tells people to edit the NARRATION_SYNC table in packages/<key>/main.js for the airports (and spatial) story. Their sources are now packages/airports/src/engine/e3_story.js and sets/model.js.
- Second reader: packages/pass/src/sets/globe.js:1 and packages/exposome/src/sets/globe.js:2 still name packages/airports/main.js (exposome's c-cut.mjs now reads src/sets/model.js); tools/narration.mjs:112 still says to edit packages/<key>/main.js for the airports story, although its sources are now src/engine/e3_story.js and src/sets/model.js.
- Fix: Reword those comments and the narration.mjs line to name airports' src/sets/model.js and e3_story.js; rebuild pass and exposome and regenerate docs/props.md and docs/narration.md.

### Area: frame

#### Label positions are new arrays, built twice per label every frame (headset and screen)

- Confirmed, low; packages/airports/src/engine/e3_story.js:280
- Finding: Each label's `at` is `() => GL.sets.globe.top(i, h, 0.004)`, and `top()` in sets/globe.js returns a new `[x,y,z]` array. In a headset `placeLabelXR` (e5_xr.js:18 and :21) calls it twice per visible label, once through `labelShows`/`anchorOf` and once through `labelPos`. On a screen `placeLabels` does the same (e3_story.js:284 and :295/:298). The old `placeLabelXR` and `placeLabel` read `NET.P` inline and allocated nothing. This is the 'label positions returned as new arrays' pattern. Cost: about 2 small arrays per visible label per frame, roughly 20 labels in explore (8 pillar tops, the path's ends, the pick), so about 40 arrays per frame at 120 Hz, which is minor GC pressure. Screen mode adds `vis.push([L,x,y])`, `_placed.push([...])` and an `_placed.find` closure per label per overlap pass. Fix: give `top` an optional out-array (or a scratch vector) and have `labelShows` and `labelPos` share one result per frame.
- Second reader: Confirmed. sets/globe.js:96 `top` returns a new [x,y,z] array. e3_story.js:280 sets `at` to call it. `labelShows` and `labelPos` (e3_story.js:284 and :298, e5_xr.js:18 and :21) each go through `anchorOf(L.set, L.at)`, so every visible label gets two arrays a frame. The shared engine's own labelPos (tools/engine/e3_story.js:161-165) also takes arrays from `at`, so the pattern is the engine's, and the doubling is the only part airports adds. At about 20 labels this is around 40 small arrays a frame, which is minor.
- Fix: In sets/globe.js give `top(i, h, lift, out)` an optional out-array and pass a scratch array from `label()` in e3_story.js. Alternatively cache the last result per label for the frame, so `labelShows` and `labelPos` share one.

#### The story camera is built through two extra arrays every frame (headset and screen)

- Not confirmed, low; packages/airports/src/engine/e3_story.js:271
- Finding: `storyCam(t)` now runs `camAt` (which allocates, as the old one did), then `toView(c)`, a new 6-element array, then `v.push(...)` to 14 elements. It runs once a frame in story mode (e7_app.js:351, and the headset's `xrPlace(storyCam(ts), dt)`). The old frame called `applyCamera(storyCam(ts))` on the 5-element array alone. In explore, `fromView` and `collabView` allocate only on use. Cost: one extra 14-element array per story frame, about 120 B. It is real garbage, but small. `cameraPose` in e2_scene.js still allocates about 8 `Vector3` per screen frame, as the old file did (inherited).
- Second reader: `storyCam` (e3_story.js:271) adds one 6-element array and a push to 14 elements per story frame, about 120 B. The old code also allocated in camAt, and the shared engine's cameraPose allocates more. This is too small to act on and is not a rule break.
- Fix: Keep one reusable 14-element view array and have `storyCam` fill it in place.

#### Screen frames now read the panel's and bar's rectangles that the old frame never read

- Not confirmed, low; packages/airports/src/engine/e3_story.js:183
- Finding: The engine's `placeLabels` calls `labelRead()` (e7_app.js:347), which runs `getBoundingClientRect` on `#panel` and `#bar` once per page frame. It also keeps labels beside the panel and runs an overlap pass, `_placed.find` per label. The old `placeLabel` only wrote `opacity` and `transform`, with no layout reads. This is screen only, not a headset cost: one forced layout a frame, directly after the panel's style writes in `updateStoryDOM`, which can add a layout flush on phones. The builder's known list covers the visible label differences, but not this cost. Everything else I checked against the 'Frame time in a headset' rules is as cheap as the old file or cheaper, or inherited. That covers the panel signatures (`sigMain` and `sigFoot` match the old ones, with the flights and percent counters, the title arc and the foot's `\u0001` second kept in the right place), the tip's 100 ms, `pickMemo`, the `look()` draw hook (it reads `cam.matrixWorld` and calls `rig.getWorldQuaternion`, which is not the camera), the build steps (one `buildScene` step plus `warm`, `prime` in `sceneJoin`, as before) and the `hlScale` rebuild at session start (as `rebuildHighlights` before).
- Second reader: The reads belong to the shared engine's design. tools/engine/e3_story.js:175-180 `labelRead` is documented there (v224): it runs at the start of the page's frame, before any write, so it finds the layout done and forces none. In airports `placeLabels` reads them only if `LRECT.f !== window.__frames`, which is the engine's own guard. It is screen-only, the same in every other engine story, and not a headset cost. It is not a defect of this commit.
- Fix: Read the rects only when the window or panel size changed, or accept it and note it.

### Area: build

#### Places outside the commit still call airports hand-written or name packages/airports/main.js as a source

- Confirmed, low; HANDOVER.md:35
- Finding: The checks I ran came out green: airports build --check, scan --check, engine/all --check, toc --check, lowpoly --check, test-globe.mjs (all passed), and node --check on main.js. lbi's extract_airports.mjs still decodes NET_B64 from the built main.js. sets/model.js equals old main.js lines 5-8, 56-758 and 1222-1239 with nothing changed inside; the only differences are the narration/CH block and the camera/frame/search-UI stretch, which are not model code. pass and exposome main.js differ from the old ones only in comment lines. The relay's --build finds the airports sources through pass's `packages/airports/src/` string. The stale statements outside the commit are: HANDOVER.md:35 ('`packages/airports/main.js` (hand-written)'), HANDOVER.md:49, 53 and 58 (pass and exposome 'cut out of packages/airports/main.js'; 'airports, proteins and spatial are hand-written'), HANDOVER.md:447; README.txt:2 (names main.js as the story's file); tools/narration.mjs:112 (a generated-doc text that says to edit NARRATION_SYNC 'in packages/<key>/main.js for the airports, proteins and spatial stories'; airports' table is now in src/engine/e3_story.js, so docs/narration.md carries the same stale sentence); docs/agents/shell.md:377 ('packages/airports/main.js has one [NARRATION_ENDS]'); docs/agents/stories.md:52 and docs/agents/packages.md:246 (present-tense 'hand-written stories' wrapping, partly history); tools/packages/move.mjs:24 and 51, tools/engine/SPEC.md:10 and tools/smoke.mjs:13919 ('a hand-written one (airports)'); docs/props.md:79, 87, 1923-1927 and packages/pass/src/props.json:283, 566, 597 (pass globe 'cut out of packages/airports/main.js'; props.md is generated from the props files); packages/pass/src/e1_head.js:5, README.md:6, SPEC.md:12 and 25, and sets/globe.js:1 and globe.md:4 (the 'cut out of main.js by markers' mechanism, which no longer exists); packages/exposome/src/SPEC.md:425-430 and sets/globe.js:2 ('packages/airports/main.js by src/c-cut.mjs'); packages/robots/src/SPEC.md:302 and packages/tutorial/src/SPEC.md:805 and 847 (airports 'by hand'); relay/docs/operations.md:1205 (pass cuts from packages/airports/main.js); docs/data-and-permissions.md:36 (credit line 'in packages/airports/main.js'; the credit is now in src/sets/model.js and the built main.js). Also docs/agents/stories.md says to 'build airports and spatial first, then pass', but pass reads model.js, not main.js, so the order is not needed.
- Second reader: Confirmed in the new tree. HANDOVER.md:35 still reads '`packages/airports/main.js` (hand-written)'. HANDOVER.md:49 and 53 still say pass and exposome cut their globe out of `packages/airports/main.js` at build time, but they now paste src/sets/model.js. tools/narration.mjs:112 still tells people to edit NARRATION_SYNC 'in packages/<key>/main.js for the airports, proteins and spatial stories', and airports' table is now in src/engine/e3_story.js. docs/agents/shell.md:377 and docs/data-and-permissions.md:36 name main.js for the narration-ends and the credit line. README.txt:2 and data-and-permissions.md were touched by the commit (it appears in the commit's stat) yet still carry the stale wording. packages/exposome/src/SPEC.md:425-430 and relay/docs/operations.md:1205 still describe cutting from airports' main.js. A part of this is the same defect as spatial's finding (4): the generated narration text points at the wrong source. I did not re-check every line the first reviewer listed (props.md, robots/tutorial SPECs, move.mjs), but the ones I read all match. The stale lines are only documentation and generator text with no effect at run time, so the severity stays low. The pass src/e1_head.js path the first reviewer named does not exist under that name in the new tree.
- Fix: Edit the sources, not built files: update the HANDOVER.md, README.txt, shell.md, data-and-permissions.md, exposome SPEC and operations.md lines to say 'built' and to name packages/airports/src/sets/model.js (or src/engine/e3_story.js for the narration table). Change the sentence in tools/narration.mjs:112, then run `node tools/narration.mjs` to regenerate docs/narration.md. Fix pass's props.json and regenerate docs/props.md.

### Area: clock

#### test-globe.mjs does not prove the timing tables against the old file

- Confirmed, low; packages/airports/src/test-globe.mjs:43
- Finding: The task text says the old story's mapping was the identity. It was not. The old main.js has the same 38-pair NARRATION_SYNC with storyT/narrT, and the new engine keeps it unchanged. I extracted NARRATION_SYNC, CH and NARRATION_ENDS from both built main.js files and compared them with a script (/tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/review-airports/cmp.mjs). All three tables are identical. A diff of buildStory shows no change to any cue, label time, `data-say` line or camera waypoint except the renamed params (node_reveal -> globe_nodes and so on). The narration mp3 is untouched (the diff --stat for packages/airports/audio is empty), and the storyT, narrT and T_END parts in tools/engine/e3_story.js are character for character the old functions. The test is still weaker than its header says. OLD is a table of numbers typed into the test, not read from the old file or git. Only the ten chapter boundaries are compared. The 38 pairs are checked by count plus the last pair, so a changed middle pair, which would move labels and cues inside a chapter, passes. NARRATION_ENDS is checked for 2 of 8 entries. It proves the chapters against itself plus a hand-copied snapshot.
- Second reader: test-globe.mjs lines 43-56: OLD is a typed table of 10 chapter boundaries; NARRATION_SYNC is checked only by length 38 and the last pair (line 55), NARRATION_ENDS only for 2 of 8 entries (line 56). A changed middle pair would pass. The tables themselves are identical to the old file per the first reviewer, so this is only a weak test.
- Fix: In src/test-globe.mjs pin the full old NARRATION_SYNC and NARRATION_ENDS as literals (or a hash) and compare every pair and entry.

#### Story labels allocate and re-evaluate storyT per label per frame (chapter 4 cost)

- Not confirmed, low; packages/airports/src/engine/e3_story.js:269
- Finding: Each story label's `at` is `() => GL.sets.globe.top(i, h, 0.004)`, which returns a new array on every call. In the page path `labelShows` calls it through `anchorOf` and `labelPos` calls it again, so there are two arrays per visible label per frame. `placeLabels` also builds `vis`, `[L,x,y]` tuples, `_placed` tuples and a `.find` closure per label each frame. In a headset, e5_xr.js (tools/engine) calls `fadeVal(storyT(APP.t),...)` for every story label each frame, which is a linear walk of the 38-pair table per label, although `ts` is already known. The old placeLabel and placeLabelXR used none of this. Chapter 4 (degree) is the chapter with the most simultaneously visible pillar labels: AMS, FRA, CDG, IST, LHR, ATL and ORD, 'deg' class. That fits the measured 8.83 ms against 8.42 ms. It is plausible but not measured: the real cause could be the extra probe draw or the shader's `uSetA` multiply.
- Second reader: globe.js:96 `top` does return an array, and e5_xr.js:649 calls storyT per label per frame, but this code is the shared engine's (tools/engine/e3_story.js anchorOf, e5_xr.js), the same for every built story including spatial. The link to the 8.83 vs 8.42 ms chapter 4 figure is unmeasured and the builder lists a second run as pending; the first reviewer admits it is only plausible. Not a confirmed defect.
- Fix: If the pending headset run still shows chapter 4 slower, make `top` write into a reused vector in sets/globe.js; otherwise nothing.

#### Docs say the recording's clock is the story's, but the mapping is piecewise

- Confirmed, low; packages/airports/src/engine/e7_app.js:4
- Finding: e7_app.js and the README say the human recording's clock is the story's clock. In fact APP.t is recording time. `storyT` maps it piecewise-linearly through 38 pairs (the story is stretched by up to about 1.6x between pairs), and `narrT` is the inverse. The code is right, the same as the old one. Only the comment misleads, and a later editor could drop NARRATION_SYNC thinking it is an identity. A stray line, `// recording time -> original story time`, also sits in e3_story.js above the NARRATION_ENDS comment, with no function after it.
- Second reader: e7_app.js line 3 says 'its clock is the story's' while NARRATION_SYNC (e3_story.js lines ~15-16) is a 38-pair piecewise map from recording time to story time. A stray comment line '// recording time -> original story time' sits at e3_story.js:18 above the NARRATION_ENDS comment with no code after it. Misleading comment only; behaviour is correct.
- Fix: Reword the e7_app.js header and the README to say the clock is recording time, mapped to story time by NARRATION_SYNC; delete the stray line at e3_story.js:18.

#### audioInit now does nothing when the package index lacks the narration entry

- Not confirmed, low; packages/airports/src/engine/e7_app.js:10
- Finding: The old story always created AUD with the pkgUrl of audio/narration.mp3, whatever the index said. The new one returns early unless `hasNarration()` finds `files['audio/narration.mp3']` in `pkgMeta()` (HOST.packages or HOST.meta), and `arrVoice()` is also '' in that case. With the current packages/index.json the entry is present (5f4b1b8b4f230902), so nothing is lost today. If the index is stale or missing, or the story is loaded where `pkgMeta` is empty, the recording never plays. The player does not retry the URL, the 404 case that the old code handled in the shell, and the story runs silently. This is the same as spatial, so it is deliberate for the engine.
- Second reader: e7_app.js:10-12 returns early unless hasNarration() or an arrangement URL; this is the shared engine's rule, the same as in spatial, and the current packages/index.json lists audio/narration.mp3. No lost behaviour today and the reviewer itself says it is deliberate.
- Fix: None.

#### Tool text still names airports' main.js as the place of the timing table

- Confirmed, low; tools/narration.mjs:111
- Finding: The code follows the new layout: tools/pace.mjs and tools/voice/narrate.mjs `srcOf` prefer `src/engine/e3_story.js`, and narrate.mjs refuses airports. But tools/narration.mjs lines 110-112 (printed into docs/narration.md) and tools/pace.mjs lines 12-13 still say that NARRATION_SYNC lives in `packages/<key>/main.js` for the airports, proteins and spatial stories. airports and spatial are built now, so the printed instruction and the generated docs/narration.md paragraph are wrong for them.
- Second reader: tools/narration.mjs lines 110-112 (printed into docs/narration.md) still say '`packages/<key>/main.js` for the airports, proteins and spatial stories', and tools/pace.mjs lines 12-13 still say 'stories/<story>.js for the airports, proteins and spatial stories'. Airports and spatial are built now, so these instructions are wrong for them (a doc claim the code does not bear out; AGENTS.md item 7 'texts elsewhere still said hand-written').
- Fix: In tools/narration.mjs and tools/pace.mjs name only proteins as hand-written (airports and spatial use packages/<key>/src/engine/e3_story.js), then run node tools/narration.mjs to regenerate docs/narration.md.

### Area: readers

#### Generated narration doc and tool comments still say airports' table is in main.js

- Confirmed, low; tools/narration.mjs:112
- Finding: This text is written into docs/narration.md (line 12). It says the airports' NARRATION_SYNC is edited in `packages/<key>/main.js`. Airports now has `packages/airports/src/engine/e3_story.js`, and `tools/stories.mjs` gives it a `src`, so `tools/pace.mjs` and `tools/voice/narrate.mjs` read their table from there and no tool uses main.js. Following the text edits a built file, and the next build overwrites the edit. The same stale 'hand-written' wording is in comments in tools/pace.mjs:13, tools/stories.mjs:11-12, tools/smoke.mjs:13919, :14295, :13957 and :15731, tools/packages/move.mjs:24 and :51, and bench.js:1553.
- Second reader: tools/narration.mjs:111-112 still says NARRATION_SYNC is edited in `packages/<key>/main.js` for the airports, proteins and spatial stories. That text goes into docs/narration.md. Airports is now built, so its table is in src/engine/e3_story.js and an edit to main.js is overwritten by the next build. The tools themselves read the right place (tools/stories.mjs:36 maps the story to its src). Only the wording is wrong.
- Fix: In tools/narration.mjs, name `packages/<key>/src/engine/e3_story.js` for airports and spatial too. Leave only proteins as main.js. Run `node tools/narration.mjs` to regenerate docs/narration.md. Fix the 'hand-written' comments in tools/pace.mjs and tools/stories.mjs the same way.

#### Pass, exposome and relay texts still say the globe is cut out of packages/airports/main.js

- Confirmed, low; packages/pass/src/engine/e1_head.js:5
- Finding: The builds now read `packages/airports/src/sets/model.js`: pass takes it whole from `const NET_B64=` to the end, and the exposome cuts it by name in c-cut.mjs. Several other texts still name the old source or the old cut-by-sections method. Pass: engine/e1_head.js:5, sets/globe.js:1, sets/globe.md:4, README.md:6, SPEC.md:12 and :25, and props.json:283, :566 and :597. Exposome: sets/globe.js:2 and SPEC.md:425 and :430. Relay: relay/docs/operations.md:1205. Others: docs/packages-migration.md:17 still presents airports as one of three hand-written stories, and packages/robots/src/SPEC.md:302 and packages/tutorial/src/SPEC.md:805 and :847 name airports' main.js as hand-written. SPEC.md:12 even says not to change packages/airports/main.js, which is now a built file, and the exposome SPEC says never to edit main.js, which is true but misleading.
- Second reader: packages/pass/src/engine/e1_head.js:5 says the globe is 'taken unchanged from packages/airports/main.js ... when this file is built'. packages/pass/src/sets/globe.js:1 says it is 'cut out of that story at build time'. packages/pass/src/SPEC.md:12 says not to change packages/airports/main.js. SPEC.md:25 says build.mjs reads packages/airports/main.js and cuts whole sections. All four are outdated, because the build now pastes sets/model.js. docs/packages-migration.md:17 still lists airports as a hand-written story. Docs only, no behaviour is affected. The builds' --check passes.
- Fix: Reword these texts to name packages/airports/src/sets/model.js as the source the pass and exposome builds paste. Fix the migration doc's list. If props.json feeds docs/props.md, regenerate that too.

#### version.json is out of date in the checked tree

- Not confirmed, low; version.json
- Finding: `node tools/release.mjs --check` in the new tree reports 'version.json is out of date: run node tools/release.mjs'. This is the known stale item (6), reported only for completeness. Everything else in my area is current. Pass, exposome, airports, lowpoly and scan `--check` all pass. Pass's and the exposome's main.js differ from the parent only in generated comment lines, 4 lines in total. test-globe.mjs and check.mjs for airports pass.
- Second reader: This is item (6) of the brief, already known and regenerated since. `node tools/release.mjs` is already planned before the push. Nothing for a fix round to do.
- Fix: Run `node tools/release.mjs` before the push, as already planned.

## The integrator's own changes in networks-v264 (engine options, unit and clamp fixes, tools)

### Area: engine (no findings)

### Area: stories

#### Airports: entering explore mid-tilt turns the globe in a headset and drops the tilt

- Confirmed, medium; packages/airports/src/engine/e7_app.js:43
- Finding: This is a real bug in the headset hand-over, but it only shows when Explore is pressed during a tilted chapter. The tilted chapters are hubs, paths and communities, with tilt 20 to 30 degrees. Pressing Explore at the end of the story is not affected, because the last waypoint has tilt 0.

In story mode `storyCam` turns the view to the camera's own direction when the tilt is non-zero. `xrPlace` then places the globe from `v[0]` and `v[1]` alone, so the globe faces that direction.

`enterExplore` sets `orbit.cur = toView(c).concat([c[3], c[4]])`. `toView` uses lat and lon, not the camera direction, and the tilt is only in `cur[6]` and `cur[7]`. `xrPlace(orbit.cur)` ignores `cur[6]` and `cur[7]`.

On entering explore in a headset the globe therefore snaps by about the tilt angle. The tilt is also missing from the headset's explore picture until a flyTo eases it out. On a page nothing changes, because `EXV` and `applyCamera` do use `cur[6]` and `cur[7]`.

The hand-written story did not do this. `xrPlaceGlobe` called `cameraPose` with tilt and heading in both modes (old main.js 1718 to 1732). I did not run it on a device.

I checked that `storyCam` itself is numerically identical to 5248889. A vm comparison over 276 sample times gave a maximum difference of 0 and the same array length.
- Second reader: packages/airports/src/engine/e7_app.js:43 sets `orbit.cur = toView(c).concat([c[3], c[4]])`. toView (e3_story.js, toView) gives az = lon+90 and el = lat. In story mode `storyCam` (e3_story.js:280-288) replaces v[0] and v[1] with the camera's own direction whenever c[3] or c[4] is non-zero. The hubs, paths and betweenness waypoints have tilt 20 to 45 (e3_story.js:220-222 and the betweenness pushes). The headset's `xrPlace` (tools/engine/e5_xr.js:35-57) reads v[0] to v[2] only and never cur[6] or cur[7]. So pressing Explore in a headset during a tilted chapter turns the globe by about the tilt angle, for example 42 degrees in the hubs chapter. The tilt then stays out of the headset picture for the whole explore session, since only the page's EXV and applyCamera read cur[6] and cur[7]. The old story's `xrPlaceGlobe` (old main.js 1718-1732) used p[3] and p[4] in both modes, so the old story had no snap. The page is unaffected. Untested on a device.
- Fix: In packages/airports/src/engine/e7_app.js `enterExplore`, when c[3] or c[4] is non-zero, copy v[0] and v[1] from `storyCam(storyT(this.t))` into orbit.cur[0] and orbit.cur[1] (copy the values; storyCam returns a kept array), and keep c[3] and c[4] in cur[6] and cur[7] for the page.

#### Headset thumbstick spin and zoom no longer scale with the zoom as the old stories' did

- Not confirmed, low; tools/engine/e5_xr.js:955
- Finding: The old airports, proteins and spatial stories turned with the thumbstick by `ax*dt*60*(h+0.35)/3.4`, where h is the height above the surface. That made the turn slower when zoomed in. They zoomed by multiplying the height: `h*exp(ay*dt*1.5)`.

The engine's `xrPoint` turns at a constant `ax*dt*60`. It multiplies the distance from the middle (h+1) for zoom, not h.

At h=0.9 the spin is now about 2.7 times faster than before. Zoom in height terms is about 2 times faster at h=0.9, and its speed per unit height differs everywhere else too.

The v264 change gave the three stories XR_MAX_D, XR_MIN_PLACE and XR_DRAG_LAT to match the old limits and drag. This feel part was not ported or opted in. It is a headset feel change only, and I did not test it on a device.
- Second reader: The change is real. The old code spun by `ax*dt*60*(cur[2]+0.35)/3.4` and zoomed on the height (old airports main.js 2247-2248). The engine's xrPoint (tools/engine/e5_xr.js:955-956) spins at a fixed ax*dt*60 and zooms on the distance from the middle. But the airports README already records it as a deliberate deviation: packages/airports/src/README.md lines 56-59 say the spin is fixed and the zoom multiplies the distance, so it is slower close to the surface. Proteins and spatial have the same paragraph. The limits do match the old ones, since each story's `xrMinD = () => 1.9` (e5_xr.js:13-14) and XR_MAX_D = 6 equal the old 0.9 to 5 above the surface. So it is a documented, accepted feel difference that was reviewed earlier, not a hidden regression. If the owner wants the old feel, it needs an opt-in hook. That is a preference, not a defect to fix now.
- Fix: Add an opt-in (for example an XR_SPIN_K hook, or reuse XR_DRAG_LAT's neighbourhood) that scales `ax` by `(orbit.cur[2] - 1 + 0.35) / 3.4` and zooms on `cur[2] - 1`. Otherwise record the change in the release note as intended.

#### Reviewer side effect: three git-ignored files written into the worktree

- Not confirmed, low; packages/lbi/src/data/airports.json
- Finding: This is not a code defect. While testing extract_airports.mjs I ran it without arguments. It wrote airports.json, airports_compact.txt and airports_decoder.js into packages/lbi/src/data/ of /home/user/airportnetworks/.claude/worktrees/fix-v264. `git status` shows nothing, so they are git-ignored, but I was not supposed to write there. I did not delete them, because deletions are not allowed.

The extractors themselves are fine. extract_proteins output is byte-identical to the committed proteins.json, and to the output of the 192aa72 script run on the old main.js. extract_airports gives the same airports.json and airports_compact.txt as the old script on the old file. Its decoder file differs only in a comment. A missing NET_B64 or PPI/CH marker throws. The drug text markers only warn, as before.
- Second reader: This is not a defect in the release. The files are git-ignored artefacts of the first reviewer's own run of extract_airports.mjs and nothing in the tree reads them. No fix is needed.
- Fix: Leave the three ignored files or clear them by hand. Nothing in the tree depends on them.

### Area: shell

#### Take all stories: the 'could not start' fix covers a case that cannot happen, and the real no-worker case still sticks on Taking all

- Confirmed, low; (working copy) fix-v264/index.html:6408
- Finding: post() (line 6391) awaits `SW.ready` before it looks for a worker. `SW.ready` never rejects and resolves only once a worker is active, so `r.active` is always set when it resolves. The new `ok === false` branch (O.want=false, O.none=Date.now()) can therefore only run when `r.active` and `SW.controller` are both null, which should not happen. When no worker will ever exist (the 'load' registration at line 6345 rejected, or the browser refuses it), `SW.ready` stays pending. `take()` then stays in `await post()`, O.want stays true, and the headset row reads 'Taking all…' greyed with no way out. That is the stuck state the release note says is fixed. Also, the 15 s re-ask at line 6420 (`take()` with no argument) now sets O.want=false if one re-ask fails while O.msg.state is still 'run'. After that the interval's `O.want` guard stops all retries, and the row stays on a greyed 'Taking all: n%' for good. Before v264 O.want stayed true and the re-ask kept trying.
- Second reader: index.html 6391-6397: post() awaits `SW.ready.catch(()=>null)`. SW.ready resolves only when a registration has an active worker, so `r.active` is always set when it resolves. The new `ok === false` branch (6408-6410, O.want=false, O.none=Date.now()) is therefore effectively dead. When the 'load' registration (6345) is rejected, SW.ready stays pending, take() stays in `await post()`, O.want stays true, and shared.js takeRow (5297) shows a greyed 'Taking all…' with fn null. post() is identical in 192aa72, so the stuck state is not new, but the v264 whatsnew sentence says it is fixed. The second claim (a failed 15 s re-ask at 6420 sets O.want=false and stops retries) cannot happen either, since a worker exists after ready resolved; it is not a defect. Rare (https, registration refused) and not a regression, so low rather than medium.
- Fix: index.html: keep the register() promise and make its catch set a flag (or O.none); have post() race SW.ready against that rejection so it returns false. A plain timeout on SW.ready would mislabel a first visit whose worker is still installing. Otherwise drop the 'no longer stays stuck' sentence from whatsnew.json or mark it untested.

#### whatsnew test step names the wrong control for the new drag behaviour

- Confirmed, low; (working copy) fix-v264/whatsnew.json:16
- Finding: The test line says 'drag the globe or cell with the grip, also near its top and bottom: the surface should stay under the ray'. XR_DRAG_LAT changes only `dragGlobe`, the trigger press-and-drag (`selectstart` -> c.wantPress -> xrPressScene -> xrDrag, tools/engine/e5_xr.js lines 419, 481, 988). The grip is `squeezestart` -> xrGrab/carry, which never goes through the cos(latitude) division. A tester following the line with the grip exercises the carry and cannot see the change. The same sentence is copied into whatsnew/networks-v264.json. The untested list also says 'the grip' for the drag.
- Second reader: tools/engine/e5_xr.js 446-463: XR_DRAG_LAT acts only in dragGlobe, reached through the trigger (selectstart, xrPressScene 481, xrDrag 988). The grip is squeezestart -> xrGrab (421-422, 504), which never runs the cos(latitude) division. whatsnew.json line 16 says 'drag the globe or cell with the grip, also near its top and bottom', and the untested list says 'the grip'. A tester using the grip cannot see the change. The same text is in whatsnew/networks-v264.json.
- Fix: whatsnew.json (then node tools/release.mjs for whatsnew/networks-v264.json): reword to 'press the trigger on the globe or cell and drag, also near its top and bottom'; keep the grip as its own carry item.

#### Settings tab height: the tallest case is now about 1915 px (not 1885), the comments and the doc were not updated, and nothing measures it

- Confirmed, low; (working copy) fix-v264/shared.js:5544
- Finding: The extra reason line (`y += 30`, line 5547) shows when ta.fn && ta.why. That is Too little room, Offline: try again, Take again: n left, or the new could-not-start state. These states do not depend on room, AR or station, so the line can appear with the tallest case (a room, AR, at a station), which the code's own figure puts at 1885 of 1920 (comment at line 5537, OV.panel at line 3690, docs/agents/shared-rooms.md line 1372). 1885 + 30 = 1915, so it still fits, with 5 px to spare, and clipping would start only after about 22 px more (the Studio row's 14 px margin plus the bottom of its 60 px button). The 1885 is a hand estimate: summing the rows' maximum line counts gives more than 1920, and no test checks the height. The comments and the doc still say 1885, and the new line is not counted anywhere. A line that is a little longer than estimated would clip the Studio row's bottom. When the reason is the greyed `can()===false` note drawn in the button's place, `wrapText(..., 2)` also cuts the 55-character 'Take all stories: not here, it needs the app over HTTPS' with an ellipsis. A headset in VR is always on HTTPS, so that case should not occur there.
- Second reader: shared.js 5547 adds `y += 30` when ta.fn && ta.why. That state does not depend on room, AR or station, so it can coincide with the tallest case. The figure 1885 is still stated at shared.js 3690, 5537 and docs/agents/shared-rooms.md 1372. 1885 + 30 = 1915 of 1920, so it still fits but with 5 px spare, and the figure is a hand estimate. I could not show an actual clip; the stale figure and the missing measurement are the defect. The 'not here' cut-off needs no HTTPS and so cannot occur in a headset.
- Fix: Update the three mentions to about 1915 px, and make the sheet height depend on the measured y, or add a check of the tallest tab's y; at minimum correct the comments.

#### Smoke 'take all' block seeds only part of the test-page defaults

- Not confirmed, low; (working copy) fix-v264/tools/smoke.mjs:14685
- Finding: The block now runs a headset session in airports, but its page gets only the seeds that the wrapped `browser.newContext` sets (collabAutoWelcome, collabMenus=full, tutorialHold, runAuto, and the seat). It does not set `collabAutoAll=off` or `collabAskDefault=walk`, which AGENTS.md 'Testing' requires on every test page that runs a headset (the other blocks set them at lines 5364, 14563 and 18743). Without them the session starts with auto-all on. Two of the five required defaults are missing, so the menu the block reads can differ from the other headset blocks'.
- Second reader: tools/smoke.mjs 14686 uses the wrapped browser.newContext (line 139-141), which seeds collabAutoWelcome, collabMenus=full, tutorialHold and runAuto. collabAutoAll and collabAskDefault only affect shared rooms, and this block is not in a room (airports, no #s=). Other headset blocks (8053, 12442) also omit them. The Settings tab read by the block is the same, so nothing it checks changes.
- Fix: Add a `tp.addInitScript` that sets collabAutoAll='off' and collabAskDefault='walk' before the goto, as the block at line 14563 does.

#### Smoke 'take all' headset check can pass without the press showing Taking all

- Not confirmed, low; (working copy) fix-v264/tools/smoke.mjs:14707
- Finding: After the press the check accepts `after === null && want` (the Take all region is gone and O.want is set) or `'All stories here'`. `want` is set synchronously by the press, and `menuFind` returns null for any reason (the menu closed, the tab changed, the panel not drawn). A failed start gives the label 'Take all stories' with a function, so that case does fail. The rest of the block (the wait for done, and 'All stories here' read in the open menu afterwards) does protect the end state. Only the greyed 'Taking all…' state in the middle is not shown to be drawn.
- Second reader: tools/smoke.mjs 14707 does accept `after === null && want`, but the block's own purpose is the take and its end state: the wait for msg.state 'done', the 'All stories here' read of the menu (hs2) and the cache and label checks afterwards all protect it. A failed start gives label 'Take all stories' with fn, which fails the first check. The middle greyed state being weakly asserted is a preference, not a lost protection of what the block guarded before (it previously only clicked the page button).
- Fix: Instead of `null`, read the row through a state read-out (for example a HOST.collab hook that returns takeRow()) and require label /^Taking all/ and fn === null.

## The audit of the finished move to packages, at networks-v265

### Area: tools

#### Engine sameness tools leave airports, proteins, spatial and every Experiments story out of their default key lists

- Confirmed, low; tools/engine/xrsame.mjs:15
- Finding: The default KEYS in xrsame.mjs (line 15), panelsame.mjs (line 10) and same.mjs (line 20) are 'lbi,nmd,endo,pet,micro,ovary,qubits,mutation,topo,soil,pass,flock,robots,tutorial'. These are the tools that prove a change to tools/engine/*.js left every story's XR and panel code the same. Airports, proteins and spatial now paste e1..e7 like the others, so by default a shared-engine change is never compared on them. ppicell, exposome, crowds, zoom, dive and the rest are also absent, but the three are the ones the rebuild brought in.
- Second reader: Confirmed: xrsame.mjs:15, panelsame.mjs:10 and same.mjs:20 all default KEYS to 'lbi,...,pass,flock,robots,tutorial'. airports, proteins and spatial (and ppicell, exposome, crowds, zoom, dive) are not in it. The three now paste e1..e7, so a tools/engine change is not compared on them unless --keys is given. The omission of the Experiments stories predates today and is only partly a regression, and --keys works, so the severity is low rather than medium.
- Fix: Add airports,proteins,spatial to the default KEYS in tools/engine/xrsame.mjs, panelsame.mjs and same.mjs (same.mjs's LIVE set may need the three if they animate); smoke-check that each tool loads them.

#### Stale 'hand-written' claim in all.mjs header

- Confirmed, low; tools/engine/all.mjs:9
- Finding: The header says pass and exposome paste airports' main.js, 'hand-written today: a source', and spatial's and ppicell's src/ files. Both pass and exposome now read packages/airports/src/sets/model.js (and spatial's model.js), and airports now has its own src/build.mjs. The statement that no build reads another package's built main.js is correct, but the reason given is false.
- Second reader: tools/engine/all.mjs:9 says pass and exposome paste airports' main.js, 'hand-written today: a source'. packages/airports/src/build.mjs now exists, and airports' main.js is built, so the reason given is false (the claim that no build reads a built main.js may itself be wrong if pass and exposome still paste main.js).
- Fix: Rewrite lines 8-9 of tools/engine/all.mjs to say what pass and exposome actually paste (airports' and spatial's src/sets/model.js, if that is what their build.mjs reads), and drop 'hand-written'.

#### Dead non-package branch in stories.mjs

- Confirmed, low; tools/stories.mjs:33
- Finding: one() still handles a story that is not a package: stories/<key>.js, tools/<key>/build.mjs, the special case `key === 'airports' && !lang ? 'audio/narration.mp3'`, and the root audio/ dir. Every story is now a package. The airports special case points to a root audio/narration.mp3 that no longer exists. The `src: null` branch for a package with no src/build.mjs (line 12 comment, line 31) is also dead.
- Second reader: tools/stories.mjs:33-34: the root audio/ path and the `key === 'airports' && !lang ? 'audio/narration.mp3'` special case point to a root audio/ folder that no longer exists (ls audio fails; packages/airports/audio/narration.mp3 is the real file). The non-package branch is only reached for STORY_EXTRA pages, which have no narration, so it is dead for narrations. Harmless at runtime.
- Fix: In tools/stories.mjs one(), remove the airports special case (line 34) and, optionally, the `src: null` no-build branch; keep the non-package branch only for STORY_EXTRA.

#### bench.js ctl comment says airports and proteins are hand-written

- Confirmed, low; bench.js:1553
- Finding: The comment says a story without explore controls refuses 'the two hand-written stories, airports and proteins; the studio'. Both are now built on the shared engine. Whether they have ctlsOf/setCtl is not verified here. Either the comment is false, or the ctl step now works for them and the comment is wrong.
- Second reader: bench.js:1553 says 'the two hand-written stories, airports and proteins'. Both are built now, so that is false. The behaviour is still right: grep finds no setCtl in packages/airports/main.js or packages/proteins/main.js (only ctlsOf), so the peek test returns null and ctl refuses them. Only the reason in the comment is wrong. Editing bench.js is a shell file, so it needs a VERSION bump.
- Fix: Reword the comment in bench.js:1553 to 'a story without ctlsOf and setCtl (airports and proteins have only ctlsOf; the studio)'.

#### Stale 'hand-written' wording in smoke.mjs comments and a 'tilted chapter' check that omits spatial

- Confirmed, low; tools/smoke.mjs:13947
- Finding: Comments at 13947, 13985, 14323, 14423 and 15798 still call airports 'hand-written' (13985: 'the hand-written stories place their scene so'). The new v265 step at line 416 is introduced as 'the three oldest stories' but its condition is `key === 'airports' || key === 'proteins'`. Spatial's tilt is 0 throughout, so this may be deliberate, but the comment then says three and the code covers two.
- Second reader: tools/smoke.mjs comments at 13947, 13985, 14323, 14423 and 15798 still say hand-written, and the 13985 comment is attached to a real `typeof xrPlaceGlobe` check. The v265 step comment at ~413 says 'the three oldest stories' but line 416 tests only airports and proteins. Spatial's tilt is 0 throughout (packages/spatial/src/engine/e3_story.js:343), so leaving it out is correct and only the comment is wrong.
- Fix: In tools/smoke.mjs ~413, change 'the three oldest stories' to 'airports and proteins (spatial's tilt is 0)'; reword the other four 'hand-written' comments.

#### pace.mjs and narration.mjs comments still treat the three as exceptions

- Not confirmed, low; tools/pace.mjs:13
- Finding: pace.mjs:13 says narration text is rewritten for 'airports, proteins and spatial among them; never a built main.js', and tools/narration.mjs:112 has text about 'airports', proteins' and spatial's too'. Both treat the three as stories whose main.js is a source. This is now false, and a person following it could edit a built main.js or skip the src/ build.
- Second reader: The first auditor is wrong here. tools/pace.mjs:13 already says 'every story since December 2026, airports, proteins and spatial among them; never a built main.js', and tools/narration.mjs:112 points to packages/<key>/src/engine/e3_story.js and to a rebuild for all of them, 'airports', proteins' and spatial's too'. Both are updated for built packages and nobody would edit a built main.js on this advice. Only the phrase 'among them' is redundant, which is a style point.
- Fix: Reword both to point to packages/<key>/src/ and the build for all stories.

### Area: docs

#### packages.md and SPEC.md still teach the editing workflow for hand-written packages, naming airports, proteins and spatial as examples

- Confirmed, high; docs/agents/packages.md:248
- Finding: packages.md 248-253 ('Wrapping a hand-written story', v187: airports, proteins, spatial; 'its own source: no src/, no build') and tools/packages/SPEC.md 213-216 ('The app's airports, proteins and spatial stories are such packages ... edit main.js, then scan; their src/ holds only miniatures') are now false. A person following them edits the built main.js of airports, proteins or spatial, and the next build overwrites it, so the edit is lost. docs/agents/stories.md 52-54 also says main.js is the old stories/<key>.js with no build; the closing 'None is any more' does not fix the first sentence.
- Second reader: tools/packages/SPEC.md 213-216 says airports, proteins and spatial are hand-written packages: 'edit main.js, then scan; src/ holds only miniatures'. That is false now, and an edit to the built main.js is overwritten by the next build. docs/agents/packages.md 248-251 describes wrapping them with 'no src/, no build', with no note that it is historical. stories.md 52-54 says 'with no build; edit it', and only the next sentence corrects that. packages.md 299 already says none is hand-written.
- Fix: In tools/packages/SPEC.md 213-216, drop the sentence naming the three and keep only the generic 'hand-written package is allowed'. In packages.md 248, mark the wrapping bullet as historical (v187, since built). In stories.md 52-54, past-tense it.

#### Left for later line in AGENTS.md is garbled and still names the rewrite of the three hand-written stories

- Confirmed, medium; AGENTS.md:137
- Finding: The bullet 'Left for later ... the shared library (rewriting the three hand-written stories onto the shared engine done December 2026 ...)' mixes the done rewrite into a list of what is left. It also still calls the stories hand-written, right after line 248 says none is.
- Second reader: AGENTS.md 137-139 lists 'rewriting the three hand-written stories onto the shared engine' under 'Left for later' (the line was truncated in the first read, but it clearly still mentions the hand-written stories and the rewrite), although the rewrite is done and no story is hand-written.
- Fix: In AGENTS.md 137, reword to: shared library (moving shared sets into tools/lib/) and a headset Stories screen drawn by the shell with no story loaded.

#### docs/packages-migration.md 'Decided route' and 'What is left' contradict the done state

- Confirmed, low; docs/packages-migration.md:17
- Finding: Line 17 says the three hand-written stories are wrapped, not rewritten, and 'R1 to R3 dropped'. Line 33 gives the order as 'then the three wrapped'. Line 63 lists 'the rewrites of the three hand-written stories' among the work still left and, in the same sentence, says they were done on 2 December. Section (b) at 137-139 reads as present-tense plan ('Before December 2026 (today all three are built, above)'). A reader can't tell the status.
- Second reader: Lines 15-17 still say the three stories are 'wrapped, not rewritten (R1 to R3 dropped for now)'. Lines 60-63 do say the rewrites were done on 2 December, so the 'still left' part is mostly self-correcting. The remaining defect is the stale 'dropped' wording in the decided-route section. A migration doc is partly a record, so this is only low severity.
- Fix: In docs/packages-migration.md 16-17, add '(done 2 December 2026, v264)' after R1 to R3.

#### tools/engine/all.mjs header calls airports' main.js hand-written and a source

- Confirmed, low; tools/engine/all.mjs:9
- Finding: The comment says pass and exposome paste airports' main.js (hand-written today: a source) and spatial's and ppicell's src/ files. Both now read packages/airports/src/sets/model.js (pass/src/build.mjs:29, exposome/src/build.mjs:7). Nothing reads a built main.js any more, so the ordering warning is out of date.
- Second reader: tools/engine/all.mjs 9-10 says 'pass and exposome paste airports' main.js (hand-written today: a source)'. Airports is built, and the pastes come from src/sets/model.js. This is a comment only, with no behaviour effect.
- Fix: Reword the comment to say that pass and exposome paste airports' and spatial's src/sets/model.js and ppicell's src/ files.

#### docs/shared-spaces.md says airports and proteins are hand-written stories using their own local reference space

- Confirmed, low; docs/shared-spaces.md:30
- Finding: The text says the stories draw in local ('setReferenceSpaceType('local')' in tools/engine/e5_xr.js and in the two hand-written stories, airports and proteins). Both are now built and use the engine's e5_xr.js, so that clause is false.
- Second reader: docs/shared-spaces.md 30 says 'and in the two hand-written stories, airports and proteins', which is false now. The conclusion that both use the local reference space is still true through the engine's e5_xr.js.
- Fix: Delete the clause naming the two hand-written stories.

#### docs/agents/stories.md 175 and 1543 still describe airports and proteins as hand-written, and layout.md 50 says 'wrapped'

- Confirmed, low; docs/agents/stories.md:175
- Finding: Line 175 says airports, proteins and spatial 'the old hand-written stories, do since December 2026', which is garbled. Line 1543 says 'airports and proteins, hand-written then'. docs/agents/layout.md 50 says each main.js is 'wrapped in HOST.register', which is only the generic wrapper but is easy to misread given the old wrapping history. The packages.md 415 and layout.md notes are historical but fine.
- Second reader: stories.md 175 reads 'the old hand-written stories' and 1543 reads 'hand-written then'. Line 1543 already adds 'since December 2026 they take the engine's', so it is historical and acceptable. Line 175 is garbled.
- Fix: Reword stories.md 175 to say the studio keeps its own engine copy and the stories use tools/engine/ since December 2026.

#### testing.md does not name the new v265 smoke steps

- Not confirmed, low; docs/agents/testing.md:169
- Finding: v265 added to tools/smoke.mjs 'airports/proteins: Explore in a tilted chapter leaves the headset's globe as it is' (a pretend session checking xrPlace) and a 'take all' step ('with the worker ...'). testing.md describes the take all block (line 169) with no mention of the new steps and has nothing about the tilted-chapter Explore check in the per-story block description (around lines 136 and 157).
- Second reader: The smoke step exists (tools/smoke.mjs 416), but testing.md has no mention of 'tilted', and the take-all row at 169 is generic. It is a doc-completeness preference. The two-sentence 'take all' check was not verified as new, and testing.md says --list names the checks.
- Fix: Add one clause for each to the story-block row and the take all row, and run tools/docs/toc.mjs.

#### docs/setup-and-release.md 259 to 262 still mention hand-written until December 2026 in a how-things-are-built list

- Not confirmed, low; docs/setup-and-release.md:262
- Finding: The parenthetical '(packages/airports/main.js, ..., hand-written until December 2026, are built too)' is awkward in a current-state build list, and line 258 sits in the same list. It is not false, but it is a historical aside in a how-to.
- Second reader: Line 262 says 'hand-written until December 2026, are built too'. That is true and a harmless historical aside, and it is not wrong or dead. It is a style preference.
- Fix: Drop the aside and let the list say that every main.js is built.

### Area: hooks

#### Default story lists of the three engine-comparison tools omit airports, proteins and spatial (and name 'pass' which is no longer ...)

- Confirmed, low; tools/engine/xrsame.mjs:14
- Finding: KEYS default is 'lbi,nmd,endo,pet,micro,ovary,qubits,mutation,topo,soil,pass,flock,robots,tutorial' (same line pattern in tools/engine/same.mjs:20 and tools/engine/panelsame.mjs:10). Since v265 airports, proteins and spatial are built on the shared engine and so are exactly what these refactor checks are for, but a plain run never covers them (ppicell, exposome, crowds, zoom, dive, cdk5 etc. are also not in the default list). I ran `xrsame.mjs . . --keys airports,proteins,spatial` (about 1 min): 938/936/938 values, 0 differ, so the tool works for them; it is only the default list and the header comment ('step 1b') that are stale. Note that against the old hand-written tree (scratchpad old-e50d903) the three keys cannot be compared (the old pages have no XR.target, 'toArray' of undefined), so the tool only guards new-vs-new refactors.
- Second reader: Confirmed. The default KEYS is 'lbi,nmd,endo,pet,micro,ovary,qubits,mutation,topo,soil,pass,flock,robots,tutorial' at tools/engine/xrsame.mjs:15, tools/engine/same.mjs:20 and tools/engine/panelsame.mjs:10. None of the three lists airports, proteins or spatial, which are now built on the shared engine, so a plain run skips them. The three scripts are dev tools, not tests, and --keys already works, so this is a gap rather than a bug. I did not check the claim that 'pass' is no longer valid; it is still a built package in AGENTS.md, so that part of the title looks wrong.
- Fix: Add airports,proteins,spatial to the default KEYS string in tools/engine/xrsame.mjs, same.mjs and panelsame.mjs. Do not drop 'pass', which is still a built story.

### Area: v265

#### whatsnew names the wrong tilted chapters and leaves out Betweenness

- Confirmed, low; whatsnew.json:8
- Finding: The new item says the globe leans in 'Degree, Hubs, Paths, Communities'. The waypoints in packages/airports/src/engine/e3_story.js (lines 220-243) tilt the camera in Degree (42-45), Hubs (38 falling to 22) and Betweenness (20-30). Paths and Communities are tilted only for their first 3 s, while the tilt eases back to 0. Betweenness is the longest tilted stretch and is not named. A tester on the Quest following this line would look in the wrong chapters. packages/airports/src/README.md (line 67) and docs/agents/stories.md (line 90) both correctly say Degree, Hubs, Betweenness.
- Second reader: packages/airports/src/engine/e3_story.js lines 31-34, 220-243: Degree (48-68) tilts 42-45, Hubs (68-86) 38 falling to 22, Betweenness (116-142) 20-30. The tilt is 0 in Paths from about 89 s, so Paths is tilted only for its first seconds, and Communities (a+3) is 0. whatsnew.json line 8 lists 'Degree, Hubs, Paths, Communities' and omits Betweenness. packages/airports/src/README.md line 67 says Degree, Hubs, Betweenness. It is a tester note only, and the Hubs test line is right.
- Fix: In whatsnew.json line 8 write '(Degree, Hubs, Betweenness)', and add a 'test' line for Betweenness beside the Hubs one.

#### The explore-press behaviour and HOST.swFailed are documented nowhere

- Confirmed, low; packages/airports/src/README.md:67
- Finding: README.md line 67 and docs/agents/stories.md lines 90-93 say a tilted story view turns the globe in a headset, but not that enterExplore in a session now keeps that turn and drops the tilt (orbit.cur[6], [7] = 0). A page in the same session keeps the tilt. The room then sees the camera's direction as lat/lon with tilt 0. Separately, docs/agents/packages.md (the 'Take all stories' paragraph, line 171) mentions only the v264 case where post() finds no worker. It does not mention HOST.swFailed or the v265 race against serviceWorker.ready, which is what makes a refused registration end the take. AGENTS.md asks new features to document themselves in the matching detail file.
- Second reader: grep for swFailed finds it only in index.html (lines 6348, 6402). docs/agents/packages.md does not mention it. README.md line 67 and docs/agents/stories.md say nothing about Explore keeping the turn and dropping the tilt. AGENTS.md says new features document themselves in the matching detail file.
- Fix: Add one sentence to packages/airports/src/README.md (and stories.md) for the Explore press. Add one sentence to docs/agents/packages.md 'Take all stories' for HOST.swFailed: it resolves on a refused register() or a redundant first install, never rejects, and post() races it against serviceWorker.ready.

#### The 'no worker' smoke step does not seed the test-page defaults

- Confirmed, low; tools/smoke.mjs:14772
- Finding: The new step 'take all: with the worker's registration refused...' opens a fresh browser context and loads index.html. It never sets collabAutoAll, collabAutoWelcome, tutorialHold, runAuto, collabAskDefault or collabMenus. AGENTS.md ('Testing') says every test page sets these and that a new round must keep that. FPS_FAKE does it for the other take-all step. It passes today, but a start-up prompt or automatic run could make it flaky.
- Second reader: tools/smoke.mjs around line 14772: the step opens a fresh browser context with only an addInitScript that overrides register(). It does not set collabAutoAll, collabAutoWelcome, tutorialHold, runAuto, collabAskDefault or collabMenus, although other steps (line 14591) do. AGENTS.md says to keep this when adding a round. It passes today.
- Fix: In that step's addInitScript also set the localStorage defaults (collabAutoAll/Welcome/tutorialHold/runAuto 'off', collabAskDefault 'walk', collabMenus 'full').

#### The tilted-chapter smoke step forges a headset, and the release note calls it a 'pretend headset'

- Not confirmed, low; tools/smoke.mjs:413
- Finding: The step sets GL.renderer.xr.isPresenting and XR.on to true on an ordinary page and compares GL.world's quaternion from two xrPlace calls. There is no pretend session, no seat (about 1.8 m off the origin with a yaw that is no multiple of 90 degrees), and no xrSetup, so XR.free, XR.rot and the grip offset (XR.globeOff) are never exercised. I ran the airports and proteins blocks: both pass, and the step is not vacuous because it fails when no tilted moment is found. whatsnew.json says 'checked with a pretend headset only', and the task text says 'measured 0 degrees with a pretend headset', which overstates it. The seat rule is not needed for the rotation itself (xrFace reads only the globe's placement), but the wording should match what ran.
- Second reader: The step's own comment says 'a pretend session' and the wording is a loose label for a step that does test the rotation. This is a wording preference, not a false or broken behaviour that a last fix must act on.
- Fix: Reword the 'untested' line in whatsnew.json and the step's comment to say 'checked by placing the globe on a page with the headset flags set'. Or run the step inside the XR_SEATS pretend session.

#### 'menu too tall' log names only the tab, and a changing height can crowd out the 1000-entry ring

- Not confirmed, low; shared.js:5433
- Finding: finish(y) runs for every page: the keypad, sound, news, notes, checks, code, pass and guide pages. The log line carries only PNL.tab, so a tall sub-page is reported under its parent tab's name, for example 'settings'. S.over de-duplicates only an unchanged height. If the height alternates between two values (a take's line coming and going), it logs on every redraw. The sink is the 1000-entry __collabLog ring, which is also what the smoke blocks read and what goes to the relay. Production is safe (the ring is bounded and there is no password or personal data: tab, y and h only), but the smoke read can lose an early entry in a long step.
- Second reader: shared.js line 5433 logs only an unchanged-height de-duplicated tab, y and h. The finding itself says production is safe and the ring is bounded. The risk is speculative and is a preference about the log's detail.
- Fix: Add page: PNL.page to the logged fields. Optionally keep the largest y per tab+page instead of the last.

#### HOST.swFailed: a leaked reaction per post(), and a first-install redundancy that a newer worker supersedes counts as failure

- Not confirmed, low; index.html:6352
- Finding: post() calls HOST.swFailed.then(...) on every call. On a healthy visit swFailed never settles, so each call leaves a reaction on it for good (one per take or retry, about every 15 s while a take stalls). That is negligible, but it is not 'no dangling handler per call'. The statechange check (w.state === 'redundant' && !reg.active) also fires when the first worker is replaced by a newer one still installing, for example a deploy during a first visit. Then swFail('install') resolves although a worker will arrive. Only that first press returns false, because ready wins the race afterwards. The other points hold: it never rejects, an update of an already-controlled page (reg.active set) attaches no listener, 'load' registers once, and no state() carries it.
- Second reader: index.html lines 6346-6356 and 6402: the leaked reaction is negligible. The superseded-install case needs a deploy during a first visit and costs one false press that the next press fixes, because ready then wins the race. Not worth a fix round.
- Fix: Create the race promise once, or add a { once } handler. Guard the install case with !reg.installing && !reg.waiting at the time of the event.

## networks-v267: the headset's Stories page (packages/landing/, HOST.bare)

### Area: package

#### Smoke check (g) can pass for a wrong reason: the control card is computed but never required

- Not confirmed, low; tools/smoke.mjs:1542
- Finding: Check (g) sets developer mode and asserts only that `#picker [data-story="landing"]` is absent (`!g.card`). It also computes `hello` (a hidden/experiments package that should show in dev mode), but `hello` is not in the failing condition. If `HOST.dev.set(true); HOST.cards()` renders no hidden cards at all (dev switch renamed, cards not drawn in time, Experiments set showing), `card` is false and the check is green although the `.filter(m => m.key !== 'landing')` in HOST.cards is never exercised.
- Second reader: The premise is wrong. `hello` is not a hidden package: packages/hello/story.json has list "experiments", and only packages/landing/story.json has list "hidden" (grep over all story.json). HOST.cards (index.html:5326) adds only `this.packages.hidden()` minus the landing to the main set, and in dev mode on the main set the Experiments cards are not drawn. So `#picker [data-story="hello"]` is absent in correct behaviour. The suggested fix `fail when !g.hello` would turn check (g) red on a correct build. Without the `.filter(m => m.key !== 'landing')`, the landing is the one hidden package and its card would appear, so `g.card` does test the filter whenever dev mode is on. Residual weakness: the check never asserts that dev mode took effect, and `hidden` is returned but not required. That is a small tightening, not a defect a fix round must act on. If wanted: in tools/smoke.mjs (g), also require `HOST.dev.on()` to be true after `set(true)` and `HOST.packages.hidden()` to contain 'landing', and drop the unused `hello` variable.
- Fix: Require the control: fail the check when `!g.hello` (a hidden package that is not the landing must have its card in developer mode), so an absent landing card is proof of the filter.

### Area: tests

#### Checks (d) and (e) of 'start page headset' do not show the landing was tried first

- Not confirmed, low; tools/smoke.mjs:1494
- Finding: (d) only aborts the landing's main.js and then requires that the first story is on its Stories screen in the same session. If useLand() were false or broken and enter() started the first story directly (the v266 behaviour), (d) would still pass, since the first story loads normally and has XR.stories true. Nothing counts that the aborted landing request was actually made. (e) has the same gap: aborting every main.js ends the session in v266 too. Neither would catch a lost fallback path that was never exercised. Count the aborted landing requests in the route handler (as (f) does with `free`) and require at least one in (d) and (e).
- Second reader: The scenario needs useLand() (index.html, HOST.bare) to be true in (a) and false in (d). Both start from a fresh page with the same index, no refusal and no room, so nothing can make them differ. (a) already requires curKey === 'landing' on the same setup, so a broken or false useLand() fails (a). Under a lost fallback in v267, (d) fails, not passes: the landing's abort would end the session, so key would be empty and the session gone. (e) is not meant to catch the fallback and does not need to. Counting aborted requests would be a harmless extra, not a defect fix.

#### Check (g) can pass with developer mode showing no hidden cards, and reads HOST.start('landing') only synchronously

- Not confirmed, low; tools/smoke.mjs:1535
- Finding: The `hello` card lookup is computed but never asserted, so `card === false` for landing is also true when developer mode lists no hidden cards at all (the filter in HOST.cards is then untested). Require `hello` to be true while developer mode is on. HOST.start is async, and `HOST.curKey`, `cur` and `busy` are read in the same synchronous evaluate right after calling it. A start that proceeded after an await would show only later, and nothing waits and rereads. Add a short wait and a second read of curKey, cur and busy.
- Second reader: packages/landing is the only package with list 'hidden', so 'hello' (an Experiments story) is never a hidden card. The suggested hello assertion would be wrong, not a fix. HOST.dev.set(true) does set D.on and calls HOST.cards(), so without the new .filter(m => m.key !== 'landing') a landing card would be listed and (g) would fail. The filter is therefore tested. The synchronous-read worry does not hold: the early return at HOST.start (index.html ~3853) comes before any await. If the guard failed, `this.busy = true` is also set before the first await, so the same evaluate would read busy true and fail.

#### Blocks (a) to (f) and the page create no seeded localStorage defaults of their own

- Not confirmed, low; tools/smoke.mjs:1426
- Finding: The block's own init script (and FPS_FAKE) do not set collabAutoAll='off' or collabAskDefault='walk'. The browser.newContext wrapper sets collabAutoWelcome, collabMenus, tutorialHold and runAuto, and the seat. AGENTS.md lists collabAutoAll and collabAskDefault among the defaults every test page keeps. The new checks are not shown to be affected, and the block passed, so this is a rule gap only, not a failing test.
- Second reader: The block's context runs FPS_FAKE (tools/smoke.mjs ~14678), which sets collabAutoAll off, collabAutoWelcome off, collabMenus full, tutorialHold off and runAuto off. Only collabAskDefault is not set. That was so before v267 (the old block used the same context and init script), and the new checks do not touch a room, so it has no effect. The first reviewer's claim that collabAutoAll is unset is wrong.

### Area: shell

#### leave() gives up while HOST.busy and nothing retries it; swap and rerun have no post-run check, so the page can be left on the landing with no session

- Confirmed, low; (working copy) home/index.html:6216
- Finding: leave() returns at once when HOST.busy, and its only callers are three one-shot timers (the bare end listener, openPicker's first line, and HOST.start after run). Three paths reach 'session ended while curKey is landing and busy' and then never call leave again. (1) A card was pressed (HOST.go deferred, HOST.start busy), the session ends, and that story's load fails: HOST.start's catch only hides #loading when !this.curKey, and curKey is 'landing', so it does nothing. (2) HOST.swap('landing'): live.quiet() is always true on the landing's Stories screen, so a changed landing is swapped at once, and busy is true during its load. If the session ends then, HOST.swap (index.html:3929) runs this.run() with no session and has no post-run check (only HOST.start got one). HOST.rerun has the same gap. (3) A swap whose load fails. In all three the page keeps curKey 'landing', cur = the landing running on the page, and the picker that xrEnded opened. There is no nostory class and offer() is never called. The landing's own xrStart button is the only way back into VR. This is the state the new HOST.start guard exists to prevent. The v267 smoke (c), (f) do not cover busy-at-end.
- Second reader: index.html:6216 leave() returns when HOST.busy. Its only callers are one-shot timers: the bare end listener (~6190), openPicker's first line (4788) and HOST.start after run (3876). A session that ends while another start or swap is loading hits leave() with busy true and never retries. HOST.start's catch (index.html ~3866) hides #loading only when !this.curKey, and bare.failed only when !this.cur, and curKey is 'landing' and cur is set, so a card press whose story load fails after the session ended leaves curKey 'landing', no session, no leave. HOST.swap (index.html ~3929) runs this.run() with no session check after the load, and rerun has none either, so a landing swapped while the session ends stays running. The page is not dead: the picker opened by xrEnded still takes card presses, and HOST.start('x') then works. But the landing keeps running invisibly, the shell's Enter VR/AR buttons stay hidden (offer needs !curKey), and enter() returns early on curKey. Both windows are narrow (a load in flight exactly as the session ends), hence low.
- Fix: index.html: put the check at the end of HOST.run instead of in HOST.start: `if (meta.key === 'landing' && !this.session) setTimeout(() => this.bare.leave(), 0)`. This covers start, swap and rerun. Also schedule bare.leave from HOST.start's catch when curKey is 'landing' and there is no session.

#### Take all stories (takeAll) leaves the landing out, so a landing-only publish is not cached offline on devices that took everything

- Confirmed, low; (working copy) home/sw.js:139
- Finding: Only takeMains was changed to include the landing. takeAll(hidden) still uses listedPkgs(j, hidden), and the page sends hidden only when developer mode is on (index.html:6438). On a device with pkgAll on or an installed app (auto take at 20 s), HOST.offline.again() is `if (on() && O.want) { take(); return; }`, and O.want stays true after the first take. So when packages/landing/ is republished with no release, a changed fingerprint reaches again() as take() (takeAll(false)), never as the 'mains' message that would carry the landing. The new main.js is not cached, because the landing is hidden and not in the Take all count. Offline, packages/landing/main.js?v=<new fp> then misses and failed() falls back to the first story. That works, but the first card is instant-resume again and the landing is never used offline until the next release install.
- Second reader: sw.js:139 takeAll still loops over listedPkgs(j, hidden), and the page sends hidden only with developer mode on (index.html ~6438). Only takeMains (sw.js ~101) got the landing filter. HOST.offline.again() (index.html 6470) is `if (on() && O.want) { take(); return; }`, so on a device that took everything, a packages-only republish of landing/ (a new fingerprint, no release) reaches takeAll(false) and not the 'mains' message. The new landing main.js is not taken. The plan (line 111) names only takeMains, so this is a gap in it, not a knowing choice. The effect is mild: the landing is cached the first time it is opened online, and offline failed() falls back to the first story. So it only bites an offline start right after such a publish.
- Fix: sw.js takeAll: use `listedPkgs(j, true).filter(m => hidden || m.list !== 'hidden' || m.key === 'landing')`. This is the same filter as takeMains, so the landing's one file is counted and taken.

#### leave() does not undo the page strings HOST.run set from the landing's meta (AR button tooltip reads "the stories floats in your room")

- Confirmed, low; (working copy) home/index.html:3891
- Finding: HOST.run writes #btnAR title as `Mixed reality: the ${meta.thing} floats in your room`, plus #gl aria-label and #nogl text, from the landing's story.json (thing 'stories', aria 'The Stories screen in a headset'). leave() resets curKey and the chrome but not these. Back on the start page after Exit, the AR button's tooltip says 'the stories floats in your room' and the canvas aria-label names a headset screen. This is wrong grammar from a hard-coded template, and the start page never had it before. The boot path never sets them.
- Second reader: index.html:3891-3892 HOST.run sets #btnAR title to `Mixed reality: the ${meta.thing} floats in your room` and #nogl to `This ${meta.thing} needs WebGL...`, and #gl aria-label at 3890. packages/landing/story.json has "thing":"stories" and aria "The Stories screen in a headset". leave() (6215) resets none of them. The start page's own defaults are in the HTML (line 725: "the network floats in your room"; line 879). After Exit from the landing the start page therefore shows "the stories floats in your room" and a canvas aria-label that names a headset screen. The boot path never had this. It is cosmetic.
- Fix: packages/landing/story.json: set "thing" to a singular phrase such as "network" (as the start page's default), and "aria" likewise. The alternative is to have leave() in index.html restore the three defaults.
