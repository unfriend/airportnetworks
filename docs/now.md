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

Written at 20:15 UTC on 14 December 2026, as the docs split was merged into `dev`; the `dev`, three.js, logbook,
in-flight, waiting and clean-up lines brought up to date on 16 December, about 20:40 UTC (v370, the flip, measured); the `dev` and in-flight lines on 17 December, about 06:30 UTC (v371). Before it: the end of
`docs/handover-2026-12-08-late.md`, whose last entry, 22:50 by its clock, is 19:25 UTC.

- **`dev`** is **networks-v371** (shell 371, `FORMAT` `networks-79`) since 17 December: the room's story lock (RL), the panels' plain backs (PB), a story's languages in the headset menu with no pass-only shell code (PL), a story's state version beside `FORMAT` (SF) and occlusion in the run logs with the bench's sleep step (OL); not yet measured on a headset. Before it, v370 (16 December): **the flip**, three.js r187 the default for every device on `dev` (`three.min.js`), r128 a developer-mode device's choice (`three-r128.min.js`, the Debug tab's three.js row; never on the main site) until step 11, on the owner's word; measured on q3x that evening (headset runs part 87). Before it, v369: on r187 every shader is built at load and the camera a story draws with keeps its own lens in a headset (the protein crowd as detailed as on r128); before it, v368: r187's standard
  material as bright as r128's and r128's order of the eyes on r187 behind a switch (`COMPAT.eyeOrder`, off) for the
  bench to judge; with it v367, the studio's editing tags drawn right on r187 (v366's headset look found them garbled on
  both Quest 3s). Before them, v366 (15 December, about
  21:45 UTC): three.js stage 1's step 5 (plan row TJ), the studio on both copies, with r187's own add-ons; compat has no
  temporary repairs left. Before it on the same day: v364 (steps 1 and 2: r187 beside r128 and the per-device switch in developer
  mode), v365 (step 3: the shell and engine on r187's calls) and step 4 (the stories' own code, package only). Until the flip
  (v370), every device without the switch kept r128 exactly as before (the identity proofs: 0 differences beyond the
  tools' own noise). Before them, v363 (presenter mode and stories switched off at the circles, plan rows PR and AC, 12 December).
- **`main`** is **networks-v362** since 11:47 UTC on 11 December (the owner: "i meant put the current dev on main"), the
  release the event ran on. It stays there until the owner says (14 December: "Leave main at v362 for now").
- **The event** (14 December, the main site, room FJV) is over. Two of about 22 event headsets sent a run log (headset runs
  part 70); the owner on its findings and on the near-eye measurement: they "are not important and can be thrown away,
  will run a session soon where we actually can do logs".
- **The headsets**: all four are the bench's since 14 December (the owner: "you can use all 4 headsets for benchs from
  now, will let you know when i need one"): **q3x** and **q3u** (Quest 3, q3u's page `qt3r5nuh`), **q2s** and **q2c**
  (Quest 2, not officially supported: noted, never fixed). Every job names its headset (`--hs`). q3x and q3u measured the WebGPU test page from 19:25 to
  19:47 UTC on 14 December (part 75); since 15 December they measure three.js stage 1.
- **The three.js move** (plan row TJ): the owner chose **two stages** on 14 December (onto r187 keeping ours with
  today's look, then r187's features one by one; r187's own look "maybe later"). **Stage 1 is done but for step 11**:
  steps 1 to 9 released as v364 to v369, the flip (step 10) as v370 and measured on q3x with q3u's own short run (headset
  runs parts 78 to 87). Step 11 (r128 and `three-r128.min.js` removed, one release later) waits for the owner's word.
  Stage 2 (r187's features one at a time, each with a switch and its own A/B) has a list in `docs/plan.md`, TJ, "Stage 2's
  list"; it starts on the owner's word.
- **The guard hook** (`.claude/hooks/guard.mjs`, plan row RP step 1) is in **log** mode (`.claude/hooks/guard-mode`). Its
  log, read at 18:33 UTC: one session, 431 commands, none flagged, workflow agents seen, no Agent-tool agent yet. The
  owner, 14 December (multiple choice): *Keep logging*; ask again once an Agent-tool agent has been seen in the log.
- **The logbook** has 16 December's three.js posts: `2026-12-16-three-every-story` (step 8),
  `2026-12-16-three-shaders-at-load` (v369), `2026-12-16-three-v369-measured`, `2026-12-16-three-flip` (v370) and
  `2026-12-16-three-flip-measured`.

**In flight**

- Nothing of three.js stage 1 is in flight: the flip is released and measured; step 11 waits for the owner.
- The post-event discussion's first run (`wf_3ed32371-c4b`): the big files split and the QR trial are merged into `dev`;
  the event kit's step 1 is merged too (plan row EK). The room lock (RL), the panel back (PB),
  occlusion's logging (OL), PL and SF are released as v371. Next: the vendor script and cross-checks (VL), the Mol* baker
  (MB), the qubits mode finder (QC), and the two independence steps left (IR, EC).
- The aging ovary's cold-open fix (plan row M5): merged into `dev` (`9b9f97e1`, package only) and measured (headset
  runs part 76): the worst frame on a first opening 36 to 59 ms down to 22 to 25 ms, the 6 s run gone in 5 of 6 tries.
  Left, later: the early 45 to 76 ms frames at 1.8 to 3.6 s (cause not named) and the section's `stain()` and `noise3`
  garbage.

**Waiting for the owner**

- Occlusion (plan row OL): the logging is out (v371); the sleep job on q3x (`bench.mjs run occl-sleep`) next, and the owner checks it worn on r187 first ("i will check with r187 first and then we discuss
  again"); the fixes are discussed after.
- The three.js move (plan row TJ): the owner's worn check of the flip on q3u (`docs/spec/worn.md`: comfort, the Debug
  tab's three.js row, the studio offline, sound), then r128's removal (step 11) one release later, on the owner's word;
  stage 2's start. The owner's answers of 16 December (about 10:30 UTC): dive's extra missed frames on q3x, *Flip and
  list it* (listed for stage 2); mid-story shaders, *Flip if frame time passes* (after v369, no story builds more after its open on r187 than on r128).
- The Draw lab's hidden balls (plan row HB): the owner's look and verdict in the scene (cuts a, b1, a+b1, b2, c);
  whether the seven new Experiments cards go into *Take all stories*, the performance run and `bench.mjs whole all`.
- Row RP's checks 4 to 8 and `proofs.mjs` (later). The guard hook's enforce mode is asked again once an Agent-tool
  agent has been seen in its log.
- `main` (stays at v362).

**Left to clean up** (nothing is deleted without the owner's word): the worktrees under `.claude/worktrees/`: `wgpu`,
`docs-split`, `spec-test`, `ovary-typed`, `probes`, `three` (branch `three-s1`), `three-fix`, `three-stories`,
`three-studio` and `three-tags`, every branch merged into `dev` and every worktree clean on 16 December, so a
`git worktree remove` of each, then `git branch -d`, may go through; the untracked `out-r1-m.txt` and `out-r1-v.txt` in
the checkout (not a session's); the r187 trial's throwaway copy in the scratchpad (`git worktree prune` clears its entry
when the machine goes).

## Steps

One line a step, newest first, times in UTC (the commit that wrote each step down; the late handover's own clock on
14 December ran up to 2.5 hours ahead after 15:00). Older than 24 hours: `docs/history/steps-<YYYY-MM>.md`; before
14 December, 14:45: `docs/handover-2026-12-08-late.md`, "Done since 21:35, as it happened".

- **2026-12-17 06:30 UTC** Release **v371** on `dev` (`FORMAT` networks-79): the merges of `occl-log`, `panel-back`, `story-lang` and `rl-sf` in that order, each after its Opus builder, Sonnet review and Opus fix round; generated files settled by their builds, the detail files' tables by `toc.mjs`. Checks: smoke `occlusion`, `panel back`, `sharp text`, `headset settings`, `update the room` ok; collab `--circles` and `--storyv` ok; `relay/test.mjs --logs` 47 ok; the contract all kept; every `--check` current. Headset measurements next: the panel back on q3x, the occlusion sleep job on q3x, a whole run of pass.
- **2026-12-17 06:30 UTC** The room's story lock released in v371 (plan row RL, done, left the plan): the room key `storylock`, *Everything*, *Panels only*, *Scenes only*, above each circle's own lock, in the menu's Circles tab and the Shared dialog (`docs/agents/shared-rooms.md`, "Two locks"). The presenter is held by it too (the fix round's open question, for the owner if he wants the presenter exempt).
- **2026-12-17 06:30 UTC** A story's state version released in v371 (plan row SF, done, left the plan): the room compares each story's `COLLAB_V` itself; `FORMAT` moves only for the room's keys, the studio's records and stories with no `COLLAB_V`; an older copy sends nothing and asks, a newer one takes the station over (`shared-rooms.md`, "A story's state version"; `docs/history.md`, networks-79).
- **2026-12-17 06:30 UTC** The panels' plain backs released in v371 (plan row PB, done, left the plan): a plain back with the story's name behind every story panel and the studio's, drawn only from behind, sent at the first headset frame (`docs/agents/shell.md`, "Panels per story"). To measure on q3x.
- **2026-12-17 06:30 UTC** No story-only code in the shell released in v371 (plan row PL, done, left the plan): any story states its languages (`langs()`), the headset menu shows a button each; the settings page's sound line names no story; proteins and spatial draw their keyboards with the shared part (`shell.md`, "The story's languages in the headset's menu").
- **2026-12-17 06:30 UTC** Occlusion's logging released in v371 (plan row OL stays: the sleep job on q3x and the owner's worn check on r187 next): occlusion's events and the depth's age in the run logs (`notes.mjs occl`), the setting's note on what is never hidden, W5 corrected, the bench's `sleep` step and plan `occl-sleep` (`tools/bench/SPEC.md` 45; the relay first, then the helper on the owner's laptop).
- **2026-12-17 04:34 UTC** The event kit takes its files from `main`, not `dev` (plan row EK; the owner, 17 December: "The main branch"; one Opus builder, one Sonnet review with five low findings, one Opus fix): the launchers, `kit.mjs` and the shortcut take `main`, pinned to one commit a run; a kit change is tried with the dev trial lines (SPEC 42.15, the runbook's "Where the kit comes from"). `main` (v362) does not hold the kit yet: the line says so until the owner moves `main`. PowerShell read, not run; tools only, no release.
- **2026-12-16 23:22 UTC** The event kit, step 1, merged into `dev` (plan row EK; one Opus builder, one Sonnet review with two medium findings, one Opus fix): `tools/bench/adb/kit/` (`event-kit.sh` for macOS and Linux, `event-kit.ps1` and `.cmd` for Windows, `kit.mjs`, `manifest.txt`), the console's `--open-browser`, Start a room, End of day and the passwords line (SPEC 42.15; `docs/event-runbook.md`, "The launcher"). Run for real on Linux only; macOS, Windows and headsets untested. Tools only, no release.
- **2026-12-16 23:20 UTC** The big files split merged into `dev` (the owner's review, "Break up the big files"; done, so plan row BF left the plan): `shared.js` (18 parts, `tools/shell/shared/`), `index.html` (10, `tools/shell/index/`) and `tools/smoke.mjs` (29, `tools/smoke/`) are built from parts by `node tools/paste.mjs` (`--check`, `--adopt`, `--where`), byte for byte the files they were (sha256 unchanged), so no release; `release.mjs` stamps into the parts; `rules.mjs` warns on a built file edited by hand; CLAUDE.md and AGENTS.md say so (`docs/agents/releases.md`, "Built files"). One Opus builder, one Sonnet review (two low findings), one Opus fix.
- **2026-12-16 23:20 UTC** The QR trial on q3u merged (plan row QR; headset runs part 88, about 22:02 to 22:13 UTC, AR, unworn): `BarcodeDetector` has no QR service on Quest Browser 158; jsQR in a Worker at 640 px takes 38 ms from capture to answer and about 0.2 ms a frame at 5 reads a second; capture times on the XR clock; no lens or pose data. The owner's range test with the print page is next.
- **2026-12-16 22:45 UTC** Where the stories and the shell stand on independence, mapped for the owner (`wf_5e4a6022-af7`, 4 agents, 0.6M tokens, read only): the shared parts reach every story at its opening with no story rebuilt; left are the pass-only language buttons, the `FORMAT` rule for story state, unprotected part names, 32 bookkeeping files a shell change rewrites, and untested readers of shared sets. The owner chose all four small steps: plan rows IR, EC, PL and SF.
- **2026-12-16 21:58 UTC** The post-event discussion held with the owner (eight points; research `wf_1c492d5a-02b`, 16 agents, 2.2M tokens, read only): his answers are plan rows BF, EK, QR, RL, PB, OL, VL, MB and QC, and the bench stays exactly as it is (`docs/plan.md`, the standing answers). The first run started (BF, EK, QR).
- **2026-12-16 19:08 UTC** The flip (v370) measured on q3x with q3u's own short run, 16 December from about 18:38 to 19:05, written up as headset runs part 87 (plan row TJ, stage 1, step 10; logbook posts `2026-12-16-three-flip` and `2026-12-16-three-flip-measured` sent). Both Quest 3s came up on r187 with no switch set and every report reads rev 187, asked 187, 0 repairs, GL errors 0, no fallback; pictures match v365's r187 look (8 VR and 5 AR pairs). Airports and tutorial whole pass every mark against gate 2's r187 arm (missed frames a second +0.15 and +0.22, +0.34 and +0.33); dive chapter 7 +0.41 ms is the +0.8 already listed for stage 2. The switch back to r128 works; q3u's short run six of six done (23 stories, 8.33 to 8.48 ms), q3x's five of six (19 stories; part 4 failed on our own `three default` reload, not run again). Stage 1 is done but for step 11 (r128 removed), only on the owner's word. Untested: the Debug tab's three.js row and the studio offline, worn comfort and controllers; sound unheard; the Quest 2s not run; both headsets left on r187.
- **2026-12-16 17:43 UTC** Release **v370** on `dev`: **the flip** (plan row TJ, stage 1, step 10; the owner's answers of about 10:30: dive *Flip and list it*, the shaders *Flip if frame time passes*, met by v369's round, part 86). r187 is the default (`three.min.js` holds its bytes), r128 stays as `three-r128.min.js` for a developer-mode device (a stored `threeRev` `128` from before the flip now really loads r128; `bench.mjs three default` clears it); the studio's r187 parts are in `SHELL` (about 540 KB more offline); a page that meets an old cached `three.min.js` loads r187 as `three-r187.min.js`. Built by an Opus builder (`wf_ebaa9002-088`, 0.35M), reviewed (`wf_355e4088-ca1`, 0.61M: two Sonnet reviews, one adversarial over every stored choice, online and offline; an Opus fix; VERIFIED: the contract's r128 route ran r187 and is fixed). The whole smoke suite found four red blocks (`wf_3e3aa7a1-bba`, 0.43M): r187 set the eyes' foveation to 1 at a session's start before the story's 0.5 (compat now holds it, frame rate and auto quality green), two test fakes from r128's days (away idle, the upload counter), and the performance run's pin race (fixed, both copies; one timing race left in testing.md's known red table, perf run's cards the known headless flake). Proofs: both routes' pictures within noise (r128 chosen against r128 before, r187 by default against r187 chosen before), smoke 94 of 98 then the four fixed alone on both copies, collab's main run 36 of 38 rounds (Recenter in explore, the known timing red, and the arc's grip, green with `--all` alone on both copies), relay 1940, update from v368 with every stored choice, `test-compat --final` 111 of 111, the contract all kept on both. AGENTS.md's three.js lines brought up to date. Next: the flip measured on q3x (`bench-10.md`, q3x only for the token budget; q3u's own short run read as the second sample), then part 87. Untested: everything a headset shows on r187 by default, the Debug row in a headset, the studio offline in a headset, a shared room with one device on each copy.
- **2026-12-16 15:55 UTC** v369 measured on q3x and q3u, written up as headset runs part 86 (plan row TJ, stage 1, step 9; logbook post `2026-12-16-three-v369-measured` sent). Programs built after a story opens are on r187 now at most r128's in every story (0 in endo, starter-protein, zoom, tutorial, hello; nmd 0 against 1; no OVER); endo's 100 ms frame is gone (44.4 against 45.4 ms). starter-protein draws r128's crowd (chapter 3 11 draws, 383.4k triangles; uploads +0.2 %, was +11.6 %). All five stories pass step 8's marks and gate 2's H5 on q3x, q3u agrees; dive +0.79 missed frames a second on q3x (spread 0.64), the camera change did not move it, listed for stage 2 as the owner chose. Next: the flip (step 10, v370, built and under review). Untested: worn comfort; sound unheard; both headsets left on r128.
- **2026-12-16 13:56 UTC** Release **v369** on `dev`: step 9's reserve after step 8 (plan row TJ, stage 1; logbook post `2026-12-16-three-shaders-at-load` sent; `wf_963905d9-06e`, an Opus builder, 0.47M with the re-run; `wf_c30ba39a-330`, 0.58M: two Sonnet reviews, one of them trying to break it, an Opus fix of every finding, a Sonnet check, VERIFIED). Three r187 differences held in `three-compat.js` (r187 only): (1) r187 keys a program by whether its material is opaque, so the end of a fade linked a second one mid-story; `alphaToCoverage` now reads 0 when unset, never `false`, so the key never splits (endo 8, starter-protein 3, zoom 4, tutorial 3, hello 2 mid-story programs in the pretend headset, now 0; micro's and the tutorial's own as on r128); (2) an organ's placeholder geometry compiled before its model, keyed by r187 on position and normal: `compile` lends stand-ins and compiles a placeholder both ways; (3) r187's `xr.updateCamera` gave the story's camera the eye's projection, fov and zoom (r128 gave it only the pose): the protein crowd chose coarser balls (starter-protein 192.6k triangles in chapter 3 on q3x against 401.6k), so compat puts the camera's own lens back, and a lens a story sets stays after the session. Endo's 100 ms frame was its eight links in one frame. r128 unchanged (`xrsame --exact`, `same.mjs` within noise); `test-compat --final` 110 of 110; the contract all kept on both copies. Next: v369 on q3x and q3u (`bench-v369.md`: the budget on r187, an A B B A round of endo, starter-protein, dive, drawlab and crowds), while the flip (step 10, v370) is built beside it. Untested: all of it on a headset.
- **2026-12-16 10:30 UTC** Step 8's two re-runs and the owner's answers before the flip (plan row TJ, stage 1). An A B B A round of cellstress and drawlab on q3x (v368, 10:11 to 10:22) clears both: missed frames a second +0.75 (spread 0.5) and +0.2 (spread 1.2), GL errors 0, the pictures alike; step 8's single runs (+1.50, +1.60) were noise. The owner (multiple choice, about 10:30): dive's +0.93 on q3x, *Flip and list it*; r187's mid-story shaders, *Flip if frame time passes*. In flight: the fix for r187's mid-story shaders and starter-protein's counts (`wf_963905d9-06e`, Opus, worktree `three-fix`), then v369 on q3x, then the flip (step 10). Step 8 itself is headset runs part 85 (logbook post `2026-12-16-three-every-story` sent).
