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
line brought up to date at about 14:45 UTC on 15 December (release v365). Before it: the end of
`docs/handover-2026-12-08-late.md`, whose last entry, 22:50 by its clock, is 19:25 UTC.

- **`dev`** is **networks-v365** (shell 365, `FORMAT` `networks-78`, unchanged) since about 14:45 UTC on 15 December:
  three.js stage 1's step 3 (plan row TJ), the shell and the shared engine on r187's own calls. Before it, v364 (06:56
  UTC, steps 1 and 2): a second copy, `three-r187.min.js`, beside r128, `three-compat.js`, the three.js tools and the
  per-device switch in developer mode. Every device without the switch keeps r128 exactly as before (the identity proofs:
  0 differences beyond the tools' own noise). Before them, v363 (presenter mode and stories switched off at the circles,
  plan rows PR and AC, 12 December).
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

- three.js stage 1 (plan row TJ): steps 1 to 3 are released (v364, v365). Next: step 3's headset look on q3x and q3u
  (`r128` unchanged against v364, GL errors 0 on r187, crowds' balls and the tutorial's guide), then steps 4 (the
  stories' own code, package only) and 5 (the studio on both copies, v366) in two worktrees (`docs/plan.md`, TJ,
  "Stage 1, step by step").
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

- **2026-12-15 15:10 UTC** The shell and the shared engine on r187's own calls measured on q3x and q3u, written up as headset runs part 79 (plan row TJ, stage 1, step 3, v365; logbook post `2026-12-15-three-shell-on-r187` sent). Crowds' balls are drawn again, the tutorial's guide is drawn, GL 1281 and 1282 are gone (0 errors everywhere), repairs 8 -> 5; r128 unchanged. Dive is still +0.6 to 0.8 ms on r187 (GPU-bound, 98%); the tutorial's hexagons are a shade darker on r187 on q3x (step 4's lights). Untested: worn comfort, controllers, sound, foveation read-back on q3u.
One line a step, newest first, times in UTC (the commit that wrote each step down; the late handover's own clock on
14 December ran up to 2.5 hours ahead after 15:00). Older than 24 hours: `docs/history/steps-<YYYY-MM>.md`; before
14 December, 14:45: `docs/handover-2026-12-08-late.md`, "Done since 21:35, as it happened".

- **2026-12-15 14:45 UTC** Release **v365** on `dev`: three.js stage 1, step 3 (plan row TJ; `wf_890b01ad-e80`, 0.97M:
  an Opus builder, two Sonnet reviews with nothing high, an Opus fix of every finding and of the first look's findings, a
  Sonnet check). The shell and the shared engine use r187's calls (update ranges, `DataArrayTexture`, `colorspace_fragment`,
  `copyTextureToTexture` in r187's order, the pixel store through the renderer); compat's repairs for them are gone (5 left,
  steps 4 and 5). On r187: lit sets at r128's brightness, GL errors 0 in every story headless, crowds' balls drawn again
  (compat's empty draw range now binds the buffers), LABELD's far pages fixed, update ranges folded past 16. r128
  unchanged (`same.mjs --fixed`, `xrsame --exact`, `panelsame`). Open: the tutorial's guide on a headset (drawn
  headless), Dive's +0.7 ms (r187 draws each eye's list in turn: about twice the program changes). Smoke ran before the
  review fixes only. Next: the headset look (`bench-3.md`).
- **2026-12-15 07:40 UTC** First r187 look on q3x and q3u, written up as headset runs part 78 (plan row TJ, stage 1, step 2, v364; logbook post `2026-12-15-three-first-look` sent). Frame times match r128 in every story except Dive (+0.7 ms, 22 -> 54 missed on q3x, both headsets); Protein crowds draws no balls on r187 (GL error 1282, not expected) and the tutorial guide is missing (known). r187's own depth did not switch on mid session, and Sharp text is not answered (no devshot during a job); step 3 takes crowds, Dive, the shot and probe methods from it.
- **2026-12-15 06:56 UTC** Release **v364** on `dev`: three.js stage 1, steps 1 and 2 (plan row TJ; `wf_1530fb9c-4a7`,
  1.07M: two Opus builders, two Sonnet reviews with nothing high, an Opus fix of every finding, a Sonnet check). r187 sits
  beside r128 as `three-r187.min.js` with `three-compat.js`; developer mode switches one device at a time (a page's
  three.js line, the Debug tab's row); `128-fallback` then `128-failed` if r187 does not load; the records say which
  three.js ran. On r128 nothing changed beyond the tools' own noise (`same.mjs --fixed`, `xrsame`, `panelsame` against the
  tree before). On r187 the only known failures are the LBI tour's two shader errors and the label pages' empty-texture
  GL errors, both step 3's. Docs: `docs/agents/shell.md`, "Two copies of three.js"; `tools/bench/SPEC.md` 44;
  `tools/three/README.md`. Next: the first look on q3x and q3u, step 3 alongside.
