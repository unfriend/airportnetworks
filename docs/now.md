# Where things stand now

The running record, rewritten in place (plan row RP, the paperwork split; the owner, 10 December 2026: "Shrink the daily
paperwork. One running handover file and one plan, rewritten in place, instead of new dated pages each day"). It replaces
the dated handover pages, which are frozen as of 14 December 2026 (`docs/handover-2026-12-08-late.md` was the last; each
dated page says so in its second line). The plan is `docs/plan.md`, the headset measurements `docs/headset-runs.md`, and
`HANDOVER.md` stays the page for colleagues who take the project over.

How it is kept: the top part ("What stands") is rewritten whenever it changes, never added to. Below it, one line a
step, newest first, each stamped in UTC; a step stays 24 hours, then `node tools/docs/now.mjs` moves it to
`docs/history/steps-<YYYY-MM>.md` (`--check` exits 1 while a step is older than 24 hours; `--dry` says what would move).
The detail of a step goes where it belongs (the plan's row, a headset-runs part, a detail file, the logbook), and its
line says where.

## What stands

Written at 20:15 UTC on 14 December 2026, as the docs split was merged into `dev`; the `dev` line and the three.js
line brought up to date on 16 December (release v367). Before it: the end of
`docs/handover-2026-12-08-late.md`, whose last entry, 22:50 by its clock, is 19:25 UTC.

- **`dev`** is **networks-v370** (shell 370, `FORMAT` `networks-78`, unchanged) since 16 December: **the flip**, three.js r187 the default for every device on `dev` (`three.min.js`), r128 a developer-mode device's choice (`three-r128.min.js`, the Debug tab's three.js row; never on the main site) until step 11, on the owner's word. Before it, v369: on r187 every shader is built at load and the camera a story draws with keeps its own lens in a headset (the protein crowd as detailed as on r128); before it, v368: r187's standard
  material as bright as r128's and r128's order of the eyes on r187 behind a switch (`COMPAT.eyeOrder`, off) for the
  bench to judge; with it v367, the studio's editing tags drawn right on r187 (v366's headset look found them garbled on
  both Quest 3s). Before them, v366 (15 December, about
  21:45 UTC): three.js stage 1's step 5 (plan row TJ), the studio on both copies, with r187's own add-ons; compat has no
  temporary repairs left. Before it on the same day: v364 (steps 1 and 2: r187 beside r128 and the per-device switch in developer
  mode), v365 (step 3: the shell and engine on r187's calls) and step 4 (the stories' own code, package only). Every
  device without the switch keeps r128 exactly as before (the identity proofs: 0 differences beyond the tools' own
  noise). Before them, v363 (presenter mode and stories switched off at the circles, plan rows PR and AC, 12 December).
- **`main`** is **networks-v362** since 11:47 UTC on 11 December (the owner: "i meant put the current dev on main"), the
  release the event ran on. It stays there until the owner says (14 December: "Leave main at v362 for now").
- **The event** (14 December, the main site, room FJV) is over. Two of about 22 event headsets sent a run log (headset runs
  part 70); the owner on its findings and on the near-eye measurement: they "are not important and can be thrown away,
  will run a session soon where we actually can do logs".
- **The headsets**: all four are the bench's since 14 December (the owner: "you can use all 4 headsets for benchs from
  now, will let you know when i need one"): **q3x** and **q3u** (Quest 3, q3u's page `qt3r5nuh`), **q2s** and **q2c**
  (Quest 2, not officially supported: noted, never fixed). Every job names its headset (`--hs`). q3x and q3u measured the WebGPU test page from 19:25 to
  19:47 UTC and went back to the app's bench page; the ovary fix's A/B follows on both.
