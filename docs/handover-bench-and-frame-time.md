# Handover: the shorter loop, the headset's frame, the studio's editing (v250 to v258)

Written 1 December 2026 at the end of two days' work on `dev`, for whoever picks it up next (a person or an agent). It
says what was built, what was measured on the owner's Quest 3, what was decided, what is still open and where each thing
is written down in full. Nothing here is on `main`: `main` is still at v135.

## In one paragraph

The headset bench got a shorter loop (v250): a package's uncommitted files tried on the headset without a deploy, A/B in
one job, budgets, replay of a note, a phone, browser traces and screen recordings through the adb helper, a test list in
the notebook. With it we found where a headset frame goes: about 1.9 ms of script even in an empty story, then a wait of
about 1.9 ms for the GPU process that is the browser's own. No story is bound by its object count, a newer three.js would
not help at a story's size, and multiview is not worth its cost. The one place that still misses frames is the studio's
editing, which improved over four rounds (v254 to v258) but is limited by its base frame.

## What was built

| Release | What | Where it is described |
| --- | --- | --- |
| v250 | The shorter loop: overlay (`--bench-overlay`), `ab`, `budget`, `replay`, `checks`, the phone, `trace`, `record`; the Quest 3's budget baseline | `tools/bench/SPEC.md` 21 to 31, `tools/bench/adb/README.md`, `tools/bench/budgets/` |
| v251 | The bench page asks again by itself after the relay restarts (every fetch has a deadline; a watchdog after 90 s, counted as `deaf`); the trace's name list and discovery of unlisted names; the v250 review's leftovers | `docs/agents/shell.md` ("The loop never goes deaf"), SPEC 27 and 31 |
| v252, v253 | A slightly cheaper headset frame: `shared.js`'s tick without garbage, the engine's pointer with kept arrays, hidden cards not ticked; `HOST.collab.prf()` times the tick's steps | `docs/agents/shared-rooms.md` ("The headset tick and its profile"), `docs/agents/stories.md` |
| (helper only) | The trace says CPU time beside wall time, what runs inside the largest name, and which calls the main thread blocks in and when in the frame; about 880 Chromium names | SPEC 27.2 to 27.4, 31.4 |
| (experiment) | `bench/exp/multiview/`: one scene on three.js r128, r187 and r187 with multiview, measured on the Quest (deleted on 7 December 2026) | `docs/history/multiview-2026-12.md` |
| v254 to v258 | The studio's editing: no shader compiled on a hover or selection change, labels kept on a fixed texture, text widths and wraps remembered, only the pane sent on a selection; the pane in two parts tried (v256) and taken out (v258) | `docs/agents/studio.md`, "Frame time while editing" |

## What the Quest 3 showed (the numbers to trust)

All on the owner's Quest 3 (Quest Browser 157, immersive AR, 120 Hz, 8.33 ms a frame), id `qt3r5nuh`.

- **A frame's script, near-empty story (hello): about 1.9 ms.** three.js drawing 17 objects in two eyes 0.89 ms (about
  50 microseconds an object; an empty scene 0.09), the engine's own work about 0.5, `shared.js`'s tick 0.24 to 0.31
  (thirty small steps, none above 0.06), the rest 0.3. Line-by-line cutting is exhausted: v252 moved 1.91 to 2.05 ms
  down to 1.89. (`docs/agents/stories.md`, "Frame time in a headset", the paragraph of 1 December.)
- **After the script the main thread waits.** About 1.5 ms a frame for the GPU process's fence (`GetGpuFenceHandle`) and
  0.4 ms at submit, with almost no CPU: `OnFrame`'s "cost" was this wait. About 1.5 ms of it is there whatever is drawn;
  the rest grows by about 1.5 microseconds a draw. The main thread uses about 3.4 ms of CPU a frame and is done after
  about 5 ms. What script saves is spent waiting: the thread is free no sooner. (SPEC 31.4.)