- **2026-12-14 23:50 UTC** The container restarted during three.js stage 1's step 1 (plan row TJ, `wf_d639c108-dc9`): the
  builder's work survived uncommitted in the worktree `three` (the compat file, `test-compat` 81 of 81, the counts and the
  identity proofs done; cut in the smoke check). Picked up by `wf_1530fb9c-4a7`: a builder finishes step 1 from its notes,
  then step 2, the two reviews, the fix round and the check, as planned.
- **2026-12-14 23:32 UTC** The three.js move's probes measured on q3x and q3u (plan row TJ, slice 0, the probes' measurement) and written up as headset runs part 77: nothing r187 needs costs frame time; the classic layer and sharp-text quads work; r187's own depth sensing hides the test posts and cuts edges in hard steps, and stays off until a person judges it; r187 looks much darker (`docs/headset-runs.md`, part 77; `docs/plan.md`, TJ). Next: stage 1's steps.
- **2026-12-14 21:45 UTC** three.js stage 1's build plan written (plan row TJ, `wf_88310f90-cdf`, 0.80M, read only;
  an Opus planner, two Sonnet checks against the code, an Opus final): eleven steps through the flip, shell releases v364
  (the switch), v365 (shell and engine), v366 (the studio), v367 (the flip); about 16M tokens said, 32M likely, about 14
  hours of q3x bench time; `docs/plan.md`, TJ, "Stage 1, step by step". Steps 1 and 2 (the tools, the compat file and
  the switch) started at once (`wf_d639c108-dc9`, worktree `three`, branch `three-s1`); the probes' fix round runs.
- **2026-12-14 21:05 UTC** The owner's answers for the night (plan row TJ): r187 *All the way to the flip* on `dev`,
  no token cap ("just go, the change is needed anyway"), the room plans with one r187 and one r128 headset before gate 2,
  blockers worked around and listed; the stage-1 build plan is being written (`wf_88310f90-cdf`), the probes built
  (`wf_e412c2d7-548`) (`docs/plan.md`, TJ, "The owner's answers before a night's sleep").
- **2026-12-14 21:00 UTC** The aging ovary's A/B measured on q3x and q3u at once (plan row M5, headset runs part 76): three
  true cold opens a side, the worst frame 36 to 59 ms down to 22 to 25 ms, missed refreshes 43 to 55 down to 28 to 37, the
  6 s run (74 to 105 ms before) gone in 5 of 6 tries and 70 ms in the sixth; the early 45 to 76 ms frames at 1.8 to 3.6 s
  and the heap (101 to 125 MB) unchanged; the stain's garbage is the next target.
- **2026-12-14 20:45 UTC** three.js stage 1, the spec test merged into `dev` (plan row TJ, `wf_5d9dda05-40b`, 1.01M; two
  reviews, 37 findings, all fixed): `node tools/spec/contract.mjs`, green on networks-v363 (r128) in about 7 s; with r187
  swapped in (`--three`) it names `DataTexture2DArray`, `LinearEncoding`, `LuminanceFormat`, `sRGBEncoding`,
  `renderer.outputEncoding`, `renderer.state.bindXRFramebuffer` and two page errors in hello; the keep list (44 rows) and
  the worn list (W1 to W10); `AGENTS.md` and `docs/agents/testing.md` name it. Push held while the ovary's A/B measures.
- **2026-12-14 20:35 UTC** The aging ovary's fix merged into `dev` and pushed (package only, plan row M5), after the A/B's
  before side on q3x and q3u (three true cold opens each, all six with the long main-thread run: q3x 84, 74 and 88 ms,
  q3u 106, 89 and 104 ms frames about 6.5 to 9.6 s after the open); the after side next.
- **2026-12-14 20:15 UTC** The docs and rules split merged into `dev` (plan row RP), with the owner's answers (multiple
  choice): *45 KB is fine, merge it* (`tools/docs/rules.mjs` warns from 46 KB) and the guard hook *Keep logging*. From
  now on the state goes here, the plan into `docs/plan.md`, the headset runs into `docs/headset-runs.md`.
- **2026-12-14 20:10 UTC** The aging ovary's fix built, reviewed and fixed (plan row M5, `wf_f2c1da06-3ea`, 0.44M; branch
  `ovary-typed`, `d570727f`): fixed typed blocks instead of the briefed doubling arrays (whose copies made a 17 MB slice
  of their own), every attribute the same to the bit; its headset A/B next.