- **The three.js move** (plan row TJ) is no longer paused: that evening the owner chose **two stages** (onto r187 keeping
  ours with today's look, then r187's features one by one; r187's own look "maybe later") and started stage 1 with the
  spec test (*Start with the spec test now, probes after the measurements*). Nothing of the move is merged. The WebGPU
  test page's measurement (headset runs part 75) backs the choice of r187's `WebGLRenderer`: real WebGPU runs in AR on
  both Quest 3s but loses 4 to 5 % of the frames at 200 cubes.
- **The guard hook** (`.claude/hooks/guard.mjs`, plan row RP step 1) is in **log** mode (`.claude/hooks/guard-mode`). Its
  log, read at 18:33 UTC: one session, 431 commands, none flagged, workflow agents seen, no Agent-tool agent yet. The
  owner, 14 December (multiple choice): *Keep logging*; ask again once an Agent-tool agent has been seen in the log.
- **The logbook** has the day's four posts of 14 December (near-eye eight, WebGPU, the r187 trial, the three.js choices);
  the late handover names no post yet for the evening's steps since 18:04 UTC.

**In flight**

- three.js stage 1 (plan row TJ): steps 1 to 6 are done (v364, v365, the stories' package push, v366, the rooms runs)
  and measured (headset runs parts 78 to 82); v367 fixes the studio's tags on r187 and v368 brings step 9's two
  reserve fixes (the standard material's light, the eyes' order behind a switch); their headset looks follow. Gate 2's
  A/B (step 7) ran on q3x and q3u from 23:05 UTC on 15 December; then every story whole on r187 (step 8), the fix
  reserve (step 9) and the flip (step 10) (`docs/plan.md`, TJ, "Stage 1, step by step").
- The aging ovary's cold-open fix (plan row M5): merged into `dev` (`9b9f97e1`, package only) and measured (headset
  runs part 76): the worst frame on a first opening 36 to 59 ms down to 22 to 25 ms, the 6 s run gone in 5 of 6 tries.
  Left, later: the early 45 to 76 ms frames at 1.8 to 3.6 s (cause not named) and the section's `stain()` and `noise3`
  garbage.

**Waiting for the owner**

- The three.js move (plan row TJ): the owner's worn check on q3u (`docs/spec/worn.md`) after the flip, and r128's
  removal one release later (the owner's word). Tonight runs on its own (the owner, about 20:55 UTC: "run the whole thing
  by yourself, verify in the test headsets"; *All the way to the flip*, no token cap, the room plans before gate 2,
  blockers worked around and listed): `docs/plan.md`, TJ, "The owner's answers before a night's sleep".
- The Draw lab's hidden balls (plan row HB): the owner's look and verdict in the scene (cuts a, b1, a+b1, b2, c);
  whether the seven new Experiments cards go into *Take all stories*, the performance run and `bench.mjs whole all`.
- Row RP's checks 4 to 8 and `proofs.mjs` (later). The guard hook's enforce mode is asked again once an Agent-tool
  agent has been seen in its log.
- `main` (stays at v362).

**Left to clean up** (nothing is deleted without the owner's word): the worktrees `.claude/worktrees/wgpu` and
`docs-split` (their branches `webgpu-test` and `docs-split` are merged into `dev`, so a `git worktree remove` of each,
clean, may go through); the worktrees `spec-test` and `ovary-typed` (both merged into `dev`); the r187 trial's throwaway copy in the scratchpad
(`git worktree prune` clears its entry when the machine goes).

## Steps

One line a step, newest first, times in UTC (the commit that wrote each step down; the late handover's own clock on
14 December ran up to 2.5 hours ahead after 15:00). Older than 24 hours: `docs/history/steps-<YYYY-MM>.md`; before
14 December, 14:45: `docs/handover-2026-12-08-late.md`, "Done since 21:35, as it happened".

- **2026-12-16 17:43 UTC** Release **v370** on `dev`: **the flip** (plan row TJ, stage 1, step 10; the owner's answers of about 10:30: dive *Flip and list it*, the shaders *Flip if frame time passes*, met by v369's round, part 86). r187 is the default (`three.min.js` holds its bytes), r128 stays as `three-r128.min.js` for a developer-mode device (a stored `threeRev` `128` from before the flip now really loads r128; `bench.mjs three default` clears it); the studio's r187 parts are in `SHELL` (about 540 KB more offline); a page that meets an old cached `three.min.js` loads r187 as `three-r187.min.js`. Built by an Opus builder (`wf_ebaa9002-088`, 0.35M), reviewed (`wf_355e4088-ca1`, 0.61M: two Sonnet reviews, one adversarial over every stored choice, online and offline; an Opus fix; VERIFIED: the contract's r128 route ran r187 and is fixed). The whole smoke suite found four red blocks (`wf_3e3aa7a1-bba`, 0.43M): r187 set the eyes' foveation to 1 at a session's start before the story's 0.5 (compat now holds it, frame rate and auto quality green), two test fakes from r128's days (away idle, the upload counter), and the performance run's pin race (fixed, both copies; one timing race left in testing.md's known red table, perf run's cards the known headless flake). Proofs: both routes' pictures within noise (r128 chosen against r128 before, r187 by default against r187 chosen before), smoke 94 of 98 then the four fixed alone on both copies, collab's main run 36 of 38 rounds (Recenter in explore, the known timing red, and the arc's grip, green with `--all` alone on both copies), relay 1940, update from v368 with every stored choice, `test-compat --final` 111 of 111, the contract all kept on both. AGENTS.md's three.js lines brought up to date. Next: the flip measured on q3x (`bench-10.md`, q3x only for the token budget; q3u's own short run read as the second sample), then part 87. Untested: everything a headset shows on r187 by default, the Debug row in a headset, the studio offline in a headset, a shared room with one device on each copy.
- **2026-12-16 15:55 UTC** v369 measured on q3x and q3u, written up as headset runs part 86 (plan row TJ, stage 1, step 9; logbook post `2026-12-16-three-v369-measured` sent). Programs built after a story opens are on r187 now at most r128's in every story (0 in endo, starter-protein, zoom, tutorial, hello; nmd 0 against 1; no OVER); endo's 100 ms frame is gone (44.4 against 45.4 ms). starter-protein draws r128's crowd (chapter 3 11 draws, 383.4k triangles; uploads +0.2 %, was +11.6 %). All five stories pass step 8's marks and gate 2's H5 on q3x, q3u agrees; dive +0.79 missed frames a second on q3x (spread 0.64), the camera change did not move it, listed for stage 2 as the owner chose. Next: the flip (step 10, v370, built and under review). Untested: worn comfort; sound unheard; both headsets left on r128.
- **2026-12-16 13:56 UTC** Release **v369** on `dev`: step 9's reserve after step 8 (plan row TJ, stage 1; logbook post `2026-12-16-three-shaders-at-load` sent; `wf_963905d9-06e`, an Opus builder, 0.47M with the re-run; `wf_c30ba39a-330`, 0.58M: two Sonnet reviews, one of them trying to break it, an Opus fix of every finding, a Sonnet check, VERIFIED). Three r187 differences held in `three-compat.js` (r187 only): (1) r187 keys a program by whether its material is opaque, so the end of a fade linked a second one mid-story; `alphaToCoverage` now reads 0 when unset, never `false`, so the key never splits (endo 8, starter-protein 3, zoom 4, tutorial 3, hello 2 mid-story programs in the pretend headset, now 0; micro's and the tutorial's own as on r128); (2) an organ's placeholder geometry compiled before its model, keyed by r187 on position and normal: `compile` lends stand-ins and compiles a placeholder both ways; (3) r187's `xr.updateCamera` gave the story's camera the eye's projection, fov and zoom (r128 gave it only the pose): the protein crowd chose coarser balls (starter-protein 192.6k triangles in chapter 3 on q3x against 401.6k), so compat puts the camera's own lens back, and a lens a story sets stays after the session. Endo's 100 ms frame was its eight links in one frame. r128 unchanged (`xrsame --exact`, `same.mjs` within noise); `test-compat --final` 110 of 110; the contract all kept on both copies. Next: v369 on q3x and q3u (`bench-v369.md`: the budget on r187, an A B B A round of endo, starter-protein, dive, drawlab and crowds), while the flip (step 10, v370) is built beside it. Untested: all of it on a headset.
- **2026-12-16 10:30 UTC** Step 8's two re-runs and the owner's answers before the flip (plan row TJ, stage 1). An A B B A round of cellstress and drawlab on q3x (v368, 10:11 to 10:22) clears both: missed frames a second +0.75 (spread 0.5) and +0.2 (spread 1.2), GL errors 0, the pictures alike; step 8's single runs (+1.50, +1.60) were noise. The owner (multiple choice, about 10:30): dive's +0.93 on q3x, *Flip and list it*; r187's mid-story shaders, *Flip if frame time passes*. In flight: the fix for r187's mid-story shaders and starter-protein's counts (`wf_963905d9-06e`, Opus, worktree `three-fix`), then v369 on q3x, then the flip (step 10). Step 8 itself is headset runs part 85 (logbook post `2026-12-16-three-every-story` sent).
- **2026-12-16 03:14 UTC** v367 and v368 measured on q3x and q3u from 02:15 to 03:10 on 16 December (networks-v368), written up as headset runs part 84 (plan row TJ, stage 1, step 9; logbook post `2026-12-16-three-fixes-measured` sent). The studio's editing tags are drawn right on r187 on both Quest 3s (gone, not smaller; every edit step passes), the standard material is as bright as r128's (every moment within 0.1 %), the eye order `'object'` gives no saving that counts (dive -0.12 ms on q3x, -0.34 on q3u, inside the spread; kept at `'eye'`, code off in compat). Gate 2's unread rows read: H1 and H2 pass (xrSettled 0, XRWebGLLayer, depth sensing false on r187, errors 0, foveation 0.5 on q3u, 120 Hz, GPU busy equal, script about 0.1 ms higher on r187); hello's difference is cadence, r187 better. Budgets: airports' chapter 1 now 8 and 8, programs still r187's own count (tutorial +3, OVER by one; lbi +1, hello +2), listed for the owner. Stays: dive's missed frames on q3x (+0.93 against +0.6; q3u +0.22), one multiple-choice question for the owner at the flip. Next: step 8 (every story whole on both copies), then the flip (step 10). Untested: worn comfort, controllers, the studio's grips in a hand; sound unheard; both headsets left on r128.
- **2026-12-16 02:15 UTC** Gate 2, r128 against r187 as they are, measured on q3x and q3u from 23:05 on 15 December to 02:11 on 16 December (v366), written up as headset runs part 83 (plan row TJ, stage 1, step 7; logbook post `2026-12-16-three-gate-2` sent). Frame times alike in whole stories, stretches and AR (means within 0.07 ms), GL errors 0, every whole story reaches explore, pictures alike (tutorial picture 6 +14.1 % on q3x is a timing difference, q3u's pair +0.2 %), no 4 % darkening seen. By the letter q3x fails H5 in dive's missed frames (4.64 to 5.57 a second, mean +0.065 ms; q3u within its spread) and in the heavy hello stretch (missed +2.9 and +3.0, mean 0.8 ms lower on r187: probably a refresh cadence), and H3 has one OVER (tutorial programs 0 against 3, probably the r128 budget ran on linked programs). Not read by gate 2: `xrSettled`, layer kind, depth sensing, foveation, GPU busy, script ms, the first 10 s after an open. Next: part 84, the v367 and v368 round on both headsets (tags, eyes' order in dive, tutorial and lbi, standard material's brightness, the unread rows, the budgets again), then the verdict and step 8. Untested: worn comfort, controllers, the glow over passthrough (by eye only); sound unheard; both headsets left on r128.
- **2026-12-16 00:45 UTC** Release **v368** on `dev` (pushed with v367 after gate 2's measurement): step 9's reserve for r187's two known gaps (plan row TJ, stage 1; `wf_00614409-3c0`, 0.27M, an Opus investigator; `wf_d1414e95-820`, 0.72M: two Sonnet reviews, one of them trying to break the eye order, an Opus fix of every finding, a Sonnet check). (1) r187's `MeshStandardMaterial` about 4 % darker: r187 takes the specular share off the direct diffuse and the scattered share off hemisphere and ambient light, and brightens a rough metal's highlight; compat puts r128's lines back in `lights_physical_pars_fragment` and r128's roughness floor (r187 only, a missing line counted in `COMPAT.swapMisses`). One sphere under every light kind: mean 3.5 levels apart before, 0.000 after; zoom, starter-data, hello and lbi now match r128 headless. (2) Dive's +0.7 ms: r187 draws each eye's whole list in turn, r128 each object for both eyes; `THREE.COMPAT.eyeOrder` `'object'` draws in r128's order (half the program and state changes: dive 34 to 17 `useProgram` a frame; the same pixels in dive, lbi, the tutorial and drawlab), default `'eye'` until the bench's probe `eyes` (SPEC 44.10) shows it saves time. The adversarial review found drawlab's right eye reading the wrong camera and a hook's render target dropping an eye: both fixed, every fallback now counted by reason (`COMPAT.eyeWhy`). r128 unchanged (`xrsame --exact` 8 keys, 0 differences). `test-compat --final` 100 of 100; the contract all kept on both copies (r187's two encoding names in the studio's r128 arms and vendored loaders accepted). Untested: both on a headset.
- **2026-12-15 23:27 UTC** Release **v367** on `dev` (pushed after gate 2's measurement): the studio's editing tags drawn right on r187 (plan row TJ, stage 1, the finding of headset runs part 81; `wf_aa11ede3-ff1`, 0.66M: an Opus builder, a Sonnet review, an Opus fix, a Sonnet check). The cause: r187 sizes a texture's room on the card once (`texStorage2D`), so the tags' canvas grown taller after it was sent (`atPlace`, `tools/studio/sets/looks.js`) was refused (GL 1281) and the old picture kept; the same in the headset's hover and own-size labels (`labelRedraw`) and a screen's bar (`scrBar`). Each is let go first (`dispose()`, r187 only). A new step in smoke `studio edit speed` reads each grown picture back from the GPU against its canvas: all four failed on r187 before, 6/0 on both copies after. r128 unchanged (`xrsame --exact` and `panelsame` for the studio: 0 differences). `tools/spec/contract.mjs` now takes a release whose shell number is older than `VERSION` (the shell unchanged since v366, as v306, v315 and v344 were). Untested: the tags on r187 in a headset (the studio look on q3x and q3u follows the push), the cost of sending the grown tags' picture again.
- **2026-12-15 23:06 UTC** The shared rooms with r187 beside r128 measured on q3x and q3u, written up as headset runs part 82 (plan row TJ, stage 1, step 6, no release, on v366; logbook post `2026-12-15-three-rooms-on-r187` sent). No finding: `together` 50/50 and 38/38 steps, `presenter` 59/59 and 54/54 (the same as part 69 on v363), 16/16 and 23/23 sync points, with q3x on r187 and q3u on r128 and the other way round; `rooms` on r187 33/33 and 37/37; no fallback, no page or THREE errors. One send failed first because the relay allows 4 bench rooms at once (not three.js) and was sent again. Studio together about 13.1 ms on r187 against 14.9 on r128 (single 10 s samples, noted). Untested: name signs, bodies and talk (not in any picture), worn comfort, controllers, sound; both headsets left on r128.
- **2026-12-15 23:05 UTC** The studio on r187 measured on q3x and q3u, written up as headset runs part 81 (plan row TJ, stage 1, step 5, v366; logbook post `2026-12-15-three-studio-on-r187` sent). Every edit step passes on both copies, frame times alike (edit segments within 0 to 0.3 ms), the data network flat at 8.33 ms, 0 repairs on r187, GL errors 0, the same studio build on both. Finding: the studio's editing tags are garbled on r187 on both Quest 3s (other words, stretched, the dark boxes missing, "Cloud - 1.6k" missing); headless did not catch it, and q3u's measurer wrongly reported no difference (the main conversation read its pictures). A fix is being built as v367, measured on both Quest 3s after gate 2. Untested: worn comfort, grips and arrows in a real hand, sound, the owner's own scenes; both headsets left on r128.
- **2026-12-15 21:45 UTC** Release **v366** on `dev`: three.js stage 1, step 5 (plan row TJ; `wf_0318f502-35b`, 1.82M
  with step 4: Opus builders for 5a and 5b, two Sonnet reviews, an Opus fix of every finding, a Sonnet check). The
  studio's 14 add-ons as r187's own in `tools/studio/vendor-r187/` (made by `tools/three/vendor.mjs addons`, two patches
  to r187's FBX loader: Z-up left to the studio's own guess, a rotation of 180 degrees or more keeps its end key), the
  studio built per copy (`stories/studio-core187.js`, `-convert187.js`, `-edit187.js`, chosen by revision, not in `SHELL`:
  cached on first fetch), the studio's own code on r187's calls (the exporter's `parseAsync`, KTX2's capture window, JPEG
  kept, `uv1`, `colorSpace`, lights, the board shader, `updateWorldMatrix` forced where the studio places by hand).
  `test-compat --final` 91 of 91: no temporary repair left. r128 unchanged (`xrsame --exact`, `panelsame`, `same.mjs`).
  Smoke: the studio blocks on both copies, the collab rounds `--studio`, `--studio-scenes`, `--datanet`, `--smallworld`,
  `--behave`, `--trackers` on both. Left: r187's `MeshStandardMaterial` about 4 % darker (compat's chunks, step 9),
  Dive +0.7 ms on r187 (gate 2). Next: `bench-5.md`.
- **2026-12-15 19:59 UTC** The stories' own code on r187's names measured on q3x and q3u, written up as headset runs part 80 (plan row TJ, stage 1, step 4, v365 package only; logbook post `2026-12-15-three-stories-on-r187` sent). The tutorial's nodes are as bright on r187 as on r128 (hexagon grey 5.62 / 5.61 on q3x, 7.43 on both on q3u), lbi runs on r187 with GL errors 0 and no `vColor` error and looks as r128, GL errors 0 in all eight stories on both headsets with no 4 % darkening seen, r128 unchanged (means within 0.15 ms). Dive is still +0.7 ms on r187 (GPU-bound, known, gate 2). Untested: worn comfort, controllers, sound, console text beyond the `errs` column, the stories not in the look plan (robots, pass, nmd, pet, cdk5 ... come whole in step 8).
- **2026-12-15 19:26 UTC** three.js stage 1, step 4 (the stories' own code on r187's names, plan row TJ) merged into
  `dev`, package only (no `VERSION`; `wf_0318f502-35b`: an Opus builder, two Sonnet reviews with nothing above low, an Opus
  fix, a Sonnet check). Update ranges in 10 stories, robots' copy in r187's order, `needsUpdate` on drawlab's and nmd's
  data textures, lbi's morph flags on r128 only and its `vColor` shader errors fixed on r187 (smoke `lbi` passes on r187
  now), the four story-own engine copies' lights times `COMPAT.LIGHT` (the tutorial's nodes as bright as on r128), drawlab's
  `boundingSphere` NaN and its swallowed errors (logged once); `needs` 365 for 15 stories. r128 unchanged (`same.mjs`,
  `xrsame --exact`, `panelsame`). Left: compat's old-order copy repair has no caller (step 5), r187's
  `MeshStandardMaterial` about 4 % darker (compat). Smoke after step 3's fixes (15:13): r128 14 of 14, r187 13 of 14 (lbi,
  now fixed), takes flaky once; collab rounds good on both.
