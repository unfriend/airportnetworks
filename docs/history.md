# History: why the rules are as they are

`AGENTS.md` and `docs/agents/*.md` say how the app works now. This file keeps what they no longer say: when things
came, what they replaced, and the owner's own words that explain why a rule exists. It is grouped by area, the same
areas as the detail files; within an area by topic. Nothing here is a rule by itself: where it disagrees with a detail
file, the detail file says what is current.

- The shell: loading, controllers, headset settings, focus mode, sound, occlusion, ships, live updates (`docs/agents/shell.md`).
- Shared rooms and the PC's trackers, with the history of every `FORMAT` bump (`docs/agents/shared-rooms.md`).
- The built stories (`docs/agents/stories.md`).
- The studio (`docs/agents/studio.md`).
- Testing (`docs/agents/testing.md`).
- The house rules and the owner's working words, the headset bench, and releases and the md files (moved out of
  `CLAUDE.md` on 14 December 2026; `CLAUDE.md`, `docs/agents/bench.md`, `docs/agents/releases.md`).

The longer retellings that were moved out of the detail files, word for word, are in `docs/history/<file>.md` (`testing.md`, `shell.md`,
`shared-rooms.md`, `studio-spec.md`, `specs/cdk5-superseded.md`); finished plans, session records and reviews are in
`docs/history/plans/`, `sessions/`, `audit-2026-11/`, `dive-look/` and `stories-screen/`, the multiview experiment's
numbers in `multiview-2026-12.md`, `AGENTS.md`'s longer map until 14 December 2026 in `agents-map-2026-12.md`; the running record's step lines (`docs/now.md`) once more than 24 hours old in
`steps-<YYYY-MM>.md`, a month a file (`tools/docs/now.mjs`); `docs/agents/layout.md` lists them.

## The shell (moved out of AGENTS.md, now docs/agents/shell.md)

### Loading
- 29 October 2026, the owner: "some rooms like 'the future' take a little time to load" (why stories load in steps).
- Until v102 the headset's loading card also had a ring with the share done on the left wrist, where the menu's clock sat.

### Controllers after standby (`HOST.inputsGuard`)
- v124; the owner, 8 November 2026: "sometimes after sleep the controllers cannot click on buttons and one has to open the quest menu and close it again".
- Until v130 the guard acted only from the session going hidden until a minute after it was visible again (the tests' pretend headsets swapped their sources by hand: nothing on a headset needed the window). Since v130 (the owner, 10 November 2026: "Sometimes the right controller cannot click after standby and only going quest menu and back lets it click again") at any time of the session. Pressed and not heard came in v130.

### Headset Stories screen, Repeat, Anchor, history entries
- v267 (2 December 2026; the owner, 26 November 2026: "we need to be able to run the stories screen independently in the future"; 2 December: "yes do it next"): Enter VR or AR from the start page opens the landing (`packages/landing/`) instead of the first story; two designs were judged, the hidden package taken as step 1 and the shell's own headset layer left for the shared library. Since then the first card (airports) loads from the headset's Stories screen where until v266 it resumed at once.
- v268 (3 December 2026; the owner, 3 December 2026: "do the shell owning the headset layer"): slice 1 of step 2. The shell draws the headset's Stories screen itself (`home.js`, `HOST.home`, built from `tools/home/`): Enter VR or AR from the start page opens it with no story loaded, a card hands the session to its story (`HOST.run`), and a story that cannot open keeps the session and says why on the header. Why: the landing was a story in disguise (an engine copy of the cards in a package that had to be loaded); the menu, the ships and the Update question now find their scene through `HOST.stage()`, which is the groundwork for slice 2 (the stories' own copies of the Stories screen removed). The landing stays as the fallback; `shared.js` changes only in its no-story paths (no `FORMAT` change). `docs/stories-screen/plan-step2.md`.
- v270 (3 December 2026; the owner, 3 December 2026: "do the shell owning the headset layer" for the Stories screen; for the sticks, after the studio had them in v269: "ok lets make the left stick turn about the axis facing us instead. and we flip the sticks left right functions when the trigger is pressed so that one handed can still access all options"; "then we make this stick behaviour when an item is grabbed the same as this in all stories too"; "the stick should always turn an item around its own axis"): slice 2. The Stories button inside a story shows the shell's own screen (`HOST.home` api 2, hosted mode: the story calls `hosted()` once a frame, the cards are kept for the session), the engine's landing parts and the studio's hand copy of the screen go, the landing package is inert, and every package says `"needs": 270`. While a grip carries a story's scene or panel the sticks steer it as in the studio: size and tilt on the left, push and spin on the right, the carrying hand's trigger swapping them, all about the thing's own axes. Decisions of the build (the main conversation, 3 December 2026, taking the planner's recommendations): up pushes away in every story, which reverses the stories' old stick (up pulled nearer) and is said in `whatsnew.json`; tilting works only with Free moving on, with it off both sticks spin and the spin stays and is shared (`roomQ` takes a pure yaw, no `FORMAT` bump); the carried panel is never sized; the studio's carried panel gets the same sticks (its scene is never carried); the cards stay in memory for the whole session (measuring on a Quest is open); `packages/landing` is not deleted. Why a conditional reset of the panel's spin (`XR.pYaw`): the room's rounded echo of the device's own yaw comes back after each release and would wipe a plain reset. The plan: `docs/stories-screen/plan-slice2.md`; the docs: `docs/agents/shell.md`, "Hosted mode" and "The sticks while carrying".
- v271 (4 December 2026; the owner's wish after v270's repeats on the Quest: Stories opens at once, the first time too): the closed Stories cards are drawn and sent to the graphics chip in the background while a story plays (`HOST.home` `warmTick`, `HOST.home.warm`), one step every 6 frames or more, paced by a bench script's numbers on the Quest (a draw and its upload in one frame missed a frame each; apart, neither did). The review's fix round: the step due is found before the guards are read (no garbage a frame once all are warm), no warming in a shared room away from every station, none while the story builds or primes its own sets (`GL.jobPend`, `PRIME.q`) or a pinch is held, a card whose draw throws left out; the smoke step checks the gap, the quiet after, a set change, a room, a held trigger and a build. Why not inside the stories' build budget, as the handover proposed: that budget is each story's own (`BUILD`, an engine part), and the cards are the shell's; the home paces itself on the frame times it sees. The v270 note's "at once in every story" was true only from the second opening, which v271's note says. The third repeat's redraw was a story of the other set (the dive, Experiments) run in between, not a reload: `HOST.menu.follow` rebuilds the story cards when the set changes, and the warming draws them again.
- v272 (4 December 2026; the measurement of v271 on the Quest that morning): a held trigger, grip or pinch holds the warming of the Stories cards back for at most 5 s of one unbroken hold on that hand (`WARM.hold`, `handsBusy`; `HOST.home.warmHold` for tests and the bench). The Quest lying unworn read its left hand's button 0 as pressed for 20 s on end (job `20261204-055428-syvf`), so v271 never warmed there and behaved as v270; with the pinch hidden by the bench script it worked (17 of 17 cards about 1.5 s after the wait, the first opening drew no card). Two later probes caught no stuck button (both hands up, poses present but emulated, nobody wearing it), so they could not say whether tracking separates a stuck hand from a resting one: hence a time limit, not a tracking check. The cost of warming during a real long carry (about +0.3 to 0.5 ms of p95 for 1.5 s) was judged acceptable. Measured: `docs/headset-runs-2026-12-03.md`, part 7.
- v273 (4 December 2026; the Quest the same morning, `docs/headset-runs-2026-12-03.md`, part 9): the slow second frame at every opening and closing of a story's Stories screen (16 to 19 ms) was not a panel: the story's frame took 2 to 4 ms; `HOST.setUrl` wrote the address and the page's title in the frame, and the browser's own work after it missed the next frame. Taken away for one opening the frame was on time; in a headset session the address and title now wait for its end (a room's address still goes at once). The fresh page's first opening also drew the cards' textures for the first time in one frame (25 ms): the warming now draws each card once, unseen; and a card lit by a ray is sent as its outline's bands, not whole.
- v274 (4 December 2026; v273 measured as shipped, `docs/headset-runs-2026-12-03.md`, part 10): v273's note was wrong for openings 2 to 5 (still 15 to 19 ms) and for some closings; in one bench job on v273, in one story (airports) with arms run once each in turn, each send of a lit card's outline bands was followed by a late frame (16 to 25 ms) and each whole send was not (9 to 11 ms): the late openings point to the bands, why is not known. A lit card is sent whole again, the bands kept behind the bench switch `home.bands`; and a card lit at the last close is no longer drawn dark and lit again as the screen reopens (the rays cannot reach hidden cards). That saves an update; sent whole, the second draw was on time in 4 of 5, so it is not known to matter for the late frames, and the arm that kept the light at the close had slower closings, not explained.
- v278 (4 December 2026; the owner on the worn Quest 3 with v277, bench mode off: "looks like the shell or something reloads repeatedly and i cannot watch a whole story and end up on the stories cards screen after some seconds", "Dropped out, then cards", "Every story I tried"): in the run logs a playing story went back to t = 0 with the Stories cards up 2 to 8 s after it began, in the same session and story instance, with no `hidden`, error, load or reload logged. Not reproduced in a pretend headset (the owner's settings, holds, a hand, a worn controller; nothing reset in 25 s), so no fix: v278 adds a trace to the run log instead (`putback` events with the caller's stack, and `blurred`, `unblurred`, `inputs`; `docs/agents/shell.md`, "Run logs") so the owner's next try names the path. The candidates then: the hosted Stories-screen warming of v271 to v274 (the timing fits, no path found), a shared room joined again by itself once bench mode was off (`xrBegin` calls `xrFreshStart` when `XR.inRoom` changes), accidental presses on the panel, system overlays.
- v279 (4 December 2026; the owner after trying v278 on the worn Quest: "it also said it lined up from some spots when it happened twice, might be that"): v278's trace named the path. Every put-back came from `xrBegin` (`XR.inRoom` true, then false: `xrFreshStart`), every 10 s of wall clock, whatever the story, after a second in which the story stood still: the headset joined a shared room by itself and dropped out of it again. The joiner was the places' survey (`placesStep`, every 10 s while not lined up, its schedule begun again at each change of the room's code, so it never slowed): the headset kept the place (its anchors) of a room calibrated on 26 November that the test relay had forgotten in a restart, and whose copy (`collabRoom.<code>`, the last 8) the device no longer kept, so the relay's 4004 ended the join (`closed`: no copy to revive it from, left, not on purpose), nothing marked the room, and the next survey joined it again; on the way it lined up from the place's spots (the owner's "lined up from some spots"). Bench mode had hidden it for weeks: while it is on no room is joined by itself (`benchBars`, v239), and the owner switched it off that day. The fix (`shared.js`): a room joined by itself that never takes the device in (4004 with no copy, another room under its code, refused before its welcome) is not joined by itself again on that page, only offered, with the log's `auto join failed` { code, why }; and such a join is no room to the stories until its welcome (`roomOn()` for `HOST.room.inRoom()` and `away()`), so a story is neither hidden nor restarted by one that never arrives; the place's notice comes with the welcome. The run log's trace drops v278's warm-up experiment and gains `room` events (`docs/agents/shell.md`, "Run logs"). The collab round `--autojoin` makes the fault (a pretend AR headset, a relay of its own with a password and `--unlisted`, the relay's answers 0.7 s late as the test site's were) and caught the 10 s rhythm before the fix.
- The headset Stories screen's layout dates from v109; until v109 it had Repeat's buttons and the Anchor button; Sound check was a panel of it until v109.
- The back button on phones (`HOST.hist`) came in v109.
- `HOST.xr.request(mode)` in every story's `xrStart` since v119.
- VR asks for less: a Quest 3 left VR for its home at once with the full list (October 2026).

### Four headset settings
- The owner, October 2026: "the settings systemwide, with the default being that everything is 3D"; 29 October: "add subtitles in the headsets as a switchable option per room" (replaced on 26 November 2026, v215: "make subtitles per headset", then "add a room default for subtitles too": each headset's own, in a room its own choice over the room's default, never sent or stored and forgotten on rejoining; the Shared dialog's row sets the default, and a change of it takes every headset back to it); 30 October: "an independent switch for the small labels that are shown inside the 3d models and one for the larger ones like the play pause cards? the smaller models should be on top by default and the other ones should be 3d by default", and "the name tags go into the same category as the cards and are 3d by default, keep all choices 3d, on top, hidden for both".
- The labels moved to a new key (`xrLabels2`) in v100. The two sound switches came in v100.
- Frame rate read-out: v118 (the owner, 5 November 2026); double press of B or Y v119 (the owner, 6 November 2026: "Fps counter should start with a hotkey like double press b or y"). *NN fps of 90 Hz* since v136.
- Refresh rate: v136; the owner, 11 November 2026: "make sure that we get a good framerate everywhere, even in the lobby with only the stations visible i could not reach 90fps". Until v136 nothing asked for a rate, while the read-out painted 72 green. Foveation and Resolution rows' defaults are as before v136.
- Automatic quality: v145; the owner, 14 November 2026: "Do a performance review of this whole webxr app focused on getting high fps at all times". Auto off gives what was there before v145. The refresh rate first on every headset (90 to 72 Hz before foveation or resolution): v151; the owner, 16 November 2026: "fallback first to 72 fps before reducing resolution etc" (until then only a Quest 3S, a Quest 3 last).
- Real-world occlusion setting: v119.
- Your menu shown to your circle: v120; the owner, 6 November 2026: "the menu window of each person should optionally be visible for everyone so that i can explain it easier", then "menu shown to others in my circle". Same-bytes skip v121; people walking between circles moved `cver` until v136. v139 (the owner, 12 November 2026: "Menu sharing not working, i turn it on but the others in the same studio circle dont see it"; not reproduced: in `node tools/collab.mjs --menus` with `MENUS_STORY=studio` B draws A's menu at a studio circle) added the `toBlob` and `FileReader` timeouts, the `toDataURL` fallback and the note of who sees it.
- Moving with the sticks: v125; the owner, 8 November 2026: "Add Movement in vr mode, maybe with sticks, switchable by double pressing a stick?". Until v132 either stick's double click toggled it; since v132 the right stick's is the spaceship's; since v133 the right stick's press counts only at its middle while a ship flies. No page says `ownSticks` since v125.
- In a shared room, elsewhere: v128; the owner, 9 November 2026, after trying it: "should also work in shared rooms everywhere when the user is in vr and not in the same room".
- The studio's two stick modes: v125; the owner, 8 November 2026: "i want stick movement in studio mode too, just make it switchable with the double stick click so that i can switch between the two modes of stick operation in studio mode". Left stick only since v132.

### Focus mode, phones and tablets
- Focus mode: v106; the owner, 2 November 2026: "on a mobile device, phone as well as the ipad it needs less of the ui, maybe just a small bar and subtitles so the main focus is on the 3d models"; on by default there with a Text button to bring the panel back, each chapter's title shown briefly, explore's controls in a pull-up drawer. AR in its top bar since v109.
- Phones and tablets: v109; the owner, 3 November 2026: AR more prominent where a phone has it, a top bar that fits, the back button, "mobile browsers do not properly fullscreen", and "on iphone and ipad one goes back when they want to move the story timeline on the bottom".
- Phone AR menu: v125; the owner, 8 November 2026: "No access to menu in ar on android, make it one button on the top right".

### Panels per story, developer mode
- Panels per story: the owner, 29 October 2026: "i would want that for every story as an independent per story toggle maybe inside the clock menu". A and X play and pause nothing since v125.
- Developer mode: v125; the owner, 8 November 2026: "A box at the beginning of a session that tells me the most recent changes and what i should test, optionally enabled when in 'developer mode' a switch in the menu". `whatsnew/` history since v144.

### Sound
- Sound by mode: v124; the owner, 8 November 2026: "On mobile and desktop default to no sounds and no narration until manually enabled, in ar and vr default to sounds but no narration"; "narration in headsets should stay on when its turned on once".
- The page mute on by default since v109; the owner, November 2026: "Default to sound off in all modes" (kept for pages). The headset session's own mute off by default since v124. The Narration switch v100. Narration decoded only when audible v145. The studio's `OfflineAudioContext` exception v111; a voice recorded with a movement through `monoWav` v125.
- Sound effects: the owner, 29 October 2026: "nice sound effects to everything"; after phase 1: "sounds are fine, go on", and explore mode gets sounds too. Phase 1: the shell's own sounds and a quiet background per story. On by default since phase 2. v100 (the owner, 30 October 2026, after listening to every story's track): "remove the background hums, they are not good, i like the interaction feedback and the small woshes and beeps. make it so that we have a switch for sound effects and one for narration, both global in the clock menu and the shared menu on the desktop"; "flock and pass it on can keep their sounds as is, all other background noise can go"; "vacuum sounds keep". The machines' hum, `machine`, went in v100 with its four spans in the tour, the muscle, PET and mutation stories and its two explore-mode uses (ATP synthase's rotor, the PET scanner's ring). The calm tone, the robots' room tone and the soil story's wind went too.
- The narration in headsets: v124; the owner, 8 November 2026: "narration in headsets should stay on when its turned on once but should also have a global setting where i can turn it off or on for every headset in the room at once (each headset could still turn it on or off individually and this would then reset once the headset goes into the lobby". Studio emitters ignoring the switches since v111. Spaceships' sounds v132.

### Real-world occlusion
- v119; the owner, 6 November 2026: "also plan for adding the occlusions", "occlusion should be on by default".
- v124: until then depth sensing was paused while unused, and a Quest whose depth was paused from the session's first frame (setting *nothing*) never gave it back (the owner, 8 November 2026). `paused` in `state()` went in v124.
- After a sleep: v131; the owner, 10 November 2026: "Occlusion stops working after longer sleep in quest 3s? Maybe in 3 too, will test". Until then everything was decided once a session and nothing asked again; failures were silent. The state fields `lastDepthAt` and the rest came in v131.
- Merged room: v145 (a scan of 40 planes was 80 draws and 40 uniform sets a frame).
- The room scan no longer hides by default: v195; the owner, 24 November 2026: "Real world and people occlusions work fine in AR, but if there is a room scan it does not really occlude well usually, so can we make that room scan not occlude by default?". The default went from `'both'` to `'depth'` (the live depth alone), and the words with it: the live depth hides behind everything it sees, not only people, so *room and people* / *room* / *people* / *nothing* became *yes* / *yes, with the room scan* / *room scan only* / *nothing*, in that order. The keys (`xrOccl`, `#occl=`) stayed: `xrOccl` was only ever written when a person pressed the row or a link set it, so a headset that never chose follows the new default and one that chose keeps its choice; no migration. A studio scene's *Always* (`scene(true)`, the studio's `'both'`) became the depth alone for the same reason; `'both'` by name still works.
- Smooth edges: v195; the owner, 24 November 2026: "Occlusions have jagged edges, can we smooth them? Make that a switch in case it costs lots of performance?". The depth (320 x 320 an eye on a Quest 3) was read one texel a pixel, so every edge of a real thing was a staircase of texels. Option one of the design the owner agreed: four taps blended by hand (the session's texture may be an integer one that cannot be filtered linearly, and it is the session's own, set to nearest), mixed in metres since a window value is not linear; a tap with no depth makes the pixel take the nearest texel, so no depth is never blended into a real one. A switch, off by default, because its cost on a headset at 120 Hz was unknown; off keeps the old shader exactly. Not built: dithering, smoothing over time, soft fades.
- Smooth edges on by default: v196; the owner, 24 November 2026, after trying v195 in a Quest 3 in AR: "OK, the new settings work, so my defaults would be Real world hides: yes, and Smooth edges on. And that should be the defaults." *Real world hides: yes* (`depth`) was already the default; `xrOcclSmooth` is still written only when a person chooses, so a headset that never chose turns it on and a stored `off` stays off. `tools/perf.mjs` sets it explicitly in its occlusion scenes, so their numbers stay comparable with v195's.

### Developer notebook
- v142; the owner, 13 November 2026: "a developer notebook function where i can directly record some spoken audio in ar or vr and then it gets transcribed ... and i can also attach a screenshot ... the more direct the better"; "holding y or b to record".

### Sharp text (WebXR layers)
- v174; the owner, 20 November 2026, sharing the WebXR user-studies site's rendering lab (`web/lab/`, its *Composition
  layers* page): "the lab folder here includes a trick to make text supersharp in vr and ar on quest". The trick: the
  panel as a quad layer the compositor draws itself. Then "do it" to a switchable test in the shell for the story panel,
  off by default, all four values live in one session so the owner can compare on a Quest. Behind with a hole is the
  lab's (and three.js's webxr_vr_layers) pattern; in front is there in case the compositor ignores the eye buffer's alpha.
- v175; the owner, after trying v174 on a Quest: "the sharp text works, what are the different settings for? all of them
  do it so just use the cheapest one per default". *layer* became the default (under a new key, so devices left on *off*
  while testing start on it): the cheapest that keeps rays, dots and the menu over the panel (*in front* costs the same
  but covers them; *for text* adds the compositor's filter every frame), and a session makes only the two layers its
  value needs (v174 made four for comparing).
- v176, after a review of the default: on by default only in Quest Browser (its half extents are its own: a browser that
  follows the spec would show a quarter-size panel in a dark one); layers are the first thing the VR ladder drops; a
  failing layer puts its panel back and is retried; the notebook's pictures pause the layers for a moment. Left as it is:
  in AR a real hand in front of a panel behind the scene does not hide it (no fix with layers; the owner to decide).
- v177; the owner: "no sharp text is also important in ar, it is ok that it does not hide in that case, also make the
  menu use the sharp text feature". Kept on in AR; the headset menu became a third layer, behind the scene only (in
  front, the fallback, it would cover the Story tab's mirrors, the notices and the rays that point at it).
- Tried: the owner, 20 November 2026, after v177 on a Quest: "this works and does not cost a lot".

### Spaceships
- v132; the owner, 10 November 2026: "if we double click the right stick in ar or vr mode we get a little spaceship that we can control with the right controllers position in space, it is automatically going forward and the grip is brakes/reverse, trigger is shooting, each ship has a shield and health, shield fills up again, health does not, both get lower when hit, first shield then health, a is boost but that only lasts briefly"; steering "like a joystick is better since otherwise one could not fully turn", "new ship after 5s", ships seen by "everyone", practice targets alone "yes totally, maybe some ships that also fly around"; then "leave the drifting targets and the drones in when more join so players can also coop against them, also add some addons like additional boost and faster shooting for some times and reinforced shields pickups that spawn from time to time".
- Steering: v132 flew by the controller's tilt like a joystick (its roll turned, its pitch from the angle held at launch climbed and dived: in the history at v132); v133 (the owner, 11 November 2026: "please also add joystick controls for the ships, right joystick should control left right with left right and up down with up down", "the pitch of the up down should be reversed like in flightsim", "also remove the controller motion steering from the ships for now, its not working well anyway") moved it to the right stick and removed the Steering setting `xrShipSteer`. The right stick's press counting only at its middle came in v133.
- Loops: v134 let it loop (the owner: "the sticks should have more freedom so that one can do a looping": pitch a rate, bounced off floor and ceiling); v137 took it out (the owner, the same day: "Airplanes should not be able to do a looping after all, switch them back to how they were before"); in the history at v134.
- The arena: until v138 round where the pilot stood at launch, 5 m along the floor, turned back within 0.6 m of its edge and bounced at it; v132 to v138 the room scan's planes bounced it (`planesBounce`, with a bump). v139 (the owner, 12 November 2026: "Planes have a limited range from when i start them it feels, should be unlimited with enemies following around", then "the real walls also should not block them, they are unrealiable") removed the edge and the planes; the set follows the pilots since v139.
- v135: a bolt that a non-leader device said hit was lost before; a given pickup came back on such a device 3 s later; a headset back from its system menu took everyone for gone.
- v134, the owner: "ships and pickups have a black halo around glowing stuff in ar" (why `ADD` custom blending). Nothing see-through for the frame rate: v131. Performance pass: v145.

### Hot reload and live updates
- The owner said go, 29 October 2026. No swap in a session unless quiet: v145. In a shared room: v136. Until v111 `HOST.live` looked at the stories only, so a station of the design room asked every page and headset to update, and a page on its Stories screen reloaded itself.
- v193 (the owner, 23 November 2026: the CDK5 story's author should "just work on her story and do it on dev so she can
  directly see the results"): `tools/packages/publish.mjs`. A package-only change needs no new `VERSION` (the index's
  fingerprint reaches every page; checked headless), which also keeps her pushes from colliding with the maintainer's
  releases in `sw.js`, `version.json` and `whatsnew/`. The check found that a package fetched fresh lost its offline copy
  (`sw.js` kept it under its `&fresh=` address): fixed in the same release.

### Inside a story
- Focus mode's framing came in v106. Every story has a recording since v109.

### Shared engine parts (v168)
- The owner, 18 November 2026, on turning the stories into packages the studio can host and colleagues can write:
  collapse the code copied between the sixteen stories ("yes that makes sense"); older stories may take the newer
  engine's ways; colleagues' stories come in through git, each "all contained within a folder and independent from the
  rest of the app"; our own stories stay in git as they are, with a button to copy one to the relay to edit it there.
  Step 1 (v168): every built story's engine shares one version of each family in `tools/engine/`, with nothing meant to
  change in what a story shows.
- Step 2 (v169): story packages (`packages/<key>/`, `tools/packages/SPEC.md`, `docs/agents/packages.md`). Trusted code
  only, from the app's own folder (not a sandbox: the owner's "lab colleagues and people i trust, others can just host
  their own version"); their own cache, so a package changes without an app release; the example `hello` hidden. From
  the review: a package file is cached under its whole address with its version, so a slow network never answers a new
  address with an old file; the start waits for the packages' index only when the address names a package; the check
  runs a package's own build only when asked (`--build`), as it is a pull request's code.
- Step 3 (v170): arrangements, a story's copy on the relay retimed and rearranged (`tools/engine/SPEC.md`). The owner:
  stories stay in git, "a copy button to copy them to the relay and then edit"; "rearranging and timing etc, no logic";
  captions with live numbers. A copy is a relay scene (`{ studio: 1, story }`), so the relay needed no change; every edit
  names what it changed from and is dropped, never misapplied, when the story has changed. As built, a lengthened
  chapter plays longer and its narration line by line (the recording is the clock), a shortened one cuts lines.
- v171 (the owner: "each story folder could be removed without influencing any other parts"): the kit moved from the
  tour's folder to `tools/engine/kit.js`, so no story folder is a library of the others; `tools/release.mjs` writes
  `sw.js`'s story files (`SHELL`) and narrations (`AUDIO`) from `stories/list.js` and `audio/`, so a removed story can
  never leave a missing file in `SHELL` (one fails the whole offline install); the smoke test's stories come from the
  list, and `tools/collab.mjs` leaves out the rounds of stories no longer listed. Removing one of our stories is now its
  entry in `stories/list.js`, its files, the design room's props, the steps that test it by name, and a release.
- v185 to v187 (the owner, 23 November 2026: every story a story package "like the new ppicell"): the stories moved
  into `packages/<key>/` one commit each (`tools/packages/move.mjs`, a one-off script deleted on 7 December 2026), the three hand-written ones wrapped as they were
  (v187), `STORY_LIST` left empty. v187's update test found a new page given the browser's old `stories/list.js` (ten
  minutes on GitHub Pages; a reload's memory cache), which named stories that had moved: `index.html` now loads it as
  `stories/list.js?v=<its fingerprint>`, stamped by `tools/release.mjs` like the shell's release. Shared sets stay with
  their owners and are read by path (the lean route; a shared library later).
- 4 December 2026 (the owner: "lets just make it so that each story is an independent folder that can easily be merged
  into git without changing the shell itself aside from that one list file"): each story's place moved into its own
  `story.json` (`order`: 10, 20 ... 200), and `packages/order.json` and `version.json`'s `packages` block went (no page
  read the block). A story's branch now touches its folder and `packages/index.json` only; `tools/engine/all.mjs` ends
  with the scan, which settles a conflict in the index.

- v202, the owner's headset notes of 25 November 2026 (Quest 3, Quest Browser 157). "In VR the texts are not sharp,
  neither the panels in the stories nor the menu. We should do the same trick as in AR": the VR ladder's `noLayers`,
  set by one VR session that closed by itself (or whose page went with it), had held for good and for AR too; now two
  in a row, VR only, an old drop forgotten once, and every session's request logged (`xr session`). "These corners look
  a bit glitchy ... change the outline of these cards so that it matches the top bar, or the top bar so that it matches
  the rounded corner": the headset cards' colour bar clipped to their outline. "Later should be the default and got it
  should be the greyed out button on the right so that it's actually an active step": What is new's buttons swapped.
  "Moving with the sticks ... make the left stick continuous instead of like in angles" (the turning stick): *Turn:
  smooth* (the default, up to 90 degrees a second) or *steps*.

## Shared rooms and the PC trackers (now docs/agents/shared-rooms.md)

Moved out of AGENTS.md (docs/agents/shared-rooms.md); the facts and the owner's words that explain why rules exist.

### FORMAT bumps (networks-10 to networks-80)

networks-80 (17 December 2026, XM, extras as modules, the spaceships first; networks-v373): the spaceships left the shell for an extra (`extras/ships/`, run through the shell's slot `HOST.extras`), and their room traffic moved under the extras' own names: a person's presence carries `x: { <key>: ... }`, each extra's own part under its key (the ship was `sh`), and an extra's effects go on the room-wide key `x.<key>` (the ships' `x.ships`, was `ships`). An older device would neither show nor send the ships the new way, so the room refuses it. The owner, 17 December 2026: "i want the planes functionality to be independent modules, like the stories they should be easy to remove or swap out without a lot of code changes, just removing or replacing the file should be enough"; the folder "extras/<name> since it can be anything not just a game"; the right stick's double click and A "stay for games"; the studio's goggles start "any game they name"; and "spaceships need to be modular, not sure about the flight since that is a studio feature to me" (`docs/agents/shell.md`, "Extras"; `extras/README.md`).

networks-79 (16 December 2026, RL, the room's story lock, and SF, a story's state without FORMAT; both in one release, networks-v371 on 17 December): the room's key `storylock` `{ mode, by, at }` (`mode` `'all'`, `'panels'` or `'scenes'`; `''` or absent: off), set by anyone from a full menu's Circles tab or a page's Shared dialog: one lock for every circle's scene and panel, the panels only or the scenes only, circles added later and every pick at an All stories circle too, winning over each circle's own lock while it holds (each circle's own comes back when it goes off; the studio's circles keep theirs). An older device would let its grip move what the room locked, so the room refuses it. The owner, 16 December 2026: "lock all story panels switch in shared rooms"; asked what it freezes: "panel and scene but its possible to only lock the panels or only lock the scenes"; and "also make one that only locks the story panels in place while the content can still move" (`docs/agents/shared-rooms.md`, "Two locks"). SF: the owner, 16 December 2026, asked "where do we stand with modularity and independence of stories and shell?" and chose "Story state without FORMAT": a story's `collab.state()` is no longer in `FORMAT`. The room carries each story's state version with its state (its `COLLAB_V`, the state's `v`, 0 where none; a station's view gains `sv`), and a device whose copy of the story has another neither applies the station's state nor sends over a newer one; an older copy is fetched again or asked to reload, a newer one writes over an older copy's state (`docs/agents/shared-rooms.md`, "A story's state version"). This is the last bump a story's state needs: an older device would apply a newer copy's state and write its own over it. From networks-79 on `FORMAT` moves only for the room's own keys, the studio's records and the state of a story with no `COLLAB_V` (which adds one first, better). Why the version is the state's own `v`: every story with a `COLLAB_V` already sent it, so no story's code, built file or fingerprint changed (checked on 17 December 2026: no story's state used a top-level `v` for anything else; `tools/packages/check.mjs` warns on one since the review). Why a newer copy writes over an older one, not a rule both ways: versions only rise, so a station whose state came from an older copy would be left with nobody able to write it once every device had updated. Why the live updates' question and no line in each story's panel: it already says where the room and this copy differ, in front of the person in a headset, the same way for every story, with no story code. The review's fix round (17 December 2026): the question is withdrawn when the station is left (it stayed up before), says the site does not have the newer copy yet and offers no Reload (one could not help: the swap comes by itself once the site has it), and the round tests a real second copy (a page whose airports `main.js` says `COLLAB_V` 2) and the station's view with a pretend headset. The owner's answer in the dialog on whether the room lock holds the presenter: "Presenter held too".

networks-78 (12 December 2026, PR, presenter mode, for the event of 14 December): the room's key `pres` `{ on, id, nm, by, at }`, written from a device in developer mode while Everyone into one story holds (and by a presenter's own page back after a reload): every headset but the presenter's points at nothing but its own menu, and nobody's ray but the presenter's is drawn; the owner, 12 December 2026: "A switch for presenter mode (where everyone can be put into one story by the host) where noone can use their hands or has beams but the presenter" (`docs/agents/shared-rooms.md`, "Presenter mode (developer mode)"). In the same format (AC, the same day, for the same event): the room's key `storiesoff` `{ off, by, at }`, written from a device in developer mode (the Shared dialog's tick boxes, a page of the headset's Debug tab): the stories in `off` show no card at any of the room's All stories circles or its arc, on headsets and pages, and a pick of one there is refused; a story already playing keeps playing; the owner, 12 December 2026: "The ability to deactivate things from the all story arc in shared rooms, list with tickboxes" (`docs/agents/shared-rooms.md`, "Stories switched off at the circles (developer mode)").

networks-77 (9 December 2026, v359, HB): the Draw lab's hidden-balls scene gains the cut a+b1 (a's outside set and b1's flat near balls at once): `cut` and `pick` may read `ab1`, a verdict `v_ab1`; drawlab's `COLLAB_V` 3.

networks-76 (9 December 2026, HB, the hidden-balls scene the owner decides in; `docs/plan-2026-12-08.md`, HB): the Draw lab's `collab.state()` changes shape: its scene *Hidden balls* adds to `ctl.hidden` the crowd, the cut, the size, Blink, the pyramid, the verdicts `v_a`, `v_b1`, `v_b2`, `v_c` and the pick (drawlab's `COLLAB_V` 2). Released with networks-v358.