- **2026-12-14 20:05 UTC** The WebGPU test page measured on q3x and q3u at once (`wf_32b897be-c83`, 0.46M; headset runs
  part 75, `bench/exp/multiview/README.md`, "What the Quest 3 said (14 December 2026)"): real WebGPU runs in AR on both
  Quest 3s but draws a frame dearer than r187's `WebGLRenderer` (at 200 cubes 4 to 5 % fewer frames, 25 to 70 missed in
  20 s against 1 to 5, GPU busy 10 to 14 points higher); the choice of the `WebGLRenderer` stands (`docs/plan.md`, TJ).
- **2026-12-14 19:31 UTC** The rules split's review fixes and `dev`'s evening carried over (plan row RP): every
  finding of the two reviews fixed or answered, `dev` merged into `docs-split` (no conflict), this page's top rewritten,
  the evening's steps below, rows TJ and M5 and the TJ section in `docs/plan.md`, headset runs part 74 moved word for word
  into `docs/headset-runs.md`, the bench's reload line corrected (`docs/agents/bench.md`); merge into `dev` next.
- **2026-12-14 19:25 UTC** Resumed after the owner's token window ("token limit reset, go on"): the docs split's fix round
  and the spec test (`wf_5d9dda05-40b`); started: the WebGPU test page measured on q3x and q3u (`wf_32b897be-c83`, 17 rows
  each; pushes held while it runs) and the ovary's fix (`wf_f2c1da06-3ea`, worktree `ovary-typed`; its A/B after the
  WebGPU measurement) (late handover, 22:50 entry).
- **2026-12-14 18:33 UTC** The ovary's cold-open stall traced on q3x and q3u (`wf_88afd3f5-8e3`, 0.68M; headset runs part
  74, `docs/headset-runs.md`; row M5): only the first opening on a page stalls, about 6.1 s in, most likely the section
  set's slice-built objects; the smallest fix is typed builder storage in `look.js`; the bench's `reload` keeps the place,
  so a cold open needs `open tutorial` first. Pushed with it: the WebGPU test page and the evening's plan notes.
- **2026-12-14 18:33 UTC** The owner: "we be running into the 5 hour token limit soon, so do not start new token intense
  work in the next 50 minutes if possible": the spec test and the docs split stopped (the split after its two reviews);
  the guard log read: one session, 431 commands, none flagged, no Agent-tool agent yet, stay in log mode (late handover,
  21:45 entry).
- **2026-12-14 18:25 UTC** The rules split, step 6 (plan row RP): `tools/docs/rules.mjs`, a warning for each break of
  the rules a script can check (size, tables of contents, the detail table, dated pages, stale steps, missing files, the
  never-list against the guard hook, undated quotes), its test `tools/docs/test-rules.mjs` (47 of 47); on the tree one
  warning, the size (44.3 KB against 35), for the owner to decide; branch `docs-split`.
- **2026-12-14 18:22 UTC** three.js stage 1 started (the owner: *Start with the spec test now, probes after the
  measurements*): `wf_5d9dda05-40b` builds the spec test in worktree `spec-test` (`tools/spec/contract.mjs`,
  `docs/spec/keep.md`, `docs/spec/worn.md`, `docs/spec/README.md`) (`docs/plan.md`, TJ, "Stage 1 started").
- **2026-12-14 18:20 UTC** The rules split, step 5 (plan row RP): `AGENTS.md`'s rule sections to the rules (31.2 KB;
  with `CLAUDE.md` 45.2 KB), the release how-to and the built-files table in `docs/agents/releases.md`, the test how-to in
  `docs/agents/testing.md`, the old paragraphs word for word in `docs/history.md`; branch `docs-split`.
- **2026-12-14 18:20 UTC** The three.js order chosen: two stages, onto r187 keeping ours with today's look, then r187's
  features one by one; r187's own look "maybe later" (`docs/plan.md`, TJ, "The owner's questions after the pause and
  the answers").
- **2026-12-14 18:15 UTC** The rules split, steps 3 and 4 (plan row RP): `AGENTS.md`'s map a line a part (the old map in
  `docs/history/agents-map-2026-12.md`), `CLAUDE.md` to its core, the bench's how-to in `docs/agents/bench.md`, the git and
  logbook steps in `docs/agents/releases.md`, the owner's words in `docs/history.md`; branch `docs-split`.
