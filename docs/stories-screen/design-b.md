# The headset's Stories screen with no story: design B, the code moves into the shell

A record of 2 December 2026 (`docs/history/sessions/session-2026-12-02.md`, part 2; `docs/packages-migration.md`, "(c)"). NOT built. This is the design for the part that is left for later: the shell owning the headset layer (a shell module drawing the Stories screen, its own XR loop, `HOST.stage()` for the menu, the ships and occlusion, the stories' own copies removed). Start here when that work is taken up. Line numbers are those of release networks-v266.

SUMMARY (five lines)
1. Add a new shell file, home.js, that draws the headset's Stories screen. It is built from tools/home/ and pastes the panel kit and the card drawing from tools/engine/e6_panels.js at build time, so the code has one source and no hand copy. index.html loads it every time, like shared.js. It is not a HOST.mods module that loads on demand.
2. It runs in two ways that share one drawing and one pointing route. With no story ("bare"), it has its own scene, rig, frame loop and rays. With a story loaded ("hosted"), its card group hangs under the story's GL.rig and the story's own frame draws it.
3. Card hits go through the seam that already exists. shared.js's HOST.collab.ray asks HOST.home.ray, and a press goes through HOST.collab.press, so the stories' ray and press lines (the shared hooks) do not change. The shell's menu, ships and occlusion find their scene through a new HOST.stage(), so they also work with no story.
4. Two releases. Slice 1 (v267, or the first free number) is shell only: Enter VR or AR from the start page opens the shell's screen and loads no story. The 25 packages are untouched. Slice 2 (the next release) removes the landing parts from the engine and from the studio's own copy, rebuilds all 25 packages and raises story.json "needs" to that release.
5. The hardest part is shared.js. Its overlay and headset menu have always had a story under them: there are 76 uses of HOST.cur, C.hook and HOST.curKey, and the Story tab, Recenter and gripHint all assume one. Next hardest is the hand-over of controllers and the rig from the bare loop to the first story. Only a Quest can confirm either.

ARCHITECTURE

What exists today (from the code I read):
- The card arch is in the engine parts:
  - tools/engine/e6_panels.js 226-326: XR_STORIES, XR_LAND, xrLandingSetup, xrLandingCards, xrLandingClose, drawLandHead, drawLandCard, drawStoriesPane.
  - Its users in tools/engine/e5_xr.js:
    - xrIdle 133-147: its "cards" branch.
    - xrBegin 575-621: the xrCards() lines 595-596.
    - xrUpdate 628-666: the XR.land block 632-643.
    - xrEnterScene 728-757: fromStart, line 748.
    - xrFreshStart 790-802.
    - xrEnded 821-845.
    - xrSetup 852-884: it calls xrLandingSetup.
    - xrPoint 910-966: scene hits only when !XR.stories.
  - Also drawMain's Stories button (e6 377) and sigMain (e6 348).
- 25 package engines use these parts through //#use (packages/*/src/engine/e6_panels.js, line 17 in hello). The brief says 26 packages; the true count is 25. The studio has its own hand copy in tools/studio/engine/e9_panels.js 370-430 and e8_xr.js; tools/studio/build.mjs does not use //#use.
- The panel kit (makePanel and panelTick, e6 104-165) uses the story's globals XR (landN, fontOK, main, foot) and GL.renderer.
- The shell already has three things the design builds on:
  - (a) HOST.loading (index.html 3390-3480) is a scene of the shell's own, with its own camera and frame loop. It places itself from frame.getViewerPose, is made with HOST.quiet, and calls HOST.xr.sharpStep(f, true).
  - (b) shared.js runs its own session.requestAnimationFrame loop (11527-11535, tick 8622). It reads the head pose, the gamepads (the stick click that opens the menu) and the left-hand pinches itself.
  - (c) HOST.collab.ray(i, o, d, near) and HOST.collab.press(i) (shared.js 8297-8370). The story asks ray after raycasting its own panels; a hit of kind 'shell' makes the story draw its dot there and send the press back.
- The overlay (OV.root), ships.js (storyScene, 303-306) and occlusion.js (235-238) all find their scene through HOST.cur.collab.scene(). That is why nothing of the shell can show without a story today.

The new piece: HOST.home (home.js)
- Its state:
  - root: a THREE.Group holding the header panel and one card panel per entry of HOST.menu.cards().
  - P[]: the panels, made with the pasted makePanel.
  - landRev: rebuilt when HOST.listRev moves.
  - hover per controller.
  - shown, mode ('off' | 'hosted' | 'bare').
- Its drawing: the pasted drawLandHead and drawLandCard, unchanged, with XR_HERE as HOST.curKey and XR.inStory read from the story (below).
  - The miniatures are not drawn today ("the arch's cards draw no picture", shell.md). Owning the screen in one place makes 3D miniatures possible later (HOST.lowpoly), but that is not in scope.
  - Its own small stand-ins for what the kit reads: const XR = { landN, fontOK, main: null, foot: null } and const GL = { get renderer() { return HOST.renderer; } }.
- HOST.home.ray(i, o, d):
  - Raycasts root's visible panels and returns { dist, P, x, y, point } or null.
  - shared.js's ray() calls it first (before its early return when there is no OV.root) and takes the nearer of it and its OV hits. A question panel drawn on top (ask, eye, wel, perf) still wins.
  - A home hit returns { kind: 'shell', point, dist }. The hover tick goes through HOST.audio.fx.
- HOST.home.press(i): called from shared.js's press() when the hovered target is the home. It runs the card's region function, which is the same text as today: here && !xrCards() ? back() : HOST.go(key).
  - Today the cards act on release; the menu acts on press. The home acts on press, as the menu does, so there is one rule for everything the shell draws. This is a small change of feel and is listed under Risks.
- Hosted mode, with a story loaded:
  - Each slice-2 story returns a new field: stories: { open: () => XR.on && !!XR.stories, rig: () => GL.rig, inStory: () => !!XR.inStory, back: xrLandingClose }.
  - The shell ticks the home in makeRenderer's setAnimationLoop wrapper. That is the one seam bench.js already uses (index.html 923-926): the wrapper gains a HOST.home.pre(t, fr) call beside Bn.pre, inside try and never in the way.
  - pre reads cur.stories.open(). If open:
    - It hangs root under rig() (once).
    - It shows the root and ticks the panels: throttled, at most two first draws a frame.
    - It also sets the shell's own '#stories' address.
  - If not open, root.visible = false and nothing more (one call a frame).
  - The story keeps XR.stories as its own flag. It still hides its world and panels, pauses, and lets its sound effects and caption go quiet, as today.
  - The story's xrPoint is unchanged: its panels are hidden, so near is Infinity and the shell's ray finds the cards.
- Bare mode, with no story:
  - HOST.home.enterBare(session) gives the renderer HOST.home.loop.
  - The loop:
    - It reads the viewer pose from frame.getViewerPose(HOST.renderer.xr.getReferenceSpace()), as HOST.loading.place does. It never touches the eye cameras.
    - It sets its own rig from the head on the first frame, on reference-space reset, and after the headset was off for more than 3 s (a new wearer, the XR_AWAY_MS rule). When anchored, it takes the place from HOST.anchor.frame(frame, ref), the same as xrBegin.
    - For each controller it reads three.js's controller group (HOST.renderer.xr.getController(i)) g.matrix, the same as xrPoint. It calls HOST.collab.ray(i, o, d, Infinity) and draws its own ray line and dot in its own scene. They are not hung on g, because HOST.teardown calls g.clear() at the next story change.
    - The trigger: wantPress is set on selectstart, and on the next frame HOST.collab.press(i) is called (the same order as xrPress). The grip does nothing (the Stories screen stays put).
    - It calls HOST.xr.sharpStep(f, true) so Sharp text's quad layers stay out of sight.
    - Then it calls renderer.render(home.scene, home.cam).
  - The background is the app's dark clear colour plus a star field of the home's own in VR. In AR or passthrough the clear is transparent, using the same test as xrEnterScene's XR.clear.
  - The menu (OV), ships and occlusion hang in home.scene through HOST.stage(). Occlusion is left off on the home, because the cards draw over everything. Depth sensing is never paused. No subtitles (there is no caption). Sound is the shell's: the session hum through HOST.audio.watch, and effects through HOST.audio.fx.
  - Its listeners (the controller groups' select events, the session's visibilitychange, the reference space's reset) are added with HOST.quiet set. leave() removes them explicitly at hand-over, and each checks mode === 'bare' as well.
- The hand-over when a card is pressed in bare mode:
  - home.leave() sets HOST.xrPose to a full pose from its rig: rp, rq, off 0, s 1, and pp, pr, pq set to the engine's fixed panel home (-0.56, 0.04, -0.86, yaw atan2(0.56, 0.86)), rot identity. The story's xrAdopt (e5 803-820) then keeps the frame and does not jump.
  - HOST.inputs is the session's sources, as HOST.bare's take() keeps them.
  - Then HOST.go(key), then HOST.start. HOST.teardown gives the renderer the loading scene (index.html 3821) when HOST.cur is null as well. The person sees the cards vanish, then the existing loading card after 0.4 s at 1.2 m. The new story adopts and opens in the story, not on its cards, because HOST.landingVR is false.
  - If the story fails or is refused, HOST.bare.failed no longer ends the session. The home comes back with the reason on its header. This is better than v220's "session ended, try again".
- The way back (Stories pressed inside a story): the story sets XR.stories (as today), and the shell's pre shows the hosted home in the story's rig. The story stays loaded behind, so Resume and "Back to the story" work unchanged.
- I considered and rejected having the story give up its loop to the home every time the screen opens, so that there would be one path only. Three reasons:
  - (1) The menu, ships and occlusion would move between scenes at every open. three.js r128 keys programs by the scene's light count, so the first switch recompiles each overlay material: a hitch at every first open.
  - (2) The All stories circle and xrRoomOnly logic in xrBegin would have to move into the shell at the same time.
  - (3) xrFreshStart and the story's narration sync would need re-wiring.
  - Hosted plus bare keeps both paths on the same drawing and the same ray route.

WHAT CHANGES WHERE (file by file)
- tools/home/home.src.js (new): an IIFE.
  - It opens with //#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton makePanel panelTick panelPaint FADE FADECV panelFade panelSend panelPatch.
  - Then //#use XR_LAND drawLandHead drawLandCard. In slice 2, xrLandList, xrLandTitle and the layout from xrLandingCards move here as home's own code.
  - Then HOST.home = { ray, press, pre, enterBare, leave, detach, shown, pose, mode }.
  - About 550 lines.
- tools/home/build.mjs (new): expand() from tools/engine/parts.mjs, writes /home.js, and --check. Add it to AGENTS.md's built-files table.
- home.js (built, new), served at the root:
  - In index.html, as a script before the boot, stamped home.js?v=<fp> by tools/release.mjs (as stories/list.js is).
  - In sw.js SHELL and in relay/server.mjs APP_FILES.
  - Nothing GL is made until the first headset use. makePanel already defers its 2D context.
- index.html:
  - makeRenderer's wrapper, about 923: a HOST.home.pre(t, fr) call beside Bn.pre.
  - HOST.teardown, about 3801-3828: if (this.home) this.home.detach() before this.cur.dispose(). The story's dispose traverses GL.scene and would dispose the home's textures, the same reason collab.detach comes first.
  - New: HOST.stage = () => (HOST.cur && HOST.cur.collab && HOST.cur.collab.scene && HOST.cur.collab.scene()) || (HOST.home && HOST.home.mode === 'bare' ? HOST.home.scene : null).
  - HOST.bare.enter (6142-6177): the same session request inside the tap, renderer and controllers first (v220), then HOST.home.enterBare(s) in place of HOST.start(first()). If home.js is absent (it failed to load), it keeps today's path. failed() (6179-6187) returns to the home rather than ending the session.
  - HOST.start's newer() (3855) is no longer needed to end a bare session; the session now keeps its cards. HOST.landingVR stays for the hosted path.
  - The comments of HOST.bare and HOST.loading are rewritten.
- shared.js:
  - ray() (8302): HOST.home.ray first, before the OV.root early return, compared by distance with the OV hits. press() (8354): a home target goes to HOST.home.press.
  - attachCheck() (3159) and hang() (3852): when there is no HOST.cur, hang OV in HOST.stage(). detach() also runs when the home leaves bare mode.
  - The menu with no story: audit the 76 uses of HOST.cur, C.hook and HOST.curKey.
    - The Story tab is hidden.
    - Recenter calls HOST.home.recenter.
    - gripHint uses meta(HOST.curKey).
    - The panels row, Repeat, play and pause rows: hidden or harmless.
    - Explore and the slideshow switch: hidden.
  - This audit is the biggest edit.
- ships.js (303-306) and occlusion.js (235-238): storyScene() uses HOST.stage() when it exists. MODS_FP is restamped.
- tools/release.mjs: stamp home.js's fingerprint into index.html. --check says when home.js is out of step with tools/home/.
- Slice 2, tools/engine/e6_panels.js: delete XR_STORIES, XR_LAND, xrLandingSetup, xrLandingCards, drawLandHead, drawLandCard and drawStoriesPane.
  - Keep xrLandingClose (the story's resume).
  - drawMain's Stories button stays (it sets XR.stories).
  - drawStoriesPane mattered only for the menu's Story tab mirror of the hidden main panel. Replace it with a one-line "On the Stories screen" pane; the owner decides.
- Slice 2, tools/engine/e5_xr.js:
  - xrSetup: no xrLandingSetup.
  - xrUpdate: the XR.land block shrinks to the panels' want and visible.
  - xrIdle: the cards branch shrinks to audioSync and render, because the shell's pre ticks the cards.
  - xrEnded: no XR.land loop.
  - xrBegin's xrCards lines, xrEnterScene's fromStart and xrFreshStart are unchanged in meaning (they set XR.stories).
- Slice 2, tools/engine/e7_app.js: the factory's return gains stories: {...}.
- Slice 2, tools/studio/engine/e8_xr.js and e9_panels.js: the same edits by hand. node tools/studio/build.mjs, then commit stories/studio.js and its two parts.
- Slice 2, all 25 packages:
  - node tools/engine/all.mjs, plus crowds, cellstress, hello, zoom and dive by their own src/build.mjs.
  - Then node tools/packages/scan.mjs.
  - story.json "needs" raised to slice 2's release in all 25. Do this with a script, not by hand, then scan.
- Docs:
  - docs/agents/shell.md: "The start screen and the address", and "Loading, and taking over a headset session".
  - docs/agents/packages.md: the factory's stories field.
  - docs/agents/layout.md: home.js and tools/home/.
  - docs/agents/testing.md.
  - AGENTS.md: one line and the built-files table row.
  - docs/packages-migration.md (c): marked done.
  - Then node tools/docs/toc.mjs.

COMPATIBILITY AND VERSIONS
- Slice 1 changes only shell files: a new VERSION, release.mjs, whatsnew.json. Stories are unchanged, so there are no versions to mix. Old stories never see HOST.home: the shell's pre does nothing when cur.stories is absent.
- Slice 2:
  - An old cached story (needs at most v266, with its own landing code) meeting the new shell still draws its own cards, exactly as today. The shell hangs nothing in it, and the cards look identical because the drawing code is the same text. Its fingerprint in packages/index.json moves, so HOST.live swaps it at the next quiet moment.
  - A new story meeting an old shell is refused by needs (meta.refused, "Needs a newer version of the app", HOST.live asks for the reload). The rule "never page and story from different versions" holds through the existing gate.
  - home.js is loaded by index.html with a stamped ?v=<fp>, so a page never runs another release's home.
  - Bare mode guards with "if HOST.home is absent, start the first story" (today's path).
  - A slice-2 story has no fallback for a missing HOST.home: its "needs" proves the shell has it. This is the reason not to put the home in HOST.mods, whose on-demand load can fail or be refused by MODS_FP.
- The studio ships with the shell (stories/studio.js), so it needs no gate.
- No FORMAT bump: nothing of the home is in any state() or room key. The set of cards on show is per device, as today.

SHARED ROOMS
- A headset at a station: no Stories screen, as today. xrRoomOnly in the story and HOST.room.inRoom() in the shell both refuse to open the home.
- An All stories circle in slice 2: the story still sets XR.stories when xrCards() (e5 595). The shell's hosted home draws the cards. A card calls HOST.go, then HOST.start, then collab.allPick(key), and everyone at the circle switches, as now. The panel's Stories button goes to HOST.room.allBack(), unchanged. drawLandHead hides "Back to the story" when xrCards(), unchanged.
- The limited or full menu is shared.js's own and unchanged.
- Entering VR from the start page while in a room: today HOST.bare starts the first story behind it with landingVR false (the stations).
  - Slice 1 keeps that: in a room, bare mode starts the first story as today.
  - Slice 3 (optional) lets a room headset stay bare: the overlay with its stations and people hangs in home.scene through HOST.stage, the cards hidden. The room's own station start then loads the story.
- The collab round "allstories" (tools/collab.mjs about 4717-4944) reads HOST.cur.peek('XR.stories'). It keeps working, plus a check of HOST.home.shown().

ORDER OF WORK (slices; each leaves the app working)
- S0, no behaviour change:
  - tools/home/ with the build, home.js loaded, sw.js SHELL, relay APP_FILES.
  - HOST.stage(), and the storyScene() changes in ships.js and occlusion.js.
  - shared.js ray() and press() asking HOST.home, which returns null until shown.
  - Checks: node --check, the builds' --check, release --check, relay/test.mjs.
- S1, shell only (release v267, or the first free number):
  - Bare mode: enterBare, loop, rig, anchor, rays, presses, stars, sharpStep, the hand-over pose, failed() returning to the home.
  - shared.js's menu without a story (the audit).
  - HOST.bare rewired.
  - This meets the owner's wish for the start page.
- S2 (the next release): the engine's landing parts out and the hosted mode in; the studio by hand; all 25 rebuilt; needs raised; the smoke hook-lines check moved.
- S3, optional: a room headset stays bare until it walks into a circle; the All stories circle with no story behind it.
- S4: docs, AGENTS.md, migration doc (c) closed. Remove the dead pieces: XR_STORIES, and HOST.count() kept "only for packages built before v188", which no longer exist.
- Push rule: each slice goes to dev, is measured on the Quest at once (the headset-first rule), then reviewed. A shell change cannot use the bench overlay (SPEC 22.1), so it goes by a push.

TESTS
- tools/smoke.mjs block "start page headset" (1410-1460) is rewritten. With the pretend Quest (FPS_FAKE, controllers announced late by inputsourceschange):
  - After Enter VR: HOST.curKey is '', HOST.home.mode is 'bare', and the cards counted equal HOST.menu.cards().length plus a header.
  - A pretend ray, written into HOST.renderer.xr.getController(0).matrix because there is no HOST.cur to peek, points at the second card. A selectstart and selectend press it, and that story starts.
  - HOST.xrPose's rp and rq equal the home's rig within 1e-6. The story's XR.ctrls[0].src is set and it is not on its Stories screen.
  - A first story that fails returns to the home with the session still alive (a new expectation, replacing v220's ended session).
- New smoke block "home":
  - Hosted: the panel's Stories button gives HOST.home.shown() true and GL.world hidden; a card hover gives the dot at the card.
  - "Back to the story" resumes; the Experiments card rebuilds through listRev; developer mode's cards show.
  - Anchored (HOST.anchor stubbed): the rig is not moved by Recenter.
  - The grip moves nothing. At most two first card draws a frame (count needsUpdate).
  - The eye lock holds through the home's loop. No console errors.
- Changed smoke checks:
  - The shared hook-lines list (about 14337-14340): the landing lines move to home.js's check, and each story is checked for the stories: field line.
  - The peeks at 384, 3183, 15805 and 18948 that call xrLandingCards or draw XR.land read HOST.home instead.
- Blocks to run once before main: "headset", "start page headset", "home", "switch while loading", "take all", "packages", "eye lock", "sharp text", "away idle", "spaceship", "occlusion", "bench". Use --blocks <id,id>, never the bare switch.
- tools/collab.mjs: the All stories circle round as above. In S3, a new round where a headset joins a room from the start page with no story and walks into a circle. Rounds with their own flag; the full run before main.
- relay/test.mjs (home.js in SHELL). tools/live.mjs: a swap while the hosted home shows keeps it showing. tools/update.mjs with git worktree add /tmp/old ffdf5b8: an old cached story under the new shell.
- node tools/packages/check.mjs packages/<key> --load for a few keys, and tools/engine/xrsame.mjs plus panelsame.mjs before and after (the cards' pictures must match).

HEADSET CHECKS (Quest 3 in bench mode)
- After each push to dev, wait until bench.mjs status shows the headset asking again.
- A script job (relay with --bench-scripts):
  - A script tears down to bare (HOST.teardown(); HOST.home.enterBare(HOST.session)), then pic.
  - rays preset sweep for 10 s with measure true. The pretend rays come through three.js's controller groups (SPEC section 7), so the home's pointing sees them. bench.js's `hovers` reads HOST.cur.peek; give it a HOST.home branch, otherwise it reports null.
  - rays with press at a card's place, then wait until quiet, then report: curKey is that story, the rig is kept. Then pic.
- In a story: open airports, then a script that sets XR.stories, then pic, then measure for 10 s. Then adb vrapi for GPU-busy rows.
  - Expected: the bare home far below 8.33 ms; the first open drawing two cards a frame with no frame over budget.
  - Opening the cards a second time after a story change uploads nothing, because the shell's cards outlive stories. This is a gain over today's 35 MB re-upload per story.
- By the owner, untested until then:
  - Enter VR and AR from the start page; the trigger and pinch on a card.
  - The stick click opening the menu on the bare home; Recenter and Anchor on and off on the home, and across a reload.
  - A new wearer (off for 3 s); Exit; hand tracking.
  - The feel of acting on press instead of on release.

RISKS
- shared.js without a story: hidden assumptions such as C.hook, the Story tab mirror, calibration in a room, the welcome panel and gripHint. A miss throws inside tick, which is caught and logged ("frame failed"), so the menu dies silently. Mitigation: the audit plus the "home" block opening every menu tab with no story.
- The hand-over:
  - The v220 controller-mapping trap. Controllers are made before setSession; the home keeps HOST.bare's order.
  - teardown's g.clear(): the home hangs nothing on g.
  - The home's quiet listeners must be removed at leave, or they would act inside stories.
  - The depth range flips once (the home's camera near and far, then the story's), as today's path through the loading card does.
- Shader recompiles: the overlay's materials compile once for the home's light-less scene and again in the story's scene. That is a one-time hitch per material, hidden behind the loading card. Warm them while the loading card shows (renderer.compile).
- Memory: the shell's cards (about 17 x 2.8 MB with mipmaps, about 48 MB) live for the session. Dispose them on sessionend, not on a story change.
- Version mixing: covered by needs and the fingerprint stamp. The one new hole would be a slice-2 story on a page whose home.js failed to parse; release.mjs --check and the smoke block guard it.
- Press versus release on the cards: a small change of feel. Keep it, or add a release path through a quiet selectend listener of the home's.
- bench.js and the performance run assume HOST.cur after an Enter from the start page. Check bench.js's report and open steps and perfrun's start with no story.

SIZE
- home.js: about 550 lines, 40 to 50 KB.
- tools/home/build.mjs: about 40 lines.
- index.html: about 60 lines changed.
- shared.js: about 30 lines for ray, press and attach, plus 20 to 40 guarded sites from the audit.
- ships.js and occlusion.js: 2 lines each. release.mjs: about 15 lines.
- Engine (slice 2): about 120 lines removed, about 25 added; the same in the studio by hand.
- Tests: about 300 lines in smoke, about 60 in collab.
- In this repository's terms: S0 plus S1 about 1.0 to 1.3M tokens on Opus plus about 0.3M of checks. S2 about 0.6 to 0.8M plus the rebuild and about 0.3M of checks. S3 about 0.5M.
- Calendar: three to four sessions, two releases, a headset round after each.

WHAT IT DOES NOT ACHIEVE
- The page's Stories screen does not change.
- Each story still pastes its own XR loop, panels and pointing (e5_xr.js). Only the card arch becomes the shell's.
- Inside a story, the Stories screen still keeps that story loaded behind it (needed for Resume), so no memory is saved there.
- A headset in a shared room away from a station still needs a story loaded until S3.
- No miniatures on the headset cards (possible later, in one place now).
- Comfort, controllers, placement, anchors and the hand-over feel are untested until the owner tries them on the Quest.

Files read (line ranges):
- tools/engine/e6_panels.js 104-165, 226-326.
- tools/engine/e5_xr.js 77-147, 401-500, 575-700, 700-990.
- tools/engine/e7_app.js 380-446.
- packages/hello/src/engine/e6_panels.js 1-40 and e7_app.js 125-170.
- index.html 895-960, 3288-3330, 3390-3480, 3801-3871, 3980, 6125-6195.
- shared.js 15-30, 3159-3200, 3852, 8297-8380, 8590-8660, 11505-11535.
- ships.js 298-306; occlusion.js 232-240.
- tools/studio/engine/e9_panels.js 370-415.
- docs/agents/shell.md 55-124, 279-430.
- docs/agents/packages.md 88-100, 258-290.
- docs/packages-migration.md 140-185.
- tools/bench/SPEC.md 187-262, 326-362.
- tools/smoke.mjs 1400-1416 and the block list.
Nothing was edited; no files were written.