networks-75 (8 December 2026, V2, the network viewer outside editing; `docs/plan-2026-12-08.md`, V2, the owner: a data network is mostly used with editing off): the studio's data network record (`w.<id>`) gains `grab` and `view` (`'edit'` when only editing may move it or change its view; absent, the default: anyone, a visitor too) and `card` (its node card's shared place, `{ p, q, ts, h }` in the items' frame, moved by hand with `ts` and `h: 1` while held; absent: beside the network), kept in `layout.json`; `card` never in Undo. An older device would drop them: its visitors neither move the network nor change its view, and its card stays beside the network. The card of your own (the node a device pressed last) is never in the room.

networks-74 (8 December 2026, P5, the studio's linked copies): the studio's group record (`g.<id>`) gains `pf`, a placed prefab's link to its prefab (`{ scene, path, name, saved, kept?, at, yaw, s, pids, ids, off? }`: which prefab and version, where its frame stands, the prefab's ids and this scene's pair by pair, unlinked), kept in `layout.json` and Undo. An older device would drop it, and its copies would follow their prefabs no more. Only a field was added; nothing changed meaning.

networks-73 (8 December 2026, NA, the data network's look): the studio's data network record (`w.<id>`) gains `nodeK`, `nodeB`, `picK`, `linkW`, `linkB` and `nameK` (node size and brightness, picture size, link thickness in pixels and brightness, name size), each kept only when it differs from 1. An older device would drop them and draw the network as made. Only fields were added; nothing changed meaning.

networks-72 (8 December 2026, v330, Record every device): the room's key `rec` (`{ on, by, at }`, written from a device in developer mode: every device in the room records a run log with its hand lines while it is on, at most 30 minutes). An older device would record nothing. Only a key was added; nothing changed meaning.

networks-71 (8 December 2026, v329, the join and leave sounds and a pick held for the presser): the room's key `hush` (`{ on, by, at }`, written from a device in developer mode: no device in the room plays the join and leave notes), and a station's clock `st.<id>.play` may carry `hold` (`{ by, at }`: a story picked at a circle held at 0, paused, until the presser's own copy has loaded, at most 30 s). An older device would play the notes and start the story as the pick came. Only a key and a field were added; nothing changed meaning.

networks-70 (8 December 2026, everyone's settings back to the defaults): the room's keys `reset` (`{ at, by }`, a one-shot stamp: every other headset in the room back to the app's defaults once, developer mode off) and `fresh` (`{ on, by, at }`, Defaults on joining: every headset that joins starts from the defaults), both written from a device in developer mode. An older device would ignore both and keep its settings. Only keys were added; nothing changed meaning.

networks-69 (7 December 2026, Everyone into one story): the room's key `same` (`{ on, st, story, by, at }`), written from a device in developer mode: every headset in the room at the room's All stories circle with that story, locked there until released, the other circles hidden in the headsets meanwhile. An older device would ignore it: its headset would walk out of the story and show every circle while it holds. Only a key was added; nothing changed meaning. The owner, 7 December 2026: "i have for example 20 headsets in one physical room and i want to put them all in the same story as if they clicked the card and entered it, should be not a lot of effort", "put in developer menu so not everyone can access it easily", and, asked how: one shared scene at the room's All stories circle, "locked until i release and the other rooms cards are not even visible during that".

networks-68 (7 December 2026, airports on the template): airports' `state()` became the shared `XDEF` form, `{ v: 1, tab, scene, ctl, closeMode, closeK, closed, sel, pathEnds, hubsBy, color, pillars, routes, iso }`, every airport by its index (`closed` a list, `pathEnds` two ends or null), where it had sent `{ tab, color, pillars, routes, hubsBy, iso, closeMode, closeK, closed, sel, path }` with airports by code and no `v`; an older device would have misread it.

networks-67 in step 17 (7 December 2026): a data network's record (`w.<id>`, `datanets` in `layout.json`) gains `kinds` (the link kinds drawn), `hide` (the hub kinds hidden), `layers` (the layers on) and `marks: false` (the map's labels hidden), each kept only when it differs from the pack's hints; an older device would drop them and draw every kind, hub and layer. The sharp pictures and names near the eye are each device's own and never in the room.

networks-66 in slice N2 (December 2026): the studio's `state()` gains `w.<id>`, a data network's record (its place, width, data folder, look, links drawn, size, colour and name columns, layout, `sync`; saved as `datanets` in `layout.json`), and `wr.<id>`, its selection at the circle (`{ fp, n, at }`: the pack's fingerprint, at most 12 node indices, the room's clock; never in `layout.json`, Undo or the draft; absent while its `sync` is `'own'`), which an older device would drop, showing no network. networks-65 in v297: the studio's `state()` gains `k.<id>`, a link card's record (its place, title, text, address, picture and colour; saved as `links` in `layout.json`), which an older device would drop, showing no card; a press of one leaves nothing in the room. networks-64 in v259: the studio's `state()` gains `n.<id>` (a network's record) and `nr.<id>` (its room outcome: the game's number and start, the nodes as member or item ids, never names, the threads and the room's best; the example scene *Small World*), which an older device would drop, playing no game and drawing no threads. networks-63 in v238: the Back into the cell story's `state()` has `pw`, the example pathway picked in explore mode's Pick tab (its `COLLAB_V` 6), which an older device would ignore. networks-62 in v237: the crowds story's `state()` keeps four more controls per scene (`crowds_fall`, `crowds_minpx`, `crowds_sure`, `crowds_cap`), which an older device would ignore. networks-61 stood from v215 to v236; v216 to v227 changed no room key and no story's `state()` (v227's `claim()` fix changed only when a peer-to-peer host builds its hub, not what is sent).

(FORMAT networks-10; networks-11 when the eighth story came, networks-12 the ninth, networks-13 the tenth, networks-14 the eleventh, networks-15 the twelfth, networks-16 the thirteenth, networks-17 when the PET story's `state()` lost its one-scan fields, networks-18 when its liver scene came back, networks-19 when the ovary story's charts went, networks-20 when the pass story's school got a shared place at a station, networks-21 when the fourteenth story came, networks-22 when the scene's and the panel's turn joined a station's place, networks-23 when the fifteenth story came, networks-24 when subtitles joined `look`, networks-25 when `near` and `rid`
came with rooms on this network, and `st.<id>.ui` with panels per story in the same round, and its `lock` when the
layout lock became two locks after the ten-headset test, networks-26 when moves by hand gained `ts` and `h` and the
explore view became `{ v, story }`, for motion smoothing, networks-27 when the two sound switches, `sfx` and `voice`,
and the cards' setting, `cards`, joined `look` in v100, networks-28 when the shell's own two kinds of circle came in v104:
an All stories circle `st.<id>` = `{ story: 'all' | <a story's key>, kind: 'all', sync, x, z, yaw }` and a lobby circle
`{ story: 'lobby', kind: 'lobby', x, z, yaw }`, with the room's key `allp` (`{ by, at }`: the first headset's All stories
circle placed), below; networks-29 when the room's first All stories circle became the room's arc in v109: `st.all01`
gains `arc` (`true` while it is the arc, `false` once it became a circle) and `allp` may carry `pg: 1` (the arc a page
made, not yet moved by a headset), and a room now starts with the arc, below; networks-30 when a studio sound could
follow an object or a bone in v112: a sound's record in the studio's `state()` gained `on`, `bone` and `o`; networks-31
when the studio's cut-outs came in v113: its `state()` gained a field per cut-out, `x.<id>`; networks-32 when the studio's
groups and Faces came in v114: its `state()` gained a field per group, `g.<id>`, and an object's record an optional
`faces`; networks-33 when the circles asked first came in v118: `look` gained `ask`, which an older device writing `look`
would drop, and in the same round a studio circle made for a scene its record's `sc: true`; networks-34 when the studio's
shapes, empties, locks and scene settings came in v119: its `state()` gained a field per shape, `p.<id>`, and per empty,
`e.<id>`, every item's and group's record an optional `locked`, a sound's `on` an empty or a shape too, and the scene's
`settings`; networks-35 when circles became asked first by default and the studio's items gained motions, recordings and
behaviours in v120: a room that never wrote `look`'s `ask` asks first, which an older device would walk into; the studio's
`state()` gained an optional `motion` on an object's, a shape's and an empty's record and, with the recorder, an optional
recorded `path` on those and on a sound's, and in the same round an optional `behaviour` on an object's, a shape's and an
empty's; networks-36 in v124: `look` gained `vg`, the generation of the room-wide narration (*On for all* / *Off for all*),
which an older device writing `look` would drop, and the studio's `state()` gained an optional `tex` on a cube's record
(the texture changes) and an optional `cutsLocked` on an object's; networks-37 in v125: the studio's `state()` gained an
optional `tint` and `bright` on an object's record, a recorded `path` kept as a file of the scene (`src`, `len`, `n` in
place of its keys) and, on a voice recorded with a movement, a sound's `sync`, `skip` and `len`; networks-38 in v126: the
room's key `trk` (the PC's trackers: "Vive trackers" below) and, from the studio in the same release, its records' `trk`
(an item following a tracker) and `puppet` (a Mixamo character worn with trackers); networks-39 in v127: the studio's
`state()` gained an optional `side` on a `follow` behaviour (Follow behind or at a side), which an older device would
drop; networks-40 in v128: the studio's `state()` gained an optional `face` on a `follow` and an `item` behaviour (which way
it faces: *Them* or *Where they look*, *The item* or *As placed*), which an older device would drop; networks-41 in v131:
the room's areas, a key each, `rp.<id>` (more tape crosses in one room: "Areas" below; an older device would take an
area's crosses for spots A and B and write the room's floor from them, moving everyone's origin), a frame published for
a shared space whose `m` may be an area's `{ k, a, b }`, `rm` gaining `t` (when spots A and B were taped) and `trk.m`
gaining `k`, `ra` and `rb`; networks-42 in v136: the studio's `state()` gained an optional `plays` on a cube's record (what
it starts as you walk in or out: "Trigger cubes that start things" under "The studio"), which an older device would drop;
networks-43 in v137: the studio's `state()` gained an optional `all` on a cube's record (a cube that works for everyone
here), an optional `shows` on an object's, a sound's, a shape's and an empty's (only in AR or only in VR) and a behaviour's
kind `wall` (things on the room's walls: "Cubes for everyone", "AR or VR only" and "Things on walls" under "The studio"),
which an older device would drop or refuse; networks-44 in v140: an optional `grab` on an object's and a shape's record
(anyone may move it without editing) and an optional `key` on a cube's (the item it reacts to): "Moved by anyone" and "Cubes
with a key" under "The studio"); networks-45 in v143: the studio's `state()` gained a field per screen, `v.<id>` (a video
or audio player with a playlist and its shared play state: "Screens" under "The studio"), which an older device ignores); networks-46 in v144: a field per painting, `d.<id>` (strokes drawn in the air:
"Paintings" under "The studio"), which an older device ignores); networks-47 in v146: the room's key `name` (a label for the room, `{ v, by, at }`: "Room names" below) and the studio's new state fields, `q.<id>` (a sequence), `qr.<id>` (its play state) and `pr.<id>` (an item's press stamp) and an optional `press` on an object's and a shape's record, which an older device ignores or drops); networks-48 in v153: the room's key `pcam` (the desktop preview camera's place, `{ p, q, fov, ts, by }` in room coordinates: "The desktop preview camera" below) and `pc: 1` in a camera's presence, which an older device ignores (it shows the preview camera as a phone's camera). networks-49 in v154: a studio cube's `show` and `hide` lists, a sequence's show and hide events and a press's show and hide entries may name another cube, switched off and on ("Cubes that switch cubes" under "The studio"); the records keep their shape, but an older device would keep the ids and let a switched-off cube act for its people (and, for a cube for everyone, start its runs for everyone).; networks-48 in v153: the room's key `pcam` (the desktop preview camera's place); networks-49 in v154: a trigger cube's show and hide lists may name other cubes; networks-50 in v156: a studio scene's settings may carry `grid: 'hidden'` (the floor grid hidden); networks-51 in v157: the studio's records may carry `send` entries (a cube's, a press record's, a sequence's) and a motion's `beat`, its state gains `sw.<id>` (an outside switch by the output page) and `bt` (the room's beat), and hello and presence gain `out` (the output page: "The output page (MIDI and OSC)" in `docs/agents/shared-rooms.md`); an older device would drop the new fields, write records back without them, or ignore an outside switch; networks-52 in v158: the studio's `stream` and `trail` fields, a path's `sync` and `beats`, a sequence's `beats` and its events `press` and `send`, the scene's `hands` and `bt.bar` ("The output page" in `docs/agents/shared-rooms.md`); networks-53 in v164: a studio object's `anim` may be `'move'` (*As it moves*, its clip following the distance it covers) with its optional `idle` and `strideK` ("As it moves" under "The studio"), which an older device would refuse (the record bad) or drop; networks-54 in v170: a station's key `st.<id>.arr` (`{ v, story, by, at }`: the copy of its story on the relay it runs, an arrangement: "A story's copy" in `docs/agents/shell.md`, `tools/engine/SPEC.md`), which an older device would ignore and play the story as its own; networks-55 in v172: a circle's record `st.<id>` may carry `ask: 'walk' | 'ask'`, its own way in beating the room's switch ("Circles asked first" in `docs/agents/shared-rooms.md`), which an older device would ignore and write back without networks-56 in v197: a studio shape's record may be `shape: 'goggles'` (the VR goggles, "VR goggles" under "The studio"; wearing them is each device's own, never in the state), which an older device took as a bad record and dropped. networks-57 in v205: the cell story's (*Back into the cell*, `ppicell`) `collab.state()` gains `cx` (a complex picked) and its cell's controls `sides` (carried, named only, none) and `cx` (the complexes on or off), its own `v` 3; an older device would ignore them and show the old judgement without sides. networks-58 in v207: the cell story's `collab.state()` gains `lim` (the Network tab's limits: `top` links drawn, `sup` the least support, `rel` the Atlas's reliability levels counted, `pls` the places counted, `grp` communities on or off), its own `v` 4; an older device would ignore it and draw the map without limits. A network chosen on a page (its own network) is never in the state: that device keeps the room's state of the built-in network for when it goes back. networks-59 in v208: the cell story's `collab.state()` gains `net` (the id of a network shared through the relay, `relay/nets.mjs`; absent for the built-in one), its own `v` 5; an older device would ignore it and keep drawing the built-in map. A network not shared stays out of the state as before. networks-60 in v214: the room's key `menus` (`{ full, by, at }`: the headsets' menus limited, the default and also when the key is absent, or full for everyone: "The headset's menu" in `docs/agents/shared-rooms.md`); an older device would ignore it and show every headset the full menu. networks-61 in v215: `look`'s `subs` becomes the room's default for subtitles, each headset's own choice over it never sent; an older device would take it as the room's setting and write it for everyone when it changed its own.

### All stories and Back to the lobby (v104)

(v104; the owner, 2 November 2026: "a circle with all stories that looks exactly
  like the single player story menu and that should be the default for new shared rooms in ar and vr, placed directly
  in front of the player ... one should also be able to place it in a shared space and then decide if it is in sync with
  the stories there or if it can run its own stories"; "a 'back to the lobby' circle where the headsets go back to the
  lobby")

### The room's arc (v109)

(v109; the owner, 3 November 2026: "Change it so that the room behaves like a shared version of the
    single player room and the players can move the story arc around by dragging it, change it to a circle once a player
    places the first other circle or arrange all";

### Lobby (v119)

The lobby with circles asked first: v119; the owner, 6 November 2026: "the lobby ring can go away too for now but in that one the headsets shall go to the lobby automatically".

### look defaults

`look` without `ask`: circles asked first since v120 (networks-35); walked into before.

### Room names (v146)

Room names: the owner, 15 November 2026: a room gets a name as a label; the three-letter code stays the address.

### Room setup guide (v107, v109, v122)

(v107; the owner, 2 November 2026: "a guided room setup and
  an alignment check, so a group can start a shared room from zero and know whether the headsets line up"; "make it so
  that we can run the touch the spot"; v109, 3 November: "just do the calibrated marks but make it part of the startup
  flow to check and make people check and calibrate if needed": two fixed spots are more accurate than two people
  touching controllers; v122, 7 November, floor spots: the two spots are tape crosses on the floor, which set the room's
  floor too, "The room's floor is under the marks" below). Nothing in how alignment works changed: `lineUp()`

### lineUp

Since v124 `R.reenter` (own spots' anchors not found after waking) no longer counts as not lined up.

### Check by eye (v119)

(v119; the owner, 6 November 2026: "At the beginning of every session and on wakeup etc we need an
    alignment flow where it shows the two marks and where it thinks they are in the room and ask the user to align again
    when they are not there"; "it should run anytime there could be misalignment";

### Check by eye: where the crosses are (v130)

(v130; the owner, 10 November 2026: "When asking people if they are aligned with the crosses, highlight the crosses
    and add some arrow or something that points towards where it believes they are so that they see better where they
    should be";

### Walk-in only (October 2026, after ten headsets)

(the owner, October
  2026: "the stories can only be visited by going to their circle"), and a
  story is left only by walking into another circle (the owner, 29 October
  2026, after ten headsets: "One should only exit a story when walking into a
  new circle, otherwise stay in the story even if they move away from the
  story's circle").

### Circles asked first (v118, v120)

(v118; the owner, 5 November 2026: "a switch for the circles so that they are only accessible by
  clicking a circle's card or the icon, then a dialogue asks if you want to go into that story, works better in tight
  rooms"; a room setting, walking in doing nothing, the story staying at its circle, a small panel with the story's title
  in its colour, Go in and Not now, gone after 10 s, the lobby the same).

### Circles asked first default

Until v120 circles asked first was off by default.

### Station ring and card

Ring and card: the owner, 31 October 2026: "Circles sollten ca 50 cm in der luft sein", "Circle card soll mittig ueber circle sein"; until v101 the card stood where the content floats, 1.4 m ahead.

### Station card (until v136, v137)

Until v136 it said the
  station's time and was drawn again and sent to the GPU whole, 560 x 330 with its mipmaps, every second for every
  playing station, all in one frame; v136 said *Playing* or *Paused at 1:03* and still drew it again whenever it was
  pointed at or carried.

### In a circle, icons only (v100)

(the owner, 30 October 2026, after v100: "Once
  inside a story hide the circles and show only the 3d icons, show circle once
  a person moves close to the 3d icon of that story"; from 29 October to v100
  it was the other way round, rings only):

### Own station

Own station hidden: the owner, 31 October 2026: "just hide it once i am inside, only show it if i turn on the show all rings in the menu".

### Camera mode (v124)

(v124; the owner, 8 November 2026: "Camera mode, where an android in ar mode is aligned with the room and
  then acts as a camera, i can just record the screen to see what people see in vr with the real world overlaid, would
  make sense combined with the follow feature to give people outside an option to see the things too";

### The desktop preview camera (v153)

The owner, 16 November 2026: "A preview cam on desktop that shows what people are doing inside the virtual world and that
i can move around so that i can place it in real space in the real position". Asked what it is for and how to place it,
the owner chose: mainly a screen for onlookers (a TV or a projector at an event showing what the people in headsets are
doing, from a fixed spot in the real room), placed first from a headset (hold a controller at the real spot, aim it,
press), then fine-tuned on the desktop (position, height, aim, field of view) with mouse and keys, the field of view
settable so it could match a real camera later (not built). Asked whether to build it, the owner: "build it but make it so
that it can be placed on desktop too": so it is placed from a computer alone as well (the room map, its typed numbers, the
mouse and keys), not only fine-tuned there. Built as camera mode's sibling (`CAM.pc`), so camera mode's rules for an
observer apply to it; it writes only its own place, `pcam` (FORMAT networks-48). Why a pretend headset session rather than
a camera of its own: the stories' shared hooks stay identical everywhere, so the camera goes through the same `HOST.xr.request`
and `xrAdopt` path as a headset, and shows exactly what a headset at a circle sees.

The owner, 16 November 2026, after trying it: "Preview cam needs options for continuous movement with wasd/ijkl or mouse ,
mouse catching and hiding, turn off labels". Read as (told to the owner): holding WASD moves the camera smoothly, holding
IJKL turns and tilts it, a click on the picture catches the mouse, which then turns and tilts the view, Esc lets it go;
the pointer hides with the buttons; a Labels switch turns labels off. So *Keys: smooth* became the default (a key held
moves it every frame, eased in and out over 0.25 s so a TV's picture never jerks; *Speed* slow, normal or fast), with
*Keys: steps* keeping the earlier step a press; the mouse caught by pointer lock; *Labels* and *Cards* on the camera
only (the headsets' Labels and Cards settings are the room's, so the camera's own switches never touch them; the story
panels already had *Panels*). Its writes while it moves stay rare (at most two a second and one as it stops), as every
move by hand in a room is written as it ends, not every frame.

### People's bodies and My body (v164)

The owner, 18 November 2026: "body with feet possible for everyone even just headset and controllers". After a
discussion of the ways to do it, the owner chose: our own solver now (`ik.js`'s `'head'` setup, written for the studio's
puppet, never used until then); Quest Browser's WebXR body tracking maybe later, after a probe on a headset, not now; a
mannequin made in code, "make sure the mannequin looks cool and cyberpunk"; your own legs when you look down "off by
default"; one release with the studio's walks.

Two designs were made and a judge compared their pictures: 'street armour' (opaque faceted plates over an undersuit,
both a deep shade of the person's colour, the colour itself in thick lights: a V visor, a crest, gems, a network emblem
on the chest) and 'light frame' (a figure drawn in lines of light). The judge picked street armour, with ideas from the
light frame folded in during its polish: a scan climbing the body every 5 s, circuit traces ending in pads, gem nodes at
the elbows and a spine of nodes down the back. Its solid, opaque shape reads across a room and over a lit AR room; the
light frame's thin lines flickered at a distance and vanished over passthrough.

Choices made building it: every body in one draw and their glows in one more (the owner's frame rate, as the people's
heads and hands were in five draws since v137), each person's bones in a row of a float texture; loaded on demand, as the
output page is, so phones never fetch it; a person's size from their standing eye height (a high percentile over half a
minute), so crouching bends the legs rather than shrinking them; Bodies: on / off this headset's own, beside People.
The design found that `ik.js`'s stepping hopped with straight legs at rest (a planted foot out of reach as soon as the
hips moved, so both feet were forced up together) and bent the mannequin's knees to hide it; the solver itself was fixed
(a step forced only when it would help, one foot at a time, the other landing sooner meanwhile), and the knees stayed a
little bent for longer steps and a stance. Looking down bent the whole back in the solver (the hips pushed 15 cm back and
your own feet out of your view): the chest now takes a tenth of the head's nod. Faster than a walk (the sticks), the feet
glide under the hips instead of stepping frantically.

The glows in AR (v194): the halo's draw used three.js's `AdditiveBlending` with its fragment's alpha 1, so each soft spot
added its whole square to the layer's alpha and showed as an opaque patch over the passthrough, black where the light
faded. The owner, 24 November 2026, in the tutorial in AR: "I think this should all be lights and maybe transparent ...
And they are not see-through. They have like a black ... it's like a billboard around it." The fix is the ships' v134
`ADD`: colour added, alpha kept (Zero, One), in `bodies.js`, so people's bodies, My body and the tutorial's guide all
have it; the tutorial's own additive trails, beads and ray got the same (with the source alpha, which carries their fade).

### Talk (v178)

The owner, 20 November 2026: "lets try open mic with mute row? yes talk only in relay rooms is ok for now", then "lets
go". So people in one shared room who are not in the same physical room talk to each other through the relay. Why it is
as it is:

- **Relay rooms only.** The relay already carries live sound's binary frames (v162) and knows every member's `here`;
  peer-to-peer rooms (a host page relaying every voice) and rooms on one device (nobody to talk to) were left for later.
- **Open mic with a Mic row**, not push to talk: no controller button is taken (A and X are the spaceship's boost, the
  sticks move you, the triggers point), and a voice gate keeps silence off the wire. *Mic: muted* closes the microphone
  and the stream, so a muted person holds no place under the cap of 8.
- **Off by default**, per device, never in the room's state: no microphone is opened until the person turns Talk on, and
  after a reload it opens by itself only where the browser already allows it and in the same room.
- **People here never hear each other through it**: they hear each other in the air, and speakers in one room would
  double every voice and feed back. The known limit (two separate groups both `here`; AR counts as here until *I am
  elsewhere*) was accepted for now.
- **The row is on the menu's Circles tab**, not Settings: the Settings tab had no room left (1,858 of 1,920 px), and the
  menu's quad layer (v177) is pinned at 720 x 1920.

### Two locks

Two locks: the owner, 29 October 2026: "one toggle for locking the circles' movement globally and one toggle per room for locking its panels and story elements"; a "room" there is a story's circle. The circles lock was the layout lock of v96.

### Menu watch

Until v102 a clock (watch) showed the time on the left wrist, and the loading ring sat there too; the owner, 1 November 2026: "Watch can be totally hidden now, not needed anymore if we can open the menu with stick click or double pinch".

### Limited and full menus (v214)

The owner, 26 November 2026: the headset menu showed event visitors everything, so two menus, limited and full, the
"limited menu (which should be the default in shared rooms)"; outside a room nothing changes. The room's switch
(`menus`) sits in the page's Shared dialog. Staff unlock one headset: "the staff unlock with two sticks pressed for 2
seconds sounds good". A secret gesture alone was dropped: a single stick click happens by accident (it opens the
menu), and the double clicks are taken (the left stick's moves you with the sticks, the right stick's launches the
spaceship), so the unlock is a deliberate hold that counts as nothing else, and it locks again by itself (another hold,
joining or leaving a room, the session's end, the headset taken off). It is kept nowhere and is not developer mode,
which keeps its meaning (the Debug tab's extra rows); developer mode's *What is new* does not open by itself over a
limited menu. What a headset shows by itself (the room setup guide, the check by eye with Calibrate behind *Not lined
up?*, the questions, *Getting around*) still comes; the first time in an empty room the menu no longer opens by itself
on a limited headset (it has no Arrange all).

### One send per change (v221)

Until v221 `publish()` sent a value again at every poll for as long as its acknowledgement had not come back, each time
with a new `cid`, and only the newest `cid`'s acknowledgement counted. On a slow page (frames over about 190 ms) the
acknowledgement of one send came after the next was out, so the re-sends never ended; when someone else then changed the
same station's explore state, a late re-send landed after theirs and the two pages merged each other's writes back and
forth (the whole suite on v220: pass and exposome "comes back the other way" failed). Suspected first, the relay's
corking and set log (c8aad49) were not the cause: the same failures came with v219's relay. Since v221 a value equal to
the one still pending is not sent again. Nothing is lost by that: on one socket the relay (or a peer-to-peer host, or a
room on this device) answers every set with its broadcast or a refusal naming the keys, a slow reader's socket is closed
rather than skipped, and every new socket's welcome clears what was pending and takes the room's values.

### Two faults the final run found (v227, audit row K)

The tests' final run of the audit (row K, 27 November 2026) found two faults that were the app's, not the tests'. Both
were fixed in v227, approved by the owner on 27 November 2026.

A peer-to-peer room split when its host lost the introduction server for a moment (at least since v203). `shared.js`
`PeerSocket.claim()` ran `host()` on every PeerJS `open`, and PeerJS 1.5.5 emits `open` again after `lost()`'s
`p.reconnect()`. So after a relay restart, or any drop of the host's socket to `/peerjs`, the host built a second, empty
`Hub` and `LocalSocket` beside the first: its guests stayed linked to the old hub, which still answered their pings,
while the host's own writes went to the new one alone and it listed only itself. Since v227 the room is hosted on the
first `open` only; a later one logs *peer server back* and changes nothing. A reconnect touches nothing else: an id
taken by someone else meanwhile still ends the host with *superseded* (4010), a guest never reconnects (it has no
`disconnected` handler), and a host that lost the server before its first `open` has not hosted, so it fails as before.
The check was `node tools/collab.mjs --reload --cases 5` (its `pre5` part).

The Sound button was hidden on the start page (since v219, when the start page stopped running a story behind the
cards): `HOST.audio`'s `changed()` first ran when a story's narration was set, so `#btnSound`, the bar's sound icon and
focus mode's Sound kept `index.html`'s `hidden` until a card was picked. Since v227 `changed()` runs once as the shell
boots; it starts nothing (the context stays suspended until a tap) and leaves the engines, the hum and the watchdog as
they were. A press there is kept, and the story then picked plays or stays silent accordingly
(`tools/audio.mjs`, the two *sound off by default* steps on the start page).

### Smaller files and memory only when it is used (v226, audit row J)

The audit found every page paying for what only some use. The studio's 2.33 MB file was 22% comments and carried a
model converter that only uploads use. v226 builds it without comments (licence lines kept) and in three files: the
core, `stories/studio-convert.js` (the FBX, OBJ, MTL, PLY, STL and TGA loaders, the exporter, the simplifier) and
`stories/studio-edit.js` (the page's arrows), each part checked against the core's build. The core is 1.47 MB, 429 KB
gzipped (39% less). The shell no longer loads the occlusion, spaceship and notebook files (190 KB) with every page:
`HOST.mods` fetches them when a headset session is asked for (earlier, in idle time, on a device that can enter VR),
when someone's ship is first heard, or with developer mode. The headset's canvases (a story's panel and foot, a card
per story on the Stories screen, `shared.js`'s menu, notices and subtitles) take their memory only at their first draw:
counted in headless Chromium after GC, airports held 27 canvases before and none after (about 51 MB had each been drawn:
width x height x 4 summed, a size, not measured memory; a browser may hold a canvas's pixels only once drawn, or on the
graphics card), the tour 53 MB and 2 MB the same way (its own two screen pictures); bytes before ready fell 184 KB on the
start page, airports and the tour (measured); the measured heap, ArrayBuffers and script time did not change beyond
noise, so the real saving is not known. A note left in the notebook's outbox while developer mode is off now waits until
developer mode is on again. The review round: the three modules are fetched as `<file>?v=<fp>` and run only when their
fingerprint is the one `tools/release.mjs` stamped (`MODS_FP`), a failed one is tried again 30 s on at the earliest, a
ship click while `ships.js` comes is answered once; the studio's comment strip reads `/` after `++` and `--` as division,
and every build proves each built file parses and is unchanged by a second strip. Left: the arrangement editor stays inline (its editor shares
its state with the copy's runtime that every station needs at a story's load); `ik.js` is still pasted into the studio;
`xrWarm` still compiles the headset's materials on every device; the example scenes' KTX2 textures (the generators
would need the Basis encoder in their pages; Bliss XP about 70 MB on the graphics card, 18 MB with KTX2).

Calibration (v226): from v218 to v225, alone in a fresh room in AR, Calibrate, spot A then spot B made both crosses and
their line vanish and the room stayed not lined up. The owner bisected it on the headset: v217 works, v218 does not.
The one hunk of v218 in the alignment path was the once-a-frame guard on `HOST.room`'s `update()` (`R.lastF`: a second
call with the same XRFrame skipped); v226 takes it out, so `update()` runs on every call again (the story's
`HOST.anchor.frame` and the shell's tick), as in v217. The rest of v218's savings stay. No pretend headset showed the
fault, so the fix rests on the bisect alone; `node tools/collab.mjs --calib` repeats the owner's steps headlessly and
guards those steps only, not the fault itself. The owner confirmed on 27 November 2026 that calibration works again on
v226.

The exposome's scene stuck to the head (after v226, 27 November 2026): from v212 (commit 01b57c2) the cloud's draw hook
(`points.onBeforeRender`) called `camera.getWorldDirection`. In a headset that camera is three.js r128's eye camera,
whose pose lives only in its matrix, so the call recomposed it from its unset position and turn and put both eyes at
the session's origin for everything drawn after the cloud, every frame: the scene, the controllers' rays and the
shell's read-outs stuck to the head. The owner reported it in AR and VR ("my virtual beams are way lower than the
hands and the exposome is stuck to my head"). The cloud now reads the direction from the camera's `matrixWorld`, and the
globe's probe its turn likewise; it shipped as a package change after v226, with no new `VERSION`, and a smoke step
gives every story's draw hooks an eye camera posed by its matrix alone. Untested in a headset.

The headset's eyes locked by the shell (v228). The owner: "make sure this can never happen again, stories should not
even have that much power or do they need it?" Stories need to read the drawing camera in their draw hooks (the
exposome's veil, the pass story's light, the tissue's anchors on screen), never to move a headset's eyes. So
`HOST.makeRenderer` now locks three.js's `ArrayCamera` and its eye cameras the first time `renderer.xr.getCamera` hands
them out: their `updateMatrix`, `updateMatrixWorld` and `updateWorldMatrix` do nothing, so every recomposing call reads
the pose instead of moving it (`matrixAutoUpdate = false` alone would not hold: `updateWorldMatrix` copies `matrix`
whatever that flag says). After each session frame the shell also puts the renderer back on the headset (`xr.enabled`,
render target), and `tools/packages/check.mjs` refuses a draw hook that calls such a method on its camera. The smoke
block `eye lock` does the exposome's mistake on purpose under a pretend headset (VR, after a change of story, AR) and
fails without the lock. The sources held no other such hook; the pass story's probes called `cam.getWorldQuaternion` on a
page's camera only and now read `matrixWorld` too. Stories remain plain scripts in the page: the lock takes away this
one quiet failure, not a story's power to break the session in other ways (`docs/agents/shell.md`).

### Loading late and holding less (v225, audit row I)

The audit found stories waiting at the load for things their first chapter does not need, keeping copies they never
read again, and working out the same layouts on every visit. v225, without changing what anyone sees (pixel hashes at
the opening and after seeks, compared with v224 headless) or any `state()` or `FORMAT`: Back into the cell no longer
fetches the crowd's four models, drawn only as balls (it also fetched the lenses' and sites' models after the load,
ready about 1.8 s sooner at 20 Mbit/s; the review round took that back: a seek, a room's jump or a link into those
chapters before the models came showed them without lenses or sites, with no loading card); the tour copies its DNA
meshes out of their builders' doubled capacity (it also dropped the JavaScript copies of its never-updated buffers
after upload, 77 to 56 MB; taken back likewise: three.js uploads them again from those arrays after a lost WebGL
context is restored, and emptied arrays drew nothing) and the body and tissue sets their staging arrays (micro 35 to
28 MB, PET 32 to 26, topo 25 to 22, ovary 33 to 30, soil 25 to 23 with its unseen tree cut to 1,000 nodes); the ovary
sections and the muscle heart make 40% and 25% less garbage while built. The cell map's layout (about 0.1 s, before
any loading card) and the quantum story's two load layouts (about 90 ms cold) are stored instead of solved (the cell's
by `packages/spatial/src/layout.mjs` in headless Chromium, because Node 22's and Chromium 158's `sin`, `cos` and
`pow` differ in the last digit and 380 relaxation steps turned that into up to 0.11 of the cell's radius; so a
browser with other maths made a slightly different cell before and now shows Chromium's). Each is used only while a
signature of its inputs matches; otherwise the page solves as before. Left: the exposome's `diseases.bin` (its ppi set
needs it while being built: Asthma's knot and view), the tour's sets built per chapter, PET's two bodies and liver,
ppicell's network built twice, the tour's 9,800-node interactome (about 20 structures from one seeded stream, used by
labels, cameras and explore: storing them is a set rewrite), the endotype layouts (measured: the net set's whole step
118 ms and the tree's 47 ms on a laptop, not the 1.3 s once noted) and airports' data as binary files (below the cut
of this release: see RUN.md row I).

### The stories' frame costs (v224, audit row F)

The audit found the stories doing work every frame that changed nothing (docs/agents/stories.md, "Shared engine
parts"). v224 cut it without changing what anyone sees, any `state()` or `FORMAT`. In the engine: a pointing ray that
has not moved, over a scene that has not changed, is not tested again (`pickMemo`; topo, soil, CDK5 and the muscle
tower, whose one pick cost up to 2.4 ms, now 0.01 to 0.02 ms asked again); something made after the load (a label,
a late mesh) is compiled with the scene's lights at once (`compileLate`: three.js r128 keys every program by the
light counts, so the label sprites were linked a second time in the middle of a story); a paused story on a page draws
nothing until something changes (`pageIdle`: topo, soil and CDK5 drew 8 to 25 frames a second with the main thread
fully busy, now one a second at 0.05 to 0.14 s of work a second; in story mode only, not in the flock, robots,
pass or tutorial, and after the review round it draws on for 2 s of frame time (summed dt, not the clock) after any change, as some sets ease on the frame's dt); labels read the panel's place before the frame
writes anything. By hand in airports, proteins and spatial (the same three; their paused pages 5, 25 and 11 renders a
second down to 1, the main thread's work 1.0 s a second down to 0.27, 0.06 and 0.12). Airports' closures slider
writes only the airports that changed and sends only the stretch of route flags they touch (a step was 0.45 ms and
813 KB, now 0.01 to 0.03 ms and 169 to 271 KB). Pass sends its hidden sets to the card before they show, as the other
built stories do (reasoned: the headless run never primes); the microanatomy story's organ models and the ovary's
sections have their programs linked and textures sent when built (their geometry still goes up at the first draw)
(micro at half way: four program links on the first frames, now one). The keep-clear sampler makes no array per point
or triangle (the same samples, bit for bit). Measured headless with a pretend headset; the gains on a Quest are
reasoned, not measured. Left for the load row (I): the keep-clear sampling itself (some 850 KB of garbage a frame
while it runs, about 0.5 s of work in the exposome story), ovary's stain and the muscle story's heart (build costs).

### The studio's frame costs (v223, audit row E)

The audit found the studio doing work every frame that changed nothing (docs/agents/studio.md, "Frame costs cut"). v223
cut it without changing what anyone sees, `layout.json`, the room's keys, `state()` or `FORMAT`: the scene's record kept as
one object while nothing in it changes, and turned into text by the shell only when it is new (or once a second); the
pane's signature built once a frame, its per-item part only on the Item and Items tabs (walking into a trigger cube on the
Scene tab: one full panel redraw and 4.9 MB sent before, none now); one whole-scene matrix walk fewer a frame on a page and
in a headset (`updateMatrix` calls 1,951 to 1,512 a frame viewing a 39-item scene); ghost faces culled to the view; the
trackers', screens' and texture swaps' checks only when the items change; the trackers' drawn pose without new arrays.
Measured headless with a pretend headset; the gains on a Quest are reasoned, not measured. Not done: `LOOKS.fill`'s walk
of the visible scene (measured 0.02 to 0.14 ms a frame; a registry of tags and lines would reorder the lines and hold
dropped ones), `placeSync`'s and `drawPreviews`' small allocations.

### A room's running costs (v222, audit row D)

The audit (docs/audit-2026-11) found a shared room doing work every frame or every 0.4 s that changed nothing. v222 cut
it without changing what anyone sees, the room's keys, any `state()` or `FORMAT` (docs/agents/shared-rooms.md, "A room's
running costs cut"). Measured headless, a page in a room while someone else carried a circle for 6 s (91 writes) with
seven other rooms kept on the device (about 60 KB each), over 9 s: local storage writes 13 (7.0 KB) to 1 (0.5 KB); reads
108 (6.4 MB) to 4 (none of a kept room); `JSON.parse` 208 calls (6.4 MB) to 103 (13 KB, the relay's messages); the
station list built again 91 times to 0; the circle and the kept copy ended at the same place in both. The people's pose
mix (`personMixer`) gives the same numbers as `MIX.person` (20,000 random cases) in 0.43 instead of 0.78 microseconds
and with about 50 times fewer garbage collections. Only reasoned, not measured (they need a headset session): the menu's
signature built at most 10 times a second instead of every frame, the subtitles' walk only when a cue's text changed,
the trackers' key read once per value, a pending write's text kept (the studio's whole scene record turned into text
once a poll instead of up to three times). Measured headless: bodies out of view not solved or
drawn (each a full IK solve and about 3,300 triangles per eye per person), 8.1 to 4.1 bodies a frame and 0.32 to 0.17 ms.
Sending a presence's fixed fields only on change was not done: the relay skips presence
when a socket is backed up (v220), so a change could be lost.

### Getting around (v124)

(v124; the owner, 8 November 2026: "a little popup toast at the beginning after alignment that tells
  people to click the rooms to enter in case its in click to enter mode and to move to them if its in that mode, also
  quickly explain the controllers, the button for clicking and the button for grabbing";

### Floor spots (v122)

(v122; the owner, 7 November 2026: "is it
  possible to make the floor also set by the two points for calibration? Meaning i would put these on the floor and that
  would be where the virtual floor sits too? Asking because the floor was off so many times now in various headsets",
  then "floor spots sounds good, lets try that"):

### Spot A height limit

A Quest whose floor put spot A 92 cm up was refused by v122's first 45 cm limit; the owner, 7 November 2026: "that was an error by the headset floor and exactly what i want to avoid".

### Marks lost after waking

Until v124 a notice and the panel asked to leave AR and enter it again after standby; the owner, 8 November 2026: "The leave ar message after standby or resume can go away, alignment nearly always good and has a check now too".

### Areas (v131)

; the owner, 10 November 2026,
  after trying v130's places: "Multiple rooms ... work in general, but rooms are not autojoined, there is a message about
  it after exiting ar and entering in a new room, i think i would prefer one room that can have multiple anchors so that
  people stay in the same one and there are just multiple spots where things can line up again"; asked, tape crosses in
  every area, measured once and shared by every headset)

### Places (v130)

; the
  owner, 10 November 2026: "Would it be possible to have multiple anchor points like the calibration points are now so
  that i can do multiple rooms and it aligns itself in each of them with the points?", then, of one shared room per
  physical room, "ok sounds good, lets start with a and also add an option to only use one anchor per room if possible
  for a max of 8 rooms")

### Places before v131 (v3)

Before v131: a place was a calibration made in a room, kept per room code: `localStorage` `roomFrames` = `{ v: 3, one, places:
    [{ code, rid, a, b, at, used, anchors, n, f }] }`, most recently used first (

### Anchor budget (v131)

The anchor budget replaced v130's setting *Anchors per room*; the owner, 10 November 2026: "two by default until 4 areas, then once a fifth area is opened the first only has one, then the second and so on".

### v130's Anchors per room setting

A place on
    one anchor is as v130's one-anchor places were: Before v131, Anchors per room (this headset's own, `roomFrames.one`; the Debug tab's *Anchors per room: two* / *one*, a note
    beside it): two (the default, the most accurate: at spot A and spot B, positions only) or one, at spot A, made turned
    about the vertical so its x axis lies level towards spot B (`yawTo`):

### v130 cap rule (placeCap)

Limits (`placeCap`): at most 8 saved anchors in all places together (Meta
    documents 8 per site; one Quest 3 refused a 9th), less one while `HOST.anchor` keeps a placement of its own (Anchor:
    on): 4 rooms with two anchors, 8 (7) with one. A calibration that would pass it drops the places used least
    recently, their anchors deleted, with a notice naming them (*Older places dropped*, log `places dropped`).

### Others' moves, smooth

(the owner, 30 October 2026: "can you interpolate movements that others are doing in
  multiplayer to smooth them out? like i was standing inside a large network and my colleague spun that and it was a
  bit jerky on my side"; then "make it smooth").

### The test place (v116)

The test place (v116; the owner, 5 November 2026: "the main page will stay on
  github pages, deployed from main and works as it always worked and i will add the
  dev branch with a hook to the app1 on coolify that is at stories.lab.lbi-netmed.com
  and saves models to cloudflare r2", and the main site "does not need a hosted relay
  for now ... a good place to test the peer to peer functionality"; `relay/README.md`,
  "The test place on Coolify"):

### Relay hosting

HOME_RELAY was empty from v116 to v119 (the main site's rooms peer to peer). Branch `main` on Coolify as the main site's relay since v120 (the owner, 6 November 2026). v114 and v115 had planned the main site on Coolify and a test copy on Pages (v115 only reached `dev`).

### Updating a room

`FORMAT` changed in 12 of the 24 releases from v112 to v131.

### Reload order grace

Review of v136: all were refused 3 s after the first newcomer, and a device whose turn came later reloaded at once on a page or was asked in a headset mid-countdown, losing the stagger; hence `ORDER_GRACE`.

### Relay password (v110)

(v110; the owner, 3 November 2026: "i would like to add a
  secret to the relay like how this project does it: menchelab/asdf10k-collab-backend
  ... like one word like networksofthefuture2037 that i can use and enter on each
  client if i want it to be able to use the relay, no other way to use it"):

### Studio scenes on the relay (v111)

Studio scenes on the relay: the owner, 3 November 2026: "the relay idea sounds good, then i can run a relay and serve the fbx and glb files from that and also save the json files directly".

### Scenes in R2 (v114)

Scenes in R2: the owner, 5 November 2026: "we have the coolify server going on hetzner so i guess i will use that and the r2, also implement the r2 things right away".

### Tried on headsets

Tried on two Quest 3 headsets in one room several times: in phase 0 neither the
shared space nor the calibration lined them up; the relay's logs of the second
test led to the rules above (own marks win, the floor from the marks); with
both on one Quest Browser version the shared space lined them up, but one was
offset after standby, and one of two after a night's standby (the rules for
waking above); later the two headsets each kept their own copy of the shared
space, and even at a fresh address (`s/<n>/`) the second joined the first's id
8 to 13 m off, while the tape calibrations, found again from their anchors
after a night, lined them up. Not confirmed on headsets yet: whether they line up again after
standby (and a night) now, whether asking for the shared space again (Re-align,
or 15 s after waking) joins the others' space,
how a scene moved, resized or turned at a station looks for the others, people's
name tags in each cards mode, the story panels in 3D in the life-size and
stand-inside views (the labels, the story panels and the station cards in 3D,
hidden, and the grip moving and turning scenes and panels, alone and at a
station, were checked on a Quest 3, 28 October 2026, as one setting; labels and
cards as two independent ones, labels on top by default, are untested there),
persistent anchors restored (one headset's handles were refused; the log now
says why), whether a recentre fires a reset, sound zones heard, comfort and
frame rate with presence drawn, and whether the socket keeps running inside an
immersive session. Peer to peer on real devices (the owner, 29 October 2026):
two laptops found each other on a local network with the test page `p2p/`, and
two laptops were in one peer-to-peer room; not yet tried: headsets and phones in
such a room, links inside VR and AR, a host change and a headset's hand-over at
an event, and how long PeerJS's public server keeps a sleeping host's id. Ten
headsets (the owner, 29 October 2026, main v96 through a local relay on the
owner's computer and one router on site): "everything worked very well"; the
changes it asked for (stay in your story out of its circle, rings only in a
circle with a card on pointing, two locks, people at your circle only) are
untested on headsets: how a ring's card reads when pointed at, the story and its
narration heard from out of the circle, the locks and the People toggle in use.

## The built stories (moved from AGENTS.md, now docs/agents/stories.md)

### A free head (networks-v280)
- 4 December 2026, the owner, after trying v279: "some stories like all the way in have something built in that moves things away when one comes close with the headset, i do not want that ever since all the things should be freely explorable". Until v279 AGENTS.md's rule was "In a headset no close view brings a `keepClear` set nearer than 0.35 m to the head": the engine's `xrCap~2` capped a close view's scale from a sample of the sets that exported `keepClear` (nmd's motor unit, endo's junction, the exposome's cell, interactome and globe; the sampler `xrSampler`, `xrPrep`, `xrClear`, from v236 the load step *Sampling the scene for the headset*), and dive, zoom and cdk5 capped their scale with their own `xrCap`. v280 takes all of it out: the scale is the view's and your hands', and a head may go into and through anything. engine.js 262,514 to 248,899 bytes, every story one load step fewer; the smoke block `free head` checks the new rule. What hides or fades near the head and moves nothing stays for the owner to decide (`docs/agents/stories.md`, "A free head").

### Nothing fades at the eyes (v281)
- 4 December 2026, the owner, asked about what v280 left (parts that fade or stop being drawn right at the eyes, and the animals that steer clear of a head): of the parts, "Take them all out"; of the flock's birds and the pass story's fish and sharks, "Keep it". So the 0.35 m rule (nothing drawn within 0.35 m of the eyes, since the tour's early headset work) is ended: the dive's clear ball of 0.42 m about the head (`uDHead`), cdk5's `eyeFade` and its net's near fade and size cap, topology's cells' fade within 2 to 4 radii, the tutorial guide's dimming and hiding, the tour's swarm (the spark cap, the near fade and cull), and the near fades and size caps found in the tour's DNA and body, the muscle story's discs, the exposome's points (`nearPt`), the endotypes' glass and molecules, pet's liver and scan, zoom's tissue and the pass story's light shafts all went. The dive's chamber (placed once with the scene) and far sphere stay, as do fades by far distance, detail by distance and point ceilings set by the card. What only a worn headset shows (frame time with the head inside a dense swarm, how the dive looks leaning into its wall) was untested at the time.

### The looks back, the fit for where you were placed (v282)
- 4 December 2026, the owner, after v280 and v281: "maybe i said it wrong before, i do not want visual changes, just in some cases the story model moved away when ones head got close and i did not like that". Of close views coming up at full size since v280: "it should be like before so if these were in front before make it like that again". Of the dive's clear ball about the head: "Put it back as before". So v280 and v281 were a detour: they took out the fit (v280) and then every fade, hide and size limit near the eye (v281), when only the fit's following of the live head was unwanted. v282 takes both back (every set and near-eye fade is v279's again, the fit, its sampler and the stories' own caps back) and makes one change: the fit is worked out for where the head was when the scene was placed (the rig's origin) and for the scene where the story puts it, never for the live head or where the hands took it, and the hands' size multiplies it. Standing where the session placed you, every close view measures as in v279; leaning in or walking in changes nothing. AGENTS.md's rule says so (`docs/agents/stories.md`, "A free head").

### Nothing vanishes near the eye: cdk5 first, then eight more stories (14 December 2026)
- 11 December 2026, the owner, in a voice note at the event's venue (a Quest 3, cdk5's chapter 3, networks-v331): "[Here] the
  small networks vanish when I move in with my head like the networks did before. That shouldn't happen." Transcribed and
  fixed on 14 December after the event ("repair the cdk5 thing from the note"): cdk5's `eyeFade` and its net's near fade,
  brought back by v282 with every story's, are gone for this story alone; v287 had already taken its 0.35 m scale cap out
  ("remove the keeping it 0.35 from head as we already removed in the other stories"). The veil and the size caps stay.
- 14 December 2026, the owner, after asking "where are fades atm?", chose by multiple choice *Take out the hides*:
  "Everything that makes a part vanish near the eye goes in those eight stories, the dive's clear ball included; the gentle
  dims and size caps that hide nothing stay." So v282's rule (every close-up fade part of a story's look) now keeps only the
  dims and size caps: the dive, One thread, the LBI tour, topology, the tutorial's guide, the muscle story, the pass story
  and the endotypes lost their hides (branches `near-hides-a` and `near-hides-b`, merged into `dev` on 14 December; what
  went and what stayed: `docs/agents/stories.md`, "A free head", "Nothing vanishes near the eye").

### Every built story but lbi put together when it opens (slice 0, on v282's text)
- 4 December 2026, the owner's plan for the stories' independence, slice 0 (decided, no design): the thirteen built
  stories left after the first batch take the form the shell puts together when a story opens, nothing a person can see
  or feel changing. Twelve did, each proved against its v282 `main.js` byte for byte or with only newlines added at the
  end of an engine file that ended in a `//#use` line (`docs/agents/shell.md`, "Stories put together when they open").
  Lbi stays whole: its build pastes the kit under a head comment of its own, which the shell's kit does not have.

### Placing shared, the last slice (networks-v287)
- 5 December 2026, the owner, of the two stories that still placed their scene with their own `xrPlace` (the CDK5 story
  and the exposome, each able to stand you inside its scene): "if possible just bring these stories to the common
  standard, are the special moves even needed? if not just integrate them as is and say so, also ok", and, of the CDK5
  story: "switch that sticks, make it 1.2m, remove the keeping it 0.35 from head as we already removed in the other
  stories". A check (a history, the numbers against the standard, a skeptic) settled each piece:
  - the map 1.2 m in front like every scene (its 1.3 m went: 10 cm nearer in every chapter) and its own size limit gone
    (it never bound in the story; in explore a close zoom now grows on, to about 4 to 5.5 m across, where it was held at
    about 2 m);
  - its size law (`XR_UNIT`, closer views bigger by (d0/d)^0.6) and its ray's ball (the map's reach) stayed, as the
    stated `xrSize` and `xrHitR`: the standard law would have changed the size of nearly every chapter (the default view
    1.65 times smaller, the near side 0.35 m from the eyes in four chapters, far more of the map behind the panel);
  - standing inside (the map in its first chapter and with Stand inside, the exposome's cloud in its chapters cloud and
    end and with From inside) stayed and became one shared part, `xrStandIn`, which the two stories had line for line;
    each states `xrStand`, its weight and inside view its own way; the exposome took the CDK5 story's ray-ball line while
    the weight is over 0.5 (nothing visible) and the frame's dt in place of its own clock.
  So a person sees two changes, both in the CDK5 story; every other value of the 26 stories was proved the same
  (`tools/engine/xrsame.mjs`, its placing block). With it the independence plan's slices are complete: no story keeps
  its own copy of a shared headset or panel part (`tools/engine/hooks.mjs`: TODO and OWN empty).

### The muscle story
- The authors' analysis files were removed from the repository on 3 November 2026 (`ikerdata/` in its history).

### Build budget (v136)
- The sweep found 5 to 10 ms of building a frame in the first seconds of the ovary, microanatomy, muscle and endotype stories, each hidden set taking 3 or 4 ms and two at a time; hence the shared budget. Before v136 the jobs ran 5 to 15 ms between yields.

### The PET story
- The vision row as 3D organ models since v104 (the owner's wish: "way more 3d", "better colors").
- The paper's networks as 3D models since v107 (the owner, 2 November 2026: "the network scene not yet, also should all be the same in explore mode").
- October 2026: the one-scan network, index, survival and immunotherapy results were taken out (they did not match the poster), with the `people` set and explore's One scan and People tabs; the explore-only `liver` scene went too and came back the same day; the Network chapter's matrix of all scans and scatter plot went.
- 28 October 2026, after the owner's notes: the last chapter (Vision: the row again, prognosis and medication) went; the second chapter became "How PET sees"; organ labels became names only; the AI became "segmentation algorithms".
- Explore's hand-over: the owner, 1 November 2026: "better hide the scanner, rotate the body, fade out the organs and then show the sugar thing ... the explore mode does not do the same"; back: "play reverse".

### The aging ovary story
- v105: the age histogram became twenty towers of slides on the floor in an arc (the owner: the flat one was "hard to see").
- October 2026, the owner's rule against 2D graphs: the Agree? chapter, explore's Charts scene and the illustrative dots went.
- v105: one model out before the next comes in (the owner, 2 November 2026: "two 3d models exactly overlapping which leads to z fighting inside the headsets").
- v107: no depth written while a set fades (the owner: "ovary section and more still overlaps on transitions").

### The mutation machine
- The author's answers on the turn and the wording of the result date from 27 October 2026.

### Tissue topology, qubits, mutation (v136)
- The sweep found the tower re-sending 630 KB of instance buffers a frame (31 calls) even paused, and the qubits and mutation stories' pools their whole buffers every frame; hence `upload` sending only what changed.
- The owner on topocyte: "use the topocyte code for all calculations" (kept inline as the reason).

### The soil story
- Permission from the authors, through the owner, 29 October 2026.
- 11:03 as narrated since v109.

### The pass story
- The school's height, the grip and the new shark were checked on a Quest 3 in October 2026.
- Up to four sharks: the owner, 31 October and 1 November 2026, after a test with headsets: "if be the shark is on on one player the shark should be shared for all of them"; one or several: "ok lets make it 4".

### The flock
- Up to four falcons: the owner, 1 November 2026: "yes also make it 4 falcons".
- Bird by bird: the owner, the same day: the birds shared exactly too.

### The robot gang
- v136: the cleaned floor sent as boxes, every 0.4 s in a headset.

### The tutorial (v173)
- The owner's decisions, November 2026 (`tools/tutorial/SPEC.md`): only the robot (no robot vacuums); AR and VR first,
  the page done differently later (for now it must load and run, with a notice); its moves and words are written by
  Claude and the credits say so; the stories' synthetic voice (Kokoro `af_heart`); British English; sound only through
  `HOST.audio.fx` with existing `SFX_LIB` sounds, no hum or background.
- First in the list, as an introduction (`intro: true`): the Stories screen is where a newcomer lands, and its first card
  is the one people try first; the shell skips it for the default start, Repeat all and the count, so "sixteen stories"
  stays true. v180 moved it to the last card (the owner, 20 November 2026: "Move the tutorial to the last story card"),
  its kicker *Introduction* in place of *Start here*; the three skips hold wherever it stands.
- `FORMAT` stayed `networks-55`: no room key and no existing story's state changed shape (the sixteenth story came
  without a bump too; a station whose story a device does not know is shown as *Not on this device*).

### Back into the cell: your own network (v207)
- The owner, 25 November 2026: "make this an interactive app where one can upload their own PPI, select limits etc,
  live control them even"; decided to wait until the sides and complexes were done, then built in stages: (1) the
  method in the page with live limits on the built-in map, (2) a network of one's own chosen on a page, (3) live
  control in a room through the relay (v208, below).
- The told story must not change: at every limit's default the cell is v205's, the generator's communities and layout
  (checked by hash against v206's page), and the page's own communities (the generator's method ported to the last
  tie) take over only when a limit moves. Everything new is explore mode's *Network* tab.
- A chosen network stays in the browser (privacy): no fetch but the package's own files, never in `state()`, the
  address, a log or a note; kept only on *Keep on this device*. In a room it is that device's alone, and the room's
  state is kept for the way back (`X.bi`), so applying a room's state never throws on it.

### Back into the cell: shared networks (v208)
- Stage 3 of the owner's wish: "someone at a laptop changes the limits, headsets see the cell change; a headset takes the
  network through the relay". The limits were the station's since v207; two pages showed they hold (nothing fixed).
- A network leaves the browser only on its owner's press (*Share with this room*, *Put on the relay*), with a sentence
  saying where it goes and who can read it, and only as what was read (symbols, links, kinds, scores, the file's name).
- Its own small store on the relay (`relay/nets.mjs`), not a story's copy: copies are the owner's scenes, named and saved
  with the password, and hold a timeline's arrangement, not data. Beside the notes' store and by its rules (folder or R2,
  off on a public relay without a password, a limit per address under `--public`). Addressed by a hash of its content,
  so the same network is one id and nothing can overwrite another.
- A device that cannot have the station's network keeps the room's state as it came (`SNET.pend`) and shows the built-in
  network: sending its own state back would have taken the whole room off the shared network.
- The limit (250,000 links, 12 MB as sent) from measuring the built-in map as pairs and 250,000 links headless.

### The design room
- The owner, 29 October 2026: "the design room as a room where we have a table with the low poly versions of all props".
- v136, few draws: the sweep found 235 draws an eye and 5.4 ms of script a frame, a mesh per material of every miniature.
- v217, parked: the owner, 26 November 2026: "remove the whole design room for now". Out of the app (no `STORY_EXTRA`
  entry, not precached or served, not built by `tools/engine/all.mjs`, its tests gone), its sources kept in `tools/design/`
  (its `README.md` said how to bring it back). `FORMAT` unchanged: no key or `state()` changed shape, only a station kind
  stopped being offered; an old room's design station shows as *Not on this device*.
- Deleted on 7 December 2026 (the owner, that day: "delete the duplicate engine files and other stuff that can be
  deleted", the list confirmed): `tools/design/` (its engine files were old copies of the shared parts), the relay's
  `PARKED` guard and its test; the catalogue `props.json` moved to `tools/lowpoly/`. Git history keeps the rest.

## The studio (moved out of AGENTS.md, now docs/agents/studio.md)

### The studio
- The studio came in v111.
- The owner, 3 November 2026: "i actually need a room where i can place some fbx or other format files in a folder and then i have textured objects, in some case with animations and then i can place them and somehow save where they are placed ... and i also need semi-transparent trigger cubes that i can use to let the 3d objects appear and disapear depending on where the user goes"; then "also add some spatial audio emitters and let me hide and show multiple objects with each trigger cube".

### GLB first
- The owner, 4 November 2026: "maybe we should work with these and use a converter like you mentioned glb better than fbx and we can just convert it".

### Textures
- The owner, 4 November 2026: "it needs a way to add textures to models in case they are missing, preferably with autoassign and direct convert to good formats".

### Texture size, compressed textures and three.js r128 (v150, v151)
- The owner, 16 November 2026: "Why max 2k texture for quest? Can we compress somehow to get more? Is this a hard limit?
  In unity i also uses 4k and 8k and it worked, what is different in unity and how could we match it?" The 2,048 px cap
  was a memory choice, not a hard limit: a texture sits in the GPU uncompressed (RGBA, 4 bytes a pixel plus a third for
  mips: 8k is about 341 MB), while Unity ships ASTC, which a Quest's GPU reads compressed (8k about 85 MB).
- "add the debug lines so i can check": v150's Debug tab lines (*Textures: at most ... · compressed: ...*, the GPU's name on
  the Browser line). The owner then read on the Quest 3: Adreno 740, at most 8,192 px, ASTC, ETC1 and ETC2.
- "yes build it, encoding in browser since that can be done on a desktop and be fast?": v151, Basis UASTC in KTX2,
  encoded in the page on a laptop or desktop (workers, strips under the encoder's 12.6 million texel limit), loaded as
  ASTC 4x4 through three.js r133's plain-script KTX2Loader on our r128 (r133 to r143 ship one; r144 on have none, and
  r143's needs `Data3DTexture`, which r128 lacks). Headsets never encode.
- "why not update the three.js if newer versions support it?" (the same day): not needed for compressed textures (the
  r133 loader runs on r128), and an upgrade is not a drop-in: the plain-script builds and `examples/js` went (r148 to
  r161: the app would become ES modules), colour management and `colorSpace` (r152), shader chunks (r154) and physically
  correct lights (r155) change how every story looks and must be tuned again, WebGL 1 went (r163), and WebXR changed
  (r170, r187). So r128 stays until there is a reason worth a pass over all sixteen stories, the design room and the
  studio.
- "why are we using that old three.js version, wouldnt use a newer one get us a lot of performance improvements?" (the
  owner, 1 December 2026). Measured on the Quest 3 with one test scene (`bench/exp/multiview/`, deleted on 7 December 2026;
  the table is in `docs/history/multiview-2026-12.md`): at a story's size (17 objects) r128 and r187's `WebGLRenderer` cost the same script (0.87 and 0.86 ms a frame);
  with 200 more objects r187 needs about 40 % less an object (2.51 against 3.65 ms), since it loops eye by eye. Multiview
  exists only in r187's `WebGPURenderer` (on WebGL 2), which cannot run `ShaderMaterial` or `onBeforeCompile` (24 and 4
  files here); it engaged on Quest Browser 157 and halved the draws, but its script was no better than r187's ordinary
  renderer (2.86 ms), it costs 0.4 ms more before it draws anything, and the GPU's load did not change. In none of them
  was the main thread free sooner: what script saves is spent waiting for the GPU process's fence. So: no multiview, and
  no upgrade for speed; r128 stays until a story is bound by the script of hundreds of objects or needs a newer feature.

### The upload page
- The owner, 4 November 2026: "the relay should offer an upload page where everything gets converted into the right formats directly and then sorted into a folder if possible".
- v127, the owner, 9 November 2026: "add option to remove items from upload list before uploading, one slider for all models reduction when uploading" (the × per row and *Triangles kept, every model*).

### Fewer triangles and Change texture
- v119; the owner, 6 November 2026: "models need to be way less triangles", "needs a percentage and should be adjustable per model with a preview", "20 percent by default for everything", "preview in ar/vr would really be helpful", and "a change texture button on models placed in the scene".
- Until v125 the Upload pane's Preview showed a small picture of both side by side; since v125 it opens the viewer.

### The fill
- v120; the owner, 6 November 2026: "The reduction works really well but leaves black artifacts in the textured models ... maybe just needs changes to the texture like adding fade out color around all tiles".

### The viewer
- v125; the owner, 8 November 2026: "Studio uploader needs better preview, also for the reductions, can use the whole viewport, show the model and be able to spin it etc".

### Pictures in the Add pane
- v120; the owner, 6 November 2026: "Models in add dialogue should have preview images and show in a grid ... 3d preview? overkill?", then "add pane with pictures sounds good, leave 3d models for now".

### layout.json
- Fields by release: `tex` and `cutsLocked` v124; `tint`, `bright`, a sound's `sync`, `skip`, `len` and a recording kept as a file v125; `trk` and `puppet` v126; `plays` v136; `all`, `shows` and the `wall` behaviour v137. A layout without `cuts` (v112's), `groups` (v113's), `settings` (v118's), `behaviour` or `motion` (v119's) reads as before. Until v124 a station's scene frame was the circle's spot; since v125 the room's frame.

### Trigger cubes
- v117: before, a `stay` cube walked into again counted only the first time, so with a `stay` cube showing an item and another hiding it the item stayed hidden after the first round (the owner's report of 5 November 2026). v119: away from its station in a room nothing is shown.
- v131: cubes drawn as edges only while editing (no walls); until v130 a model a cube hides from you was drawn faint, at 0.3.

### Cubes for everyone
- v137; the owner, 11 November 2026: "Trigger cube starts are each person's own, the same as how cubes already show and hide things. THIS MIGHT NEED A SWITCH FOR BOTH OPTIONS if possible, so it should also be possible to have a cube that triggers things for everyone in the same studio scene".

### Cubes that switch cubes
- v154; the owner, 16 November 2026: "can triggercubes now be disabled by other trigger cubes? can they also be disabled as part
  of a group?" Told that neither worked yet (a cube's pick skipped other cubes, a group's pick left its cubes out, sequences
  and presses could not show or hide a cube), asked "Trigger cubes switching other trigger cubes off and on (from a cube's
  hide/show lists, a whole group's cubes at once, and from sequences and press reactions): build it now?", they answered
  "Yes, build it". To "If you are standing inside a cube when another cube switches it off, what should happen to what that
  cube was doing for you?" they chose "As if you left": its while-inside effects end at once (items it showed hide again,
  loops come off); things it made stay from then on stay. Until v153 a click on a cube while picking selected it (ending
  the pick), and a cube in a group of cubes alone did the same. FORMAT networks-49.
- The floor grid and a camera's view of the studio: v156; the owner, 16 November 2026: "looks like edit mode is on in the
  desktop cam view in a studio scene, if easy please turn that off, also add an option to hide the blue studio floor grid
  for a studio scene". A camera (camera mode, the desktop preview camera) never shows editing; a scene's settings gained
  *Floor grid: Shown / Hidden*, written only when hidden. FORMAT networks-50.
- The output page, MIDI and OSC: v157; the owner, 16 November 2026, asked to send and receive MIDI and OSC from the shared
  rooms and the studio, and answered the questions put to them: whether a trigger cube sends by itself, "make it opt in by
  default and say who entered" (a cube sends only when its card's *Sends to the output page* is on, and the message
  names the person: the one exception to "what a cube reveals is never sent", and only the fact of walking in or out);
  MIDI or OSC, "both"; which ways, "in and out"; where it runs, "output page and then midi or local relay for osc and
  trackers i guess?" (a page of the app on a laptop or the room's PC running the studio scene itself, Web MIDI there, OSC
  on UDP through a relay on that machine or network, `--osc-out`, `--osc-in`, which also sends the trackers as OSC).
  It builds the "Cardinal on a laptop" item the owner had parked in the maybe-later list the same day. The scene's own
  sends are kept in `layout.json`; streams and incoming mappings on the output page's machine. FORMAT networks-51.

### Moved by anyone
- v140; the owner, 13 November 2026: "possibility to have objects that people can move in studio non edit mode".

### Cubes with a key
- v140; the owner, 13 November 2026: "trigger cubes that react to a specific item like a key".

### Screens
- v143; the owner, 14 November 2026: "a video/audio player with playlist and an option to show controls even outside studio mode that can playback video or audio files from the relay".

### Paintings
- v144; the owner, 14 November 2026: "Paint mode in studio mode, optionally with brushes and a spraycan".

### The room scan
- v141; the owner, 13 November 2026: "Possible to use the quest for scanning? That would also be perfect for setting up a new room with a scan directly inside the headset".

### AR or VR only
- Came in v137, for the Bliss XP room.

### Trigger cubes that change textures
- v124; the owner, 8 November 2026: "trigger cube replace texture mode so that it can replace a texture on a model in the scene", then "no crossfade needed".

### Trigger cubes that start things
- v136; the owner, 11 November 2026: "Trigger cube should also be able to trigger things like an animation or a soundfile being played on a character or prop".

### Sounds that follow a model
- The owner, 4 November 2026: "also sound should follow a model, sometimes i might also want to select bones like the head for voice, breast for sounds she makes while moving etc". Shared as its record from v112 (FORMAT networks-30). Shapes and empties as targets since v119.

### Cut-outs
- The owner, 4 November 2026: "is it possible to remove parts of a glb model nondestructive? like a door in a wall etc?", then "for the models i would just do parts that are hidden, which i can draw on the models or remove with boolean ops like a cube, whatever is easier".
- v125; the owner, 8 November 2026: "Framerate bad in studio edit mode when cutouts are active, they should not have this transparency": its faint fill went (a layer the size of the box on screen, two seen from outside). v131: lines, ticks and corners opaque too.
- Lock cut-outs, v124; the owner, 8 November 2026: "add cutout lock mode where the cutouts for an object are locked and cannot be moved anymore, cutout boxes should be hidden then but show again if it is unlocked".
- Cut-outs came in v113 (FORMAT networks-31).

### Groups
- The owner, 5 November 2026: "grouping things (models, sounds, etc) in studio mode so that they move together". Shapes and empties as members since v119; the group's box opaque since v131. Before the pivot was the mean of the members' middles, the middle of their box shifted after a turn that was not a quarter, and the next turn hopped. Groups came in v114 (FORMAT networks-32).

### Faces
- The owner, 5 November 2026: "double sided and flip inside out settings per model?".

### Tint and brightness
- v125; the owner, 8 November 2026: "Studio: add tinting and brightness for models placed in the scene".

### The colour picker
- v146; the owner, 15 November 2026.

### Sequences
- v146; the owner, 15 November 2026: "A kind of timeline that can playback animations, show items, hide them, play audiofiles on items, etc".

### Press and hover
- v146; the owner, 15 November 2026: "press an item (anyone, visitors too, editing off too) ... plus 'only while pointed at' (hover) reactions".

### Shapes, empties, locks, settings, lobby
- v119; the owner, 6 November 2026: "Needs invisible occlusion cubes and other primitives to hide things and just in general"; "Needs empty objects for example to place sounds in space"; "an option to lock things in space so we cannot accidentally move them"; "an option to hide all other icons and circles in studio mode". v131: a shape that hides things drawn as edges only, no fill.

### Locked in place
- v128, the owner, 9 November 2026: "move the locked toggle all the way to the top"; until then it sat by Duplicate and Delete.

### Behaviours
- v120; the owner, 6 November 2026: "Add follow the player/avoid the player/an object etc to objects", then "behaviours should be shared for each headset so only react to one headset, example closest or first player who walks close". v127 (FORMAT networks-39), the owner: "follow mode should also be able to be behind someone", "left right sounds good too" (`side`). v128 (FORMAT networks-40), the owner, 9 November 2026: "when a model is in follow there should be a switch to look at the person or item it is following instead of into the same direction as the person" (`face`). v137: the `wall` kind.

### Things on walls
- v137; the owner, 11 November 2026, of a room built as a studio scene: its elements "dynamisch auf detected walls", "losgelöst und auf raum gemappt", and "it may need to be reactive and react to user movements, where the user goes, instead of a static variant".

### Motions
- v120; the owner, 6 November 2026: "Add little animations like spin and wobble etc for models?", then "animations do 1 and 2" (1 simple motions, 2 the recorder, curves later). Since v122 a motion goes on while selected (before, it rested while selected).

### Recorded paths
- v120; the owner, 6 November 2026: "just animate objects by dragging them? Animation recorder?", then "animations do 1 and 2". v122: a path plays on while selected; *Play it here* (`STU.recPlay`) went, *Start again* took its place. v128: a path's timeline.

### Ten minutes, as a file
- v125; the owner, 8 November 2026: "Add voice recording option to the motion recorder, make length up to ten minutes possible?".

### A voice with the movement
- Came in v125.

### Stays on the floor
- v130; the owner, 10 November 2026: "When animating an item have an option that keeps it grounded, stuck to the floor with the side thats closest to the floor when starting".

### The ghost, Pause and placing what moves
- v122; the owner, 7 November 2026: "when selecting animations on the item motion tab they should also show on the item as a preview"; "to make placing easier add a pause motion button but i also want to be able to move moving/animated items to select their exact place". v124 (the owner, 8 November 2026: "in edit mode Ghosts should always be visible for animated things"): every item that moves while editing has its ghost. v125 (the owner: "I do not see the ghosts of moving things in studio mode"): a model its own clip moves too. v129: its parts taken in their rest pose and put back, never through the mixer (with its clip standing still three.js's mixer wrote nothing back and left the model in its rest pose). v131 (the owner, 10 November 2026: "ghosts for example can just be a light gray"; of clip ghosts: "outline box is fine, just make sure it has no transparent walls"): opaque light grey; until v130 pale blue-white at 0.25, no depth written. The recording's ghost, the owner: "when animating a 'ghost' of the model should stay in the initial place so that one can hit it again for better loops, these loops could then even autosmooth if the start and the end are close".

### A model's timeline
- v127; the owner, 9 November 2026: "items that have an animation should show a timeline and play pause in edit mode when selected", "play and pause for everyone in the circle", "pause and scrubbing is temporary"; v128, after trying it: "please add timeline and play pause also for recorded items", of a 1.3 s clip in a headset "i could not see a timeline" (the path timeline and the headset's bar came in v128).

### As it moves (clip by distance)
- v164; the owner, 18 November 2026, of characters that walk about a scene: "would also need feet solver for npcs that
  move around?". Of the options discussed, the owner chose "clip by distance" first: the clip's time follows the
  distance covered, one cycle a stride, standing still when it stops. Foot locking (each foot pinned while the clip has it on the ground) maybe later,
  on top of it; the stride is measured from the clip so that the feet slide as little as a clip alone allows.

### Nothing see-through while editing
- v131; the owner, 10 November 2026: "All transparent things are problematic when it comes to framerate in edit mode i feel, can we somehow reduce them? Like ghosts for example can just be a light gray, rooms that are not currently shown because a cube hides them could just be a empty square with a name? cubes that hide things need no walls too, same for walls that hide things, and the cutouts can also be without walls". Held while hidden, the owner: "if i grab it it should show but just 100% not transparent". Triangles in space, the owner: "In edit mode show triangle count per item next to its name in space", "on every" model.

### Performance
- v145; the owner, 14 November 2026: a big studio scene unloaded after 2 minutes away.

### Editing without the cost
- v136; the owner, 11 November 2026: "The edit mode still has worse framerates than not editing, why?". Before v136 `labelSet` compared two words with the three it keeps, so a new canvas, texture, sprite material and shader program linked every frame something was pointed at (every frame in a room scan); the scene's matrices were made again for each pick; the whole panel was drawn and sent for every item or button the ray crossed; the page's panes were built while a headset presented; every tag and line was a draw of its own.

### Editing
- The sticks while carrying, v120; the owner, 6 November 2026: "Things in edit mode should be turnable and zoomable with the sticks once grabbed like the models in the stories"; "left stick up down is zoom, left stick right left is turn, right stick up down is move away, move to me, right stick left right is also turn for now".
- From the inside, v118; the owner, 5 November 2026: "models should be able to be touched/moved from the inside". Walk view's mouse, v127; the owner, 9 November 2026: "mouse movement switch left right and also grab mouse focus with esc to ungrab", "like most games, in both cases".

### The panes
- New scene and From another scene came in v118; the scene's settings and Shapes in v119; the Add pane's grid of cards in v120; the Items pane's cards in v122 (the owner, 7 November 2026: "items need a preview in the items list tab, should show the same image and look like the add item part"); Examples in v137. v117: a cube's show and hide buttons flash the item's box.

### Example scenes
- v137. v137b (the owner, 12 November 2026: "bliss is greyed out, why": the button was greyed at a circle and Copy a page's, so a headset at a circle could do nothing): Copy in headsets too, and at a circle the example opens from the relay for everyone. v137c (the review of v137b: a copy under way or broken off was opened for everyone, emptying the circle's scene): only a whole copy is opened; `relay` in `STUDIO.examples()` since v137b, `parts` since v137c.

### Placement in a headset
- v125; the owner, 8 November 2026: "In studio mode align all things to the room marks and have the circle only be the entry, so that moving the circle does not move the studios scene content". Until v124 the scene stood round the circle's spot and moved with it.

### Trackers
- Props on trackers and the worn character came in v126 (FORMAT networks-38).
- Lining up by nearness (v201). The owner, 25 November 2026: attach each device to the bone it is nearest to, any mix of
  devices, step into the figure. Until v200 the trackers' parts came from a rule on the T-pose (highest the head, lowest
  two the feet, the two furthest out the hands...), which needed six trackers at least and a hand found on both sides, and
  a character was worn one of two fixed ways (`'full'`, `'feet'`). Now one way, `'any'`: every device (trackers, a
  headset, controllers, tracked hands) is tied to the part it is nearest to, all together, shown as lines before it is
  taken, and whatever has none is worked out. In a headset the character is sized to it and stepped into; with none it
  comes to the performer (`fit`). The tracker guide's T-pose stand, its spoken lines and its try-it robot (one now, not
  two) were changed to match. No FORMAT bump: no room key or `state()` changed shape.

### The mirror (v204)
- The owner, 25 November 2026, in VR at the tracker guide's end: "add a third robot here that is controlled just with a
  headset and controllers or hands so that everyone can really try this"; decided since: a mirror, and "also show where
  the robot sees your trackers". The robot that is lined up by hand needs Edit, a relay with trackers and not visiting;
  the mirror needs only a headset. It is a studio feature (`puppet.mirror`, *Mirror the visitor*), each headset's own
  like a trigger cube's reveal: nothing sent, saved or in `state()`. A true mirror image (reflected, not turned), so your
  left hand moves the hand on your left. Trackers near the body are tied by `match` against the pose the headset and hands
  give (no T-pose). No FORMAT bump: no room key or `state()` changed shape (the record's new field is optional).
- The hands' turn (v216). The owner's note, 26 November 2026, a Quest 3 in VR on v212 at stand 8 *Your mirror*: "looks
  like the hands are off by 90 degrees like if I hold my controller straight as you can tell here they are off especially
  the left one is visibly [so] and at the end I will hold it up and then it's right" (his pictures: controllers held
  ahead, the robot's hands turned a quarter, the pucks edge-on; the left held up, that hand right). The grips' offsets
  (`bodies.js`'s, which the mirror copies) read WebXR's grip as a hammer grip, +y up the arm; a Quest's grip lies along
  the controller (-z ahead along the hand, +y up), so every hand pointed down when held ahead, in people's bodies and *My
  body* as in the mirror; the tests' pretend grips held naturally too but nothing checked which way a hand pointed. Fixed
  in the offsets (and the hanging hand's grip, so it hangs as before), a tracked hand's wrist made a grip where no grip
  space comes (sent as `g` too: values, not shape, so no FORMAT bump), the hands' pucks facing the way they point; new
  checks in `test-ik.mjs` and the smoke test (`tools/trackers/SPEC.md`, "Grip and wrist frames").

### The studio tour and the VR goggles after the owner's headset notes (v203)
- The owner, 25 November 2026, walking the tour on v199 in a Quest 3. "The cube the vases stand on is not larger ... left
  and right are actually mid-air"; "lots of tables are too small ... check the table sizes and make them right sized":
  the plinths' sizes had their along-the-hall and across-the-hall sides swapped. Every table was resized to what stands on
  it, and `make.mjs` now fails when anything overhangs its table (`tools/studio/tour/checks.mjs`, 2 cm in at least).
  "The cube is too small", "or actually we don't need a cube at all here" (the Sequences stand): the block went, each
  light on a thin post. "The front legs here should go to the outside": the easel's front legs splay outwards.
- "An ugly overlay effect where the blue and the green overlay here exactly", "some glitches where the shuttle stands":
  two sections' floor bands overlapped at the same height, the strips lay 4 mm over the floor (and it 4 mm over the
  stage's), and the shuttle's floor shared a plane with its hull. The floor is now tiles side by side, 12 mm up, pads
  12 mm over it; both example scenes' builds fail when two faces facing up overlap less than a centimetre apart.
- "If I enable the player here, I get these weird artifacts ... they move around while I move my head": the screen's bar
  and card pictures had no mipmaps (the bar's 1,500 px drawn over 0.9 m), so the text sparkled; now mipmapped.
- "The auto drive in the game is weird, so let's use the grip on both hands for throttle control" (the decision: each
  grip its own throttle, both sticks steer): no drive of its own, the grips' sum the thrust, the sticks added. The left
  grip is the game's while it runs (the shell's input guard may now claim one button of a controller).
- "Why don't we have a screen here?" (the shuttle's sign said *still to come*): built as the screen of stage 2's plan, a
  material named GameScreen that the studio draws; for the others in the room the wearer's device sends the game's status
  (counts and protein names, never a pose) as an ephemeral effect, so "nothing sent" now has that one exception. No
  FORMAT bump: no room key or `state()` changed shape, and older devices ignore the effect.

### Scene circles wait for their layout (v179)
- The owner, 20 November 2026, on the open problem that a studio circle made for one scene could come up empty (v157's
  end-to-end round, five of eight runs): "fix this". A device that had opened the scene but not read its saved layout
  yet sent the scene's name alone, which could reach the relay after another device's whole layout, so every device
  emptied the circle. Now the studio sends nothing until it has read the layout, placed an item or taken the room's
  (`freshWait`: `state()` is `undefined`, which the shell's `statePoll` sends as nothing); a station's one scene opened by
  itself (`chooseScene`) is opened *fresh* too, so items from the room that come first are taken there as well.

### The Bliss XP room
- v137; the owner, 11 November 2026: "we need it almost 1 to 1, but the elements separated and dynamic on detected walls", "the elements, but detached and mapped onto the room, with spatial audio of course", "it may need to be reactive and react to user movements, where the user goes, instead of a static variant", "so this could actually be built like a studio scene with trigger cubes etc that we can edit", "make sure its all cool and fancy 3d if possible", "Also add a little 3d version of clippy that is there and chills". v146 made it interactive (presses, hovers and sequences).

### The studio takes the stories' shared engine parts (E0, 5 December 2026)
- The owner, 5 December 2026, of the studio after the stories' slices S1 to S6: "and of course it should profit of the
  work from s1 to s6 so that shared parts are moved to the shell like we said", and with no change in look or
  behaviour. An inventory that day compared every top-level piece of the studio's engine with the shared parts: about
  100 were the same text as a shared part (30 in `e8_xr.js`, 13 in `e9_panels.js`, 6 in `e1_head.js`, 20 in
  `e3_story.js`, 28 in `e10_app.js`, 3 in `e2_scene.js`, and `collabView`, `collabSetView`, `XS`), besides the 13 that
  `e8_xr.js` had taken since v270; about 60 more differed by a number, a word or a line, many of them an older copy of
  a part.
- E0 took every piece that was the same text as a whole part, 102 in all (115 with the 13 before), each by a `//#use`
  line where it stood, after a `//#from <area>` line in each file that takes parts; the build passes every such file
  through `parts.mjs`'s `expand()` and refuses a name declared twice. The three built files came out byte for byte as
  before, so no release. It left the pieces that are only a portion of a larger part (`AUD`, `_placed`, `viewDir`) and
  every piece that differs at all: those are the next step (`docs/agents/studio.md`, "Shared engine parts").
- A studio that could be taken out of the app as a module of its own was designed the same day and not built: the
  owner leans to keeping it part of the app ("maybe we can just make it a part of it for good").
  The sizes told to the owner for that decision (5 December 2026): the shell 34,500 lines (2.8 MB), the studio's own
  code 26,800 lines (1.9 MB, three quarters of the shell), the relay 3,800 lines (0.3 MB); the shell and the relay name
  the studio in about 280 places. The owner had asked for it "as seperate as possible with the importance being that it
  can be removed without touching the shell and without losing any finctionality in shell or stories"; the design
  answered yes with three limits (the relay's scenes store, rooms saved with studio circles, and the PC's trackers, the
  output page and people's bodies staying in the shell under general names), about 12 slices and about 7 shell
  releases. Then: "maybe we can just make it a part of it for good".
- networks-v285 (5 December 2026): the controller's ray (what it finds, its dot and its soft tick) is one shared copy in Flock, Robot gang and Your guide too; each adds only what it points at (the sky, the floor, the guide's nodes). Nothing looks different.
- networks-v286 (5 December 2026): the headset panel's hint line, footer, main panel, tabs and story pane are one shared copy in nine more stories, each adding only its own part. Nothing looks different.
- networks-v287 (5 December 2026): placing shared, the last slice (the section "Placing shared, the last slice (networks-v287)" above): the CDK5 story's map stands 1.2 m in front like every scene and its explore zoom is no longer held at about 2 m; how a story places its scene in a headset is one shared copy in every story.
- networks-v288 (step E2b, 5 December 2026): 15 of 38 pieces moved, so the studio takes 137 parts, 22 more than after E0.
  A proof of its own came first (`tools/studio/same.mjs`, step E2a); six stated names were added to the shared session and
  main-panel parts (`xrRecenterRoom`, `xrDragEnd`, `xrFloor`, `xrFontsIn`, `xrFreshHome`, `xrModeBtn`), each with the old
  behaviour as the default. Both studio proofs and the stories' proofs show 0 differences, so nothing a person notices
  changed. The pieces where the studio is ahead, or where taking the shared part would change behaviour, stay its own
  (`docs/agents/studio.md`, "Shared engine parts"); nothing is untested here except a real headset.
- networks-v289 (slice T1, 5 December 2026): the studio's panel text code went into the shared parts. The owner's words that day: "things that are better in studio now should go into shared shell code so all the stories are better, exactly why we are doing this". `vfont`, `wrapLines`, `textBlock`, `fitText`, `fitTitle` and `vButton` now remember text widths and line breaks (`TXW`) and skip a font set that changes nothing (`setFont`); the studio takes 143 parts. No story file was edited and the text change looks no different: `panelsame` and `xrsame --exact` show 0 differences over all keys and the studio, `textsame` 0 in 3.58 million cases. A warm repaint now calls `measureText` 0 to 18 times where it was 250 to 1,120. The review's faults became a kept proof (`fontsame.mjs`), and a soft hyphen takes the old loops. On the Quest (one A/B on `engine.text`, forced repaints, the headset on a desk): a busy panel's warm repaint 0.3 to 1.6 ms shorter, no pane slower; the every-story run against v288 moved past no threshold. One change you can see went into the same release (the owner, 5 December 2026: "teal is fine everywhere"): the shared `labelWords` left the class `tl` out of its list although `LBL_STYLE` has it, so a headset drew the pass story's five teal cell-map labels plain (set labels, which carry their class only on the element); they are teal there now, as on a page. The spatial story hands its labels' words and colour over itself (`txt`) and was teal in a headset all along.
- 6 December 2026, packages and tools only, no release (slice T2; the owner: "lets do step 2 anyway"): the 22 lines in ten stories' own panel code that measured text directly (airports, endo, flock, lbi, nmd, ovary, pass, proteins, robots, spatial) call `textW`; their `needs` is 289. Every line ran under a checker against a direct measure: 0 mismatches. The review found two gaps in the checks, closed in tools: `panelsame` now reaches the pass story's cell tab with a protein picked and with a move played, and a story's build refuses `needs` below 289 where its own text calls `textW` (`NEEDS_FLOOR`, `tools/engine/story.mjs`): a shell at 288 would open such a story and its first paint would throw.
- networks-v290 (slice T4, 6 December 2026, shell only): the studio took the shared colours, label words and styles, label sprite, sign and drop, `compileLate`, the story panel's text, the page's labels and `resize`, and one label plate (`labelPaint`, with the studio's pool through `labelPool`); the studio's `xrPoint` gathers hits as the shared one does. The real floor became the shared parts `xrFloor` and `xrFloorRead` (the owner: "both not needed for now but if it makes sense we can move them to the shared parts"); no story takes them. Stick scrolling stayed the studio's own, since the shared panes do not scroll. The studio's label pool, `xrWarm`, `evalTrack` and `view` stay its own, each for a reason in `studio.md`. The studio takes 157 parts. No story was edited and nothing looks different: `xrsame`, `panelsame`, the studio's two proofs and `fontsame` give 0 differences against v289; `xrsame` now also records each label's look, which the v289 teal change had slipped past. The Quest's numbers are not measured yet.
- networks-v291 (slice T3, 6 December 2026, shell only): the panel-update code became one copy for the stories, the Stories screen and the studio (`panelTick` with `panelHover`, `panelFade`, `panelSend`, `panelPatch`; the studio also takes `sigFoot` and `drawFoot`; 163 parts). The owner, 6 December 2026: "same for step 3, unification is worth it here". The studio's patches (pointing at a button repaints and sends only that button) are in the shared text but **off in the stories and home**, behind `HOST.bench.ab('engine.hover')`, because a send on the Quest costs about 0.5 ms whatever its size and band sends once lost there. Each taker states its ways (`PANEL_SIG_FIRST`, `HOVER_PATCH`, `HOVER_OWN`, `FADE_WHOLE`: the studio states them). Stayed the studio's: `xrWarm`, bars and pickers, clipped fades (pixels changed). No story was edited and nothing looks different: `panelsame --sweep` and `xrsame --exact` show 0 differences over 25 keys, the studio's proofs are the same, `fontsame` and the home block pass. The proofs caught one real bug, the shared tick calling `pT()` by name when the ovary story has its own. With the switch on no pane is stale; crowds shows 45 texture tears, most likely its live read-outs. The Quest's A/B on `engine.hover` the same day (airports and lbi in explore mode, a pretend ray on a new button every 0.15 s, eight stretches of 20 s, the headset on a desk): worse with the patches, missed frames 402 against 516 and 338 against 527, the 95th percentile of the frame time up by 2.7 and 2.3 ms, GPU busy the same; so the patches stay off in the stories and the studio keeps its own. The every-story run on the Quest, twice: 43 steps, none failed, mean frame times the same as on v288 to v290; script reads 0.05 ms a frame higher than on v288 and v289 in both runs (0.1 ms higher than on v290, whose run had read 0.05 ms lower than v289's), and nothing in the changed code runs every frame, so it is taken as the headset's drift between sessions, far under the 0.3 ms threshold, and written down so that the next release's run can show whether it stays. The studio's own plan, twice: every row within 0.3 ms of v290, one run lower and one the same.
- networks-v292 (slice S1 to S3 of the Stories screen clean-up, 6 December 2026, shell only): `packages/landing/` is deleted (the owner, 6 December 2026: "yes delete packages/landing/"), with its dead lines in `index.html` (`LAND`, `useLand`, the landing guard of `HOST.start`, `HOST.run`'s landing line, the developer cards' filter, boot's kept-place half), in `sw.js` (the two `takeMains` and signature halves) and in the tools; the `HOST.home.keep` switch of the Stories screen is gone (only the kept cards remain); the two engine parts only the landing took, `XR_STORIES` and `xrLandingSetup`, are out of `e6_panels.js`. Nothing a person sees or does changed. Proved: every one of the 25 stories' put-together programs byte for byte as before (`build.mjs --full`, cmp against 622bb5c6); `home.js`'s diff is exactly the source's; the builds, scan, hooks, `all.mjs`, release and relay checks, the smoke blocks *start page*, *start page headset* (check (i) rewritten: a key the app does not know starts nothing and asks for nothing), *home*, *parked*, *headset*, *engine*; `live.mjs`; `update.mjs` from v291. Stays: the live names with "land" in them (`HOST.landingVR`, `XR.landShown`, `XR.landN`, `P.landing`, `xrLandingClose`, `drawStoriesPane`, `XR_LAND`, `xrLandingCards`, `drawLandCard`), and an installed device's orphan copy of the landing's `main.js` (about 23 KB; `sw.js` prunes only listed packages). Open: S4, the test of a room joined from the shell's Stories screen, and S5, whether a shared room should use it (the owner's decision; a room still starts the first story). T5 (walking a scene only when something moved): counted on the Quest, 25 stories, 75 moments, no story reaches more than 48 objects by the visible walk (288 in all) and the two walks together cost at most 0.081 ms a frame; on a computer at most 264 objects in a scene and 38 reached by the walk; not worth building by this count, not built. Untested: nobody has worn a headset with v292.
- The Quest's every-story run on networks-v292 (6 December 2026, 43 steps, none failed): mean frame times within +0.09
  and -0.12 ms of v291, script time mostly a little lower (-0.14 to +0.06 ms), so the +0.05 ms rise read on v291 (taken
  above as the headset's drift) was drift and not the code. An opening time moves by about half a second between two runs
  of one version (endo 1,971 and 2,685 ms on v291, nmd 1,521 and 2,031), so it is compared only against the spread of
  several runs. Two readings on v292 stay unexplained and are for the next run to look at: lbi 3,395 ms (2,724 and 2,255
  on v291) and the studio 1,034 ms (382 and 388); nothing in v292 touches either.
- 6 December 2026, the owner, after v292: "Should a shared room use the Stories screen why not? what are they using
  currently", then "do the stories screen thing and add testing for shared rooms on the bench headset". So the open point
  of v292 (S5, whether a shared room should use the shell's Stories screen) is decided yes, and S4 (the test of a room
  joined from it) becomes a bench plan: room testing on the bench headset first (R1), then the change itself (R2), so it
  is measured before and after. The designs are in `docs/handover-2026-12-06.md`.
- networks-v293 (R1, 6 December 2026): the bench headset can try shared rooms (the owner, 6 December 2026: "add testing for shared rooms on the bench headset"). A job makes a *bench room* on the test relay (`POST /api/bench/rooms`, only with `--bench`, never the main site's), a second member (the peer, a WebSocket of `bench.js`) joins it from the headset itself, and `room` and `peer` steps look at the Stories screen, the circles and the hand-over; `bench/plans/rooms.json` runs only when asked (`bench.mjs run rooms`), AR only, and records today's behaviour (a room starts the first story) for R2 to be compared with (R2, a room using the Stories screen, is next). Nothing a person sees, hears or does changed; `FORMAT` stays `networks-64`. A bench room is marked on the relay, in no list, gone ten minutes after it empties, remembered as gone (410, 4004) and never revived; a device keeps no copy except the one `room keep` writes for the reload, and a sweep at the top of the room client's boot forgets any other with no bench mode needed. The independent check of the design corrected it where it was unsafe: the guards must not depend on `bench.js` loading, a relay restart without `--keep` could turn a bench code into an ordinary room (so a join says `&bench=1` and the relay refuses a mismatch either way), and codes must come only from the endpoint, never a step. Two simplifications: a bench room writes no kept copy at all but the one `room keep` writes, decided in `locFlush`; places and `collabHere` are never written for it. The review's four major findings were fixed in the same release (a job's end proved to leave the room, the redactor proved, the page's own main-site refusal proved, the shipped plan run to its end). Proved headless: `tools/bench/test.mjs --only rooms`, `relay/test.mjs`, `test-tool.mjs`, the smoke block *start page headset* (check (l)). Untested when it was released: the real Quest had not run the plan. It ran it once the same day (`docs/headset-runs-2026-12-06.md`): both jobs to their end, every step that needs no alignment ok (the join from the Stories screen, leaving, the keep and the reload, the boot's rejoin in about 23 s, Enter AR pressed while joined: the first story loaded, home *hosted*, the record R2 is compared with), nothing of either room left on the device; but a lone Quest does not line up in a fresh relay room (it stays in *calibrate*, its presence carries no head), so no circle step ran. The bench sees circles only once a job can calibrate the room by itself (not built; `docs/handover-2026-12-06.md`, "What to do next").
- The Quest's every-story run on networks-v293 (6 December 2026, sent from the cloud after the rooms plan; 43 steps, none
  failed, none past a threshold): mean frame time within +0.05 and -0.10 ms of v292, script within +0.10 and -0.18 ms,
  GPU busy within +1 and -2 points. Of the two readings left open on v292, the tour's was one run's spread (2,709 ms on
  v293, and nearly every story opened as fast as in v291's first run again); the studio's was not: its example opened in
  1,251 ms (382 and 388 on v291, 1,034 on v292), two runs in a row, cause not looked into
  (`docs/headset-runs-2026-12-06.md`, part 2; `docs/handover-2026-12-06.md`, "Left open").
- networks-v294 (R2, 6 December 2026): a shared room uses the shell's Stories screen (the owner, 6 December 2026: "Should
  a shared room use the Stories screen why not?", then "do the stories screen thing and add testing for shared rooms on the
  bench headset"). Enter VR or AR from the start page in a joined room opens `HOST.home`
  *bare* with no story, as outside a room, where until v293 the first story loaded behind the loading card as a hidden
  carrier: `useHome` lost its joined-room clause and `enterBare` its refusal. Away from every circle the cards hide, at an
  All stories circle they show; walking into a circle loads its story through `goTo` (the first circle is now a load, where
  the carrier had it ready), handed over as a card's; a session that ends on the home in a room ends on the start page,
  still joined. A story that ran while the session was asked for runs again once it is on (`HOST.rerun`) and takes it over,
  instead of the home refusing it and the session ending; the two reviews found that rerun without a way out and a bench step (`wait idle`) that waited for nothing, and the fix round
  added the way out when that rerun does not run (the
  cards back, or the session ended with the reason) and made the bench's `room wait idle` wait for the start page's Enter
  (`HOST.bare` busy). `FORMAT` stays `networks-64`. Proved headless: the smoke blocks *home* (the joined-room step turned
  round, with the cards shown at an All stories stub and back once the room is left) and *start page headset* ((m), (m2),
  (n), the last also the story at the seat's head), and `tools/bench/test.mjs --only rooms` (job 2's steps 2 and 11 read
  story `''`, home `bare`; its red at the builder's and one reviewer's runs, also at the base commit, did not come back).
  Untested until worn: several headsets in one real room entering from the start page, VR's empty background, sound zones,
  Talk and the first circle's narration with no story loaded.
- networks-v295 (6 December 2026): the bench calibrates its own room (`tools/bench/SPEC.md` 32.10,
  `docs/bench-calibration-brief.md`). A lone Quest in a fresh bench room had stayed in *calibrate* (v293's first rooms run),
  so the rooms plan's circle steps failed softly. `room calibrate` touches the owner's two spots with the pretend hand
  through the shell's own pointer code (`by: 'hand'`), or hands the spots to `markAt` directly (`by: 'spots'`,
  `HOST.collab.bench.marks`, only in the job's own bench room: kept for now as a fallback). A bench room's calibration lives
  in memory only, so the owner's places (cap 8) and their anchors are never thinned, renamed or deleted by a test: six
  `benchIs` lines in `shared.js` (`markAt`, `update`, `placeTake`, `storeSaved`, `areaWrite`, and `benchHeld` naming it).
  Every new plan step is `soft` until one passing Quest run. `room leave` now waits two session frames before it reads the
  page (its *shown* check read the frame before: red at the base commit too, 2 runs of 2). Proved headless only:
  `tools/bench/test.mjs --only rooms` (no shared space any more, saved anchors pretended, the owner's places seeded to the
  cap and found unchanged) and `node relay/test.mjs --bench`; whether the hand's presses take marks on the real Quest is
  untested.
  Also in v295 (the owner's list in `docs/handover-2026-12-06.md`, "What to do next", steps 2 and 5; the design round and its
  independent checks came first): the two v293 holes are closed (a bench calibration never reaches the owner's places or
  anchors, and `update`'s anchor wall is proved by a test that fails without it), and the relay tags files by content
  (`relay/server.mjs` `contentTag`: size and the first 16 hex digits of the file's SHA-256, read once per file and change,
  at most 8 files at a time, at most 4,096 remembered). Why: a deploy's fresh clone gives every file a new time, so the
  size-and-time tag changed for all of them, no 304 held, the packed copies were made again, and the studio opened slowly
  after each deploy (v293's 1,251 ms reading). Costs: this update itself still fetches every file once more; a first
  request of a big file waits for its hash (about 1 ms for 1 MB). The two reviews found: `update`'s wall not caught by the
  test, a flaky rooms round (a check read the frame before; the page reloads 300 ms after a job's result and the test lost
  its wait), failures that lost the step's record (now named by stage), the placement's own anchor counted as new, the
  readiness wait too tight (20 s now) and the "no place" check reading too little log. Open: a stale bench code (`BN.swept`)
  keeps an ordinary room memory-only for the page's life (R1's scope); the arc-to-hello steps red headless. Untested until
  the Quest run: whether the pretend hand's presses take marks, `FLOOR_TIP` and local-floor, that `persistentAnchors` can
  be read, job 2's circle at the All arc, and the content tags on the real test place (they need two deploys: then `curl
  -sI https://stories.lab.lbi-netmed.com/LICENSE` keeps its ETag while Last-Modified moves).
- networks-v296 (step 1, 6 December 2026): the bench fills its room with up to 64 pretend people (`bench.mjs run crowd`, `tools/bench/SPEC.md` 33; `relay/load.mjs` measures the relay alone) and a room draws up to 64 other people with their name signs (it was 48 people and 32 signs; each sign drawn with a little less detail). The owner, 6 December 2026: "Do we test for people in the room? Lets run a test with 40 virtual people in the room on the headset if possible", then "yes we should test with 40 maybe even 60 to be sure". The review's fixes: a late timer keeps each person's phase, a long id cut to 32, the bones' texture sized by its rows. The Quest, the same evening (`docs/headset-runs-2026-12-06.md`, part 4; 56 steps, every one ok): 40 people with bodies 10.92 ms and GPU 73 %, 60 people with bodies 17.18 ms; the relay used under 4 % of a core. The room's tick grew the longer a headset stayed (v297 and v299 below). Untested: more than four real headsets in one room.
- networks-v297 (link card, 6 December 2026): the studio's link card (kind `k`) and the shell's gate `HOST.link`, the only way out of the app; `FORMAT` networks-65 (a room can hold link cards). The owner, 6 December 2026: "just one card with a test for now, can go to stories.lbi-netmed.com for now, should be placeable like a story card now but different look since its a link"; asked which placing, the owner chose placed in the studio (`docs/details-to-agree-2026-12-06.md`, "The owner's answers"). In a headset the first press asks for a second, then the page opens and AR ends; Enter AR to continue brings the scene back. An address that carries a password or key is refused (parameters split at `&` and `;`). The review fixed the card's back face (read the right way round), a kept place let go when another story opens, and the address rule. Untested on a headset: whether the Quest's browser opens a page from a press, and a link card in a shared room. The drift: on this release the Quest's room slowed by about 1.5 ms a frame every minute (frame mean 8.33 ms at minute 0, 16.25 at minute 7; `docs/headset-runs-2026-12-06.md`, part 4).
- networks-v298 (step 1c, 6 December 2026, shell and tools): the owner, 6 December 2026: "dont let the headset limit you with pushing, running a 45 minute test after each dev release is too much anyway, shorten that test run and only run long versions of it when the headset is idle and do not block releases when it runs". After a release the headset now posts a short run (`bench/plans/after.json`, every story opened and measured about 5 s, about 8 minutes); the long run follows only after 15 quiet minutes and lets the cloud's jobs go first; a job a restart or reload dropped is marked *lost* (`tools/bench/SPEC.md` 34). The review's fixes: no ask while a result is posted, a hold restarts the quiet time, a changed plan ends the long run, a loss taken back when the result still comes. Nothing in the stories, the studio or the rooms changed. Untested: the short run's real length and the long run's start after 15 idle minutes on the headset.
- networks-v299 (step 1b's fix, 6 December 2026): the room's slowing down fixed. An AudioParam write is an event the audio thread removes only as it renders; on a context that does not render (a hushed bench job) the events piled up and each write walked the list, so `HOST.audio.zone` grew 1.3 to 1.7 ms a frame a minute. Every write now clears the param's events first (the zone, Talk, `sfx.js`, the studio's emitters); other people's bodies cost less (bones set once per solve, lists made once) and look the same. The review added the drone glides of `sfx.js` and guards that count events as Chromium keeps them. The Quest (`docs/headset-runs-2026-12-06.md`, part 5): the 8-minute drift plan flat at 8.33 to 8.37 ms (v297: 16.25 at minute 7); the crowd at 40 people 8.56 ms, GPU 83 %, at 60 people 9.05 ms. What is left: with 40 or 60 full bodies in view the GPU is at 79 to 83 % and up to 4.3 frames a second are missed; a worn headset whose sound plays was never the case that grew. The sound should be unchanged (renders identical) but is unheard.
- networks-v300 (step 3, N1, 6 December 2026): groundwork for networks in the studio, nothing visible: the shared engine parts `NETK` (a wwiznet-layout network packed in one file, read back and checked) and `NETD` (up to 100,000 nodes with small pictures in a few draws), the `DRAW` budget, a pick tree for rays, and `tools/nets/` (packs, picture pages, a 100,000-node test set, `tools/nets/SPEC.md`). The owner, 6 December 2026: "All our network data could be in the same format as https://github.com/menchelab/wwiznet_dist/ where possible", then "in and out is perfectly fine" and "we only need this in specific places and i will let you know where and when"; on the pictures: "change it so that we can have lots of images, at least 100k or something", then "30000 are enough for now" and "again 30k images enough for now, but can be more points in some cases up to 100k for now fine". The fix round: a damaged or lying pack refused in words, the pick grid a median-split tree of boxes. Untested on a headset: how 100,000 pictured nodes run and look.
- networks-v301 (steps 4 and 5, 6 December 2026): a small fix (the Stories screen stumbles no longer when it opens with no card to show, as with the hidden test story drawlab) and two guides for authors: `tools/packages/AUTHORING.md` (from nothing to a published story) and `tools/packages/DRAWING.md` (what a Quest 3 draws in 8.33 ms, every number with its source). The same day, outside the release: the part groups (`//#use @xr`, step 6), the shared set harness (step 12) and drawlab itself (step 4, one scene a kind of drawing with count ladders). The owner, 6 December 2026: "1 lets go all the way here, also extract all the shared parts, and also things like rules for how many balls can be drawn and how to draw lots of protein molecules etc but make sure stories can still do whatever they want to not limit them in any way". The Quest ran drawlab (`docs/headset-runs-2026-12-07.md`, part 1: three jobs, 449 steps, every one ok); the numbers are in `DRAWING.md`.
- networks-v302 (step 7, N2, 7 December 2026): the studio's Data network (kind `w`): a network of up to 100,000 nodes from a folder in the scene, pictures on a few compressed pages; pointing shows a name, a press selects and shows the card, a selection is shared at the circle or each person's own; `FORMAT` networks-66 (`w.<id>`, `wr.<id>`). The owner, 6 December 2026: "2 yeah that would be cool, studio version has more priority than replacing it in all stories for now". The Quest (`docs/headset-runs-2026-12-07.md`, part 2): 2,000 nodes 8.33 ms at GPU 51 to 57 %; 100,000 nodes 8.33 to 8.38 ms, GPU 80 to 92 %; all 18 stretches held 120 Hz by the rule. Untested: how the pointing feels worn.
- networks-v303 (7 December 2026): picture pages the encoder takes: 64 px thumbnails on 4,096 x 2,048 pages (it refused 4,096 x 4,096) up to 30,000 nodes, `DRAW.draws` 20. The owner, 6 December 2026: "for the 30k pictures something like a picture atlas might also be good but whatever works best". The Quest, 30,000 nodes with pictures: 8.33 to 8.37 ms, GPU 70 to 84 % (part 2); one step failed, the near pick found no node.
- networks-v304 (step 8, T1, 7 December 2026): takes (`takes.js`, `HOST.takes`): developer mode records a headset's head, hands and voice into a story copy on the relay, with a mirror figure 1.5 m in front while recording; every device playing the copy plays the take as the room's mannequin. The owner, 6 December 2026: "we need some way of placing for example a recording of motion with voice into a story and sync it to the playback of the story, lets not overcomplicate that and make it easy", and "can i watch that realtime while recording?". Two fix rounds (the listener at the head, poses parsed by a worker, Keep and Delete never over a list the listing lacks). The Quest with a made-up take (`docs/headset-runs-2026-12-07.md`, part 3): one take cost nothing measurable; four in lbi cost about 0.26 ms a frame; a seek with four playing gave one 38.6 ms frame. Untested: a real recording, the microphone, how the voice sounds (unheard). Step 14 (a take placed on a page, moved in the headset and put into a story) waits for the owner's real take (the owner, 7 December 2026: "note down step 14 for later").
- networks-v305 (7 December 2026, bench only): the bench hides the Quest's ghost hands during a job. The owner, 7 December 2026: "i think that pale blue disc is a "hand" maybe the quest sees a ghost hand again?" A headset lying on a table reported two tracked hands with every pose emulated; the left hand's ray started 0.05 m before the head, so its ray tip was the pale disc in every bench picture, and the right ray hovered what it pointed at. A job's report now names the inputs and counts real presses (`tools/bench/SPEC.md` 35). The Quest on v306 (`docs/headset-runs-2026-12-07.md`, part 5): 2 hands (emulated), real presses 0, no disc. The owner, 7 December 2026: "hands whose pose is estimated are fine a lot of times in regular usage so lets leave them for now": nothing changes outside bench mode.
- networks-v306 (step 9, N3, 7 December 2026): datasets in through the studio's Upload pane: a wwiznet folder or ZIP with its pictures is dropped on a laptop, shown as one row, converted to one data file, thumbnails on picture pages and larger pictures in bundles (a layout for up to 50,000 nodes when it has none), then placed; `node tools/nets/convert.mjs` does the same (one conversion in both). Cancel and faults end uploads at once (second fix round). Untested: a real folder of 25,000 pictures, the meme set in a headset, Safari and Firefox.
- networks-v307 (step 10, P1-6, 7 December 2026): shared drawing parts with the Quest's numbers as defaults: `BALLD` (many balls in one draw), `MOLC` (molecule crowds at three distances), `LABELD` (label batches), `molCoarse`, `MATHS` and `SLICE`; only drawlab uses them, behind `drawlab.parts`. The owner's rule (6 December 2026) as for v301. Two review rounds. The Quest on v308 (`docs/headset-runs-2026-12-07.md`, part 6): eleven of twelve pairs showed no difference; `MOLC`'s middle level at 3,000 molecules cost 11.03 ms against 8.35 ms, the GPU's cost, fixed in v310.
- networks-v308 (step 11, P1-5, 7 December 2026): 22 stories share one chapter list, start and end (`chapterSections`, `chapterItems`, `cam`, `initStart` ... `storyReturn`; groups `@chapters`, `@init`), each proved to put together the same program (`progdiff` 0). The small helpers `smin`, `smax` and `perp` are parts for new sets; the owner, 7 December 2026: "ok for the smin smax etc things as long as we use them from now on". The Quest, 13 stories played whole (part 7): every one ran to explore mode at 8.37 to 8.41 ms over the story. Nothing a person sees changed.
- networks-v309 (step 13, P1-7, 7 December 2026): a story describes each explore panel once (`PANES`: the page's and the headset's panel are both drawn from it) and the room's explore state once (`XDEF`); the build records the state's shape in `src/shape.json` and refuses a change without a new `COLLAB_V`; hello and soil moved. The owner, 7 December 2026: "panes sound good, shared room state feels like it should be in our shell anyway shouldnt it?". The review's fixes: a head on any pane row, escaped ids. Nothing in hello or soil looks different. The Quest played ppicell whole on v309 (part 8): 908 s, 8.40 ms, the same as before.
- networks-v310 (7 December 2026): the clean-up the owner asked for, 7 December 2026: "delete the duplicate engine files and other stuff that can be deleted, i am here to confirm in case", then "sure delete whatever is not needed anymore": the four story copies of `e5_xr.js` that equal the shared default, old test pages, an old recording and parked experiments went; finished records moved to `docs/history/`; the template starts from two files of its own instead of seven. `MOLC`'s molecules shown whole use the ordinary program again. The Quest (part 8): the middle level at 3,000 molecules 8.35 ms (v308: 11.03), no difference shown against the lab's own drawing; ppicell's long frames repeat at the same story times (141.9 ms at 655 s), the story's own work, not found yet.
- networks-v311 (7 December 2026): stories take each other's parts one way, written in each build (`uses`; `node tools/engine/uses.mjs` prints who takes what, `all.mjs <file>` rebuilds exactly those); the search box with its suggestions and the headset's keyboard are one shared part (endo, lbi, nmd). The Quest played the three whole (`docs/headset-runs-2026-12-07.md`, part 9) and ppicell again (part 10); the numbers are there. ppicell, after its fix (`cell.js` keeps up to six drawings and builds ahead in 1 ms slices), 909 s, 8.40 ms; the chapter 7 burst is gone (141.9 ms at 655 s became 17.1 ms). Untested: nothing beyond those runs.
- networks-v312 (step 16, 7 December 2026): a story's timing as data (`src/timeline.json`; hello first): chapters and timed changes as a list of events, a copy's Timing opened in the studio's lane view on a page, and `node tools/engine/bake.mjs <key>` writing a copy's timing back into the story. The owner, 6 December 2026: "16 might be good if its a studio sequence if possible". Bench job posts take turns (two jobs sent at once were refused). The Quest (part 11): hello played whole 8.38 ms, 0.75 missed a second; airports on the framework (step 18, a package change) 8.40 ms, 0.86 missed a second (part 12); the budgets of all 25 stories measured again (part 13). Untested: a copy with a saved timing played on the headset.
- networks-v313 (7 December 2026, bench only): the budget count holds the Stories cards' warming while it counts (`out.warm`). The Quest (`docs/headset-runs-2026-12-07.md`, part 15): calls and triangles the same in all 223 rows; run uploads about 4 MB less where every card was warm, about 34 MB less where one of 17 was.
- networks-v314 (step 17, 7 December 2026): the meme network in the studio: kinds of link each with a switch and colour, hub and layer switches, named layouts (a time layout with years, lanes and a colour key), sharp pictures and names where the eye looks (per device), ribbons for a selection's links; `FORMAT` networks-67. The owner, 7 December 2026: "2 hubs: yes but filterable", "2 how many: all", "timeline i would prefer it to be 3d so maybe add another dimension if possible", and "ah maybe only the top 15571 have been scraped, in that case leave out the other ones for now or put them on a switchable layer?" The Quest (part 16, 90 steps, all done): 8.33 ms in the plain fixed and near stretches (8.35 to 8.37 ms with a ray sweep or a selection), GPU 55 to 80 %; single long frames at a few switches (the tags layout 62.1 ms, hiding the time layout's labels 45.6 ms) and one 117 ms frame on the first walk with sharp pictures.
- networks-v315 (7 December 2026): the studio names an item of `layout.json` it could not read, and why (on the page, in the headset and in Upload's note); the memes plan's labels fit the relay's limit so it can run. Untested: how the longer warning reads on a headset panel.
- networks-v316 and networks-v317 (7 December 2026, bench only): v316 went out as a number only: the change meant for it was left out of the release commit by mistake and came in v317. The mistake was a pipe in an `&&` chain (`git merge --ff-only x | tail -1 && ...`), whose status is `tail`'s, so a failed merge went on to a release and a push; CLAUDE.md now says to run such a step bare. v317: the bench's budget count lists what is sent to the graphics card by call, source and size, and per chapter (`--why`). The Quest (part 17): the 40 to 60 MB a story of growth since v250 is the sharp text layer's copy of the panel (11,008 KB a chapter, sent twice), not new drawing; one A/B round put its cost at about 2 to 5 missed frames a chapter change, left as it is.
- networks-v318 (7 December 2026): the developer logbook: `logbook.html`, `.js`, `.css` served by the relay and read from the relay's folder `logbook` behind the password (`tools/logbook/README.md`). The owner, 7 December 2026: "can we start something like a developer logbook where we store all our screenshots and decisions in a blog like webpage format?", then "its for internal use only so could include anything and just put it on the relay?". The studio's scene lists leave the folder out. Untested: the logbook against the real relay's storage (signed picture links). Later the same day the owner asked for a cyberpunk look with a switch and then one "not wild enough yet" (a futuristic windowing system crossed with a cyberpunk message board); the posts live on the relay, not in a release.
- networks-v319 (7 December 2026): the studio's data networks make their pick grids, sharp-picture atlas and programs while loading (`NETD.prep`), keep each kind's links, keep names to their place and read the eye's projection from the eye. The Quest (part 18, 92 steps): the first walk's 117 ms frame is 17.01 ms; the tags layout's 62.1 ms and the time layout's 45.6 ms are 9.53 and 9.76 ms; the load takes 1,444 ms (4,033 before); not fixed: the selection's ribbons near the eye (19.59 ms, 4 missed) and flips of a layout, hubs or kinds still cost one or two refreshes (16 to 21 ms).
- networks-v320 (step 18 and the globe parts, 7 December 2026): the shared globe parts (`globeSet`, the globe camera whose views are timeline events, labels on a place, `legendHTML`; the starter `tools/packages/template-globe/`), airports built on the template (its five tabs `PANES`, its room state `XDEF`, the shared keys) and `FORMAT` networks-68; pass and the exposome take the shared globe. The owner, 7 December 2026: "we can just change the airports story any way we like since i am the author, if that makes it easier we can just do that and make it more like the story template while we are at it?", then "globe cam is also a good idea since there will be more globe stories, labels and legends sounds like something every story needs, its ok if it looks a bit different, and i can check myself if i am happy, i want the template for new stories to be ready for this kind of story thats why we are doing the modularisation". The search box is now in the Airport tab; lists, the closures' curve and the headset's closures slider are laid out a little differently. The Quest (part 19): airports whole 8.40 ms, 0.97 missed a second, the budget the baseline's in every column. Untested on a headset: the new panes in use, the search, the closures slider, a room between two devices on networks-68; the shared rooms' full test run did not finish; an airports copy in the studio with hand-changed timing needs baking again.
- networks-v321 (the night of 7 to 8 December 2026; `docs/plan-2026-12-07.md`, steps A1 to A4, B0, C1 and D1): Everyone into one story (developer mode: the headset menu's Debug tab or a page's Shared dialog puts every headset in the room into one story at the room's All stories circle, held until released, the other circles hidden; the room's key `same`, `FORMAT` networks-69). The owner, 7 December 2026: "i have for example 20 headsets in one physical room and i want to put them all in the same story as if they clicked the card and entered it, should be not a lot of effort", "locked until i release and the other rooms cards are not even visible during that", "put in developer menu so not everyone can access it easily". The framework's parts 1 to 4 (the owner: "sounds good, lets do all of these right now if possible", then "do as much of it now but only change it for the airports story for now so that we can work out all the quirks"): both templates on the timeline as data, the who-takes-what tables written by `tools/engine/takenby.mjs`, one runner for every story's own tests (`tools/test-own.mjs`), the provable clean-ups (nine more stories on the default head, `audioInit~2` and the repeated one-line settings as parts, `CLEAN_PARTS`, so every story but the tutorial needs 321 (airports raised to 323 in v323); airports' and proteins' graph maths kept once), the part-reach record (`src/program.json`), `check.mjs`'s warnings for the story rules nothing checked, and the globe's land as a file of its own (`globe-land.js`, fetched only by the three globe stories: `engine.js` from 750,667 to 620,439 bytes). The airports pilot, part 1: its narration's timing as data (`tlNarration`), shown as the studio's Voice lane; prefabs P0, the table of every field that names an item or a file. The Quest (the short run after the release, `docs/headset-runs-2026-12-08.md`): every story opened, no console error, explore means 8.33 to 8.55 ms. Untested: twenty real headsets in one room; a globe story's first opening, now two files, on the Quest.
- networks-v322 (8 December 2026, step B1): studio prefabs P1 and P2: Save as prefab on a group's or an item's card (a file of the scene, `prefabs/<name>.json`), the Add pane's shelf of every scene's prefabs, placing one in front of you (another scene's files brought in first), Manage prefabs removing into the scene's hidden `.trash/` (the relay never deletes a prefab; the trash has no cap yet); Duplicate keeps a model's cut-outs locked and a copied group's cube takes the copy of its key. The owner, 7 December 2026: "sounds good"; a prefab lives in its scene and is shown everywhere, groups and single items, a copy uses its own key; on a copy's locked cut-outs: "not a bug, i like it that way and it is what a duplicate should do", and for a single object's Duplicate: "yes keep them locked" (`docs/agents/studio.md` says so: a copy is never locked in place, its cut-outs stay locked, `cutsLocked`). Untested on a Quest: placing in front of you, the keypad naming, the shelf at arm's length.
- networks-v323 (8 December 2026, step D2, the airports pilot's part 2): airports' graph maths (`bfs`, `bestPath`, `connectivity`, `mulberry`) on the shared parts `MATHS` and `NETG` (`packages/airports/src/sets/netk.js`); `NETG`, the network kit's graph maths as a part of their own (about 7 KB), on which `NETK` is now built, since the review found that the whole of `NETK` made airports' program 63 KB larger (12 KB with `NETG`). The owner, 7 December 2026, on the shared drawing and network parts for airports: *Yes, with a headset check*. `NETG` and `NETK` need shell 323 (`PART_FLOOR`; airports' `needs` 323): v321 and v322 had gone out without `NETG`, so the floor first written as 321 was raised with the release. No drawing part fitted airports (`tools/engine/SPEC.md`, "The drawing parts", says why). The Quest: airports whole 8.38 ms, 0.75 missed a second (v320: 8.40 and 0.97), the budget ok in every row (`docs/headset-runs-2026-12-08.md`). Untested: the Closures tab's first opening on a headset.
- networks-v324 (8 December 2026, the first batch of the night's test run, `docs/plan-2026-12-07.md`): a page that joins a room by its link and follows a circle (or the room's arc) in its first seconds stays with it (the boot race: its own first story finishing its load counted as a choice of its own; `HOST.collab.booting`); the Shared dialog's *Everyone into one story* row shows only in developer mode, as meant, and the room name's row is hidden in camera mode again; the studio's prefab shelf asks again 5 seconds after the relay failed to answer, and a prefab saved elsewhere while the list was read is no longer missed. The tests' own faults: the shared-room rounds red since before v320 (the late joiner, All stories circles and the arc, Small World, the data network's fourth page) are green, *Everyone into one story* now checks that its row is hidden without developer mode, and the smoke blocks headset settings, away idle, occlusion and stick moving read the program the shell runs. The own-test runner runs the story-rules test too, the lint warns inside `while` loops, the bench overlay refuses a changed `takes.js`. Untested: following a circle in the first seconds, in a worn headset; the prefab shelf after a relay restart.
- networks-v325 (8 December 2026, the second batch): after an update from an older release (the main site's), a story opened before the new version had finished installing could play the airports narration instead of its own while main's v135 service worker still looked after the page (`oldNarr`); each story now plays its own. In developer mode *What is new* no longer opens by itself over a bench job in a headset: it waits until the job has ended. The last suites red since before v320 made green: the sound cues, the update test from the main site's release (it reads that shell's own question and checks every story's narration), the shared-room rounds `--arr` and `--net` (the network round lets both pages finish rebuilding first; a new test helper slows every page's scripts to catch such faults alone), the bench test and the Bliss XP room's check (its 3D letters come from two recorded font files; pictures compared by what they show). Untested: the narration after an update from main's release on a headset (unheard); What is new waiting for a bench job.
- The architecture page (8 December 2026, between v325 and v326, no release: it is not part of the app): `architecture.html` beside the app, its figures `docs/architecture/*.svg`, written from the builds by `node tools/docs/arch.mjs` after each release (`--check`), served by the relay (`APP_FILES`, its own narrow policy that allows no script) and linked from `README.md`. It began as an artifact the owner had made in another Claude session and found again that morning: "found it, was an artifact in another claude session" (8 December 2026), uploaded as `Networks_app_architecture.html` with "make it part of the developer logbook and also link it in the readme". It was rebuilt so that every number is counted from the builds and the font is B612, not Google's (no page loads anything from Google). The owner then reversed the logbook part: "logbook is internal only, so leave as is, add architecture to the regular page" (8 December 2026): the page never names the logbook.
- networks-v326 (8 December 2026): developer mode's *Architecture* link at the Stories screen's foot and in More, opening the page in a new tab; none in the headset's menu; it opens nothing on the headset bench and in the performance run (a click, a middle click, Ctrl or Cmd). The owner, 8 December 2026: "add a link to it on the start page in developer mode". The smoke block developer mode checks it. Untested: the link on a real phone or tablet and in the Quest browser's flat page (whether it opens a new tab there). After v326 the smoke occlusion block was fixed (82912150, a test's fault, the app unchanged): its depth step waited seven frames, but the probe looks only when the page is a second old, so on a fresh page the check sometimes read *not decided* (4 of 20 runs); it now runs frames for up to 3 s of real time until the reading is decided.
- networks-v327 (8 December 2026): AR's ladder takes two strikes. The owner, 8 December 2026: "real world occlusion was not working for me, even after a restart": the owner's Quest 3 left AR through its Meta menu 4.7 s after entering it (the session blurred at 4.9 s, ended at 7.0 s), `HOST.xr.watch` counted that as a session that closed by itself and stepped AR down, and every later AR asked for no depth, room scan or shared space, kept in `xrSteps` by the user agent through restarts; only Sharp text set again by hand put it back. Now an early close is a strike (`arFail`) and only the second in a row steps AR down; a session that lasts its 10 s clears the count; a session blurred or hidden for 0.5 s before its end (the headset's own menu) counts nothing (`arHid` for a page gone with it); a step stored before v327 is forgotten once (`av: 2`); while AR asks for less, the *Real world hides* row's note says so and its press asks for everything again (`HOST.xr.arAgain()`) and keeps the mode, then says to enter AR again, and the Debug tab's *Real world* line says why there is no depth. VR's ladder unchanged. Then, the same day and the same release number, on any Quest the ladder never steps (the owner, 8 December 2026: "if that was only for pico lets just not do it for quest?" and "oh one more thing, it should not happen on quest 2 or quest 1 since they dont have depth sensing iirc (we do not really support them but if it works it works)"): the ladder came in v249 only for a Pico 4, on the owner's Quest 3 it fired only on the owner's own quick exits, and the full list was granted there with depth on 709 of 709 frames through the bench; so on Quest Browser (`OculusBrowser` or `Quest` in the user agent) an early AR close counts nothing, a stored AR step or strike is cleared on load and AR always asks for everything with depth; a Quest 2 or 1 is simply not granted depth; other headsets keep the two strikes. The same fix: the room scan's merge with nothing posed yet (no room parts, or a session without the room scan, in the mode *both* or *room*) threw on every frame (the owner's log: *Occlusion: the room: Cannot read properties of undefined (reading 'array')*); it now hides the merged mesh and counts as done. The smoke blocks sharp text (the strikes on a Pico 4's page, the Quest's never stepping), occlusion (with the empty room) and phone ar check it. Untested: leaving AR through its own menu on a headset that is not a Quest (a Pico) and the note's look there (a Quest never steps, so neither matters on one), a Quest 1, 2, Pro or 3S (only a Quest 3 here).
- networks-v328 (8 December 2026): everyone's settings back to the defaults (developer mode, in a shared room; FORMAT networks-70, the room's keys `reset` and `fresh`). The owner, 8 December 2026, after testing `main` with several headsets: "what i wanted was one toggle in the developer menu where i can reset all settings of all joined headsets to their defaults, like sometimes one is in developer mode etc, for some rooms i would even like it if joining them just sets everything to default". Asked four questions, the owner answered: what resets, "All, dev mode off"; who presses, "Everyone but me"; reset on join, "Both" (a switch in the Debug tab for a room that is running, and a word in the room's link for rooms handed out); which devices, "Headsets only". So the Debug tab and the Shared dialog have *Reset everyone's settings* (two presses) and *Defaults on joining*, and `#s=XYZ&fresh` starts the headset that opens it from the defaults; what is reset and kept is one list, `SETTINGS_DEFAULTS` (`docs/agents/shared-rooms.md`). The Debug tab fits its 1,920 px again (main v327 logged it 2,096 px tall in a room, in AR, at a circle, in developer mode): Places and areas a page of its own, the developer rows two to a row with one line under them. A room's circle of a deleted story (the design room) no longer asks for its miniature every 30 s. After the review: a headset in bench mode or on a performance run is never reset (bench mode needs developer mode); a stamp not newer than the newest seen never acts again (a relay's restart brings old keys back); the switcher's kept entry holds its switch's stamp, so a reused code or a switch written again by another device is not its any more; automatic quality's learned 0.9 for the next session is forgotten too (`xrAqScale`); a room's note is one line on the Debug tab in developer mode. Untested: real headsets in a room reset by it, the notice and the new rows in a headset.
- networks-v329 (8 December 2026): three notes from the owner's morning with six Quest 3 headsets in one room (main v327 and dev v326), all three asked for by the owner the same day. (1) Headset "Barbara", main v327, AR, room FJV, at the room's All stories circle (station all01): "It looks like the all-stories studio card in the experiment step is not working like it throws me out of the all-stories circle even." The studio is a page, not a story (`STORY_EXTRA`): `allPick` let `HOST.start` go on with it, and `starting` took it for the person's own story, so the headset left the circle. Since v329 it is the circle's pick as a story's card is (`pickable`): the studio opens at that circle with its own clock (explore), as at a plain studio circle, and Back to all stories gives the cards again; with the circle's switch on it joins the room's plain studio circle, never a scene's. (2) Headset "Barbara", main v327: "Sometimes I hear a beep when I or someone else joins a new room, give me an option to turn off this beep per room." Developer mode: *Join and leave sounds* on or off for everyone in the room (the Debug tab beside *Defaults on joining*, the Shared dialog's row; the room's key `hush`, FORMAT networks-71): off, no device plays the join and leave notes, nor its welcome card's or *Joined by place* notice's chime there; no sound was ever played for a device's own join. (3) Headset "Emmy", dev v326, AR, room CWB (one person), at the All stories circle (station all01), the dive: "It looks like stories start before they actually load it in the current version, which means this story was actually at 0.11 instead of 0.0 when I actually loaded into it." The station's clock started at the press, so the presser's own load (about 11 s) landed inside the story. Since v329 the presser's pick is written held at 0, paused (`hold`), and started from 0 once its own copy has loaded; others wait at 0 meanwhile, a later device joins at the room's time; never held past 30 s (the presser then, or the others one by one by id, 3 s apart, if it left). The same for Everyone into one story and the room's arc. collab `--hush` and `--hold`.
- networks-v329 (8 December 2026), others' rays left hanging: a headset (main v327, AR, room FJV with six people, at the room's Back to the lobby circle, the dive in explore) left the note "I see all these pretend hands in the air. They have not been there before, so I assume it might have something to do with our pretend hand change recently." Asked what they did, the owner answered: they "Hung still, nobody there". Not the bench's pretend hand (bench mode only). What the note proves: every person drawn is a presence heard in the last 3 s (`pump`), and her log lists four other headsets sending presences (`others`: 157, 158, 158, 158), four ray colours in her pictures; a ray is sent only for a controller its headset tracks this frame. So these were live headsets' rays that did not move where nobody stood: controllers put down while their headsets ran on, or (a reading her log leaves open) her own lining up (the room's spots, found again) off from the four others' (one shared space, by anchor). The fix, on the receiving side for every release: a ray still within 5 mm and 1 degree for 5 s (30 s while it points at something) shrinks away over 1 s and comes back when it moves (`STILL`; the first build's 1 cm and 2 degrees took the ray of a hand trembling 4 mm in the round, the review's finding); someone who leaves (a reload too: a new id) is dropped at the relay's members message, not 3 s later (`presGone`), and a late presence of theirs draws them no more (`presOff`). Collab `--hands`. Open, not fixed: the second reading (her lining up off from the others') is untouched by this; if it was the cause the stray rays come back, and only the other headsets' logs or the room's shared-space state at the time would tell. That a held controller moves more than 5 mm or 1 degree in 5 s is a guess until a headset shows it.
- networks-v330 (8 December 2026): hand logs and Record every device (developer mode, in a shared room; FORMAT networks-72, the room's key `rec`). The owner, 8 December 2026, after testing `main` v329 with several Quest 3 headsets in one room: "everything looks good but there are still stray hands in mid air but aside from that it looks good, if you want i can turn on logs for a few devices so you can disect, from what i see here its just stuck hands of headsets that are still in the room but noone is waering them or moving their controllers". v329's fade on the receiving side (still rays shrink after 5 s) had not removed them. Asked how to get evidence: "add hand logs and a switch so that i can set logging for every device at once from the developer menu". Every run log now carries, every 10 s, `hands sent` (a headset as a sender: its session's visibility, whether its head moved, the presences sent, and per input source its hand, kind, tracking, how far its ray moved, whether it went into the last presence and why not) and `people drawn` (each device as a receiver: per member with a presence, presences heard and the longest gap, per hand its still age, hover length, fade and how far it moved, the grips); *Record every device* on the Debug tab (beside *Record a run*; *Bench mode* moved beside *Performance run* and *Hands-on test* so no row was added) and in the Shared dialog makes every device in the room record (developer mode or not), at most 30 minutes, each sending its log a second after the one before it in the members list. Read with `node tools/notes/notes.mjs hands <run id>`. collab `--recall`. Its review's fix round (same release): a log a device could not send is kept when a new run begins (`R.keep`) and a last part still waiting is sent at once when the page or session is hidden or closed; the relay prunes the room's runs to the newest 200 (30 days), so the 500 never fill; the hand lines' first window starts with each run; `why` says `no presence sent` apart from `not lined up`; `people drawn` says `nh` (rays in the presence) and `sw` (changes), `h0`/`h1` being list places. Rooms across a deploy (same release): the owner, 8 December 2026: "last time i lost my room circles setup when upgrading, how can i best avoid that?" What was found: neither Coolify relay ran with `--keep` (`/api/ping` showed no `keep`), so every deploy emptied every room; a room came back only through a device's 4004 and `revive()`, whose welcome filled in only the keys the room lacked, so the first device back defined the room, and every device then mirrored the relay's keys over its own copy within 2 s. The owner set both Coolify resources to `--keep /data/rooms.json --expire 604800` with a volume at `/data`; but the image runs as `node` and had no `/data`, so a new named volume there was root's and the relay could not write it, while ping would still have said `keep: true`. So: the image makes `/data` for `node`; the relay writes the file once at its start and says plainly whether it can (the start line, ping's `keepOk` and `keepErr`); a camera never brings a lost room back (it waits for a device that can write); a device refused by version right after its welcome no longer lets the refused room overwrite its copy, and keeps its refill for the next try; run logs carry room lines (`room relay`; `node tools/notes/notes.mjs rooms <run>`). The fix round's own test (collab `--reload --cases 7`) found the refused device's protection never ran: the relay sends every member, the newcomer too, a members list as it joins, before the hello, and that list was taken as the hello's answer; now only a list naming this device with its version is, and a revive after such a refusal takes this device's copy, never the refused room's keys. Also: a failed write at the start is tried again every 5 s (so `keepOk` comes back once the folder can be written), a write the stop's own write overtook says nothing, and a file that can be neither read nor put aside is never written over (`keepErr` `BADFILE`).
- networks-v331 (8 December 2026): the stuck hands found. The owner, after `main` v329 with several Quest 3 headsets in one room: "its just stuck hands of headsets that are still in the room but noone is waering them or moving their controllers"; after recording with v330's Record every device on seven Quest 3 headsets (room FJV, 17 logs): "ok recorded with a few headsets, logs are up, dissect". The hands never moved: unworn headsets switch to hand tracking and send the same numbers at every presence. Presence rounds each direction component to 0.001 and never makes it unit length again, and `stillIn` compared a raw dot with cos 1 degree: an unchanged ray's dot with itself is its length squared, as low as cos 3.3 degrees, so about four rays in ten restarted their still clock at every presence and never faded (in the logs every still hand whose `deg` read 1 or more was drawn, every one under 1 faded after 5 s); `hlDeg` had the same unnormalised acos, which is why the logs read a constant 1.2 to 2.9 degrees for still hands, and collab `--hands` passed only because its directions were exactly unit length after rounding. Now both divide by the lengths (`stillIn`, `hlDeg`, and `qAng` for a menu's or a scene's rounded turn), and `--hands` has a person whose directions are not unit length. Also: one room run was kept twice (20261208-145302-nfoq and -uhse, one nonce, 145 ms apart, neither with a part): the relay checked the nonce, awaited the write and only then took the nonce; it now takes it before anything is awaited, and a second start with it gets the first one's run. No path in `notes.js` sends one start twice (`runSend` is guarded by `R.sending`, `keptSend` runs only inside it, kept runs carry older nonces, nothing survives a reload, the service worker leaves POSTs alone): most likely a resend below the page (the browser or a proxy sending again a request whose connection failed before its answer). No `FORMAT` change.
- `main` moved from v135 to v327 (8 December 2026, a fast-forward to `dev`’s b248b92, no other change): the owner, "push current dev to main, no more tests needed, i will go and test it on multiple headsets next and then i will run all the tests later". The full suites on v327 were not run for this move; the owner runs them later.
- `main` moved from v327 to v328 (8 December 2026, a fast-forward to `dev`’s f2de3f0, after v328's review and fix round): the owner, "once you are done also push this to main so i can test right away". The full suites were not run for this move either: the `--reset` collab round and the developer-mode smoke block only (one step of that block red on v327 and v328 alike).
- `main` moved from v328 to v329 (8 December 2026, a fast-forward to `dev`’s dd2dcb9, after each part's review and fix round and one run of the collab rounds `--reset`, `--hush`, `--hold`, `--hands`, `--same`, the smoke blocks `bodies` and `trackers` and the dive's own test on the merged tree, all green): the owner, "once v329 is done push it to main too".
- networks-v332 (8 December 2026): people's names. The owner, 8 December 2026: "List of random names for people should be all genderneutral and cool hacker names". The sixteen scientists' first names became forty gender-neutral handles (`NAMES`: *Binary* to *Zero*), at most six letters, more than the twenty headsets of an event; one of the old names kept by *Another name* is let go once (`OLD_NAMES`, `collabNames2`). With sixteen names, twenty headsets in a room always had several pairs with one name; now a name nobody picked that someone in the room longer already has gives way to a free one as the members list comes (`nameFree`), and *Another name* takes one nobody in the room has. No `FORMAT` change (a name was always a member's own string). collab `--recall`.
- networks-v333 (8 December 2026): asking a headset from the laptop, and the first framework steps for future stories (`docs/plan-2026-12-08.md`, L1, L2, F1, F5). The owner, 8 December 2026: "Live events we could take screenshots of the lineup via adb and adb restart headsets if it does not match the crosses, or even better send to he headset in ar and ask for realignment? Get what i mean". Read as: the operator at the laptop sees which worn headset is off the tape and asks it, in AR, without walking over. A page in developer mode now has *Ask to check* and *Re-align* per headset in *Setting up a room*, and *Ask the unchecked* (one a second, lined-up headsets with no check this session; one that said Later rests 5 minutes); the headset shows the check by eye with *The room's staff asked you to check*, or opens its room setup guide where the crosses cannot be checked (VR, not lined up, no spots); Re-align asks the wearer first (*Re-align* / *Later*), never moving a worn headset's scene by itself (the critic's point: twenty scenes jumping mid-story). The answer and the shared space's measured distance from another's calibration (`R.cmp`) ride on presence `lu`; the ask is a one-off `q.ask`: no `FORMAT` change. collab `--staff` (the brief's `--ask` was taken by the circles round). The review found nothing high or medium; its fix round made the sweep skip headsets not lined up, gave answers their age, and settled two pages asking one headset. The adb ideas wait: whether a capture of an AR page shows the room is not known (one bench job, the owner's yes), and a fleet mode for the event PC needs USB debugging on each headset. The framework (the owner: "Lets do all the preparations for future stories but only adopt airports to it as a testcase for now"): a trial author wrote a 40-node network story from the template in a throwaway copy and found about 1.5 lines of plumbing per line of story, a slider that passed every check and threw only when the headset panel was painted, and a too-low `needs` accepted by the plain build. Now: `check.mjs --load` paints the headset panel on every tab (and fails a built story without one), the build checks each pane row's drawing parts (PANES read as a tree) and `needs`, printing the lowest it can be, `shot.mjs` prints the params it drew, the Playwright error names its fix, and `node tools/packages/new.mjs <key> [--globe]` writes a package from the template (no example set left to rename, a data helper with `FACTS`, a stub test); `AUTHORING.md` opens with a quick start and lists the settings that belong to the device. No story's built program changed.
- networks-v334 (8 December 2026): more people than names. The owner, on v332's forty handles: "very good, just in case we ever are more than 40 add random 3 numbers after the names for people joining when there are already 40 inside". With all forty names in the room, a newcomer whose random name is taken (and *Another name*) gets one with three digits after it, *Glitch427* (`freeName`). collab `--recall`. The same evening an adb capture of the bench Quest 3 in AR (Meta's capture service, `metacam`) showed the real room through passthrough with the app over it (`docs/headset-runs-2026-12-08.md`, part 8): plan row L0 settled as the owner said.
- networks-v335 (8 December 2026): wave 1 of `docs/plan-2026-12-08.md`, three rows. NA, the data network's look (the owner: "Network viewer in studio mode needs way more options like node size/image size link size etc" and "how thick they are and how bright they are, same for nodes"): `net.look()` in NETD sets node size and brightness, picture size, link thickness (bands facing the eye past 1 px, `THICK_V`) and brightness, and name size in place, nothing made again; the pick, the near query, the names and the tip follow the live size, the pick near the eye as drawn (capped at the chip's largest point); the studio's record `w.<id>` keeps `nodeK`, `nodeB`, `picK`, `linkW`, `linkB`, `nameK` and its pane has their rows (FORMAT networks-73; collab `--datanet`, smoke `studio datanet`, `tools/nets/test.mjs` 110 checks; the memes plan's last part measures it). L3, several headsets over wireless adb (the owner: "also prepare for multiple headsets via wireless adb right away, i got two quest 3 for you and two quest 2"): `adb.mjs fleet` (`tools/bench/adb/fleet.mjs`): one helper per named headset (`q3a` ...), pairing and mDNS, captures of all with a contact sheet, each page's line-up over DevTools, Re-align and reopening a room link; the relay keeps helpers by name and `bench.mjs --hs <name>` (SPEC 36; untested on real headsets). F2, defaults a story adds to (`//#extend`, `tools/engine/groups.mjs`) and the drawing parts each pane row needs added by the build; airports drops its copied defaults, its program unchanged (`tools/engine/test-extend.mjs`).
- networks-v336 (8 December 2026): wave 2a of `docs/plan-2026-12-08.md` and two small asks. The morning's small faults (row M1; the owner: "i remember we also were not done with the prefab step and some more things today in the morning"): a developer note whose microphone does not answer (4 s in a headset), is refused or hears only silence (8 s, *so far*) says so at once and goes with its text and pictures, its `audioErr` in the cloud's list (`notes.mjs list`: *no voice (...)*), and a page asks for the microphone before recording (`tools/notes/test.mjs`); the smoke block `developer mode` red since v327 was the app's: `HOST.dev` cut the What is new index at 200 releases and v327 made 201 (now 5,000); the pages' presence parser keeps `lu.pk`, so the line-up list names the area (collab `--areas`); a narration played while an older worker still runs the page is put into the packages' cache by the page (`narrKeep`, `tools/update.mjs`); the Bliss XP generator reads seven vendored font files (`tools/studio/xp/fonts/`, Liberation under the SIL Open Font License, DejaVu under its own free licence; the owner: "can we vendor in these fonts or use fonts that can be vendored in?"), so its `--check` passes on a machine without fonts. Prefabs P3 and P4 (the owner, 7 December: "similar to unity prefabs"): a picture of each prefab drawn once as it is saved (`pfShot`, `previews/prefabs/<name>.json.jpg`, the shelf's card), and Download and Upload of a prefab with every file it uses as one stored ZIP (`bundle.json`; a taken name with other bytes under `from-<scene>/`, references rewritten; laptop pages only), `test-prefab.mjs` 715 checks, smoke `studio prefabs`; no FORMAT change. The developer logbook link (row M3; the owner: "when you have time add a link to the developer logbook at the bottom next to developer mode: on"): `#devLog` beside *Architecture* and in More, developer mode only, the test place's `logbook.html`. Link brightness's top x4, not x8, after NA's measurement (`docs/headset-runs-2026-12-08.md` part 25).
- networks-v337 (8 December 2026): wave 2b of `docs/plan-2026-12-08.md`, two rows. The shared network viewer, step 1 (row V1; the owner: "if we create a unified network viewer for the stories it should also be used by the network viewer in the studio scenes i guess so we do not write that twice?", and on its look: "visible changes in the studio part do not matter since its all new and only used by me so far"): the studio's data network viewer moved out of `tools/studio/engine/e6zp_dnet.js` (1,148 lines to 495) into two shared engine parts, `NETVS` (`e1_head.js`, no three.js, tested in Node: the view's fields and clamps, the selection check, the look ladders, hints, the card's fields and one list of controls as data with `press`) and `NETV` (`e2_scene.js`: the live viewer with hooks for its source, state, selection, frame and effects; the loading stages, map labels, pictures, the card, the tip, pick, press and release), groups `@netview-data` and `@netview`, floor 337 (`PART_FLOOR`); the studio takes them by group and keeps its record `w.<id>`, Undo, files and relay; NETD untouched; no story takes them yet, `engine.js` 72 KB larger (24 KB gzipped); no FORMAT change; one visible change, a second network's card link redraws the first card at once (`tools/nets/test.mjs` 137 checks, smoke `studio datanet`, collab `--datanet`). Linked copies of prefabs (row P5; the owner, 7 December: "similar to unity prefabs"): a placed copy's group record carries `pf`, its link to the prefab (FORMAT networks-74), and follows each new version in place in one Undo step on an editor's device (Undo keeps the old and marks the new one kept), held back by a lock, no room or fewer than two items; a change by hand or Unlink ends the link; Duplicate of a copy is a linked copy; Save as prefab... from a copy saves its prefab again in its own frame, asked a second time when the copy is behind its prefab (`test-prefab.mjs` 775 checks, smoke `studio prefabs`, collab `--studio`). The baseline for V1 on the new bench Quest 3 q3x is `docs/headset-runs-2026-12-08.md` part 26. Untested in a headset: a follow, the keypad's Save of a copy, two editors following at once; the viewer's card, tip and link in a worn headset.
- networks-v338 (8 December 2026): wave 2c's first row of `docs/plan-2026-12-08.md`, the plumbing out of the author's files (row F3; the trial of 7 December found a story's two engine files mostly plumbing, about 235 lines owned without writing them): the standard story and explore mode as shared parts, groups `@story-std` (64 parts), `@story-end` and `@explore-std` (61), new parts `CH`, `NARRATION_SYNC`, `chNarrT`, `storyRun` (`tools/engine/e3_story.js`) and `X`, `STEP`, `exploreTargets`, `ctlSound`, `buildExplore`, `pickTab`, `renderAll`, `sceneRows` and the pick stubs (`e4_explore.js`) at floor 338, with the guarded hooks `exploreMore`, `tabPicked`, `storyVals` and `storyTimed`; one list of sets, the build writing `SET_ORDER` from `build.mjs` when a story declares none (`withOrder`, read by tokens, `orderFaults` refusing a scene not in the list, `orderWarnings`); both templates content only (their `e3_story.js` 84 lines to 44, `e4_explore.js` 112 to 26); airports onto them (needs 338; against v337 `panelsame` 57 moments, 419 clicks and `xrsame` 14,430 values, none different; its keyboard now closes just after a tab change, untested in a headset); every other story byte for byte the same; `engine.js` 7.7 KB larger (2.6 KB gzipped); no FORMAT change (`test-groups.mjs` 131 checks, `test-new.mjs` 65, `test-check.mjs` 89).
- networks-v339 (8 December 2026): wave 2c's second row of `docs/plan-2026-12-08.md`, the network viewer used outside editing (row V2; the owner: "i want to be able to interact with it mostly in non edit mode so it also needs a little ui for that", "it should be fully interactable", the card "one place but everyone can have one too if they want, maybe a tab in the menu for that?", and on 8 December evening *Visitors get it too*): the studio's data network record gains `grab` and `view` (absent: anyone, a visitor too; `'edit'` only while editing) and `card`, its node card's shared place (`{ p, q, ts, h }`, moved by hand, never in Undo), FORMAT networks-75; with editing off a headset carries the network with the grip (kept level, never sized) and a page drags it by a node (under 2 px a click, from 8 px a move, a second finger a pinch); a view panel from `NETVS.controls` changes the look for everyone; the card is moved by its top band and *Back* puts it beside the network, never redrawn by a move; a card of your own, per device only, on a new headset menu page through the shell hook `HOST.menuPage({ id, label, draw, sig, press })` (a tab on the full menu, a row on a room's limited menu) and a small panel on a page; NETV's API for row V3 (`v.card.shared`, `v.card.own`, the gates as hooks), `PART_FLOOR` 339 for `NETVS` and `NETV`; copies, group copies and prefabs take no card place. Every data network saved before v339 is movable by anyone (its release notes say so) (`tools/nets/test.mjs` 144 checks, smoke `studio datanet` and `headset`, collab `--datanet`, `relay/test.mjs` 1,776, `test-prefab.mjs` 775). Untested in a headset: the grips, the Card page, the panel's look, the frame time with the card moved.
- networks-v340 (8 December 2026): plan row AQ of `docs/plan-2026-12-08.md` (part 29 of the headset runs: q3x at the users' defaults stepped the ovary and micro to 72 Hz on single stalls after opens and seeks at 30 to 42 % GPU, and the ovary stayed there under a hold carried over from micro): automatic quality (`index.html`, "Automatic quality") no longer judges a story's load until its frame loop runs plus 3 s, nor 2.5 s after a moment (a jump of the story clock, a mode change, a chapter's start; up to 6 s while `GL.jobPend` or PRIME's queue builds); a window with one or two late frames in one run is a hitch, counted as clean, let pass while fewer than 6 of the last 10 judged windows were hitches; a scene whose other frames average over 1.1 periods with a late frame counts like 1.5 %; a step down within 8 s of a moment is soft (back after 3 clean windows, no hold); the 60 s hold after a failed step up is per scene. Log lines carry `lateN`, `runs`, `rest`, `hitch`, `often`, `recent`, `hitches`, `soft`, `after`, `ago`; `aq()` and `aqTest` gain the same (smoke `auto quality`, 9 steps). Untested on a headset: every threshold, and whether the ovary and micro now hold 90 Hz on q3x.
- networks-v341 (8 December 2026): wave 2d's first row of `docs/plan-2026-12-08.md`, each control described once (row F4): a field of `XDEF` carries its control, `num: { label, min, max, step, log }` (a slider), `toggle` (an on/off switch, a `PANES` row kind turned into a one-button chips row by `ctlRow`, so `renderPane` and `drawPane` stay in step) and `param` (the set param it drives in explore mode); fifteen parts in `tools/engine/e4_explore.js` (`CTL_PARTS`: `xOf`, `xCtl`, `NUM`, `TOGGLE`, `sOf`, `vOf`, `xSet`, `setNum`, `syncNums`, `xToggle`, `xParams` and the variants `xOk~2`, `ctlRow`, `paneRows~2`, `exploreTargets~2`), in `@explore-std` (74 parts), `PART_FLOOR` 341 (the brief said 340; AQ took that release); the build refuses a control on the wrong kind of field, a row whose field has no control, and the old `xOk` beside `xApply`, and warns on a switch named like a device setting; airports' `closeK` and `routes` sliders are its fields' `num` (needs 341; its own `NUM`, `sOf`, `vOf`, `setNum`, `setCloseK` gone; state shape and `COLLAB_V` unchanged); a log ruler's slider takes no grid; both templates show a slider and a switch (the globe template's pins only in explore mode) (`test-panes` 270, `test-groups` 131, `test-extend` 50, `test-globe` 80, `test-new` 65, `test-check` 96; airports against v338: `panelsame` 57 moments and 419 clicks the same, `xrsame` 14,430 values the same). Untested in a headset: airports' slider and steps, the templates' controls.
- networks-v342 (9 December 2026): wave 2d's row L4 of `docs/plan-2026-12-08.md`, rooms with several real headsets on the bench (`tools/bench/SPEC.md` 37): `node tools/bench/bench.mjs run together --hs a,b[,c,d]` queues one job per headset as a group (`POST /api/bench/groups`, `relay/bench.mjs` `parseGroup`); the relay makes one bench room for the group once every member reaches the sync point `room` (its code only in that answer and one log line), holds named sync points, and breaks the group for everyone when a member ends, is cancelled or is silent 30 s; `bench.js` gains the step `group` (`room`, `sync`: who is present, heard and drawn within 2 s, story, circle, mode, play and time, `collab.state()` and the studio item's record compared by value against the actor; `same`, `pick`); in a room `seek`, `play` and `pause` go through `togglePlay`; plan `bench/plans/together.json` (50 steps; a Quest 2's frame times shown, not judged); `show <gid>`, `cancel <gid>`, a group column in `jobs`; `tools/bench/test.mjs --unreleased` (FORMAT unchanged) (`relay/test.mjs --bench` 503, `--bench-group` 61, `test-tool.mjs` 155, `tools/bench/test.mjs --only together` 18, `--only rooms` 38). Untested on real headsets.
- networks-v343 (9 December 2026): two rows of `docs/plan-2026-12-08.md`. Row SM (the owner, 8 December 2026 evening, *Move them too*): *Move the scene to this circle* (`tools/studio/engine/e6d_shapes.js`) moves screens, link cards and data networks too (`CIRC_KINDS = GROUP_KINDS`), a data network's card place with it (its `ts` kept, `h` dropped), every linked prefab copy's pose (still linked), refuses a locked one by name, and refuses while a change is open on the device (a carry or a recording); its Undo entry keeps the circle and the card it wrote (`u.circ`), so Undo maps a card moved by hand since back through the circle with its network (smoke `studio prefabs`, a new step; collab `--studio`; `test-prefab.mjs` 775). Row V1b (part 28's findings): NETD counts every move or add under its group (`moved()`: a glide's every frame and its last, thick links made and freed, a labels page made in update), and `NETV.step` touches the holder when the count changes, so the studio's sweep no longer finds *a move no mover touched* after a glide ends (old since the studio's own viewer); the top look's 13.5 ms against v336's 10.74 is explained, not yet measured: the bench's fixed view reads the studio's floor without its offset, so since the v337 reload the scene stands 3.58 m under the head instead of 4.04 m, about 23 % more fill; `bench/plans/memes-top.json` measures it (`tools/nets/test.mjs` 148, smoke `studio datanet`; `docs/agents/studio.md`, "Data networks (V1b)").
- networks-v344 (9 December 2026): wave 2d's row F6 of `docs/plan-2026-12-08.md`, narration as data in both templates: `@story-std` takes `tlNarration` where `NARRATION_SYNC` was (64 parts; its pin `cfb2f3344f4e000d`); both templates' `timeline.json` hold `narration` on the story's own clock (`sync` [[0,0],[end,end]], `ends` {}); `tools/engine/timeline.mjs` refuses a narration whose last pair is not the last chapter's end, and the build refuses `tlNarration` with no narration, each printing the line to write; `narrate.mjs`, `tools/voice/check.mjs`, `tools/narration.mjs` and `tools/pace.mjs` time a `data-line` panel line from `ST.items` (they read every one at its chapter's start before) and warn of lines they cannot time; `check.mjs` jumps to lines in a story under 24 lines; `narrate.mjs --dry`; the studio's Voice lane (`tools/studio/engine/e7i_timing.js`) only once `narration.ends` is written, and finds helper-written lines' words. Proven on a scratch story from the template with Kokoro (47.3 s, 9 pairs, `check.mjs` 14 of 14; unheard). The stale comment in `e3_story.js`'s `NARRATION_SYNC` waits for the next released change of that file (`engine.js` must match the stamped `MODS_FP`) (`test-timeline` 88, `test-bake` 85, `test-new` 75, `test-groups` 132).
- networks-v345 (9 December 2026): the fixes after the first real run of several bench headsets in one room (plan row L4, `docs/headset-runs-2026-12-08.md` part 32): the studio's Edit row was below the fold of its Scene pane on the test relay (15 scenes), so it had no pressable region (`tools/studio/engine/e9_panels.js` `inView`); `bench.js`'s `edit on` now scrolls the pane with its own arrows to the button (up to 12 presses each way, `scrolled` in its out); the plan opened a scene `test` the relay lacks: `bench/plans/together.json` opens the relay's own `bliss-xp`, `bench.mjs run` asks the relay's scene listing before posting and says so, the room wait for the studio fails at once naming the cause; each look carries `none` and `menu`; `tools/bench/cmd/group.mjs` `jobHz` takes the rate the job ran at (the report step's, else the measured stretches'), and the job's header says both; `tools/bench/test.mjs --only together` now has each member on the room's limited menu and 15 scenes on the relay (20 checks), `test-tool` 157, `relay/test.mjs --bench-group` 61. SPEC 37.8.
- networks-v346 (9 December 2026): plan row V1c of `docs/plan-2026-12-08.md`, the bench's fixed view fixes the studio's floor too: `xrFloorRead` (`tools/engine/e5_xr.js`) read the session's `local-floor` into three.js's own `local` space, whose origin is where the session began, and the studio placed its scene's root there (`tools/studio/engine/e8_xr.js` `xrPlaceLife`), so in the fixed view (the head at 1.6 m) the scene sat 3.59, 4.04 or 4.24 m under the head by headset and day, and the meme set's top look cost 8.85 to 13.24 ms by height alone (row V1b, `docs/headset-runs-2026-12-08.md` part 33). Now the real reading is kept in `XR.floorReal` and `XR.floorY` is 0 while `HOST.xr.benchViewOn()` holds: the scene 1.6 m under the head on every headset, the real floor back on the next frame when the view is let go; outside bench mode nothing changes; no story takes the part yet (`engine.js` and the studio rebuilt). `tools/bench/test.mjs --only floor` (15 checks: a lying headset, the View line's 1.6 m, the real floor after, a refused floor, a session ended mid-view); `--unreleased` now serves the tree's studio build in `version.json`. Every studio baseline on the bench moves once (memes, datanet, memes-top, the studio scene in dev, after and ghost). SPEC 15.
- networks-v347 (9 December 2026): plan row V3 of `docs/plan-2026-12-08.md`, a starter for network stories on the shared viewer (the owner: "Real spheres", "Visitors get it too", the shared card "only if the story needs it"): NETD's balls way (`tools/engine/e2_scene.js`: one instanced draw of icospheres, detail 2, 320 triangles, up to 500 nodes, detail 1, 80, above; the same pick, hover and select as the points; at least 0.8 px in radius far away; `DRAW.netBalls` 2,000 and `netBallsMax` 10,000, the hint `nodeBalls`); NETV chooses spheres when it makes a network (the studio's look button Pictures, Spheres, Glow); `layoutAt` with `putIn` (a blend between two layouts keeps the network's size), `v.blend`; the kit set `netSet` (params `net_la`, `net_lb`, `net_mix`, `net_node`, `net_bright`, `net_links`, `net_linkw`, `net_names`, `net_sel`, `net_view`; anchors `centre`, `hub`; update on params and time only), `netPrep`, group `@netset`; the seeded generator `netGen` (`e1_head.js`: smallworld, scalefree, communities, ring, grid; force, ring, sphere, grid, groups layouts; deterministic); the Network tab `@netview-pane` (`e4_explore.js`, the Node card switch only with `NET.card`); `tools/packages/template-net/` and `new.mjs --net`; `story.mjs` `ROWS_MADE`, `NET_PARTS` at floor 347; the bench plan `bench/plans/netballs.json` (a relay scene `netballs` first). Review: seven low findings, all handled in the fix round. Merged with v345 and v346: `test-new.mjs` reads the shell's stamp and the network floor together (`nets/test` 98 and 165, `test-new` 110, `test-check` 99, `test-groups` 134).
- networks-v348 (9 December 2026): plan row M2b of `docs/plan-2026-12-08.md`, single-frame hitches. The traces on q3u at v346 (airports, the PET story, the aging ovary, each played whole) reproduced none of the earlier hitches (airports 33 ms, PET 62 ms, ovary 37.6, 40.8 and 30 ms); what they found in every large frame and in the once-a-second 6 to 7 ms frames was Sharp text's layer write (`xr.sharpStep`, 3 to 6.6 ms), whose `gl.getParameter(gl.UNPACK_ROW_LENGTH)` is a non-cached value in Chromium's GL client and waits for the GPU process (about 50 waits in 14 s, mean 1.55 ms, longest 5.08 ms). `write()` in `index.html` now puts the value back to 0, WebGL's default, instead of reading it (no file of this app leaves it set between frames; the other values it reads are answered in the page, checked in Chromium's source); the bench switch `sharp.read` (1: the old read) for one A/B job (`docs/agents/shell.md`, "Sharp text"; `tools/bench/SPEC.md` 23.2). Left: the ovary explore's one 33 to 43 ms frame (most likely a major garbage collection, its heap 245 to 290 MB), the panel's whole repaint in a text frame (`panelTick`, 3 to 5 ms), `updateStoryDOM`'s page layout while a headset presents (1.7 to 1.9 ms). Review: five low findings, one fixed (the comment), the rest checked against the source. The gain is expected, not yet measured on q3x.
- networks-v349 (9 December 2026): plan row F8 of `docs/plan-2026-12-08.md`, the network starter's second trial: an author wrote a small scale-free story (*The few with many*, 120 nodes, four chapters, a hub ring of its own and a switch) from `new.mjs --net` in a throwaway copy in about ten minutes, about 71 % of the lines written being content (the first trial: under half), and logged nine frictions. Fixed: the made network's numbers (`madeFacts(deg, hub)` in template-net's `sets/data.js`, merged into `FACTS` once `NET.deg` exists; `tools/nets/netgen.mjs`, `netGen` in Node from the engine part's own text, so a story's `test-data.mjs` makes the same network); a draft `src/shape.json` (`new.mjs` writes `draft: true`; while the story's `list` is `hidden` a changed shape is recorded again under the same `COLLAB_V`; listed, the build seals it; `publish.mjs` seals it); `ctlWarnings` (`tools/engine/story.mjs`, and `check.mjs`) warns when a field's `param` drives a set explore mode keeps hidden; `netViewX` lets a string field decide over the story's `NET` (*Its own* undoes `NET.size 'degree'`), its floor 349 (`PART_FLOOR`, a new network story's `needs` 349); `XDEF`'s first values from `NET`; the guide and the template's README on `NET.deg`, `anchorOf` for a set beside the network, what `default` and `close` frame, a label's computed number in `storyTimed()`, `cam` on a set that is never a scene. Left (each an engine change): a blend slider in explore mode (`netMix`), `{name}` in a timeline label. Review: two low findings, both fixed. Every existing story's build unchanged.
- networks-v350 (9 December 2026): plan row T1 of `docs/plan-2026-12-08.md`, translations as data, the framework part (the owner, 8 December 2026, late evening: T1 is the framework and Network theory only; the pass story keeps its own `STR` and `T()` for now). A story's words are `src/text.json` by key and language, pasted into its `main.js` as `TEXT`; the group `@lang` (taken by `@story-std`) gives `T()`, `num()`, the language per device (`&lang`, then the story's kept choice `<key>Lang`, then the device's languages, then the first), chapter names, the panel written again from `storyHTML()` on a switch, and a recording per language (`narration-<l>.mp3`, the first language's file otherwise); never in `state()`. Floor 350 (`LANG_PARTS`). The build refuses a missing language, an unknown key (also inside a ternary or a value assigned for `T(X.x)`, from the fix round), a chapter name unlike the timeline's; `check.mjs` warns of unused words. Network theory moved, English only: the same pixels, panels, headset values and room state as v349. The review's medium finding (panel numbers written in the build's language, not again on a switch) fixed in the fix round. The studio's Voice lane reads `T('key')` lines (`tlText`, `e7i_timing.js`). Run `wf_f3a26e60-13e` (0.63M tokens).
- networks-v351 (9 December 2026): plan row S1 of `docs/plan-2026-12-08.md`, the cell as a standard, framework only (the owner, 8 December 2026, late evening: *Framework only*: the parts and a starter for new stories; no existing story moves, each keeps its own copy). `CELLK` (`@cell-data`, `e1_head.js`; `tools/engine/cellk.mjs` runs it in Node): ppicell's and spatial's cell model to the last bit (`model()`, `model({axes:'spatial'})`, pores included), the thirteen places in spatial's keys and colours, spatial's line format for proteins (`SYM|name|what|place[:hint]`, the hints checked where they fit), a seed a protein, seekable moves through the nearest pore; `CELLD` and `cellSet` (`@cell`, `e2_scene.js`): the skins in 12 draws (28,024 triangles at detail 0.5) and the proteins as one `BALLD` draw; `@cell-pane` (`e4_explore.js`): the Cell tab and the pick, the selection in `XDEF`. The starter `tools/packages/template-cell/`, `new.mjs --cell`. Floor 351 (`CELL_PARTS`). Review: two medium findings (the mitochondria's own coordinates unscaled, so about 50 stripes for 4.5; the pick carrying the ray's distance, so the headset tip redrew every 100 ms) and eight low ones, all handled in the fix round. Run `wf_4b2527e7-40b` (0.92M tokens).
- networks-v352 (9 December 2026): plan row S2 of `docs/plan-2026-12-08.md`, proteins as a standard, framework only (the owner, 8 December 2026, late evening: *Framework only*; no existing story moves, each keeps its own proteins). `PROTK` (`@prot-data`, `e1_head.js`; `tools/engine/protk.mjs` runs it in Node): a story's proteins one a line (`key|name|what|credit|share[|SYM SYM]`, the key its `models/<key>.mol`), ppicell's crowd packing made general (three.js r128's turns worked out without three.js, seeded, a slice a step, room kept free in the middle), ppicell's cube packed again to the last bit, `bySym` the bridge to the cell (S1); `protPrep` and `protSet` (`@prot`, `e2_scene.js`, on `MOLS`, `molCoarse`, `BALLD` and `MOLC`): one protein alone at three distances (coarse balls, its surface, a ball a residue coloured by chain) with a dithered cross-fade, a chain lit, and a crowd drawn by `MOLC` at each molecule's distance, settled again at a seek; `@prot-pane` (`e4_explore.js`): the Protein tab, the pick (memoised by `protSig`) and the selection in `XDEF`. The starter `tools/packages/template-protein/` (ubiquitin far to near, 600 molecules of four kinds in a 55 nm cube, tubulin's two chains; PDB entries 1UBQ, 1CLL, 1ATN, 1JFF, CC0), `new.mjs --protein` (copies the four `.mol` files from ppicell). Floor 352 (`PROT_PARTS`). Review: one medium finding (the crowd's pick walked every molecule and made an array for each, every frame and controller, with no `pickSig`: 0.25 ms a ray in Node before, 0.004 after) and six low ones (garbage in `update`, a camera update twice, the size claim on one axis, the template's species and wording, `molParse` undeclared, a selection seen only on far balls: now a ring), all handled in the fix round. Run `wf_047916d1-2e8` (0.89M tokens).
- networks-v353 (9 December 2026): plan row S3 of `docs/plan-2026-12-08.md`, the body as a standard, framework only: `BODYK`, `ORGANK`, `bodyCloud`, `bodyPrep`, `bodySet` (groups `@body-data`, `@body`, `@body-pane`) draw lbi's figure as a PET scan with micro's thirty organs placed by anatomy, one system alone, one organ brought out and back; starter `new.mjs <key> --body`, floor 353 (`tools/engine/SPEC.md`, "The body (S3)"; `AUTHORING.md` 18).
- networks-v354 (9 December 2026): plan row V5, a selected node's neighbours' own links drawn thinner and dimmer beneath its own in the network viewer (strongest first, up to 4,000, link kinds and hidden nodes respected; a selection only, never pointing).
- networks-v355 (9 December 2026): plan row M5, less garbage a frame in the shared story engine, the protein crowds and the exposome (protein crowds' explore about 25 to 12.5 KB a frame on the bench Quest 3; nothing looks different); the helper after its first run (row L5).
- networks-v356 (9 December 2026): plan row V5, a selection's neighbours' links at most 2,000 instead of 4,000 (both bench Quest 3s: 4,000 cost about 1 ms a frame with a big hub near the eyes, 2,000 half of that).
- networks-v357 (9 December 2026): plan row S4, the zoom across scales as a standard, framework only: `ZOOMK`, `zoomSet`, `zoomDraw` (groups `@zoom-data`, `@zoom`, `@zoom-pane`), one seekable zoom from the Earth to one protein, at most two levels drawn at once, a scale bar always on screen; starter `new.mjs <key> --zoom`, floor 357 (`tools/engine/SPEC.md`, "The zoom across scales (S4)"; `AUTHORING.md` 19).
- networks-v358 (9 December 2026): plan row S4, the zoom warms each level (pictures, labels, programs sent to the graphics card one at a time) before it comes in, taking away the two first-use hitches both bench Quest 3s showed; FORMAT networks-76 for the Draw lab's hidden-balls state (`COLLAB_V` 2, plan row HB).
- networks-v359 (9 December 2026): plan row HB, the Draw lab's hidden balls gain the cut a+b1 (a's outside set and b1's flat balls at once, `v_ab1`, `COLLAB_V` 3); FORMAT networks-77.
- networks-v360 (10 December 2026, just after midnight): plan row S5, data and sources as a standard, framework only (the owner, 9 December 2026, about 23:10: "ok skip the adaptive detail for now but do the S5"; row AD set aside, not dropped): `DATAK` (a story's data pack opened, each number with its source and how it was got: the authors', worked out, read off a figure, made up; `tools/engine/datak.mjs` its Node twin, proven to the bit against `TDATA`, `SDATA` and `CDATA`), `dataSpots`, the Sources tab (`dataRows`), groups `@data-data`, `@data`, `@data-pane`, floor 360; starter `tools/packages/template-data/` and `new.mjs --data`; no story moves onto it. Both bench Quest 3s held 120 Hz with the Sources tab open (`docs/headset-runs-2026-12-08.md` part 59).
- networks-v361 (10 December 2026): plan row HO, the headset overview (the owner, 9 December 2026, about 23:10, "An overview over the headsets on a desktop or tablet page with logged in relay password", and at about 23:50, "why not all in one step"): `headsets.html` (`.js`, `.css`) in the relay's `APP_FILES`, not in `sw.js`; a card per bench headset with each value's source and age, Screenshot, Bench mode on, Renew, Bench mode off, the day's settings and Reload; the relay takes from `from: 'overview'` only those fixed one-step jobs (`relay/bench.mjs` `overviewError`), for a headset that asked in the last ten minutes, one at a time, at most one every 10 s, never while a job runs; the page's `renew` and `benchoff` steps, the hello's `until`, `endsIn` and `depth`; the adb helper's battery, volume and mute, `fleet mark <name> owner`, busy refusals and the held reopen (`tools/bench/SPEC.md` 41); FORMAT unchanged (networks-77).
- networks-v371 (17 December 2026, `FORMAT` networks-79): four rows of the post-event discussion and two of the independence map (16 December), merged in one shell release: RL, the room's story lock (the owner: "lock all story panels switch in shared rooms"; one switch, *Everything*, *Panels only*, *Scenes only*, above each circle's own lock; the presenter held by it too, an open question); PB, the panels' plain backs (the owner: "add a backside to it, can be single color, just so that we can easily find it when its facing away", *Plain back with title*; sent at the first headset frame, so a page that never enters a headset makes no canvas, v226's rule); PL, no story-only code in the shell (a story states its languages, `langs()`; at most nine buttons in the menu); SF, a story's state version (`COLLAB_V` compared by the room, `FORMAT` only for the room's keys); OL's first half, occlusion's events in the run logs and the bench's sleep step (a ladder of `automation_disable`, `prox_open` and the sleep key, checked by `dumpsys power`). Each branch had one Opus builder, one Sonnet review and one Opus fix round. One merge took a whole side of `docs/agents/shell.md` and `testing.md` for a contents-table conflict and dropped the earlier branches' lines; mended by a three-way merge of the file before the release (take a side of the table by script, never `git checkout --theirs` of the file).
- networks-v372 (17 December 2026, `FORMAT` networks-79, the same): the rest of the post-event discussion's first run and the independence map's two steps left, merged in one shell release (`engine.js` changed). QC, the qubits mode finder (the owner, 16 December: *An agent looks at it*): the library cross-checks had found QMATH's 100 rounds of subspace iteration up to 63 % off on the blurred and random networks, whose 8th and 9th eigenvalues lie 0.003 and 0.002 apart; now a Chebyshev-filtered subspace iteration with Rayleigh-Ritz stops at residuals under 1e-6, yields between short slices, and k-means starts from gene 0 (the old "longest row" was picked by rounding, since every row has length 1); the story's `collab.state()` unchanged, so no `COLLAB_V` step. VL, libraries in three tiers (`tools/vendor/`, below, "Vendoring: the three tiers"); with QC merged, `cross.mjs`'s two known disagreements agreed and were taken out. MB, Mol* at build time (tools only, no shipped model replaced). EC, the engine contract (`pack.mjs` refuses a dropped or renamed part a story names; `program.json` without the whole-program fingerprint, so a part's text edit rewrites no story's record) and IR, a giver's readers tested and the two hand copies tracked. Each branch had one Opus builder, one Sonnet review and one Opus fix round; the merges' conflicts were the contents tables (a side taken by script, then `toc.mjs`), one shortened map line of `AGENTS.md` (the engine contract's shorter text kept, the vendor branch's change in it too) and the generated `engine.js` and `program.json` files (rebuilt by `pack.mjs` and `all.mjs`).
- networks-v374 (17 December 2026, `FORMAT` networks-80, plan row MR, row 6 with rows 4 and 5): the studio tells a shared room when an upload, conversion, save or recording is under way (`busy()`), a throw in an extra's hook goes once into the room's log (`extra hook failed`), the relay scrubs a password from every log line itself.
- networks-v375 (17 December 2026, row 7, the declared hook): the shell asks a story for chapters, end, camera, whether it is building and its Stories screen through `info` and `openStories`; the twelve older stories keep `legacyInfo`. Nothing to see.
- networks-v376 (17 December 2026, row 10, step 1, the one loader): the goggles' flight, people's bodies and the output page load through `HOST.mods`, checked as this release's and fetched from the app's own address.
- networks-v377 (17 December 2026, row 10, step 2): the extras' slot learns developer tools (a folder loaded only by name, never by itself in a headset session). Nothing moved yet.
- networks-v378 (17 December 2026, row 9, the settings table): Reset everyone's settings and Defaults on joining reach every device in the room (pages, phones, preview camera), every setting but anchors and the three.js copy; the one behaviour change of group B.
- networks-v379 (17 December 2026, row 10, step 3): the notebook is `extras/notebook/`.
- networks-v380 (17 December 2026, row 10, step 4): the takes and the performance run are `extras/takes/` and `extras/perfrun/`.
- networks-v381 (17 December 2026, row 10, step 5): the headset bench is `extras/bench/`; a change to it reaches the headsets without a release; a bench headset keeps bench mode while the bench is slow or missing.
- networks-v382 (18 December 2026, the owner's request): an idle bench headset closes what its last test left open after two minutes and waits in an empty space; `fleet watch` asks for the relay password once, typed hidden.
- networks-v383 (18 December 2026): a room update's log lines keep their line number and reach the relay; an idle bench headset closes only what a test left open.
- networks-v384 (18 December 2026): a trigger aimed at the menu or a calibration spot counts the first time on a headset whose Stories screen is hidden while it waits.
- networks-v385 (19 December 2026, row 16): the headset session code in three parts by concern (what a session asks for, look and narration, refresh rate and automatic quality). Nothing to see.
- networks-v386 (19 December 2026): repair found by the units check: the saved places' load order (`AREA_ID` above `placeOk`); a headset that had saved a second area's places forgot them at every load and needed one more calibration per room; round `collab --placesload`.
- networks-v387 (19 December 2026, row 13, step 1): the studio is a page with a contract: `STORY_EXTRA`'s `room`, `HOST.page(key)`, `tools/shell/test-pages.mjs`; the shell names no page by key.
- networks-v388 (19 December 2026, row 13, step 2): the studio declares `info` and `openStories`; `legacyInfo` serves only the twelve older stories.
- networks-v389 (19 December 2026, row 11, step 1): Talk and live sound as a closed unit, `const TALK`, inside `shared.js`.
- networks-v390 (19 December 2026, row 12, step 1a): the studio's records described once, `tools/studio/engine/records.js`, `test-records.mjs`.
- networks-v391 (19 December 2026, row 11, step 2): the PC's trackers as a closed unit, `const TRACKERS`.
- networks-v392 (19 December 2026, row 12, step 1b): the studio's other tables derived from the records (`KIND_NAME`, `CAN`, `makePREF(RECS)`); `test-records.mjs --doc` writes `studio.md`'s table.
- networks-v393 (19 December 2026, row 11, step 3): camera mode with the preview camera (`const CAMERA`) and phone AR (`const PHONE`) as units; repaired in the same release: the headset menu's Circles tab lists the people again (it drew only "and 3 more" since v371; Narration for everyone now on one row).
- networks-v394 (19 December 2026, row 12, step 3a): the registry of kinds, `tools/studio/engine/kinds.js`, for screens, link cards and data networks; `test-kinds.mjs`.
- networks-v395 (19 December 2026, row 12, step 3b): the registry for all thirteen kinds and the item card; the tests of a kind's letter 807 to 645. The last release of group C.
- `main` moved from v329 to v330 (8 December 2026, a fast-forward to `dev`’s 010d619, after both parts' review and fix rounds and one run each of the collab rounds `--recall` and `--reload`, `relay/test.mjs` and the smoke block `developer mode` (its known red step only)): the owner, "push it to main directly so that i can test". Both Coolify relays came back from that deploy with `--keep` on and its file written (`/api/ping`: `keep: true`, `keepOk: true`).
- `main` moved from v330 to v331 (8 December 2026, a fast-forward to `dev`’s d20a23a, pushed as soon as the builder’s own checks were in and `--hands` passed once more here, the review running afterwards on what was out and finding nothing; the owner, "push it to dev and main as fast as possible, i test it directly"). The room FJV kept all 60 keys and 17 circles through that deploy, the first deploy with `--keep` on. Tried by the owner the same afternoon with the room's headsets: "alright, see all the headsets, looks like it works from htere". Its recording at 15:45 (Record every device, seven headsets and a page, 44 s, every run ended and none twice): 258 still-hand records across all eight devices, every one at deg 0 and faded, none drawn; only hands that moved were drawn, and they faded within 10 s of stopping (v330's logs: about half drawn).
- Decisions of 6 to 8 December 2026 that are not a release (most kept in CLAUDE.md; the plan for `main` is in `docs/plan-2026-12-07.md`): the headset never holds back a push (the owner, 6 December 2026: "dont let the headset limit you with pushing, running a 45 minute test after each dev release is too much anyway, shorten that test run and only run long versions of it when the headset is idle and do not block releases when it runs"; its release is v298); the logbook after every release (the owner, 7 December 2026: "yes keep adding to the logbook after each release and also make sure future sessions try and keep up the md files at the same time": after each release and each headset run written up, that day's posts go in and the md files are brought up to date in the same step; the logbook never replaces them); step 14 for later (the owner, 7 December 2026: "note down step 14 for later": takes placed on a page, moved in the headset and put into a story, only with the owner's yes for a real take; `docs/plan-2026-12-06.md`); `main` moves only when the owner says (the owner, 7 December 2026: "i will decide when and if the move to main happens, most likely after we are done here but i might do some tests irl first just to be sure"); the logbook is internal only (the owner, 8 December 2026: "logbook is internal only, so leave as is, add architecture to the regular page": the architecture page never names it); the plan for `main` (the owner, 7 December 2026: "once these are done i just want you to run every test and fix anything you find, then i will test tomorrow on live devices and then decide if we move main to the newest version that you tested"); questions to the owner as multiple choice (the owner, 8 December 2026: "in case you have questions offer multiple choice where possible and make that multiple choice a general default in the md files": CLAUDE.md and AGENTS.md's Conventions); the bench's headsets by name (the owner, 8 December 2026: "use this one and the 2 quest2 for benches from now on and if possible keep q3u free for me but you can also use it if needed": q3x, q2s and q2c are the bench's, q3u the owner's; CLAUDE.md, "Which headsets"); the Quest 2 not officially supported (the owner, 8 December 2026: "the quest 2 are not officially supported by our app and that we do not expect them to be perfect all the time, we will optimise for 3, maybe 3s": AGENTS.md's opening, CLAUDE.md, `tools/packages/DRAWING.md`, `docs/agents/stories.md` "Frame time in a headset", `README.txt`); and mixed Free moving kept as it is (the owner, 7 December 2026: "sounds like a non issue for now, lets keep a note but do not change it for now": in a room, turning Free moving on swings every headset's scene by 13 to 37 degrees; the fix needs a new `FORMAT`; `docs/plan-2026-12-07.md`, "A note on mixed Free moving").



## Testing (moved out of AGENTS.md, now docs/agents/testing.md)

- smoke `--only <story>`: its `load <story>` step always runs with its block since v179 (the owner, 20 November 2026:
  "fix this"); before, it was filtered out by its own name and the story's steps ran on the page's default story.

- smoke `away idle` steps: came in v136.
- smoke `uploads` steps: came in v136.
- smoke `stick moving` steps: came in v125.
- smoke `spaceship` steps: came in v132.
- smoke `frame rate` steps: came in v136.
- smoke `developer mode` steps: came in v125.
- smoke `update the room` steps: came in v136.
- smoke `phone ar` steps: came in v125.
- smoke `controllers after standby` steps: came in v130.
- smoke `trackers` steps: came in v126.
- smoke `studio tint` steps: came in v125.
- smoke `studio recorder` steps: came in v125.
- smoke `studio cube starts` steps: came in v136.
- smoke `studio edit speed` steps: came in v136.
- smoke `studio everyone` steps: came in v137.
- smoke `studio walls` steps: came in v137.
- smoke `studio shows` steps: came in v137.
- smoke `studio screens` steps: came in v143.
- smoke `studio paint` steps: came in v144.
- smoke `developer mode` steps: came in v144.
- smoke `studio examples` steps: came in v137.
- smoke `studio trackers` steps: came in v126.
- smoke `studio puppet` steps: came in v126.
- smoke `studio sequences` steps: came in v146.
- smoke `studio press` steps: came in v146.
- smoke `studio colour` steps: came in v146.
- smoke `studio xp` steps: came in v137.
- smoke `studio shapes` steps: came in v119.
- smoke `studio behaviours` steps: came in v120.
- smoke `studio motions` steps: came in v120.
- smoke `studio paths` steps: came in v120.
- smoke `studio texture swaps` steps: came in v124.
- collab.mjs `areasRound`: came in v131.
- collab.mjs `reloadRound`: came in v136.
- collab.mjs `walkRound`: came in v128.
- collab.mjs `shipsRound`: came in v132.
- collab.mjs `askRound`: came in v118.
- collab.mjs `menusRound`: came in v120.
- collab.mjs `scenesRound`: came in v118.
- collab.mjs `homeRound`: came in v120.
- collab.mjs `behaveRound`: came in v120.
- collab.mjs `trackersRound`: came in v126.
- When the suites run: the owner, 7 November 2026: "only running when pushing to main makes sense for now".
- Other inline version tags (v103 to v146) that only dated a test step were dropped from docs/agents/testing.md; `git log` of AGENTS.md has them.

## House rules and the owner's working words (moved out of CLAUDE.md, 14 December 2026)

`CLAUDE.md` keeps each of these rules, shortened to the rule (plan row RP, step 4). Here are the owner's words and the
incidents behind them, word for word as `CLAUDE.md` had them until 14 December 2026; the how-to is in
`docs/agents/bench.md` and `docs/agents/releases.md`.

### Permissions and the no-approval list

- `node tools/bench/bench.mjs cancel <id>` for the headset's own automatic jobs (`from auto`) was refused by Auto mode
  (7 December 2026, a stale v305 page running an *after an update* plan for stories that needed shell 308): do not
  cancel them; queue `send reload` and let the plan fail or run out (its stories do not start on an old shell).
- A push of a building branch to GitHub as a backup (`git push origin <commit>:refs/heads/wip/<branch>`) was refused by
  Auto mode on 8 December 2026 even with the owner's "safe anything that needs it just in case": only `dev` is pushed
  unless the owner names the branch; ask first (multiple choice) and say the worktrees live only on this machine.
- `rm -rf` of the session's own scratch folders (finished builds' copies, old caches) was refused by Auto mode on 7
  December 2026 even with the owner's "sure delete whatever is not needed anymore": leave the scratch alone (the
  container is reclaimed with it); `git worktree remove` of a clean, merged worktree and `git branch -d` of a merged
  branch went through, as did `git rm` of a tracked file the owner named.
- `node tools/notes/notes.mjs done <id>` (marking a developer note done): the session marks a note done once its
  change is pushed to `dev`, and says which ones it marked (the owner, 25 November 2026). A note that is only
  discussed, or whose fix is not pushed, stays new. Sub-agents still leave notes alone: the main conversation marks
  them.
- **The guard hook** (plan row RP, 10 December 2026): `.claude/hooks/guard.mjs` (a `PreToolUse` hook on Bash) judges each
  shell command against these lists and logs its verdict and the command's first words to the git-ignored
  `.claude/guard-log.jsonl`; it blocks nothing (`guard-mode`: `log`) until the trial shows it sees sub-agents' commands,
  then `enforce` on the owner's word, which refuses every `bench.mjs cancel`, the short run's parts too (the owner cancels
  those, or the rule is narrowed). A net, not a wall: a script file, `curl ... | sh` or `python -c` runs unread (its header
  lists the gaps). Claude Code reloads a changed `settings.json` in a running session (an older one at the next session's
  start); the hook runs on the owner's laptop too. Test: `node .claude/hooks/test-guard.mjs`.

### Questions to the owner

- **Questions to the owner are multiple choice** (the owner, 8 December 2026: "in case you have questions offer multiple
  choice where possible and make that multiple choice a general default in the md files"). Ask with the AskUserQuestion
  tool: two to four options, the recommended one first and marked *(Recommended)*, each question standing on its own (the
  owner may see only the dialog); free text only where no options fit. A plan page's questions are written the same way
  (options, the recommended first), and a plan's reply to the owner ends with the dialog, not with open questions in prose.
  

### Working with agents

- Plan codes (M1, P3, V1 ...) are references, not names (the owner, 8 December 2026: "m1 and p34 are not the best
  descriptions, while they are fine for references also add what things are when you use these in starting background
  tasks etc"). Every place the owner reads one says what it is in words with the code after it: an agent's or workflow's
  description, label and meta name (*Build the small faults and prefab pictures*, labels such as `build:small-faults-M1`),
  a reply, a commit subject; never a bare code alone.
- The fix agent is given every review finding, the low ones too, not only the medium and high ones (3 December 2026:
  slice 1's first fix round got only the two medium findings because the script filtered by severity, and the lows needed
  a small workflow of their own; v270's round with every finding still left one real fault, `B.first`, that only a second
  look found).
- A brief never tells an agent which `Co-Authored-By` line to write: an agent's commit with a line other than its own
  session's was refused twice by the permission check (2 December 2026, the dive's last round), and its work stayed
  uncommitted. The brief says "end the commit as your session's attribution says"; the main conversation reads the
  diff and commits what an agent could not.
- A brief says: never end your turn while a command of yours still runs in the background; checks run in the
  foreground, one smoke block a command (3 December 2026: a fix agent's checks went unread, its work uncommitted).
- No task list in the owner's chat: do not use TaskCreate or TaskUpdate, and ignore the periodic task-tool reminders
  (the owner, 4 December 2026: "can you remove the steps from the chat window? they are blocking nearly all of it").
- On `dev` the owner wants it lean (the owner, 4 December 2026: "dont overthink this, we are in dev mode and i am nearly
  the only one using dev branch atm so just do things and its ok if we double download or something, we will only push
  this to main once we figured things out"): decide and build, with one review and one fix round; no extra design rounds
  to rule out small waste such as a double download. `main` moves only when the owner says.
- `node tools/smoke-all.mjs --blocks` with no value starts the whole suite (two agents did so by mistake on 1 December
  2026): a brief that names smoke blocks gives the ids, or says `--blocks <id,id>` and never the bare switch.

### Models

- Models (the owner, 15 November 2026: "opus is used for planning and code and sonnet for the cheaper part"; 23
  November 2026: the default is Fable, for narration only; 26 November 2026: "do everything possible with opus and only
  the parts that are really smart with fable"): the main conversation runs on Fable (`"model": "fable"` in
  `.claude/settings.json`). It writes and rewrites narration (a story's spoken script) itself, talks with the owner and
  hands everything else over unless the owner says otherwise: planning, building, integrating and fixing code go to
  sub-agents and workflow agents with `model: 'opus'` (a larger job to one Opus agent that integrates and reports back,
  so the main conversation reads reports, not code); reviewing, verifying, running tests, sweeping screenshots,
  measuring, extracting data and writing docs go to `model: 'sonnet'` (or `'haiku'` for mechanical checks), at low or
  medium effort. No agent but the main conversation runs on Fable unless the owner asks for it; many Fable agents at
  once reach the five-hour limit within minutes.

### Pushes, branches and deletions

- Push to no branch but `dev` without the owner's say, and open no pull request unless asked. The owner allowed one
  other push, on 4 December 2026: "yes push the relay-stories branch so its not lost" (`origin/relay-stories`, aaa8251a:
  a relay's own stories, parked; `docs/independence-plan.md`). Delete nothing on your own word: the one deletion the
  owner ordered was `packages/landing/` (6 December 2026: "yes delete packages/landing/").
- Never pipe a step of an `&&` chain that must stop it (`git merge --ff-only x | tail -1 && ...`): the pipe's status is `tail`'s, so a failed merge went on to a release and a push (7 December 2026: v316 went out as a number only, the change came in v317). Run such a step bare, or with `set -o pipefail`.

### The machine and the checkout

- The synthetic voice is rendered in the cloud session too (the owner, 25 November 2026): a fresh cloud machine has no
  Kokoro, but `tools/voice/README.md`'s "Setup (once)" takes a few minutes there (`~/kokoro`, outside the repository).
  Never hand a render to the owner because the tool "is not here"; set it up, render, and report the recording as
  unheard.
- The shell's working directory drifts into a worktree (`.claude/worktrees/<name>`) after a command that ended there,
  and the harness moves the primary directory between the main checkout and a worktree during a session (3 to 6
  December 2026): start every command with `cd /home/user/airportnetworks &&`, or use `git -C <dir>` and absolute paths.

### Built files

- The smoke test was pasted from parts like `shared.js` and `index.html` (the owner, 16 December 2026: "Break up the big files. Use the existing paste-parts build for shared.js, index.html and the smoke test."). On 17 December the owner's choice *Yes, plain files* took that back for the smoke test alone: the modularity review found the pasting bought nothing for a Node tool no site serves (2.5 MB committed twice, blocks found by a regex over the file's own text). The blocks are ES modules in `tools/smoke/` since v374; `shared.js` and `index.html` stay pasted.

## The headset bench (moved out of CLAUDE.md, 14 December 2026)

`CLAUDE.md` keeps the bench's rules ("The headsets") and `docs/agents/bench.md` the how-to (plan row RP, step 4). Here are
the owner's words behind them, word for word as `CLAUDE.md` had them until 14 December 2026.

- **The headset first** (the owner, 29 November 2026: "if a headset is available we should prefer that for testing
  faster").
- One A/B round on the headset where an effect over 1 ms is expected, more only where one leaves the verdict open
  (the owner, 3 December 2026: "dive checks takes forever, why?").
- **Which headsets** (the owner, 8 December 2026: "use this one and the 2 quest2 for benches from now on and if possible
  keep q3u free for me but you can also use it if needed"). Four headsets serve the bench over Wi-Fi adb by name
  (`tools/bench/adb/README.md`, "Several headsets over Wi-Fi"; `bench.mjs status` has a *name* column): **q3x** (Quest 3)
  and **q2s**, **q2c** (Quest 2) are the bench's; **q3u** (Quest 3, page `qt3r5nuh`, the bench headset until then) is the
  owner's, used only when a job truly needs it (say so); since the owner's word of 9 December morning ("use it for now, i will
  let you know if i need it", `docs/plan-2026-12-08.md`, "The owner's answers") the bench may use it until the owner asks for it back, and since the afternoon of 9 December it is a second bench Quest 3 ("feel free to use it and also run things in parallel on both since that gives us more details and insights"): a measurement runs the same plan on q3x and q3u at once, one agent a headset, and says which numbers come from which device (each compared only with its own baseline). After the event (14 December 2026) the owner gave all four back: "you can use all 4 headsets for benchs from now, will let you know when i need one". Every job names its headset (`--hs q3x`); a job without `--hs` is
  refused once several listen. Quest 3 numbers measured on q3u before 8 December evening (NA's, the datanet baseline, every
  earlier headset-runs page) are another device's: a comparison on q3x takes its own baseline first. A Quest 2 has no depth
  sensing and its captures show no passthrough (black where the room is); its frame times are not a Quest 3's.
  The Quest 2 is not officially supported (the owner, 8 December 2026: "the quest 2 are not officially supported by our app
  and ... we do not expect them to be perfect all the time, we will optimise for 3, maybe 3s"): a slow or odd Quest 2 result
  is noted, not a finding to fix, and never a reason to cut a story back; budgets, verdicts and A/B rounds are read on q3x.
- **The headset never holds back a push** (the owner, 6 December 2026: "dont let the headset limit you with pushing,
  running a 45 minute test after each dev release is too much anyway, shorten that test run and only run long versions of it
  when the headset is idle and do not block releases when it runs"). Push to `dev` when a step is ready, also while a
  headset's own routine job runs or waits: a push restarts the test relay and a running job is lost; run it again afterwards if it is
  still wanted. But a measurement we need holds pushes back while it runs (the owner, 14 December 2026: "the routine
  checks should never stop a push or block a check we need, the checks for the three move have priority for now", then
  "pushes should be held back if we wait for measurements, routine measurements should not hold back pushes"): a push
  restarts the relay and loses the running job, so commits wait until our measuring job ends; the headsets' own routine
  runs (the short run after a release, the long run, an *after an update* plan) never hold a push.

- A page's level depends on how it came up and what it has opened (19 December 2026, headset runs parts 113 and 114): a
  "step" read on an old or studio-played page was the page's own, not the release's. A release that changes only the studio
  does not reload the headset's page and posts no short run. The figures and the how-to: `docs/agents/bench.md`, "Reading a
  measurement".
- A studio release committed locally while a studio plan was measured made the next plan job fail (19 December 2026, part
  113: the site served another studio build than the checkout's). The rule: no local commit of a studio release while a
  studio plan is measured; the way round it is in `docs/agents/bench.md`, "Reading a measurement".
- q3x stopped giving frames in the middle of a run (19 December 2026, 10:19 UTC; headset runs part 114): the owner found
  it normal ("maybe just a random hickup") and the second try held. The rule taken from it: one stop is a hiccup until
  it repeats; a second stop of the same kind ends the measuring and the release is taken back.
- The builders' lock for timed headless tests (a text file in the scratchpad) was overwritten three times by agents
  that did not read it first.

## Releases and the md files (moved out of CLAUDE.md, 14 December 2026)

`CLAUDE.md` keeps the rule and `docs/agents/releases.md` the steps (plan row RP, step 4). Word for word as `CLAUDE.md`
had it until 14 December 2026:

- **The logbook after every release** (the owner, 7 December 2026: "yes keep adding to the logbook after each release and
  also make sure future sessions try and keep up the md files at the same time"; 8 December 2026, night: "make sure to write the
  plan and each completed step into the md files and the dev logbook just in case we run out of tokens here": each step
  that finishes, not only a release, goes into the plan (`docs/plan.md`), the running record (`docs/now.md`, one line a step) and the logbook as it is done). After each release pushed to `dev`, and
  after each headset run written up in `docs/headset-runs.md`, the main conversation adds that day's posts to the
  developer logbook (`tools/logbook/README.md`, "Adding a day": `node tools/logbook/pull.mjs` brings the folder down from the
  relay into the scratchpad, the posts go at the top with the release in `tags`, the pictures as one sheet about 1,200 px
  wide, `check.mjs`, then `tools/studio/push.mjs <folder> https://stories.lab.lbi-netmed.com --as logbook --replace`; the password only as
  `COLLAB_TOKEN="$NOTES_TOKEN"` with `NODE_USE_ENV_PROXY=1`). A measurement post that compares frame times gets a chart from
  `node tools/logbook/chart.mjs steps|gpu|whole <job ids> --out <scratch>/charts/<name>.png` (one command, no tokens: the
  owner, 8 December 2026; README "Charts"), its PNG copied into the folder's `img/`. In the same step the md files are brought up to date:
  `whatsnew.json`, `docs/headset-runs.md`, `docs/plan.md`, `docs/now.md`, the `docs/agents/` detail files, `AGENTS.md`'s line for a
  feature and the public architecture page (`node tools/docs/arch.mjs`; it never names the logbook, which is internal only:
  the owner, 8 December 2026, "logbook is internal only, so leave as is, add architecture to the regular page"). The logbook is the diary; the md files stay the reference and are never replaced by a post. A release whose
  posts are not in yet is said in the reply to the owner.

## The modularity and code review, the owner's words (17 to 19 December 2026)

The plan holds the rows (`docs/plan.md`, "The modularity and code review"); here are the owner's words behind its order.

- 17 December 2026: "review this for modularity, is the code clean, could it be better etc, discuss what we want to reach
  first, start now, make sure git is current". The four aims that came out of it: work on one part alone, parts removed
  by their folder, cheaper and safer sessions, ready to hand over.
- 17 December: "small risk is fine to iterate faster then we can still try to reach at least very similar output".
- 17 December, on the stories: "i would rather not move all stories for every step but only move airports for example
  and then move the others once we have something stable to move to"; and again, "as stated before we can move them all
  in one once we have a stable system in place". "note c and d down for now, we might do them later."
- 17 December, the dialog's choices: *All of group B*, *Every true setting*, *Onto the one loader*, *The written list only*.
- 18 December: "ok what do i have to try and why do you want to move the stories now while i said we will first finish
  the whole shell and modules and then bring them in?" The session had recommended moving the stories first. The order
  is the owner's (shell and modules first, the stories in one batch after) and is not proposed otherwise.
- 18 December, worn on v383: "everything felt good" (headset runs, part 105). The dialog: *Plans for all six rows*, then
  *All six, in the planned order*, the route table as the last step, the wraps for Talk, trackers and camera, the
  studio's kinds *Both halves*.
- 19 December: "so where do we stand with the whole modularity, can you draw an overview of the components and how they
  interact?"; "i like the image overview, do the same for the studio and for stories too, make sure no text overflows
  and make them loook cool then put it on the blog"; "move the maps into the repository and make sure everything from
  here is in the md files and documentation is current".
- 19 December, on a headset that stopped giving frames in a run: "looks normal, sensor is covered, device at 100% maybe
  just a random hickup".
- 19 December, about 14:10 UTC, by dialog, once group C was released, measured and written up: what comes next, *Pause
  the review here* (not *I try it worn first*, not *Go on to the 12 stories*); a like-for-like round for v395's editing
  steps, *Leave it*; more room for the Circles tab's people list, *Leave it as it is*; of four smaller points only *Clear
  the 33 worktrees*. So the review rests at 16 of its 21 rows, and the points not chosen (two studio oddities, three bench
  improvements, the relay's error answers) stay noted in `docs/plan.md` and are not built unasked.
- 19 December, 14:48 UTC: "can the overview page go into the repo? didnt we have one already?"; by dialog, *Maps into
  architecture.html*: the three maps and the seams' table join the public page through its tool, and the review's 21
  rows stay in `docs/plan.md`, since they are project status and go stale.

## Vendoring: the three tiers (plan row VL, 16 December 2026)

The owner, 16 December 2026: "Should we not vendor in libraries where possible, especially for science functions", and
of the options offered chose *Three tiers*: pinned libraries allowed in build tools and tests; at run time a library only
through one checked vendor script (pinned, hashed, licence kept, an out-of-date report), loaded only where used. Until
then `AGENTS.md`'s Conventions said: "No frameworks or bundlers; do not add dependencies. External scripts: none beyond
the vendored ones." It now says the three tiers (`docs/agents/releases.md`, "Vendoring: the three tiers").

Why, in short:

- **The r128 lesson.** The app ran three.js r128 (April 2021) for five and a half years. Each year behind made the step
  dearer (the plain-script builds and `examples/js` gone, colour management, lights and WebXR changed: "The studio",
  "Texture size, compressed textures and three.js r128"), until moving was a project of its own (plan row TJ, three.js
  stage 1: a compat file, a contract test, eleven steps). Nothing said how far behind we were, and the vendored files
  carried no record of where they came from beyond a README line each. So every vendored file now has one record
  (`tools/vendor/manifest.json`: version, npm integrity or git commit, sha256, licence), `vendor.mjs --check` holds the
  bytes to it, `--sources` to the package they came from, and `--outdated` says how far behind each library is
  (16 December 2026: three.js r128 96 releases behind, r133's KTX2Loader and Basis transcoder 85, fflate 0.6.9 13,
  esbuild 11; three r187, PeerJS 1.5.5 and meshoptimizer 1.3.0 current). The report updates nothing: an update is the
  owner's decision.
- **Science functions.** Our maths is hand-written (the betweenness and paths of the airports, the mutation story's
  e^(Qt), the qubits' slowest modes) and a page should not carry a library it does not need. So the libraries check our
  maths in the tests, pinned and fetched outside the tree (`tools/vendor/cross.mjs`): graphology agrees with the stored
  betweenness and with `NETG`, mathjs with `MMATH.P(t)` to 6e-15; ml-matrix agrees with `QMATH.modes` on two of the
  four networks and found the other two unsettled (plan row QC). Louvain was tried and is not a check: graphology's
  finds 35 communities against the stored 10, another algorithm.
- **Offline is not a pass.** A check that could not fetch its library says *skipped* and exits 3 (the same as the
  bench's status with nothing listening), so a run without the network never reads as green.
- **Locked, not only pinned (the review, 17 December 2026).** The first cut pinned esbuild by version only (`npx
  --yes esbuild@0.25.12`): a rebuild trusted the registry, while the cross-checks' packages were locked with their
  sha512. esbuild is now installed from npm's own lock (`tools/vendor/esbuild-lock.json`, `npm ci --ignore-scripts`);
  the rebuild from it gave `three-r187.min.js` byte for byte. The fonts (B612, the Bliss XP room's) went into the
  manifest too, so it is the one record of every third-party file, and its `roots` name the vendored folders, so a file
  copied in without a record, or a record taken out, is noticed.

## AGENTS.md's rules as they were (moved out of AGENTS.md, 14 December 2026)

`AGENTS.md` keeps each rule shortened to the rule; the how-to went to `docs/agents/releases.md` and
`docs/agents/testing.md` (plan row RP, step 5). Word for word as `AGENTS.md` had them until 14 December 2026, the
paragraphs that carried the owner's words, a date or the fault behind a rule:

### The shell and stories

- No story reads A or X (`buttons[4]`) or the right stick's double click (17 December 2026, v373, plan row XM): the old rule only forbade A and X because they were the spaceship's boost; the owner's words that the controls "stay for games" are in the `FORMAT` networks-80 entry of this file, and they are kept for extras (`extras/`) now (`AGENTS.md`).
- A draw hook (`onBeforeRender`) never calls `getWorldDirection`, `getWorldQuaternion`, `getWorldPosition` or
  `updateWorldMatrix` on the camera it is given: in a headset that is three.js's eye camera, whose pose lives only
  in its matrix, and the call resets the eye to the room's origin (the exposome, v212 to v226). Read
  `camera.matrixWorld` instead. Since v228 the shell also locks the headset's eye cameras (`makeRenderer`: those calls
  only read them) and puts the renderer back on the headset after each session frame; `tools/packages/check.mjs` refuses
  a hook that calls one (`docs/agents/shell.md`, "The headset's eyes are the shell's").
- In a headset a close view is fitted to where the wearer's head was when the scene was placed (the rig's origin), in
  step with the view and never with the live head, so that no `keepClear` set and no part a story's own cap guards
  comes nearer than 0.35 m to that point, as before v280; nothing in any story moves, shrinks or pushes its scene away
  because a head comes close, and what the hands do (moving, sizing) is never taken back by the fit. How a story looks close up, its dims and size
  limits near the eye, is part of its look and stays (the owner, 4 December 2026: "i do not want visual changes, just in
  some cases the story model moved away when ones head got close"), but nothing vanishes because a head comes close: since
  14 December 2026 every hide and fade to nothing near the eye is out of every story (the owner's note of 11 December on
  cdk5, "the small networks vanish when I move in with my head ... That shouldn't happen", then *Take out the hides*: "the
  gentle dims and size caps that hide nothing stay"); a fade a story's own zoom needs is measured from the seat (the rig's
  origin), never from the live head (the dive's nucleus); birds and fish steering round a head are behaviour and stay
  (`docs/agents/stories.md`, "A free head"). The
  life-size stories never move `GL.rig` and the grip moves only their panel (the pass story: the school's holder,
  `XR.lifeOff`).

### Shared rooms

- The relay's password never goes into a log line, link, address, room key or file; it is kept per relay
  origin in `localStorage` `relayTokens`. The one file allowed: the event tools on the owner's laptop read it (never
  write, copy or print it) from a passwords file the owner keeps outside any git tree (`~/fleet-passwords.txt`,
  `tools/bench/SPEC.md` 42.13; the owner, 11 December 2026).

### Releases and files

- After each release, and each headset run written up, that day's posts go into the developer logbook
  (`tools/logbook/README.md`, "Adding a day"; its content lives on the relay, never in the repository), and the md files
  (`whatsnew.json`, `docs/headset-runs.md`, `docs/plan.md`, `docs/now.md`, `docs/agents/`, this file) are brought up to date in the
  same step: the logbook never replaces them (the owner, 7 December 2026).

### Science and wording

- No 2D charts as chapters (the owner's rule); the ovary story draws no trend, comparison or score charts. In
  the ovary story one model fades out before the next comes in, and a set writes no depth while it fades
  (`fadeDepth`).

### The studio

- Trigger cubes are each person's own unless `all: true`; what they reveal is never in `state()` or sent. The
  one exception (the owner, 16 November 2026): only for a cube opted in to send (its record has `send`
  entries), the fact that a person walked into it or out of it goes to the room as the ephemeral effect `send`
  from that person's device; what the cube shows, hides, changes or starts for them stays their own. Pointing
  at an item whose press has `hover`/`unhover` sends is sent likewise; nothing else of pointing is.
- Locked items refuse every move, size and delete; a copy (Duplicate, a group's, a placed prefab) is never locked in
  place, though an object's cut-outs stay locked on its copy (`cutsLocked`: the owner, 7 December 2026); the room's
  records and Undo are never refused.

### Conventions

- Questions to the owner are multiple choice wherever possible, the recommended answer first (the owner, 8 December
  2026); free text only where no options fit.
- A story's speech sounds like a human scientist speaking to a general audience (the owner, 23 November 2026):
  one speaker, "we" and "you", short spoken sentences, one running image, round numbers, no headings or small
  print read out. The voice has its own words (`data-say` on a line; the headset's subtitles show them); the
  panel keeps the key points and the exact numbers (`tools/voice/README.md`, "The script").
- Avoid 2D graphs (bar charts, line charts, scatter plots, matrices, survival curves): in AR and VR they are
  dull, and a poster shows them better. A quick graph in passing is fine; a whole chapter needs something that
  uses the space (the owner's rule, October 2026).

### Testing

There is no unit-test suite. What each block protects is `docs/agents/testing.md`; `--list` on `smoke.mjs`,
`collab.mjs` and `audio.mjs` names the checks without running them.

**When the suites run** (the owner, 7 November 2026: "only running when pushing to main makes sense for now"):
every suite a change touches runs before `main` moves, the smoke test always. A push to `dev` gets only the
cheap checks: `node --check` on the changed files, the builds' `--check`, `node tools/packages/scan.mjs --check`
and `node tools/release.mjs --check`; a red result there is not chased. Running is free (CPU); chasing red
results costs tokens, and most were the tests' own or the machine's. A builder may run its own block or round
once (`--only`).

**The push tier** (the owner, 20 December 2026, by dialog, the second modularity review's row 3, plan row MR2: *Enforce
now*, offered with *Warn only, a trial first* and *Off for now*): a push to `dev` passes `node tools/prepush.mjs` first
(the cheap checks, every package's story rules, the contract test, the own tests without a browser; about 4 to 5 minutes,
run by a session as a background command), and the pre-push hook `tools/githooks/pre-push` (on through
`core.hooksPath`, set by `.claude/hooks/session-start.sh` in every cloud session) refuses a push the tier has not passed;
a push that changes only docs runs only the docs checks. So a red result there is now chased before the push: the 7
November rule above ("a red result there is not chased") holds for the long suites only. `git push --no-verify` is the
owner's alone; sessions never use it (`CLAUDE.md`'s never-list). The why: the review found `main` 33 releases behind `dev`
with nothing run on a push, so the long suites would have had to be bisected at the next move.

**The push tier on GitHub** (the owner, 20 December 2026, by dialog: *Add it, required*, chosen over the recommended
*Not now*): `.github/workflows/push-tier.yml` runs the same tier on GitHub's runners on every push to `dev` and `main` and
every pull request to them, and a branch rule on `main` requires its check, `push tier`, so `main` moves only to a commit
whose tier passed. The why: the hook is local (a clone without `core.hooksPath`, a `--no-verify` push or a merge made on
GitHub runs none), while the check is on the commit itself and GitHub refuses `main` a commit without it; the repository
is public, so the runners cost nothing.
20 December 2026: its first run failed the contract (*Target.createTarget: Not supported*, cut at the tier's 300 s), the
second passed it in 250.7 s against 69 s on the cloud machine. The cause: the cloud machine's headless shell is a wrapper
that drops `--use-gl=angle --use-angle=swiftshader` (all drawing on SwiftShader, not just WebGL), so every test there ran
without them, and GitHub's plain shell obeys them (its own browser on the cloud machine: 218.6 s with them, 93.9 s
without). The job now sets `TEST_GL=plain` (`tools/lib/browser.mjs` leaves the two out), and the contract launches
through the kit and ends at once after a browser fault, saying its step and the browser's last lines; the probe gives
the browser's lines too (Playwright 1.63's launch `logger` gives none: the kit's `browserLog()` takes its `pw:browser`
debug log) and puts a limit on each step, so a browser that hangs ends it in about a minute, not at the job's 20.

- Every pretend headset (smoke `XR_SEATS`, collab `SPOTS`) stands about 1.8 m off its session's origin in x and
  z, 1.6 m up, turned by a yaw that is no multiple of 90 degrees, its controllers moving with it (the owner, 27
  November 2026, after the exposome's fault that a head at the origin hid). Checks compute what they expect from
  that pose (`window.__xrSeat`, `ownPose`), never from the origin; `{ origin: true }` only where a check truly
  needs it, saying why.
- Tests and tools take free ports (`tools/lib/serve.mjs`); `--port` fixes one.
- `tools/perf.mjs` is a measuring tool, not a test; it reads `FPS_FAKE` and `OCCL_FAKE` out of
  `tools/smoke.mjs`, so do not rename them.
Real-headset behaviour (controllers, session hand-over between stories, placement, comfort, sound) can only be
confirmed on a device: say so when you report results.

The table of suites as `AGENTS.md` kept it (`docs/agents/testing.md`, "Which suite after which change", has every row, longer):


| Touched | Run before `main` moves |
| --- | --- |
| anything | `node tools/smoke.mjs <url>`, or block by block `node tools/smoke-all.mjs [url]` (two at a time, one table; `node tools/smoke.mjs --block <id>` runs one block, `node tools/smoke.mjs --blocks` and `node tools/smoke-all.mjs --list` print the ids and run nothing; `smoke-all.mjs --blocks <id,id>` takes ids, and a bare `--blocks` starts the whole suite) |
| sound | `node tools/audio.mjs <url>` |
| a story's cues or a sound | `node tools/sfx-cues.mjs <url> <key\|all>`, then `tools/sfx-render.mjs` (report how it sounds as unheard) |
| `HOST.live`, `HOST.swap`, `HOST.load`, `tools/release.mjs`, the relay's `--watch` | `node tools/live.mjs` |
| `sw.js` or how files load | `git worktree add /tmp/old <commit> && node tools/update.mjs /tmp/old .` |
| `shared.js`, the relay, a story's hooks or `state()` | `node relay/test.mjs` and `node tools/collab.mjs` (about 50 min, 40 rounds at v363: `--list` marks 39 flags as in the main run, `docs/agents/testing.md`; a throw ends only its round; one round with its flag) |
| `output.js` | `node tools/output/test-page.mjs` |
| a story's maths, data or sets | its `packages/<key>/src/test-*.mjs`; a changed set: `node tools/engine/shot.mjs <key> <set>` (or its own `src/shot.mjs`), then `sweep.mjs` |
| spatial's lists, cell or `solveLayout()` | `node packages/spatial/src/layout.mjs --check` |
| a package or the template | `node tools/packages/check.mjs packages/<key> --load` |
| `tools/engine/groups.mjs`, a group, `tools/engine/defaults/` | `node tools/engine/test-groups.mjs`, then `node tools/engine/all.mjs --check` |
| a build's list of sets or `use()`, `tools/engine/uses.mjs` | `node tools/engine/test-uses.mjs`, then `node tools/engine/all.mjs --check` |
| the panes, state or search parts (`PANES`, `XDEF`, `searchBox` ... `drawKeyboard`) | `node tools/engine/test-panes.mjs`, then `node tools/engine/all.mjs --check` and `node tools/engine/pack.mjs` |
| the globe parts (`@globe-look`, `@globe`, `@globecam`, `@globe-orbit`, `legendHTML`) | `node tools/engine/test-globe.mjs` |
| the timeline as data (`timeline.mjs`, `bake.mjs`, `TL_KINDS`) | `node tools/engine/test-timeline.mjs`; a copy's timing baked back from the studio: `node tools/engine/test-bake.mjs` |
| `//#extend`, the row parts the build adds (`groups.mjs` `extended()`, `story.mjs` `rowAdds`) | `node tools/engine/test-extend.mjs` |
| a story's words as data (`text.json`, `T()`, `tools/engine/text.mjs`) | `node tools/engine/test-text.mjs` |
| the cell parts (`CELLK`, `CELLD`, `cellSet`, `BALLD`; plan row S1) | `node tools/engine/test-cell.mjs` |
| the protein parts (`PROTK`, `protPrep`, `protSet`; plan row S2) | `node tools/engine/test-protein.mjs` |
| the body parts (`BODYK`, `ORGANK`, `bodyCloud`, `bodyPrep`, `bodySet`; plan row S3) | `node tools/engine/test-body.mjs` |
| the zoom parts (`ZOOMK`, `zoomSet`, `zoomDraw`; plan row S4) | `node tools/engine/test-zoom.mjs` |
| the data and sources parts (`DATAK`, `dataSpots`, `dataRows`, `tools/engine/datak.mjs`; plan row S5) | `node tools/engine/test-datak.mjs` |
| the drawing parts (`BALLD`, `MOLC`, `LABELD`, `molCoarse`) | `node tools/engine/test-draw.mjs` |
| `tools/packages/new.mjs`, the starters (`template*/`) | `node tools/packages/test-new.mjs` |
| the headset overview (`headsets.html`, `.js`, `.css`; the relay's overview jobs) | `node tools/bench/test-overview.mjs`, `node relay/test.mjs --bench` |
| the event's fleet tools (`tools/bench/adb/fleet.mjs`, `console.mjs`, `console/`; plan row EV) | `node tools/bench/adb/test.mjs --only fleetopen,hold,setup,ready,mirror,console,console2,rooms` and `--only cfglock,arfind,tty,password,relaypw,pwfile` (and `fleet,care,open,watch`) |
| the story rules' warnings (`tools/packages/check.mjs`, `lint.mjs`) | `node tools/packages/test-check.mjs` |
| any story's or tool's own test, in one go | `node tools/test-own.mjs` (`--list`, `--only a,b`, `--no-browser`) |
| `ik.js`, `bodies.js`'s mannequin | `node tools/studio/test-ik.mjs` |
| the studio's images or converter | `node tools/studio/test-images.mjs`, `tools/studio/convert.mjs <model>` |
| an example's generator | that folder's `make.mjs --check` |

### Working economically

- **Set a budget and plan the run.** Say roughly what a multi-agent run will cost before starting one. A
  workflow runs at most (CPUs - 2) agents at once; keep headless-browser work to a few agents at a time.
  Hitting the usage limit mid-run kills in-flight agents, so have agents write their notes as they go.
  Estimates have run two to three times too low (5 and 6 December 2026): the specials check cost 0.78M tokens against the 0.25
  to 0.35M said, the studio inventory 2.11M against 0.8 to 1.1M, the Stories-screen clean-up look 0.75M against 0.4M, the
  rooms design 1.17M against about 0.5M, the audit of the md files 1.70M against 0.6M. An agent that reads, searches and
  reports costs about 0.2M tokens whatever its model (five agents 1.17M, nine agents 1.70M), a builder more: count the
  agents and multiply. Say the real cost after the run, and an overrun plainly.
- The section's last paragraph, moved here on 26 December 2026: Why (numbers in `docs/history.md`): building the tour spent three quarters of its tokens on critiques, fix
rounds and verification; from v91 to v122 the full suites caught about 5 real bugs against about 70 failures
that were the tests' own or the machine's.