- **2026-12-14 18:06 UTC** The paperwork split (plan row RP, step 2): one running record (this page), one plan
  (`docs/plan.md`), one headset-runs page (`docs/headset-runs.md`, next part 74), `tools/docs/now.mjs` and its test, the
  dated pages frozen with a line under their titles; branch `docs-split`.
- **2026-12-14 18:04 UTC** The WebGPU test page built (`wf_9a099b46-b8b`, 0.95M; review with 14 findings, fix round,
  check all PASS) and merged into `dev` locally (`f76df01f`): `bench/exp/multiview/` with `r=webgpu`, `ts=1`, `id=`
  (late handover, 20:40 entry).
- **2026-12-14 17:51 UTC** The owner paused the three.js move to rethink it (row TJ, nothing built); picked up: the docs
  and rules split with the guard hook's log (row RP) and the ovary stall trace (row M5); `main` stays at v362; the near-eye
  measurement and the event logs' findings thrown away (late handover, 20:15 entry).
- **2026-12-14 17:44 UTC** The owner's answers on the three.js move: the spec as a test, the move in place with the
  session behind one seam, r187's projection layer with Sharp text on top, our occlusion plus one probe of r187's, start
  *Wait* (`docs/plan.md`, TJ, "The plan after the owner's answers").
- **2026-12-14 17:37 UTC** Write the shell again on r187, or not, worked out (`wf_78326d83-7e9`, 1.81M, read only): a spec
  as a test, no full rewrite; Sharp text upstream looked up (17:31: no pull request by phfr; quad layers only in r187's
  WebGPU renderer) (`docs/plan.md`, TJ).
- **2026-12-14 17:25 UTC** r187 with its own features worked out (`wf_d5991bb7-7d9`, 1.01M, read only; `docs/plan.md`,
  TJ, "r187 with its own features").
- **2026-12-14 17:01 UTC** Gate 1 answered: go on to gate 2 after the detail, *Keep one pass*, slice 0 *Probes only*,
  compare r187 with its own features, discuss in full before starting (`docs/plan.md`, TJ, "The owner's decisions").
- **2026-12-14 16:48 UTC** The r187 headless trial and the inventory done (`wf_7fc771ae-1af`, 0.63M): 16 stories threw on
  bare r187, all repaired by a throwaway shim (`docs/plan.md`, TJ, "The trial and the inventory").
- **2026-12-14 16:10 UTC** CLAUDE.md: our needed measurements hold pushes while they run, the headsets' routine runs
  never do (the owner's correction of the same minute; commits 12b60546, fa15c076, 0fcf57e3).
- **2026-12-14 16:05 UTC** The near-eye measurement (`wf_6c36713e-e2e`) stopped after its plan writer (the owner:
  "measurements are not that important now, we need to redo them anyway if we move three versions i guess, so lets make
  sure nothing blocks this").
- **2026-12-14 16:01 UTC** Nothing vanishes near the eye in any story: `near-hides-a` (dive, One thread, the LBI tour) and
  `near-hides-b` (topology, the tutorial's guide, nmd, pass, endo; `wf_24fed35d-721`, 0.59M) merged, packages only; the
  rule in AGENTS.md, `docs/agents/stories.md` and `docs/history.md` (15016535).
- **2026-12-14 15:48 UTC** Why not three.js's WebGPU renderer, answered (`wf_9ed5942e-928`, 0.66M; headset runs part 73:
  Quest Browser 158 offers WebGPU in WebXR on Quest 3 and Quest 2); the owner: r187's WebGL renderer for the move, and a
  WebGPU test page now (`wf_9a099b46-b8b`, building).
- **2026-12-14 15:36 UTC** cdk5 checked with the head inside its small network on q3x and q3u (`wf_6dcc6efa-4dc`, 0.43M;
  headset runs part 72: drawn and whole, 8.33 to 8.36 ms); the three.js plan's first answers (the trial, r187's own look).
- **2026-12-14 15:27 UTC** The three.js move planned (`wf_3f113a11-499`, 2.13M, read only; `docs/plan.md`, TJ).
- **2026-12-14 15:23 UTC** The brain kinase story's near-eye fix merged and pushed (`cdk5-near`, `wf_327b8f7e-d3e`, 1.07M;
  the note 20261211-113952-hzp4 marked done); measured before and after on q3x and q3u, no cost (headset runs part 71).
- **2026-12-14 14:57 UTC** The owner's *Take out the hides* for eight more stories ("the gentle dims and size caps that hide
  nothing stay"); building in `wf_082c141e-0d4` (late handover, 15:20 entry).
- **2026-12-14 14:45 UTC** The event over; its run logs read (`wf_cf693083-136`, 0.79M; headset runs part 70); all four
  headsets back on the bench (late handover, 14:45 entry).