- **No story is bound by its object count.** The most any chapter draws is 34 calls an eye (the tour's chapter 8); script
  is 0.85 to 2.51 ms a frame; every measured stretch holds 120 Hz. The slow chapters found on 30 November were fill, not
  objects, and are fixed. (`docs/agents/stories.md`.)
- **three.js.** At a story's size r128 and r187 cost the same script (0.87 and 0.86 ms); with 200 more objects r187's
  ordinary renderer needs about 40 % less an object. Multiview exists only in r187's `WebGPURenderer`, which cannot run
  `ShaderMaterial` or `onBeforeCompile` (24 and 4 files here); it engaged on the Quest and halved the draws, but its
  script was no better and the GPU's load did not change. **Decided: no multiview, no upgrade for speed; r128 stays
  until a story is bound by hundreds of objects or needs a newer feature.** (`docs/history.md`, "Texture size, compressed
  textures and three.js r128"; `docs/history/multiview-2026-12.md` has the table.)
- **The studio's editing (bliss-xp).** v241: 88 to 92 frames a second while editing. Now nearly 120, with frames missed
  when the hover or the selection changes. Missed in 10 s, fixed view, v253 then v258 (twice): one item selected 25, then
  13 and 5; an item selected each second about 52, then 37 and 27; the ray sweeping items 60, then 37 and 18; viewing 0.
  The limit is the base: idle editing keeps the main thread busy 7.2 ms a frame (p95 8.6), so a pane paint of about 6 ms
  or a label upload of 0.5 ms each still costs frames. (`docs/agents/studio.md`, "What four rounds on the Quest showed",
  with five rules.)

## Lessons that changed how we work

They are in the docs where an agent will meet them; this is the list.

- **Measure on the headset, interleaved.** A change is compared A B B A in one job. The headset's own base drifted
  within a day (idle editing 3 missed in the afternoon, 28 in the evening, on code that had not changed for that
  stretch; script while only viewing 2.7 to 2.9 ms, then 3.1 to 3.5). A comparison across jobs proved nothing. The cause
  of the drift is not known (41 °C against 38 °C earlier, steady inside each run). A run after the headset has been off
  for a while would say whether it is heat or something that builds up in a long session.
- **A switch-off estimate is an upper bound.** Three estimates made by switching something off did not hold when built.
- **Do not split work across frames unless each part fits the slack.** The pane in two parts made two missed frames out
  of one.
- **A memo's key must be something the code holds.** Reading `ctx.font` back cost more than the measuring it saved.
- **Headless counts are for logic, not for timing.** Every timing here that mattered came from the device.
- **A script that wraps something on the page restores it, never deletes it.** An investigator's clean-up deleted the
  shell's frame hook on the session twice; the bench then could not place its fixed view ("no session frame came") until
  the page was reloaded (`bench.mjs send open --to adb --hs <id>`).

## How to use the loop (the short form)

`docs/agents/bench.md` ("The headset first", "The shorter loop") has the how-to and `CLAUDE.md` ("The headsets") the rules; `node tools/bench/bench.mjs` with no arguments
prints the commands.

- `status`: the headsets and helpers. Phase *off* means bench mode ended (it does after twelve hours):
  `send open --to adb --hs <id>` puts it on again. A reload onto a new release runs the automatic plan first (about 25
  minutes): queue behind it.
- A package change without a deploy: `overlay put <key> --build`, then `overlay clear`. A shell or studio change goes by
  a push to `dev`.
- A push to `dev` restarts the relay: wait until `status` shows the headset asking again before sending a job.
- `run studio-edit`: the studio's editing plan (about four minutes). `--any-fp` if the checkout is ahead of the site.
- A trace: `send measure sec=10 --need ar --trace`, or beside anything running `send trace sec=10 --to adb --hs <id>`.
  `bench.mjs ab` accepts `--trace` and traces nothing: hold the switch with `api.ab` in a script step and send the trace
  beside it.
- The adb helper runs on the owner's Windows computer. Any change under `tools/bench/adb/` needs the owner to pull and
  restart it. As of this page the owner's helper was last restarted before the final name-list additions (cosmetic).

## Open

**Waiting on the owner (with the headset on)**

1. A note called *replay test* in CDK5's explore mode with the snapshot on; then `bench.mjs replay <note>`. Replay has
   never run on the Quest.
2. The notebook's test list (Debug tab) with one line marked *Fail* and a voice note; then `bench.mjs checks`. Never run
   on the Quest.
3. A look at the studio's hover and selection labels: they have no mipmaps since v256 and may shimmer slightly
   (`LBLX.mip = true` in `tools/studio/engine/e8_xr.js` brings them back).
4. The phone on adb: `node tools/bench/adb/adb.mjs check --phone --browser com.chrome.beta`, then SPEC 30.2 step 9; and
   whether Chrome Beta is acceptable. Nothing of the phone has run on a real phone.
5. Settled: `bench/exp/multiview/` and its test were deleted on 7 December 2026 (the owner's word); the table is in
   `docs/history/multiview-2026-12.md`.
6. Optional: ffmpeg on the owner's PATH, so a screen recording also leaves a still.

**Before `main` moves** (nothing from v136 on is on `main`)

- The whole release run on the current `dev`: the smoke test, `relay/test.mjs`, `tools/collab.mjs` (at least `--menus`
  and `--quick`; `shared.js`'s tick changed in v252), `tools/bench/test.mjs` whole (four older failures in its main
  flow, SPEC 31.2), `tools/update.mjs`, `tools/live.mjs`, sound. Each builder ran only its own blocks.
- Known reds not chased: `tools/bench/adb/test.mjs` "zoomed in so far the button is out of view" (flaky); the studio
  smoke block's "a click in Walk view did not grab the mouse" (once, with two blocks running); smoke's Debug-tab height
  (1624 px measured against a 1500 px limit since the test list's row).

**Decided not to do, unless the owner says otherwise**

- The studio's editing beyond v258. What would change the count: the pane's paint and the label's upload off the main
  thread (an OffscreenCanvas in a worker), or about 1 ms off editing's base frame. Measured alone, the three base cuts
  tried (tags of moving objects less often, the editing lines merged, a cheaper pick) are each worth 0.1 ms or less.
- Merging or batching a story's objects: the heaviest chapter would save 0.3 to 0.9 ms and none misses frames.
- The `three.min.js` patch to draw eye by eye, and the upgrade to r187 (see above).

**Small things noticed and left**

- The bench's `js` figure leaves out `shared.js` and three.js's work before the frame (it reads about 0.5 ms low).
- A `Document-Policy: js-profiling` header on the test relay would let a script job sample every function on the page.
- The automatic plan measures only around chapter 1 of each story; script for later chapters and explore needs
  `bench.mjs whole <key>` (the runs of 30 November are no longer on the relay).
- The page went quiet once mid-job (30 November, 14:50, "no word from the headset"): the watchdog does not cover a
  running job. Not looked into.
- Two `overlay put` runs at once that share bytes can race (accepted, SPEC 31).
- Labels are not disposed at session end in the studio (as before v254; two small labels).
- The test place's relay runs with `--bench --bench-scripts --bench-overlay` (Coolify, `RELAY_ARGS`): never on `main`'s.

**Left on the cloud machine for a person to clear** (the session deletes nothing)

- Five builders' worktrees under `.claude/worktrees/` (git-ignored).
- Scratch files under the session's scratchpad and `/tmp/smoke-all-*`, `/tmp/bench-adb-*`.

## Where to read on

| Topic | File |
| --- | --- |
| The bench, the loop, the adb helper, what each trace showed | `tools/bench/SPEC.md` (21 to 31; 31.4 the Quest's traces), `tools/bench/adb/README.md` |
| Where a headset frame goes; no story bound by objects | `docs/agents/stories.md`, "Frame time in a headset" |
| The studio's editing, the four rounds, the rules | `docs/agents/studio.md`, "Frame time while editing" |
| The three.js decision | `docs/history.md`, "Texture size, compressed textures and three.js r128"; `docs/history/multiview-2026-12.md` |
| `shared.js`'s tick and its profile | `docs/agents/shared-rooms.md` |
| What each release brought and what is untested | `whatsnew/networks-v250.json` to `networks-v258.json` |
| The rules for an agent on this machine | `CLAUDE.md` |
