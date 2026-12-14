# Handover, 8 and 9 December 2026, night: `dev` at networks-v352 (proteins as a standard), every branch merged, the S2 headset run and the md-file check running
#### Frozen as of 14 December 2026 (plan row RP): nothing more is written here; where things stand is `docs/now.md`, the plan `docs/plan.md`.
Rewritten at about 23:45 UTC on 8 December 2026, at the owner's word ("make sure to write the plan and each completed step
into the md files and the dev logbook just in case we run out of tokens here"). The first version, at 21:35, was written
when the owner warned of the five-hour usage limit; its state (v337, wave 2c) is in git history. The running order is still
`docs/plan-2026-12-08.md`; this page says where each row stands and how to pick up what is in flight. Each step that
finishes is written here, in the plan and in the logbook as it is done. The earlier pages are
`docs/handover-2026-12-08.md` (v326), `docs/handover-2026-12-07.md`, `docs/handover-2026-12-06.md` and
`docs/handover-2026-12-03.md`.

"Where things stand" and "Next, in order" were rewritten at 05:10 on 9 December and brought to v352 at 09:20 the same
morning; the log at the end is kept as it happened.

## Where things stand

- `dev` is **networks-v352** (`FORMAT` `networks-75`, shell 352) since 09:16 on 9 December (v351 at 08:24, v350 at 07:05, v349 at 05:04, v348 at 03:52, v347 at 03:49, v346 at 02:54, v345 at 01:21); `main` stays at **v331** for the event on 14 December until the
  owner says. Everything committed on `dev` is pushed.
- This evening's releases:
  - v335: the data network's look, several headsets over adb, `//#extend`.
  - v336: prefab pictures, prefabs between relays, the morning's small faults (M1) and the Logbook link (M3).
  - v337: the shared network viewer's first step (V1: `NETVS` and `NETV`, floor 337, the studio its only user) and linked
    prefab copies (P5, FORMAT 74).
  - v338: the standard story and explore mode as shared parts (F3: `@story-std`, `@story-end`, `@explore-std`, one list of
    sets in `build.mjs`, `PART_FLOOR` 338; airports moved onto them, its panels and headset values unchanged).
  - v339: the viewer used with editing off (V2: anyone moves a data network and changes its view, a shared node card, a
    card of your own on `HOST.menuPage`, FORMAT 75, floor 339 for `NETVS` and `NETV`).
  - v340: automatic quality steps down only for a heavy scene, not for one hitch (AQ).
  - v341: each control described once in `XDEF` (F4, `PART_FLOOR` 341; the brief said 340).
  - v342: several bench headsets in one bench room, `run together` (L4, SPEC 37).
  - v343: the circle move takes screens, link cards and data networks (SM); the viewer tells the studio of every move,
    the top look explained, not yet measured (V1b).
  - v344: narration as data in both templates (F6).
- Tools: `tools/logbook/chart.mjs` draws frame-time charts for the logbook from bench jobs, one command each, no tokens
  (`steps`, `gpu`, `whole`; README "Charts"; its test `tools/logbook/test-chart.mjs` is in `test-own`).
- Headset runs written up in `docs/headset-runs-2026-12-08.md`:
  - Part 28: V1 on q3x against v336. Every ordinary row holds, but *look at the top* costs 13.5 ms against 10.74 (row V1b).
  - Part 29: q3x at the users' defaults. It stepped down to 72 Hz on single hitches at 30 to 42 % GPU (row AQ).
  - Part 30: airports played whole on v338, 8.41 ms. F3 costs nothing; chapter 2's 32 ms hitch is still there (row M2b).
  - Part 31: V2 on q3x. It costs nothing a frame, and moving the card redraws nothing; the top look is still V1's.
- The night's releases: v345 (several headsets in one room fixed, L4), v346 (the fixed view fixes the studio's floor,
  V1c), v347 (network stories with real spheres, V3), v348 (Sharp text no longer waits for the GPU process, M2b), v349 (the
  network starter after its second trial, F8). Headset runs: parts 32 to 48 of `docs/headset-runs-2026-12-08.md`: 43 the
  studio's editing in a room split (ST1), 44 the meme set near a node at two heights (V1c), 45 the ovary's long explore
  frame traced (M2b), 46 Network theory on v350 (T1), 47 the cell starter on q3x (S1), 48 four headsets in one bench room (L4).
- The morning's releases, each a framework only (no existing story moved): v350 translations as data (plan row T1: a
  story's words by key and language), v351 the cell as a standard (S1), v352 proteins as a standard (S2).
- The logbook has every post up to the v352 post (197) at 09:16 on 9 December (every release and measurement, with charts).
- The bench's headsets: **q3x** (Quest 3, page `zxtw6v8v`), **q2s** (`f0xb79lm`) and **q2c** (`1zilbetj`), the two
  Quest 2. **q3u** (`qt3r5nuh`) is the owner's. The owner first lent it for 6 to 8 hours from about 22:00 ("use the q3u
  headset for the next 6 to 8 hours, ill be back then"), until about 04:00 to 06:00 UTC on 9 December; that is superseded: at
  08:39 on 9 December the owner said "use it for now, i will let you know if i need it", so the bench may use it until the
  owner asks for it back. Its twelve
  hours of bench mode ran out at 22:25; it was put back with `bench.mjs send open --to adb --hs q3u` and asks again on
  v339. The Quest 2 is not officially supported: its results are noted, never fixed.

## If the usage limit cut the night (01:20 on 9 December: the owner warned of the five-hour limit, reset about 02:55)

*History: all done, kept for the record.*

Five workflows were running. A cut kills the agent in flight; finished agents replay from cache. Resume each with
`Workflow({scriptPath: '<dir>/<script>', resumeFromRunId: '<run>'})`, `<dir>` being
`/root/.claude/projects/-home-user-airportnetworks/f2bc4067-ce46-51a3-928c-0346ab60f17c/workflows/scripts`. A resumed
builder starts its prompt again over the worktree as it was left: its uncommitted files are its own unfinished work (read
`git -C <worktree> status` and `diff` first; the builder's brief says to commit by explicit paths).

| work | run, script | worktree, branch | state at 01:19 | after it |
|---|---|---|---|---|
| the two faults of the first two-headset run (row L4) | `wf_cf3cb7c8-5be`, `fix-the-multi-headset-plan-after-its-first-real-run-...js` | `.claude/worktrees/fix-l4`, `fix-l4` | **done, merged, v345** | merge, release (`bench.js` is a shell module), `bench.mjs run together --hs q3x,q3u`, then on all four |
| the network story starter with real spheres (row V3) | `wf_44c4f2e7-031`, `network-story-starter-with-real-spheres-...js` | `.claude/worktrees/nv-v3`, `nv-v3` | **done, merged, v347** | review and fix round, merge (floor 346 renumbered to the release), release, its bench plan on q3x |
| the bench's fixed view fixes the studio's floor (row V1c) | `wf_25b93af3-e69`, `bench-fixed-view-fixes-studio-floor-...js` | `.claude/worktrees/bench-floor`, `bench-floor` | **done, merged, v346** | merge, release, the studio baselines again on q3x (`memes`, `datanet`, `memes-top`) |
| the single-frame hitches traced and fixed (row M2b) | `wf_ce562083-ed6`, `hitches-traced-and-fixed-...js` | `.claude/worktrees/m2b-hitches`, `m2b-hitches` | cut at 01:20, started again at 03:00 as run `wf_69333f51-5b7`; **done, merged, v348** | one A/B round on q3x (`sharp.read` 0 against 1) |
| Network theory's controls checked with aimed rays (row F4) | `wf_9c54cebc-336`, `airports-controls-aimed-check-...js` | none (changes no file; scratchpad `f4aim/`) | **done**: its job ran before the cut, written up as part 37 | parts 37 on: the verdict on the headset panel's slider |

The headset-runs write-up (parts 32 to 36) and the package check's fix are done and pushed. If the session itself is gone:
the worktrees and branches above live only on this machine (nothing but `dev` is pushed), and the scratchpad holds the
reports (`runs344/`, `m2b/`, `f4aim/`), the charts (`charts/`) and the logbook folder (`logbook339`; or pull it again).

## The owner's answers this evening (all in the plan)

- *Move them too*: *Move the scene to this circle* takes screens, link cards and data networks (row SM).
- Translations as data: "only do the framework parts and move airport, the others can follow later maybe, it should just
  be there for new stories" (row T1).
- Standards for new stories: the cell, proteins, the body and organs, a zoom across scales, data and sources. All
  *Framework only*: shared parts and a starter, with no existing story moved (rows S1 to S5).
- *Yes, one run on q3x* at the users' defaults (row M4, done as part 29).
- Charts for the logbook, "only if its cheap to create them ... some terminal tool or something so no tokens are wasted"
  (done: `chart.mjs`).
- The black rectangle on the Quest 2 Stories screen (19:31 on v335) is not there on v337 (logbook post of 21:12). Its
  cause was never found.

## In flight at 23:45 (the rows since then: the last section)

*History: all done, kept for the record.*

Two workflows of this session run in the background. Their scripts, with every brief, are in the session's folder
`/root/.claude/projects/-home-user-airportnetworks/<session>/workflows/scripts/`, as long as this machine lives. Each
build is one Opus builder, one Sonnet review and one Opus fix round given every finding. A builder never bumps
`VERSION`, runs `release.mjs` or pushes: the main conversation merges, releases and pushes, one release at a time.

1. **Wave 2d** (run `wf_af852f95-65e`, script
   `controls-narration-scene-move-and-multi-headset-rooms-wf_af852f95-65e.js`). It is based on `dev` at v338. Its briefs
   give `PART_FLOOR`s of F4 340, F6 341, L4 342 and SM 343; these are renumbered at the merge to the release each one
   actually gets. No row of the wave should bump `FORMAT`; if one must, it takes `networks-76` and says why.
   - **F4, each control described once in `XDEF`** (`num`, `toggle`, `param`, the `toggle` row kind; airports' route
     slider onto it). Branch `fw-ctl`; built, commit `effed70a`; in review and fix at 23:45.
   - **L4, rooms with several real headsets on the bench** (one job puts two or more bench headsets into one bench room;
     one acts, the others check; SPEC section 37). Branch `ev-multi`; two commits, the newest `9c68e208`; in review or
     fix at 23:45. Once merged, its `together` plan runs on q3x and q3u first, then on all four headsets.
   - **F6, narration as data in both templates**, proven end to end with a synthetic voice on a scratch copy. Branch
     `fw-nar`; the builder was writing at 23:45 (13 files changed, no commit yet).
   - **SM, *Move the scene to this circle* moves screens, link cards and data networks too.** Branch `st-move`; not begun
     at 23:45 (the worktree exists; at most three builders run at once on this machine's four cores).
2. **The automatic-quality fix, then the viewer's top look** (run `wf_4a0e666a-c40`, script
   `automatic-quality-hitches-and-viewer-top-look-wf_4a0e666a-c40.js`), based on `dev` at v339.
   - **AQ, automatic quality steps down only for a heavy scene, not for one hitch** (`index.html`, the block "Automatic
     quality (v145"; a shell release). Branch `fix-aq`; built, commit `3f8e5533`; in review and fix at 23:45. Once
     released, part 29's plan runs again on q3x: `node tools/bench/bench.mjs run <file> --hs q3x`, where the file is
     `/tmp/claude-0/s/480176727735/scratchpad/q3xdef/dev-defaults.json` on this machine, or else a copy of
     `bench/plans/dev.json` with its `with` set to {occl off, auto true, hz 90, fps false, fov auto} (part 29's job ids
     are in the headset-runs page). Part 27's runs on a Quest 2 the same way with `--hs q2s`.
   - **V1b, the viewer's top look and the lost touch** (*look at the top* at 13.5 ms since v337 against 10.74 on v336,
     GPU 98 %; the sweep's one-off warning *a move no mover touched: Group (w Memes)*). Branch `nv-v1b`; it starts after
     AQ. Once released, the meme plan runs again on q3x: step 136 against v336's 10.74 ms.
- Neither workflow's branches are on GitHub: pushing them as backups was refused by Auto mode without the owner's word. They
  live in this machine's worktrees only.
- **If the session stopped mid-wave**, note that a workflow cannot be resumed from another session.
  - Look at each worktree (`git -C .claude/worktrees/<b> log --oneline dev..` and `status`).
  - A finished builder's commit gets one Sonnet review and one Opus fix round (every finding), as before.
  - An unfinished build is finished by one Opus agent given the plan row and the brief from the script above. If the
    script is gone, use the plan row and this page.
  - Then merge into `dev`, one at a time. A conflict in a `docs/agents/*.md` contents table takes either side by script,
    then `node tools/docs/toc.mjs`. Rebuild `stories/studio.js` from the merged sources (`node tools/studio/build.mjs`)
    and pack `engine.js` (`node tools/engine/pack.mjs`). Set each `PART_FLOOR` in `tools/engine/story.mjs` to the release
    it ships in.
  - Then release: `sw.js` `VERSION`, `node tools/release.mjs`, `whatsnew.json` by hand, `node tools/docs/arch.mjs`,
    `docs/history.md`, the plan rows, `AGENTS.md`'s line, logbook posts, and a line on this page.
  - Logbook posts: `tools/logbook/README.md`, "Adding a day" (pull the folder from the relay into the scratchpad with
    `pull.mjs`, add posts at the top of `originals/data.json`, `check.mjs`, then `tools/studio/push.mjs <folder>
    https://stories.lab.lbi-netmed.com --as logbook --replace`, the password only as `COLLAB_TOKEN="$NOTES_TOKEN"` with
    `NODE_USE_ENV_PROXY=1`); a measurement post gets a chart from `tools/logbook/chart.mjs`. The posts live on the relay,
    not in the repository: pull first to see the newest.
  - L4 has no shared part, so its brief's floor 342 needs no `PART_FLOOR` at the merge.

## Next, in order (rewritten at 05:10 on 9 December, brought up to date at 09:47)

Done in the night (each in the log below and the plan): AQ (automatic quality steps down only for a heavy scene; v340, then
row AQ2 closed with no change), F4 (each control described once), L4 (several real headsets in one bench room; 16 of 16
on two real headsets, v345), F6 (narration as data in the templates), SM (*Move the scene to this circle* takes every kind of
item), V1b (the viewer's top look and the lost touch) and V1c (the bench's fixed view fixes the studio's floor; v346, the
baselines taken again: part 40), V3 (network stories with real spheres; v347, spheres measured:
part 41), M2b's shared cost (M2b: the single-frame hitches; v348, Sharp text's wait gone: part 39), F8 (the network starter's second trial; v349), the ovary's own garbage cut (a package
change; its long explore frame is not a collection, cause open).

1. Row T1 released as v350 at 07:05 (translations as data) and Network theory measured on q3x (part 46: the same frames).
   Row S1 (the cell as a standard) released as v351 at 08:24, done and measured on q3x (part 47: an overlay of a cell story from the starter).
   Row ST1 (the studio's editing cost in a room) finished at 05:18 with no code change (part 43): what is left of it is in the plan row, none of it small.
2. Row M2b, what is left: the panel's whole repaint in a text frame and `updateStoryDOM`'s page layout while a headset
   presents (the ovary's rare long explore frame was traced at 05:47, part 45: not caught, outside the story's script; one
   coincidence with the hand input left open).
3. (Done at 09:07: row L4 on all four headsets, 15 of 16 sync points, part 48.)
4. (Done at 05:47: the meme set's near node x4 rows are the scene's height, part 44.)
5. Rows S1 to S5: S1 done (v351), S2 done (v352) and measured on q3x (part 49). The pause of 09:52 was lifted at 10:50 (a new session): the next round is proposed in the plan ("The owner's word at 10:50 on 9 December": rows M5 the stalls' causes, LB links in batches, V5 a selected node's neighbours' links, HB hidden balls, AD adaptive detail, L5 fleet care, with S3 to S5) and waits for the owner's go.
6. Waiting on the owner: rows S3 to S5 (the body and its organs, zoom across scales, data and sources as standards), `main` (stays at v331 for the event on 14 December; "decide later"), the relay's `bliss-xp` (the owner's), the small open items of M2b and ST1 (the plan's rows).

Clean-up notes (nothing is deleted without the owner's word): the scratch worktree `.claude/worktrees/cellbench` (the cell
starter's run, part 47) is left, with its overlay cleared; so is `.claude/worktrees/protbench` (the protein starter's run,
part 49; `hello` replaced there, uncommitted; the original in the scratchpad's `s2m/hello-orig`), its overlay cleared at 09:43.

Before each release run the cheap checks: `node --check`, the builds' `--check`, `scan.mjs --check` and `release.mjs
--check`. The full suites run only before `main` moves.

## Done since 21:35, as it happened

- 21:54: v338 released (F3).
- 21:56: wave 2d started (F4, L4, F6, SM).
- 22:10 to 22:20: parts 28 to 30 written, and the logbook charts tool merged.
- 22:23: v339 released (V2).
- 22:24: the AQ and V1b workflow started.
- 22:47: part 31 written (V2 on q3x), the logbook's v339 posts with two charts, and q3u back in bench mode.
- 23:45, the branches: `fw-ctl` (F4) built, reviewed, fixed (`82c7c54e`); `ev-multi` (L4) the same (`b62591d6`; its SPEC
  section 37 is on the branch until merged); `st-move` (SM) the same (`187f2dd5`); `fix-aq` (AQ) the same (`71532b19`);
  `fw-nar` (F6) built and reviewed (`90b91b82`), its fix round running; `nv-v1b` (V1b) built and reviewed (`17f857d2`),
  its fix round running. Trust `git log --oneline dev..<branch>` and `git status` over this list: a later line may be
  missing if the session stopped.
- 23:50: **v340 released** (AQ, automatic quality: a hitch is not a slow scene; merge of `fix-aq`). Next: part 29's plan
  again on q3x.
- 23:53: the AQ and V1b workflow finished (V1b fixed). **v341 released** (F4, each control described once;
  its floor renumbered 340 to 341 at the merge). Next: L4, then SM with V1b, then F6 when its fix round is in; the AQ
  measurement on q3x after those releases, so no push cuts it.
- 23:56: **v342 released** (L4, several bench headsets in one room, `run together`, SPEC 37). Next: SM with V1b.
- 00:01 (9 December): wave 2d's workflow finished (F6 fixed too). **v343 released** (SM, the circle move takes every kind; V1b, the
  lost touch; the top look explained, its plan `bench/plans/memes-top.json`). Next: F6 as v344, then the headset runs:
  AQ (part 29's plan on q3x), F4 (airports), L4 (`run together --hs q3x,q3u`), V1b (`memes-top`).
- 00:14: **v344 released** (F6, narration as data in both templates). Wave 2d and V1b are all in; every worktree
  branch of the night is merged. One red result from the merge of F4 and F6: `tools/packages/test-check.mjs`'s browser
  part, `check.mjs --load` on its slider package (a template story with F4's slider and switch) times out at 180 s in
  the page (`page.waitForFunction`); each passed alone, every story's `main.js` is unchanged. A fix workflow takes it
  (branch `fix-f4f6`). Next: the headset runs, then wave 2e (V3).
- 00:18: headset jobs sent on v344 (read each with `node tools/bench/bench.mjs show <id>`):
  - L4 on q3x and q3u: group `g20261209-001753-2x5q` (members `20261209-001753-awou`, q3x acting, and `-gcq1`).
  - AQ on the Quest 2 q2s, the users' defaults plan: `20261209-001759-et2r`, `-001800-845t`, `-001801-7xz1` (a note only).
  - After the group: on q3x part 29's plan again (AQ), `whole airports` and F4's slider plan
    (`/tmp/claude-0/s/480176727735/scratchpad/f4/airports-f4.json`); on q3u `bench/plans/memes-top.json` (V1b); then
    `run together` on all four.
  - The fix workflow for the package check (run `wf_80f3107f-80f`, worktree `.claude/worktrees/fix-f4f6`) runs beside them.
- 00:19: L4's first real run (group `g20261209-001753-2x5q`, q3x and q3u): every sync point passed (joined, one story,
  seek, play, pause, explore; times within 0.2 s; frame time 8.33 to 8.36 ms together), but the studio move did not run
  (on a real headset in a bench room the studio panel shows no edit button; test pages get the full menu) and the device
  column showed q3x's idle 72 Hz. A fix workflow (run `wf_cf3cb7c8-5be`, branch `fix-l4`) takes both. Queued then:
  q3x `20261209-002023-w5e0`, `-002024-a3kt`, `-002025-rnut` (AQ, part 29's plan), `-002032-d2sq` (airports whole),
  `-002039-hrqr` (F4's slider plan); q3u `20261209-002027-rkml` (`memes-top`, V1b).
- 00:22: V1b's top look measured on q3u (`memes-top`, `20261209-002027-rkml`): the same 22 draws take 13.24 ms with the scene
  3.59 m under the head, 10.51 at 4.04 m (v336's height), 8.85 at q3u's own 4.24 m: the scene's height, not the viewer.
  New small row V1c (the bench's fixed view fixes the studio's floor too), after `fix-l4` (both near the bench's code).
  The push at 00:23 did not drop the running jobs on q3x and q2s.
- 00:23: wave 2e started: **V3, the starter for network stories with real spheres** (run `wf_44c4f2e7-031`, branch
  `nv-v3`, worktree `.claude/worktrees/nv-v3`, from `ebdf3373`; builder, review, fix round; its floor 346, renumbered at the
  merge). If the session stops: the brief is in the script (`network-story-starter-with-real-spheres-wf_44c4f2e7-031.js`)
  and the plan row V3.
- 00:31: the package check's fix merged (`fix-f4f6`, merge `78912067`; tools and docs only, no release). The red result was the
  test's own: it took `sw.js`'s `VERSION` (344) for the shell's release, which stayed 343 (v344 changed no shell file), so its
  slider package, needing 344, was refused in the page with only a warning and the wait ran out at 180 s. The tests now read
  `index.html`'s stamp through one helper (`tools/lib/shell.mjs`, checked against `version.json`); `check.mjs` warns of a
  `needs` above the shell's release and fails `--load` at once, before Chromium starts; the page's wait ends as soon as the
  shell refuses a story. test-check 99 of 99 with the browser, test-new 75 of 75. Run `wf_80f3107f-80f`, three agents, 0.46M tokens.
- 00:33: row V1c started: **the bench's fixed view fixes the studio's floor too** (run `wf_25b93af3-e69`, branch
  `bench-floor`, worktree `.claude/worktrees/bench-floor`, from `0a02ade2`; builder, review, fix round). In the fixed view a
  studio scene is to sit at the fixed view's own floor, 1.6 m under the head, on every headset; outside bench mode nothing
  changes. After it: a shell release, then the studio baselines again on q3x (`memes`, `datanet`, `memes-top`). The brief is
  in the script (`bench-fixed-view-fixes-studio-floor-wf_25b93af3-e69.js`).
- 00:52: the jobs sent on v344 all done (reports saved in the scratchpad's `runs344/`): q3x the users' defaults plan
  (`-w5e0`, `-a3kt`, `-rnut`) and airports whole (`-d2sq`); q2s the same defaults plan (`-et2r`, `-845t`, `-7xz1`). F4's
  slider plan (`-hrqr`) expired, not taken within 900 s behind the 199-step plan: sent again as `20261209-005222-rmns` on q3x.
  Next: headset-runs parts 32 on (L4's first run, V1b's heights, the defaults on q3x against part 29, q2s against part 27,
  airports whole against part 30 with the slider plan), with charts and logbook posts.
- 00:57: F4's slider plan done (`20261209-005222-rmns`): every step ok, 0 missed at 90 Hz; q3x's own stored settings are
  the app's defaults (90 Hz, automatic quality on, occlusion depth) and this plan borrows none, so its rows are a check
  that the controls work, not a baseline. Charts drawn (scratchpad `charts/`: `aq-q3x-v337-v344-p1/p2`,
  `aq-q2s-v336-v344-p1`, `aq-q2s-v337-v344-p2`, `airports-whole-v338-v344`). The write-up of parts 32 to 36 runs as a
  workflow (run `wf_1c9a959d-734`, a Sonnet writer and a checker; it edits only `docs/headset-runs-2026-12-08.md`).
- 00:57: row M2b started: **the single-frame hitches traced and fixed** (pet's 62 ms before chapter 2, Network theory's
  33 ms at chapter 2, the aging ovary's single frames and its explore; run `wf_ce562083-ed6`, branch `m2b-hitches`, worktree
  `.claude/worktrees/m2b-hitches`, from `ca59ed5c`). A Sonnet agent traces each on q3u (the owner's Quest 3, lent for the
  night, so q3x stays free for the studio baselines and the two-headset run), then an Opus builder fixes the small ones,
  a review and a fix round; one A/B round each on q3x after. Its jobs may be lost to a push; it sends them again.
- 01:05: **headset-runs parts 32 to 36 written** (run `wf_1c9a959d-734`, a writer and a checker, nine numbers corrected):
  32 L4's first run (15 of 16 sync points); 33 the top look's three heights; 34 q3x at the users' defaults after the
  automatic-quality fix: no chapter 2 starts at 72 Hz any more (eight on v337), but three of 67 segments still end at 72 Hz
  after one long frame at 32 to 42 % GPU (new row AQ2); 35 q2s (a note); 36 Network theory whole 8.42 ms against v338's
  8.41, and the slider plan's sweep was **not aimed at the controls** (the generic `preset: sweep`), so the drag is not yet
  shown on a headset: an aimed check next.
- 01:06: logbook posts for parts 32, 34, 35 and 36 in, with three charts (part 33 had its post at 00:22). The aimed check of
  Network theory's controls started (run `wf_9c54cebc-336`: an Opus agent finds the closures slider and steps on the
  headset panel, aims rays at them on q3x, reads `closeK` before and after; a Sonnet agent verifies; changes no file).
- 01:21: **v345 released**: the two-headset run's faults fixed (run `wf_cf3cb7c8-5be`, three agents, 0.47M tokens). The
  studio's Edit row was below the fold of its Scene pane with the test relay's 15 scenes (a button is pressable only where
  it shows whole), not the room's limited menu; `edit on` now scrolls the pane to it. The plan's scene `test` is not on the
  relay: it opens the relay's `bliss-xp`, and `bench.mjs run` says before posting when a scene is missing. The device
  column shows the rate a headset ran at in the job. Software test with the limited menu and 15 scenes: 20 of 20. Next:
  `run together --hs q3x,q3u` once both run shell 345, then on all four.
- 01:20 to 02:50: **the five-hour usage limit** cut every workflow at about 01:20 (the network starter's builder, the
  floor's fix round, the hitch traces, the aimed check). What each left: the floor's fix round had committed (`021d8f31`);
  the aimed check had run its job (`20261209-011617-f4un`); the hitch traces had run about fifteen jobs on q3u (scratchpad
  `m2b/`); the starter's builder left 13 files uncommitted in `nv-v3`.
- 02:52: the two-headset run again on v345 (group `g20261209-025200-18fg`, q3x and q3u): **16 of 16 sync points**, the
  studio move seen on both, the device column right (part 38). A finding: the acting q3x's studio with editing on at 17.8 ms
  a frame, script 11.7 ms (new row ST1).
- 02:54: **v346 released**: the bench's fixed view fixes the studio's floor (row V1c; merge of `bench-floor`): a studio scene
  1.6 m under the head on every headset, the real floor back when the view is let go, nothing outside bench mode. Next: the
  studio baselines on q3x, the hitch traces started again on q3u (continuing from `m2b/`).
- 02:55: the aimed check written up from its job (part 37): the slider dragged to 200, +10 +10 -1 to 219, the route lines
  switch and Reopen all did what a press should; the controls described once work on the headset panel. Its verifying
  agent was cut; the main conversation read the five pictures and the state values itself.
- 02:56: the network starter's workflow started again (run `wf_9c055ec7-2bf`, the builder told to continue from the
  worktree's uncommitted files; the floor it names now 347).
- 03:00: the hitch traces started again (run `wf_69333f51-5b7`, q3u, continuing from `m2b/`); logbook posts for v346 and
  parts 37 and 38 in. Waiting for q3x and q3u to run v346, then on q3x `memes`, `datanet`, `memes-top` (the studio
  baselines at the new floor) and `studio-edit` solo (row ST1's comparison).
- 03:49: **v347 released**: the starter for network stories with real spheres (row V3; run `wf_9c055ec7-2bf`, the restarted
  builder kept the cut one's files and fixed three things in them; review: seven low findings, all handled). The merge with
  v345 and v346 joined `test-new.mjs`'s shell stamp and network floor by hand; test-new 110 and test-check 99 with the
  browser. Next on q3x: the `netballs` scene to the relay and its plan, then the studio baselines (`memes`, `datanet`,
  `memes-top`, `studio-edit` solo for row ST1).
- 03:52: **v348 released**: the hitch traces on q3u at v346 (run `wf_69333f51-5b7`) reproduced none of the earlier hitches
  (airports 33 ms, pet 62 ms, ovary 37.6, 40.8, 30 ms); the ovary's explore has one 33 to 43 ms frame both times, most
  likely a major garbage collection (heap 245 to 290 MB), not fixed. The shared cost they found: Sharp text's layer write
  read `UNPACK_ROW_LENGTH`, a value Chromium's GL client must ask the GPU process for (about 50 waits in 14 s, 1.55 ms on
  average, up to 5 ms, once a second in every story). `index.html` now puts it back to 0 instead; bench switch `sharp.read`
  (1: the old read) for the A/B. Review: five low findings, one fixed (the comment). The gain is expected, not measured.
  Left for row M2b: the ovary's explore GC, the panel's whole repaint in a text frame (3 to 5 ms), `updateStoryDOM`'s page
  layout while a headset presents (1.7 to 1.9 ms). Next on q3x: the A/B, `netballs`, the studio baselines, `studio-edit` solo.
- 03:54: v348's logbook post in. The network story trial started (row F8, run `wf_0f7b2df3-c96`, script
  `network-story-trial-and-framework-fixes-wf_0f7b2df3-c96.js`): an Opus author writes a small story with `new.mjs --net` in the
  throwaway copy `<scratchpad>/f8trial` and logs the friction in `<scratchpad>/f8/friction.txt`; a builder fixes the framework on
  branch `fw-f8` (`.claude/worktrees/fw-f8`, from v348), existing stories byte for byte the same; review; fix round. Waiting
  for q3x to run v348 (it had not reloaded onto v347), then on q3x the A/B of Sharp text (`ab airports sharp.read 0 1`),
  `netballs`, `datanet`, `memes-top`, `studio-edit`, `memes`.
- 03:55: the quality stepdowns left after the fix started (row AQ2, run `wf_402b72d9-bbc`, script
  `quality-stepdowns-left-after-the-fix-wf_402b72d9-bbc.js`): a Sonnet reader on part 34's run logs (`<scratchpad>/aq2/`), an
  Opus builder on branch `fix-aq2` (`.claude/worktrees/fix-aq2`, from da3028e4) only if the ladder's rule is at fault,
  review, fix round; a change there is a shell release.
- 03:58: q3x had stayed on v346 (it never reloaded onto v347): `send reload --hs q3x` put it on v348 at 03:57. Queued on
  q3x behind its short after-release run: the Sharp text A/B `20261209-035722-graj` (`ab airports sharp.read 0 1 --t 40
  --play`, borrowing auto off, 120 Hz), `datanet` `20261209-035730-dfpn`, `memes-top` `20261209-035732-jhnz`, `studio-edit`
  `20261209-035734-v2rg`, `netballs` `20261209-035743-wn0f` (its plan had three step labels over the relay's 80 characters,
  refused at the first send: shortened, commit on `dev`; nothing checked them before a send), `memes` `20261209-035750-xl59`.
- 04:02: the Sharp text A/B on q3x done (`20261209-035722-graj`: airports from 40 s, 120 Hz, ABBAABBA, 10 s a stretch): no
  difference shown. The new way (sharp.read 0) and the old (1) are 0.57 and 0.57 missed a second, 8.36 and 8.37 ms, GPU 58.5
  and 58.9 %, script 1.19 and 1.21 ms, all within the spread; the longest frame 33 ms in one stretch of each arm (the
  chapter's start, each stretch seeks 40 s). At 120 Hz a 1.5 ms wait a few times a second fits inside the frame, so it
  does not show as missed frames. Whether the wait itself is gone: a trace each way on q3u, where it was found (run
  `wf_f02fd25f-efa`, a Sonnet agent, the same plans as v346's `izdm`/`pevo` and pet's `vsyn`; reports `<scratchpad>/m2b/v348-*`).
- 04:06: the quality stepdowns (row AQ2) read: no rule shown at fault, nothing changed, branch `fix-aq2` stays at da3028e4.
  The deciding window lines exist only in the headset's own run log, never on the relay, and part 34's job has only
  segment numbers. A single long frame is one late frame to the ladder (the controls: micro 55 ms, proteins 44 ms,
  mutation 41 ms did not step). The ovary's step was a real heavy stretch (about five late frames after the seek, soft, back at
  90 Hz by itself). nmd: the 64 ms frame plus a lone late frame is two runs, judged on purpose. cdk5: its adjacent 31 + 27 ms
  pair passes as a hitch in the code (proved in a harness on the shipped code), so it stepped on frames of 16.7 to 20.8 ms
  the bench cannot see at 72 Hz, or the pair came from the rate switch. Review: no findings; the reader's proposed change
  (dropping `w.runs <= 1`) not justified. The window lines job `20261209-040632-tmka` queued on q3x (each place three times,
  `aqTest({ reset: true })` before each, the last 12 `auto quality` lines returned by a script step).
- 04:15: the Sharp text waits traced each way on q3u at v348 (run `wf_f02fd25f-efa`; page and trace jobs `9qzw`/`0fm7`,
  `oobl`/`8c5w`, `x2it`/`effg`, `lf8s`/`tnhq`; each page job's script step answered the switch): with the new way (0)
  no `GetIntegerv > WaitForGetOffset` chain at all, in airports and pet; with the old read (1) 52 waits (1.60 ms mean, 4.51
  longest) and 54 (1.55, 5.66): about 83 ms of blocked main thread in 14 to 16 s, as v346's 50. Frames over 10 and 16.7
  ms, the trace's busy and script % within run-to-run noise (the order flips between stories), as q3x's A/B. So v348's fix
  does what it says; it does not by itself remove a missed frame at these loads. Also: `datanet` (`dfpn`), `memes-top`
  (`jhnz`) and `netballs` (`wn0f`) done on q3x; `studio-edit` (`v2rg`) failed on a picture step's 35 s time-out (the
  relay's picture path, as part 34's), sent again as `20261209-041439-fgrd`; `memes` (`xl59`) running.
- 04:16: the aging ovary's explore stall started (what is left of row M2b, run `wf_d11e8d5c-83a`, script
  `ovary-explore-stall-traced-and-fixed-wf_d11e8d5c-83a.js`): a Sonnet agent samples the heap and traces on q3u
  (`<scratchpad>/m2c/`), an Opus builder on branch `m2c-ovary` (`.claude/worktrees/m2c-ovary`, from c306d7ea) inside
  `packages/ovary`, review, fix round.
- 04:29: the quality window lines job done (`20261209-040632-tmka`, 76 of 76 steps; reports `<scratchpad>/aq2/tmka.md`
  and `.json`): nine places, the ladder reset before each. nmd's explore with rays and cdk5 into chapter 2 held 90 Hz in all
  three rounds; the ovary's chapter 2 held twice and stepped to 72 Hz once (round 3, mean 12.88 ms), its line `act down,
  lateN 5, runs 5, n 90, rest 10.6, soft false: 5 of 90 frames late`: five separate late frames in one second, which the rule
  steps on by design. Row AQ2 is **done with no change**; the ovary's scattered late frames in chapter 2 go to row M2b (the
  ovary's explore work running now may share their cause).
- 04:33: the q3x baselines all done on v348: `datanet` (`dfpn`, 120 Hz, 8.33 to 8.36 ms), `memes-top` (`jhnz`), `memes`
  (`xl59`, 163 steps; it outlived the relay's restart at 04:17), `netballs` (`wn0f`; whether it drew spheres is checked in the
  write-up: its probes say look `discs`), `studio-edit` again (`fgrd`): the edit steps 9.25 to 9.91 ms, script 4.4 to 5.0 ms,
  about 50 calls, against part 38's room (17.8 ms, 11.7, 205): row ST1's cost is mostly the room. The write-up of parts 39 to
  42 started (run `wf_2ce82137-3e7`: a Sonnet writer with charts, a Sonnet checker).
- 04:42: headset-runs parts 39 to 42 written and checked (run `wf_2ce82137-3e7`): 39 the Sharp text fix, 40 the studio and
  data networks at the fixed floor (charts `memes-v339-v348.png`, `datanet-v339-v348.png` in `<scratchpad>/charts/`), 41 the
  spheres (they were spheres: `stats.mode` balls, 160 k triangles; the probe's look `discs` is only the record's name), 42 the
  ladder's lines. Finding: five of the meme plan's 46 rows are slower since v346's floor fix (the top look 15.36 ms, node x4
  near 12.4 to 13.0 ms at GPU 97 to 99 %): the scene's height in the new fixed view; the new baselines. Rows V1c and V3 updated.
- 04:43: the studio's editing cost in a room started (row ST1, run `wf_af6c4ee8-41c`, script
  `studio-editing-cost-in-a-shared-room-wf_af6c4ee8-41c.js`): a Sonnet agent profiles `STUDIO.bench.prof` solo and in a
  `together` room on q3x (acting) with q2s (`<scratchpad>/st1/`), an Opus builder on branch `st1-room`
  (`.claude/worktrees/st1-room`, from 48c3b52a), review, fix round. q3u stays with the ovary's traces.
- 05:00: the aging ovary's explore stall done (run `wf_d11e8d5c-83a`): traced on q3u (jobs `x492`, `2lsj`, `3amd`/`0s49`,
  `vdrt`; a heap script `<scratchpad>/m2c/heap.js`): the heap is a sawtooth (256 to 272 MB), not a leak; about 14 KB a frame
  of garbage, a young collection every 3.0 to 3.5 s with no long frame at it, a full collection about every 45 s with one
  frame of 17 to 21 ms; the 33 to 43 ms frame did not come back. The story's own share (`exploreTargets` making three
  objects a frame, `exploreStep`'s keys and closures, `ctlsOf`, `camFor`, the sets' spreads, the hub labels' sizes) cut from
  about 4.6 to 0.4 KB a frame headless, the same pixels (9 set pictures byte-identical) and the same states (6,480 checked).
  Merged into `dev` (a package change only, its fingerprint reaches devices; no release). Left: the shared `xrUpdate` and
  `xrBegin` (about 1.9 KB a frame), three.js; a lead: `home.js`'s `warmTick` uploads Stories cards during explore (16 in
  1,200 frames headless). Next: the heap plan again on q3u for the young collections' spacing (3.3 s expected to become ~4 s).
- 05:04: **v349 released**: the network starter after its second trial (row F8, run `wf_0f7b2df3-c96`, branch `fw-f8` merged):
  the author's story *The few with many* in about ten minutes, about 71 % content; seven of nine frictions fixed (the made
  network's numbers, `tools/nets/netgen.mjs`, a draft shape record while a story is hidden, `ctlWarnings` for a set explore
  keeps hidden, *Its own* undoing `NET.size`, `netViewX` floor 349, the guide), two left as engine changes (a blend slider in
  explore, `{name}` in a timeline label). Checks: every story's build unchanged (31), panes 278, groups 134, nets 165, test-new
  120 and test-check 99 with the browser on the stamped release. Next for the framework: row T1 (translations as data).
- 05:06: the ovary's heap again on q3u with the new package (`20261209-050155-kgre`, ovary `e69c1b99`, 100 s idle in explore,
  against v348's `vdrt`): young collections every 3.1 s as before (32 against 33), so the story's cut of about 4 KB a frame does
  not show on the headset; the longest frame 50.5 ms with **no collection beside it** (heap 245.4 to 245.5 MB), four more of
  16.8 to 19.8 ms (two at a full collection). So the ovary's long explore frame is not a garbage collection, as I had
  assumed: cause open (row M2b); a trace long enough to catch it next, with `home.js`'s card warming as a lead.
- 05:07: translations as data started (row T1, run `wf_f3a26e60-13e`, script
  `translations-as-data-framework-and-airports-wf_f3a26e60-13e.js`): an Opus builder on branch `fw-lang`
  (`.claude/worktrees/fw-lang`, from 10bd0015): a story's words in one data file by key and language, pass's `STR`/`T()` made
  shared parts, the switch per device on page and headset, chapter names and captions from the file, a recording per
  language, the build refusing a missing translation, the templates and `new.mjs` on it, airports moved (English only, the
  same pixels and state); review; fix round. A shell release follows.
- **05:10** Handover's "Where things stand" and "Next, in order" rewritten for the morning; pushed (2b5a843c). The push cut
  three parts of the automatic after-release run on the headsets (lost, by the owner's rule); the rest ran.
- **05:18** Row ST1 done with no code change (run `wf_af6c4ee8-41c`: profile, builder, review, fix round, 0.61M tokens; then
  the room plan `g20261209-051433-i9ue` on v349, q3x acting, q2s, every step passed; headset-runs part 43). The room's 17.8 ms
  is the scene drawn life size around the head (+80 calls, about 3.4 ms over the same scene alone), the relay's heavier
  `bliss-xp` copy (about 2.8 ms over the example) and editing (about 2.5 ms); people and hand lines 0.4 to 0.6 ms; no room
  code worth cutting. Left for later: the scene's own draws (merge or cull static items), a fresh `bliss-xp` on the relay
  (the owner's call), and a profile inside a room (`bench.js` refuses script steps in a shared room).
- **05:31** Started run `wf_d7af2ad1-ac4` on q3x (measuring only, no code): the meme set's near node x4 rows at two scene
  heights (row V1c: is the 12.4 to 13 ms since v346 the scene's height, as the top look in part 33), then the aging
  ovary's explore held about 150 s with every frame logged and adb traces over it (row M2b: catch the 50 ms frame and name
  its work; the Stories cards' warming counters read before and after, the one lead); each reading checked against the job
  reports by a second agent. Scratch folder `m2v/`.
- **05:47** Run `wf_d7af2ad1-ac4` done (0.59M tokens; each reading checked against the job reports): row V1c **done**, the
  meme set's near node x4 rows are the scene's height as the top look (1.47 m under the head 12.3 to 12.9 ms at GPU 98 to
  99 %, 4.24 m 8.33 to 8.41 ms at 44 to 50 %, the same draws: part 44); row M2b's ovary frame **not caught** (one 58.4 ms
  frame in 625 s on q3x, in an untraced gap; no collection, no long task, the page's callbacks 5.6 ms; the Stories cards'
  warming flat: that lead refuted; an open coincidence with the unworn headset's hand input reading busy: part 45). Not
  chased further: rare and outside the story's script.
- **07:05** Row T1 merged (`fw-lang`, aed2caa1 and the fix round 3b54567d; review: one medium, four low, all fixed) with
  the studio's Voice-lane patch (`tlText` in `e7i_timing.js`, test-bake 85 of 85) and released as **networks-v350** (shell
  350, floor 350): a story's words as data, Network theory and the three starters on it, Network theory the same as v349.
  Checks: 31 builds, scan, release, studio, toc and arch current; test-text 19 of 19. Next: airports whole on q3x.
- **07:11** Network theory played whole on q3x at v350 (`20261209-070959-x65p`) and its slider and switch plan
  (`20261209-071005-nrsr`) queued, to compare with part 36. Row S1 (the cell as a standard, framework only) started: run
  `wf_4b2527e7-40b` (a reader maps the two cells, an Opus builder on `std-cell` from 6cc603fd, review, fix round). A shell
  release follows when it reports.
- **07:20** Network theory on v350 on q3x (part 46): played whole, every chapter's mean within 0.07 ms of v344's, 134 missed
  in 190 s against 245; the slider and switch plan 11.11 ms in every row, 0 missed, the closures tab drawn from the words
  file as before. Words through `T()` cost nothing a frame.
- **08:24** Row S1 merged (`std-cell`, d926c93d and the fix round 9c2ca443; review: two medium, eight low, all handled) and
  released as **networks-v351** (shell 351, floor 351): the cell as a standard, framework only; every existing build
  unchanged (31 builds); test-cell 71 of 71, test-groups 140 of 140; scan, release, studio, home, toc and arch current.
- **08:27** Two runs started. `wf_b6ef1b59-3f3` measures a cell story from the starter on q3x: in a scratch worktree
  (`.claude/worktrees/cellbench`) the example package `hello` is replaced by `new.mjs hello --cell`, overlaid for bench pages
  only (`bench.mjs overlay put hello --build`), measured (whole, explore views, inside the membrane, about 9,000 proteins,
  detail 1) and the overlay cleared; nothing committed. `wf_047916d1-2e8` builds row S2 (proteins as a standard, framework
  only) on `std-prot` from 7fae5fc0 (a reader, an Opus builder, review, fix round); a shell release follows. No push while
  the overlay holds: a push restarts the relay and drops it.
- **08:39** The owner's answers (multiple choice): q3u may be used until the owner asks for it back ("use it for now");
  after S2's release and its headset run, **no new builds**: every md file checked and brought up to date; `bliss-xp` on
  the relay left for the owner ("maybe its just too many items"); `main` decided later. Next: the four-headset room run
  (row L4) once the cell measurement frees q3x.
- **09:02** The cell starter measured on q3x (run `wf_b6ef1b59-3f3`, part 47; overlay cleared, worktree `cellbench` left):
  120 Hz everywhere at the defaults, GPU 44 to 60 %; 9,990 spheres GPU 83 to 95 %. My docs push at 08:27 dropped its first
  overlay (two jobs failed, put again). The four-headset room run sent at 09:02 (group `g20261209-090159-2yhc`, q3x acting,
  q3u, q2s, q2c); q2s and q2c needed `send open --to adb` first.
- **09:07** All four headsets in one bench room (`g20261209-090159-2yhc`, part 48): 15 of 16 sync points; the studio move
  missed its item on the relay's much-changed `bliss-xp` (the plan step's aim, not chased); `hello` together 8.33 to
  8.43 ms on all four, the acting headset's studio 16.46 ms (the scene's draws, as part 43).
- **09:16** Row S2 merged (`std-prot`, 5928b692 and the fix round e967388a; review: one medium, the crowd's pick walking
  every molecule with an array each, every frame and controller, without `pickSig`, and six low, all handled) and released
  as **networks-v352** (shell 352, floor 352): proteins as a standard, framework only; every existing build unchanged (31
  builds); test-protein 66 of 66, test-groups 143 of 143, test-new 216 of 216 on a stamped copy; scan, release, toc and arch
  current. Logbook post 197. Next: a protein story from the starter measured on q3x the same way as the cell (an overlay of
  `hello` from a scratch worktree, `.claude/worktrees/protbench`); no push while it holds.
- **09:22** Two runs started. `wf_8ef05a04-c15` measures a protein story from the starter on q3x (worktree `protbench`,
  `hello` replaced by `new.mjs hello --protein`, overlaid for bench pages only: whole, the protein alone at three looks and the
  fade, the crowd at three views and at 600, 1,500 and 3,000 molecules, pointing and a selection if a bench step can; overlay
  cleared at the end). `wf_f45b6b2c-e95` is the owner's md-file check (no new builds): eight areas of reference docs each
  checked against the code at v352 and fixed by one agent, then verified by another; the plan, this page and the headset
  runs read for findings, which the main conversation applies. Nothing is pushed until the overlay is cleared.
- **09:40** The md check done (the owner: write everything into md files). First part (`wf_f45b6b2c-e95`, 17 agents, 2.40M
  tokens): eight areas of reference docs (AGENTS.md, CLAUDE.md, README.txt, HANDOVER.md, the setup page, history; layout,
  packages and the data page; shell; shared rooms; studio and the nets SPEC; stories, AUTHORING and DRAWING; testing and the
  bench SPEC; the engine SPEC) each checked against the code at v352 and fixed, then verified (two of the fixer's statements
  corrected by the verifiers); the session pages read for 25 findings. Second part (`wf_ef132d47-4e8`, 4 agents, 0.57M): those
  findings applied to the plan, this page and the headset runs, and the leftovers fixed (HANDOVER.md's open points, the home's
  `api` in shell.md, untested notes since measured, `story.mjs`'s floor comments, the collab round count 38). Commits
  8cc71571 and dd00ef08.
- **09:43** The protein overlay cleared and the waiting commits pushed (dd00ef08: the md check's two parts).
- **09:47** The protein starter measured on q3x (run `wf_8ef05a04-c15`, 0.35M tokens, part 49; checked against the job reports,
  no mismatch): the defaults hold 120 Hz everywhere (the lone protein at every look and the fade GPU 42 to 51 %, the crowd of
  600 GPU 57 to 83 %, played whole 8.38 to 8.43 ms); 1,229 molecules hold (inside GPU 91 %); 3,000 in an 80 nm cube are over
  only inside (9.85 ms, GPU 98 %); a held ray and a selection cost nothing measurable. The starter's 55 nm cube packs at most
  about 1,350. Written into DRAWING.md ("Proteins alone and in crowds"), the engine SPEC's S2 note, AUTHORING 17, the plan
  row and the logbook. No new builds now: S3 to S5 wait for the owner.
- **09:52** The owner (multiple choice): **stay paused**. No new builds while the owner tries v352 on `dev`; the session
  only writes up the headset's automatic runs after a push, and waits for the owner's word on rows S3 to S5 and on `main`.
- **10:22** The automatic short and long runs of v352 finished on q3x, q2s and q2c: 39 jobs, all done, `errs` 0; the first
  q3x long run with all seven parts (automatic quality off, 120 Hz), so q3x has a baseline of its own. Written up as part
  50 of `docs/headset-runs-2026-12-08.md` and posted to the logbook (post 200, with a chart).
- **10:50** (a new session) The owner lifted the pause: "lets finish the frameworks work and also try to find the cause
  for the performance stalls", with six points (a selected node's neighbours' links, links in batches, Lyrebird's adaptive
  detail, hidden balls in crowds, how CellWalk does it, qfleetctrlr). Four cheap readers (the three links, our code) and
  the md files gave the proposed round, now in the plan ("The owner's word at 10:50 on 9 December"); a nine-agent sweep of
  every md file was started first and stopped by the owner's word ("it should be all in md files and easy to digest").
- **11:15** The owner's go: the whole round as ordered (plan, "The owner's go"), V5 only when selected, HB's cut shown to
  the owner as pictures first, and a reading of cellVIEW and the work citing it. Round 1 started at about 11:20: M5's
  first traces on q3x, S3's build, L5 with the system trace (the owner pulls `dev` and restarts the adb helper once it is
  pushed), the cellVIEW reading.
- **11:45** Row M5's first hunt on q3x done (headset runs part 51): collections in the big-heap stories, a likely bench
  artefact at the start of the rays steps, no shared chapter-start cost, the threads' first fade-in no stall; the rest needs
  the system trace. Also written: `docs/cellview-research.md` (cellVIEW and the 82 works citing it).
- **11:50** M5's follow-ups (part 51): the exposome's threads are no stall on q3x (row LB a quality step; the owner asked
  where the frame rate tanked); Network theory's stall is at story time 25.3, just before chapter 2 (its globe camera event
  at t 25), with a collection on q3u; garbage 1 to 5 KB a frame in the exposome and crowds on 123 to 190 MB of heap. The
  fix round (plan row M5) waits for a free builder slot (S3 and L5 building).
- **12:00** Row S3 (the body and its organs as a standard) built on branch `s3-body` (67ddfd6b; worktree
  `.claude/worktrees/agent-a07ff4c9fe70fcb90`): `@body-data`, `@body`, `@body-pane`, floor 353, `new.mjs --body`, its test
  40/40, no existing story changed; its pictures shown to the owner. Its Sonnet review started; then one Opus fix round,
  merge and release as v353. Row M5's fix round started in a worktree (Network theory's t 25, garbage a frame, the live
  heap), allowed the bench on q3x. Row L5 (fleet care and the system trace) still building in its worktree.
- **12:30** Row L5 built on branch `fleet-care-L5` (fd4788d9; the system trace, SPEC 38, and fleet care, SPEC 39), its
  review running. The owner: Do Not Disturb caused silent headsets before; preflight is to make sure every Quest plays
  sound at about 30 % volume: Do Not Disturb off, never on; goes into L5's fix round.
- **13:05** Row S3, the body as a standard, released as **networks-v353** (7742cb1f): the review's six low findings
  fixed, no existing build moved (`all.mjs --check`, 31 builds), every cheap check green. Next: its measurement on q3x
  (an overlay of a scratch story from the starter), the logbook's release post; the L5 review and the M5 builder still
  running.
- **12:30** Row L5's review back (4 medium, 10 low: the adb.json write not atomic, the care look running during
  measurements, HOT at 48 C on CPU and GPU, names sent by shape not by a fixed list; the lows), its fix round started with
  every finding and the owner's sound rule. The body starter's measurement started on q3u (q3x is M5's), for part 52. The
  owner on row LB: "exposome is all good from my side, was just an idea a friend had": LB dropped, not built. Next in the
  order: row V5 (a selected node's neighbours' links, *when selected only*) beside M5's fixes.
- **12:50** The body starter measured on q3u (headset runs part 52; q3x was M5's): 120 Hz in the whole story and every
  view, the GPU 43 to 68 %, the fewest missed frames of the three starters; the defaults stay. Row V5 (a selected node's
  neighbours' links) started as a workflow (`wf_597b4523-88b`: one Opus builder on branch `nv-v5`, three Sonnet
  reviewers, one Opus fix round, a Sonnet check).
- **13:05** Row L5 (fleet care and the system trace) merged into `dev` after its fix round (da98a69f: every review
  finding fixed; the owner's sound rule in: preflight checks Do Not Disturb off, `--fix` turns it off and never on, and
  the media volume at about 30 % and not muted, read back). Tools only, no release; tried only against the stand-in adb.
  For the owner: pull `dev`, restart `fleet watch`, then `node tools/bench/adb/adb.mjs fleet preflight`, then `--fix`.
  Then the first system trace on q3x (the ovary's frame outside the page; SPEC 38.7's first-run checks).
- **13:30** The owner restarted the adb helpers on the new code: all four report fleet care. Every one showed HOT at
  thermal status 0 (skin 53 to 64 C, CPU/GPU 58 to 87 C): the review's 48 C and 85 C lines are wrong for a Quest, to be
  set from real readings. Row M5's fix round built (branch `m5-stalls-fix`, dcf589e2): per-frame garbage cut in the
  shared parts, crowds and the exposome (on q3x crowds' explore 25 to 12.5 KB a frame, the exposome's 17.9 to 14.7);
  Network theory's "t 25" is story time about 16 and a collection of the load's garbage, nothing to spread; the smaller
  live heap not done (a lost context's restore needs the CPU arrays). Workflow `wf_b81a0020-3bf` started: three reviews,
  one fix round (dev merged in) and a check for M5; beside it the first system trace on q3x (the ovary's chapter 2 and
  explore, Network theory at t 16), then the helper's first-run fixes (HOT, the reducer) reviewed and fixed. Then
  release v354 with M5 and the A/B census on q3x.
- **13:40** The owner ran `fleet preflight --fix`: it fixed the other settings but could not set the volume. To do: a
  fallback by volume key presses (`input keyevent` 24/25, one step at a time, read back after each) once the helper's
  first-run branch is in; the owner asked for the preflight's volume lines.
- **13:50** The preflight's volume, real: all four Quests read 0/15 and the owner confirms sound is off on all of them
  ("sound is off on all of them atm so the reading is correct but it cannot be set"); `cmd media_session volume --set` is
  kept at 0 by the headset. The camera permission was not granted on any of the four, now granted by `--fix`. Asked the
  owner for a probe (dumpsys audio's STREAM_MUSIC and fixed volume; one `input keyevent 24` and a read back) to choose
  the fallback: key presses if they move it.
- **14:00** Volume closed (the owner: "do not further go into this, will just manually enable volume"). On a Quest 2
  (build with Quest Browser 158) the speaker's media volume (STREAM_MUSIC, speaker 0 of 15; headphone 9, USB 3) is kept at
  0 against `cmd media_session volume --set 5`, `--adj raise` and an injected `input keyevent 24`; no fixed volume
  (`mUseFixedVolume=false`), no `cmd audio` commands. So preflight reads the volume and says to set it with the buttons;
  `--fix` cannot. The owner sets the four by hand. No further work on it.
- **14:20** Row V5 (a selected node's neighbours' links) released as **networks-v354** (workflow `wf_597b4523-88b`: one
  build, three reviews with five low findings, a fix round, a check: all addressed). Owed before `main`: the A/B of
  `net.sel2` on q3x near the eye (8,000 ribbons at a hub close to the head; 2,000 the fallback). Row M5's review and fix
  round still running (`wf_b81a0020-3bf`), with the first system trace; M5 releases as v355.
- **14:45** The owner (multiple choice): after v355 (the stall fixes) is out and measured, *go on in order*: S4 (the
  zoom across scales, Scale Trotter read first) beside HB's count (hidden crowd balls; before/after pictures to the owner
  before any cut), then S5 beside HB's build, AD last. `main` stays at v331: *decide later*, ask again about 12
  December with a list of what changed.
- **15:00** Row M5's stall fixes released as **networks-v355** (merged from `m5-stalls-fix` after its review: one high
  fault, the studio's intro state empty since its own `buildDefaults` never filled `DEFK`, and eight lows, all fixed and
  checked); the helper's first-run fixes merged with it (`fleet-firstrun`: HOT from the thermal status alone; the system
  trace's reducer cut to the stretch every CPU recorded, since atrace's buffers filled after 5 s and showed ghosts).
  Headset runs part 53 (the garbage) and part 54 (the first system trace: no cause named yet). For the owner: pull `dev`
  and restart `fleet watch` again. Next: on q3x once it runs v355, the garbage census against v353, V5's `net.sel2` A/B
  near the eye, and a trace on the fixed reducer; then S4 beside HB's count.
- **15:20** The owner asked for the helper's output straight into the relay (multiple choice: "All, --fix too", q3u
  "q3u too"): raw system traces (compressed, behind the password, 7 days, every name; q3u included), preflight's table,
  and preflight with or without `--fix` started from the cloud. Workflow `wf_77815fce-137` builds it (branch
  `fleet-relay`, three reviews, a fix round, a check); tools only, the owner restarts `fleet watch` once after. Running
  beside it: `wf_0aa094fa-124` (v355 measured on q3x; hidden balls counted, trial cuts, pictures for the owner) and
  `wf_766e770d-57e` (row S4, the zoom across scales).
- **15:55** v355 measured on q3x (`wf_0aa094fa-124`'s measure, its numbers checked: 135 compared, a few wording slips):
  garbage a frame fell in every story (crowds 25.7 to 12.1 KB, the exposome's explore 17.8 to 11.8, the story modes of
  Network theory, proteins and the exposome 14 to 16 to 9 to 10; collections fewer in 9 of 10 rows; frame times no
  worse); hello still 27 KB. The fixed system trace works (no overflow, nothing cut) and caught the ovary's cold-open
  stall once in three (five frames up to 56 ms, the renderer's main thread running with Chromium's thread pool busy: the
  page's own work, not outside it). V5's A/B showed no cost but the test scene's biggest hub has only 15 links: not
  proven. The owner: use q3u freely and run on both Quest 3s in parallel (CLAUDE.md, "Which headsets"). Workflow
  `wf_2c732802-cd2`: a big-hub network on the relay, then the same plan on q3x and q3u at once (V5 at a real hub, the
  ovary's cold open with system and browser traces, q3u's census), compared side by side.

**16:20.** Hidden balls (HB) counted (branch `hb-count`, 359ac7de: `tools/engine/hidden.mjs`, an id picture of each crowd's
balls; numbers in the plan's HB row). Cut c (depth pyramid) is exact, cut b2 faceted near, b1 visibly flat, a has holes. The four
contact sheets went to the owner, who asked for an interactive scene in the Quest to decide in and send the choice back, with
live performance. Workflow `wf_1d032d7b-ac9` builds it as a Draw lab scene *Hidden balls* in the worktree
`.claude/worktrees/hb-scene` (branch `hb-scene`, hb-count merged in): Opus build, Sonnet review, Opus fix. A package change
only, pushed without a release when done; then the owner opens `#drawlab` in developer mode on q3u and q3x measures the scene's
bench plan `bench/plans/hidden.json`. Still running beside it: S4 (`wf_766e770d-57e`), the helper's output to the relay
(`wf_77815fce-137`), both Quest 3s measured side by side (`wf_2c732802-cd2`).

**16:50.** Both Quest 3s measured side by side (workflow `wf_2c732802-cd2`, 0.61M tokens). V5 at a real hub (relay scene
`bighub-test`, hub 9,007 links): near the eye 4,000 neighbours' ribbons cost 1.1 ms a frame and 22 missed frames a second on
both, 2,000 half of it, away from the head nothing: **networks-v356** sets `DRAW.sel2` to 2,000 (a shell release: `engine.js`
and the studio rebuilt; nets test 169 of 169). The ovary's cold-open stall: once in a 10 s trace on both Quest 3s, 21 to 34
ms, the renderer's main thread running 13 to 24 ms of it with its thread pool beside it, no starvation, reclaim or GPU clock;
the browser traces rule out main-thread garbage, compile, decode and uploads as a steady cause; what the work is stays open
(a per-frame stall list in the trace table would name it). q3u's census matches q3x in 8 of 10 rows; its exposome rows (14.3
and 18.7 KB a frame) are as high as q3x's before v355, with the current exposome package (fingerprint 31c57252 in the job):
one run, unresolved. A slip to know: both measuring agents shared one scratch folder and four of q3u's cold opens went to
q3x; they were redone on q3u and not counted. Next brief: one scratch folder an agent.

**17:35.** S4, the zoom across scales as a standard, done: workflow `wf_766e770d-57e` (1.15M tokens: a reading of Scale Trotter
and the dive and zoom stories, one Opus builder, three reviewers, a fix round of thirteen findings, a verifier) on `std-zoom`
(a0a22dc8, 65f8080a), merged into `dev` and released as **networks-v357**: v356 had gone out first without the zoom parts, so
their floor moved from 356 to 357 (`story.mjs`, the docs). `ZOOMK`, `zoomSet` and the Zoom tab (groups `@zoom-data`, `@zoom`,
`@zoom-pane`), the starter `tools/packages/template-zoom/` (`new.mjs <key> --zoom`: the Earth, a person in Vienna, a liver cell, a
protein crowd, one protein; 82 s). test-zoom 75/75, test-groups 149/149, test-new 303/303 (no browser), every build unchanged.
Not yet: the starter's page check and a headset run (the heaviest moment counted headless: about 390,000 triangles at the crowd's
hand-over to one protein, 66 to 72 s). Next: measure a story from the starter on both Quest 3s, as S3's body was (part 52).

**18:15.** The zoom starter on both Quest 3s (workflow `wf_c32d202a-54b`, 0.47M tokens; scratch worktree
`.claude/worktrees/zoombench`, hello moved aside there, nothing committed; overlay cleared): 120 Hz held on both, every
chapter 8.36 to 8.42 ms; two first-use hitches to warm up (the crowd's swap to one protein, 20 ms q3x and 47.7 ms q3u; the
organs coming in, 57 ms on q3u only). Numbers in the plan's S4 row. The helper's output to the relay (row L5, workflow
`wf_77815fce-137`, 0.90M tokens: one builder, three reviewers, thirteen findings fixed, a verifier) merged from `fleet-relay`
(117c0cc7, ee0409e2): tools and relay only, no release. After the push the owner restarts `fleet watch` once; open question to
the owner: whether text programs write into a system trace (markers) may go to the relay (SPEC 40.4; the Wi-Fi name is masked).

**18:40.** The Hidden balls scene merged from `hb-scene` (a package change: drawlab, `tools/engine/hidden.*`, its bench plan;
details in the plan's HB row). The owner tries it on q3u (`#drawlab`, Explore, scene *Hidden balls*) and sends the choice;
q3x runs `bench/plans/hidden.json`. `FORMAT` must go up at the next shell release (drawlab's state changed shape, `COLLAB_V` 2).
The owner's word on the raw traces' marker text: "Yes, as is" (tools/bench/SPEC.md 38.4 and 40.4). Running: the zoom's
warm-up (workflow `wf_733a5428-de5`, branch `zoom-warm`).

**19:20.** **networks-v358**: the zoom's warm-up merged from `zoom-warm` (numbers in the plan's S4 row) and `FORMAT` networks-76
for the Draw lab's new state. Pushed after q3x's hidden-balls run (workflow `wf_3d39211a-deb`) so the push does not drop it.
Next: the zoom starter on both Quest 3s again (the overlay recipe of 18:15) to see the hitches gone; the owner's choice in the
hidden-balls scene (notes); then HB's build into the shared parts, S5, AD.

**19:45.** The hidden-balls scene's bench plan on q3x (jobs `20261209-190946-wbha`, `-ext5`, v357, checked by a second agent):
b2 rejected, c costs more than it saves outside and helps only at the 100k's edge, b1 the largest GPU drop on the 100k and the
cell, a the largest saving on the 1M (inside 18.6 to 10.0 ms) but its inside picture there is unverified. Numbers in the plan's
HB row. The owner's look decides a against b1 (or both); a combined a+b1 cut is not in the scene yet. Raw files
`scratchpad/hbbench/`. Running: the zoom warm-up checked on both Quest 3s (`wf_92b9ac55-7b9`; no push while its overlay is up).

**20:05.** The owner: "all good, i might only be able to look at it myself tomorrow". So HB's choice comes tomorrow (10
December). Started meanwhile, in order: S5, data and sources as a standard (workflow `wf_00636efe-3bc`, branch `std-data`,
floor 359: read, one Opus builder, three reviewers, fix, verify; about 1.5M estimated), and a combined a+b1 cut in the
hidden-balls scene for the owner's look (workflow `wf_66ee347f-375`, branch `hb-combo`, a package change). Still running: the
zoom warm-up on both Quest 3s (`wf_92b9ac55-7b9`). AD last, after HB's build. `main` stays at v331; ask around 12 December.

**20:15. Where the session stopped** (the owner: "lets stop for now, we are running out of tokens, stop data and sources S5
that you just started and try to finish the rest and write everything into md files for now just in case").
- `dev` is at **networks-v358** (FORMAT networks-76), `main` at v331 (ask the owner about `main` around 12 December, with a list
  of what changed since v331).
- Done on 9 December: S3 (v353), V5 (v354, `DRAW.sel2` 2,000 in v356 after both Quest 3s), M5 (v355), S4 (v357) and its
  warm-up (v358), L5's helper output to the relay (tools; the owner's word on marker text: "Yes, as is"), HB counted and its
  scene built and measured on q3x (plan row HB). LB dropped. Headset-runs parts 55 and 56 written; logbook posts up to v356.
- **Stopped unbuilt:** S5 (plan row S5 says how to start it again).
- **Left running at the stop, to read when the next session starts** (each records its result in its journal under
  `~/.claude/projects/.../subagents/workflows/<id>/journal.jsonl` if the machine is still the same; otherwise start again):
  1. The a+b1 cut for the hidden-balls scene: workflow `wf_66ee347f-375`, worktree `.claude/worktrees/hb-combo`, branch
     `hb-combo`. If it committed: read `git -C .claude/worktrees/hb-combo log dev..hb-combo`, check the build
     (`node packages/drawlab/src/build.mjs --check`, `test-lab.mjs`, `plan.mjs --check`), merge into `dev` and push (a package
     change; if drawlab's `COLLAB_V` went up, `FORMAT` goes up at the next shell release).
  2. The zoom warm-up on both Quest 3s: workflow `wf_92b9ac55-7b9` (scratch worktree `.claude/worktrees/zoombench2`, hello
     moved aside there, nothing to commit; raw files `scratchpad/s4w/`). q3u's measurer finished; q3x's and the comparison
     were still running. If its overlay is still up: `cd .claude/worktrees/zoombench2 && node tools/bench/bench.mjs overlay
     clear hello` (it lapses by itself about two hours after it was put). Its verdict (the two hitches gone or not) goes into
     the plan's S4 row and a headset-runs part 57.
- **Waiting on the owner:** the hidden-balls look on q3u (`#drawlab&explore&scene=hidden`; a against b1, or a+b1 once merged),
  verdicts and *Send my choice*, then a spoken note: read with `node tools/notes/notes.mjs list`. Then HB's build into the
  shared parts (`BALLD`, `MOLC`) with the chosen cut, then AD. The owner restarts `fleet watch` once (leaving q3u out while
  wearing it) so the helper's relay output starts.
- Open findings: the ovary's cold-open stall (the renderer's main thread running, not yet named); q3u's exposome throwaway
  memory higher than q3x's (one run); the logbook still lacks posts for v357, v358 and the HB measurement (`tools/logbook/README.md`).
- Scratch worktrees left for the owner to remove when convenient (none holds work to keep): `zoombench`, `zoombench2`,
  `std-data`, and the merged `hb-scene`, `hb-count`'s, `std-zoom`'s, `zoom-warm`'s and `fleet-relay`'s worktrees.

**20:40.** The zoom warm-up checked on both Quest 3s (workflow `wf_92b9ac55-7b9`, 0.46M tokens): both hitches gone or much
smaller on both devices; one new hitch on q3x at 57.5 to 59.5 s (one sample, after a seek): repeat once. Numbers in the plan's
S4 row. The overlay had already lapsed (nothing left on the relay). Still running at the stop: the a+b1 cut (`wf_66ee347f-375`).

**20:50.** Unattended runs queued at the stop, to read in the next session (read-only: `node tools/bench/bench.mjs show <id>`):
- The hidden-balls plan on q3u (the second Quest 3 beside q3x's `wbha`/`ext5`): `20261209-194740-wkzz` (1 of 2) and
  `20261209-194741-7iiy` (2 of 2).
- The zoom warm-up repeated on q3x (overlay hello eac9c1b0 from `.claude/worktrees/zoombench2`, until 21:49): whole story
  `20261209-194952-u9t5` and hand-overs `20261209-194957-ijjl`: does the new 57.5 to 59.5 s hitch recur?
- The automatic long run after shell 358 follows on each headset by itself. All four headsets were seen at 20:45.

**21:10.** The cut a+b1 (plan row HB) built by a workflow (`hb-combo`, ef57bfec and its review's fixes fb2ed3b6; 546 of 546
checks, review found nothing blocking), merged into `dev` and released as **networks-v359** (FORMAT networks-77, since
drawlab's state may now read `ab1`). The owner's look in the Quest tomorrow can choose before, a, b1, a+b1, b2 or c. The
push waits until the two runs above (`ijjl`, `7iiy`) end, so they are not lost. The a+b1 cut is unmeasured on a headset;
the bench plan `hidden.json` now measures it too (about 9 minutes, two jobs).


**21:42.** The four unattended runs read (read-only; written up as part 57 of `docs/headset-runs-2026-12-08.md`, plan rows HB and
S4 updated). Hidden balls on q3u (`wkzz`, `7iiy`) agree with q3x's: b2 and c out, a the biggest saving on the 1M, b1 about 6
ms on the 1M and nothing by frame time on the 100k (120 Hz on both devices); frame times within about 0.1 to 0.7 ms. q3u's GPU
table is blank for the 100k, so b1's 100k GPU saving rests on q3x. The zoom repeat on q3x (`u9t5`, `ijjl`): the 57.5 to 59.5 s
stall did not recur (2 missed, 16.7 ms); the swap from crowd to protein at 61.5 to 63.5 s is the one stretch not clean (5 missed,
17.6 ms), smaller than at v357; a play-through without a seek would settle the seek question. **To pick up:** the owner's look
at the hidden-balls scene in the Quest, now with a+b1 (released as networks-v359); the a+b1 cut measured by `hidden.json`;
S5 restarted (stopped unbuilt); the logbook posts for v357, v358, v359 and these runs are still not in.

**22:05.** The logbook posts for 9 December are in (pushed to the test relay): v357 (the zoom starter), v358 (its warm-up and
the hidden-balls scene), v359 (the cut a+b1), the hidden balls on both Quest 3s and the zoom repeat on q3x, with four
frame-time charts and the headless picture sheet of before, a, b1 and a+b1. Nothing about the logbook is left open.

**22:30.** Can a web page get the picture of the headset's passthrough camera? Checked on q3u by bench scripts (nothing in the
app changed, no release). Through WebXR (`camera-access`) no: Quest Browser 158 has the functions, but `view.camera` stays
null as an optional feature and a required one is refused in 12 ms. Through the webcam route (`getUserMedia`) yes: after the
wearer pressed Allow, two cameras (640 x 480 by default, up to 1,728 x 1,728), 30 frames a second while the AR view ran at
about 106, no pose. **The camera permission for the test site is now granted in q3u's browser** until the owner resets it
(site settings, Camera). Written up as part 58 of `docs/headset-runs-2026-12-08.md`; the scripts are in `tools/bench/camera/`.

**23:15.** A new session (git current: `dev` = `origin/dev` at b2987a9c, networks-v359; `main` at v331; this machine has no
scratch worktrees left, so nothing to clean up). No new notes on the relay, so the owner's hidden-balls choice is still to
come. The owner's word at 23:10: "skip the adaptive detail for now but do the S5, also look into ... an overview over the
headsets on a desktop or tablet page with logged in relay password" (in the plan). Started: S5, data and sources as a
standard, again from its row (branch `std-data` from b2987a9c, worktree `.claude/worktrees/std-data`: a reading of topo's,
soil's and cdk5's lookups and S1 to S4's way, one Opus builder, three reviewers, one fix round given every finding, a check;
floor 360); and the look into row HO, the headset overview (readers on the relay's bench data, the adb helper's fleet care
and preflight, the page's own knowledge and the password pages; one proposal; a critic), which ends with the owner's
questions before anything is built. Row AD set aside for now.

**23:40.** The headset overview (row HO) looked into (workflow `wf_429a4d8c-0a9`, seven agents, 1.06M tokens against about 1.5M
said): the plan is the section *The headset overview (HO)* of `docs/plan-2026-12-08.md`. Most of the data is already on the test
relay (`GET /api/bench`: each bench page's report with release, model, battery, story; each adb helper's care with heat,
Wi-Fi, free space, the app in front), read today only by the cloud's `bench.mjs status`; volume only in the preflight table;
depth not reported; nothing switches bench mode off from outside the headset. Three slices: the read-only page (HO1), new
readings (HO2: battery and volume from the helper, depth and the end of bench mode from the page; a shell release), the actions
(HO3: screenshot by Meta's capture through the helper, bench mode on, renew and off, the day's settings, reload); about 9M in
all. The owner's questions asked (password, the bench-mode buttons, scope, when to build). S5's build still running
(`wf_ff0b94d3-667`).

**23:55.** The container restarted at about 23:45 and stopped S5's workflow in its builder: the builder had committed five
commits on `std-data` (d842e138 to de1f7b11: `DATAK`, the Sources tab's parts, the data template and `new.mjs --data`, the
test against TDATA, SDATA and CDATA, the docs) and written the release files for networks-v360 without committing them. The
workflow is resumed with the two readings from its cache and a builder told to finish from there. The owner answered the
headset overview's questions (plan section *The headset overview (HO)*): all three slices in one step, the recommended
answers to the rest. Started: its build (one Opus builder in `.claude/worktrees/headset-overview`, branch `headset-overview`,
release networks-v361 after S5's v360; three reviewers, a fix round, a check).

**00:40 (10 December).** Data and sources as a standard (row S5) merged from `std-data` and released as **networks-v360**
(FORMAT networks-77 unchanged): the shared lookup `DATAK` with each number's source, `dataSpots`, the Sources tab
(`dataRows`), groups `@data-data`, `@data`, `@data-pane`, floor 360, the starter `template-data` and `new.mjs --data`;
`test-datak.mjs` proves the decoder against TDATA, SDATA and CDATA to the last bit; review 21 findings (two medium), all
fixed; the architecture page written again after the fix round. Untested in a headset: next, the starter on both Quest 3s.
The headset overview (row HO) is still building in `.claude/worktrees/headset-overview` (`wf_0d97168d-c42`).

**00:30 (10 December).** A second container restart at about 00:20 stopped both runs in flight; both resumed from where they
were. The headset overview's builder (row HO, `wf_0d97168d-c42`) had four commits on `headset-overview` (42749aec to f70c2604:
the relay's overview jobs and care readings, the page's `renew` and `benchoff`, the helper's new readings and busy refusals,
`headsets.html`/`.js`/`.css` and its headless check, the tests, release networks-v361, SPEC 41 and the guides); a builder
finishes from there, then the three reviews, the fix round and the check. The data starter's measurement on q3x and q3u
(row S5, `wf_d6275c0c-738`, scratch worktree `.claude/worktrees/databench`, hello replaced by a data story there, nothing
committed) had put bench mode on for both (their twelve hours had run out); both headsets run the automatic short run after
v360 first (about 8 minutes from 00:26), then the overlay and the jobs. No push to `dev` until the measurement is done (a push
restarts the relay and drops the overlay).

**00:50 (10 December).** The data starter on both Quest 3s (row S5, `wf_d6275c0c-738`, 0.48M tokens; headset runs part 59):
a story from `new.mjs --data` in place of hello (overlay 8f3738f4, cleared at the end), every job at 120 Hz. q3x: played whole
8.39 ms, 0.84 missed a second, GPU 45 %; explore and the Sources tab 8.33 ms, 0 missed. q3u: whole 8.37 ms, 0.58 missed a
second, GPU 43 %; the Sources tab 8.34 ms, 0 missed. Single frames only (q3x 40.4 ms in chapter 1, 24.8 ms in chapter 3;
q3u 29.9 ms at explore's first stretch), the first-stretch family of row M5; the defaults stay. A job opens the Sources tab
with `{cmd: explore, tab: sources}`; picking a number by hand is untested. The scratch worktree `.claude/worktrees/databench`
holds nothing to keep.

**03:40 (10 December).** The headset overview (row HO) merged from `headset-overview` and released as **networks-v361**
(FORMAT networks-77 unchanged; dev had taken v360, so the release stamps were written again on the merged tree, merge
a1b8e6d1). `headsets.html` (`.js`, `.css`) on the test relay: a card per bench headset with each value's source and age,
Screenshot, Bench mode on, Renew, Bench mode off (on and off asked first), the day's settings (read only), Reload; the relay
takes from the overview only those fixed one-step jobs, for a headset that asked in the last ten minutes, one at a time, at
most one every 10 s, refused while a job runs (`tools/bench/SPEC.md` 41). Review: 28 findings (3 medium), all fixed; two test
gaps left (an open while the relay's job list fails; the in-flight guard at sign-out). Checks on the branch: relay/test
1937, adb/test 305, test-overview 41, test-tool 188, the bench test's rounds one by one (the whole file runs past 590 s).
The owner restarts `fleet watch` once on the laptop (the adb helper changed). Next: the page tried read-only against the
real test relay once the headsets run v361; then the logbook posts for v360, the S5 measurement and v361, and
`docs/history.md`. The worktrees `std-data` (merged), `headset-overview` (merged) and `databench` (scratch) are left for
the owner.

**03:45 (10 December).** The overview tried read only against the real test relay (headless, every request a read, no
button pressed, no console error): four cards; q3x and q3u on v361 running the automatic short run (buttons greyed while a
job runs, as meant), q3x's depth *granted, frames arriving*, q3u's *granted, no frames for 6 s*; q2s and q2c *not in bench
mode*; the volume everywhere and the Quest 2s' battery *unknown* until the owner restarts `fleet watch` (the helper there is
the old one). The logbook has the posts for the owner's two decisions of the night, v360, the S5 measurement and v361.
`docs/history.md` has v360 and v361. Left: the owner's look at the overview on a real tablet, `fleet watch` restarted,
perhaps `fleet mark q3u owner`; HB still waits for the owner's choice; `main` stays at v331 (ask about 12 December).

**04:00 (10 December).** The automatic short run after v361 finished on both Quest 3s before the docs push (all six parts
ok on each; the push did not lose it). The owner chose next: try the overview's buttons on the real bench headsets
(workflow `wf_915f7688-ab4`, three Sonnet agents: press, check against the relay's records, write up as headset runs part
60). Screenshot, the day's settings and Renew on q3x; Bench mode on for q2s and q2c, then off and on again on q2c; q3u
untouched. No push to `dev` while it runs (a push restarts the relay).

**05:50 (10 December).** The overview's buttons on the real bench headsets (`wf_915f7688-ab4`, 0.37M tokens; headset runs
part 60): every press done within seconds and confirmed against the relay's records. q3x: Screenshot (job pqxw), the day's
settings (0rzz), Renew (uajf, the end moved from 12:26 to 17:37); q2c: Bench mode off (3vbu; the status read *switched off
from the overview* and the page stayed off for the 3.7 minutes watched), then on again (md21, the page back in AR on v361
within about 20 s). Nothing pressed on q3u by the run. Before it began, the overview had already put q2s and q2c on (05:28)
and taken a screenshot of q3u (05:31), not by this run. The volume reads 0 % on every card, as the helper's own
preflight reads it (0 of 15). Untested: the 10 s gap and the busy refusal on real headsets, the new helper (the old one
ran), the page on a real tablet.

**05:55 (10 December).** The owner restarted the adb helpers with the new version ("new helper should run"); after about a
minute of start-up (*it has not read the page's id*) all four sat beside their pages again, the volume read from the
helper (0 % on all four). Started: `wf_77fe11d3-350`, the new helper and the relay's overview limits on the real headsets
(the 10 s gap, the refusals for a busy or unknown headset, the helper's own refusal during q2s's long run, the held
reopen on q2c watched past the helper's reopen trigger, the readings' ages); a check; headset runs part 61, and part 60
corrected if the new helper already ran at 05:36. q3u untouched. No push to `dev` while it runs.

**06:15 (10 December).** The new helper and the relay's overview limits on the real headsets (`wf_77fe11d3-350`, 0.39M
tokens; headset runs part 61, every result checked against the relay's records and the code). On q3x: an unknown headset
404, a screenshot 201 (job pm8k, 2.3 s), a second press while it ran 409 (one at a time), a third inside the 10 s 429 with
Retry-After 2, two steps or a script step 400. On q2s during its automatic long run: a press from the overview 409, and a
screenshot sent from the cloud refused by the helper itself (job x3xv) while the long-run part (tv41) went on undisturbed.
On q2c: *Bench mode off* at 05:56 kept the page off for 10.5 minutes, well past the helper's reopen trigger (120 s plus its
300 s gate, already open), so the hold works; *Bench mode on* at 06:07 brought it back in 2 s. Side effect: q2c's long run
waited while it was off. Readings: battery and volume on all four (volume 0 %, mute off; the volume's age grows only while a
job runs, the battery's stays fresh). Part 60 corrected: the new helper already read the volume at 05:36. Noticed, not
fixed: after ten minutes off the card says *not in bench mode* instead of *switched off from the overview* (the relay drops
a silent page); the helper's own refusal names no job. Untested: the helper's open refusal during a job, the page on a real
tablet, a worn headset. q3u untouched. Left: HB waits for the owner's choice; `main` stays at v331 (ask about 12
December); perhaps `fleet mark q3u owner`.

**06:25 (10 December).** The owner: "fix the two small things you noticed". Started `wf_94bbdde4-121` (plan row HO): the
helper reports its hold (`held=1` while it keeps a page closed after *Bench mode off* from the overview), so the card keeps
*off (switched off from the overview)* once the relay has dropped the silent page; and every refusal of the helper's while
a job runs names that job. One Opus builder on `dev` in the main checkout, two Sonnet reviewers, one fix round, a check.
The helper change reaches the headsets only after the owner restarts `fleet watch` again. Not pushed until it reports.

**07:20 (10 December).** From the analysis session (the one of headset runs part 58, not the session of the entries above):
the owner asked what an upgrade of three.js from r128 to the newest would take and where its dangers are ("i guess its
time for an upgrade"). Estimated from the sources and r187's own file; nothing built, nothing run in a browser or on a
headset. Written as plan row TJ and the section "three.js from r128 to r187 (TJ)" in `docs/plan-2026-12-08.md`: what was
checked, the counts, five steps (a half-day trial with both copies behind a bench switch first), the dangers, the sizes (the
trial about 1M tokens, the whole 10 to 15M by count, 20 to 30M as past runs ran). The owner's choice (multiple choice):
*After 14 December*, nothing until the owner says so. Docs only: no release, no logbook post. What to pick up is still the
*06:15* entry above.

**07:50 (10 December).** The overview's two small fixes are done (`wf_94bbdde4-121`, 0.88M tokens; commits b4ec3647 and
c14a1693; no release needed, the files are the relay's page and the adb tool): the helper sends `held=1` while it keeps a
page closed after *Bench mode off* from the overview, and the card then says *off (switched off from the overview): its
helper keeps the bench page closed until Bench mode on is pressed* once the relay has dropped the page (only while the
helper was heard in the last 30 s; a page entry always wins); every busy refusal of the helper's names the running job
where it knows it (its own, the page's, else the relay's list) and still refuses when it does not. The review (two Sonnet,
7 low findings) found the restart gap worse than thought: a restarted helper with the page gone opened the bench address at
once. The fix round fixed it: the hold is kept in the helper's `adb.json` (by `--name`, else the serial) and read at start.
Checks: adb/test 325 passed, relay/test 1939, test-overview 45, release and toc `--check` current. Untested on the real
headsets until the owner restarts `fleet watch` (the helper changed again).

**07:55 (10 December).** The owner restarted the adb helpers with the two small fixes ("new helper should run"); all four
beside their pages, idle, every long run done. Started `wf_8b8219e2-c80`: q2c switched off from the overview and watched
past the ten minutes (the helper's `held`, the card's wording once the page is dropped), then on again; on q3x, during a
short page job, a screenshot, a preflight and an open sent from the cloud (each should be refused naming the job; the open
refusal is new on a real headset). q3u untouched; headset runs part 62. No push to `dev` while it runs.

**08:45 (10 December).** The two small fixes tried on the real headsets (`wf_8b8219e2-c80`, 0.36M tokens; headset runs part
62): q2c switched off, after the ten minutes the card read the new wording from the helper, Bench mode on brought it back;
on q3x during a page job the helper refused a screenshot and an open, each naming the job, and the job went on. Then the
owner's restart test on q3u ("we do it on q3u since quest 3 is our main target"): with the tab open, a restart kept the page
closed and `held` came from the new helper's first ask; with the tab closed by the owner and a second restart, the helper
opened nothing (as meant), but it asked as `adb` without the page's id, so neither the overview nor the cloud could switch
q3u on (job 0klg expired); the owner opened it from the laptop. The owner: "yes build the fix". Started `wf_6a823ebc-be3`:
the saved hold keeps the page's id and a restarted helper asks as it; review, fix, verify; part 63 written beside it. Also
started `wf_214441bd-ea3`, read only: a reviewer's two suggestions the owner passed on (AGENTS.md to invariants, incidents to
`docs/history.md`, checkable rules into scripts; one running handover and one plan instead of dated pages); a proposal with
multiple-choice questions for the owner, nothing changed until the owner chooses.

**09:00 (10 December).** The look into the reviewer's two suggestions is done (`wf_214441bd-ea3`, 0.74M tokens; the
proposal sent to the owner as a file, kept in the scratchpad as `rules-and-paperwork-proposal.md`). The owner chose every
recommended answer: the full split, the guard hook after a trial, `docs/now.md` and `docs/plan.md` rewritten in place, the
old dated pages frozen where they are. Written as plan row RP. It starts once the saved-hold fix (`wf_6a823ebc-be3`) is in
and pushed, one step at a time, each its own commit, checked and pushed. Until the paperwork step lands, this page and the
plan page go on as before.

**09:45 (10 December).** The owner: after the guard hook (plan row RP, step 1), the rest of RP waits until after the event
on 14 December; then one discussion about the docs as a whole, three.js (row TJ) and improvements of this kind; until then
we work with the current state for the event. Running now: the saved-hold fix (`wf_6a823ebc-be3`), the guard hook in
log-only mode (`wf_6efc72ee-22e`), and, on the owner's ask ("could not find the new things and the one that i should check
out, can you add these to the experiments?"), Draw lab (the Hidden balls scene) and six example stories from the new
starters (network, cell, proteins, body, zoom, data) put in the Experiments list (`wf_b6399544-b8b`, worktree
`starters`, branch `starters-shown`; a package change, merged into `dev` once checked).

**09:50 (10 December).** The guard hook stays in log mode until after the event (the owner's choice). The owner asked for
the event's laptop tools (plan row EV): `fleet open <url> all --ar`, `fleet setup` with the venue Wi-Fi, a live console
page with per-headset actions, `fleet ready`, mirroring with scrcpy. Design running read only (`wf_1fe539cc-355`); the
build starts once the saved-hold fix (`wf_6a823ebc-be3`, in its fix round) is pushed, since both change `adb.mjs`.

**10:00 (10 December).** The saved-hold fix is in and pushed (`wf_6a823ebc-be3`, 1.06M tokens; commits 4d8b9180, 2bc5b646;
plan row HO; headset runs part 63 written beside it): the hold the adb helper keeps after *Bench mode off* from the
overview now saves the page's id, and a helper restarted with the bench tab closed asks the relay as that id, so *Bench
mode on* from the overview (or `bench.mjs send open --to adb --hs <id>`) reaches it again. A hold saved by the old helper
takes its id from the relay's helper list if the relay still lists it (ten minutes); otherwise the helper says how to open
the page by hand (`node tools/bench/adb/adb.mjs open --serial <address>`). Eight low review findings, all dealt with; every
check green. Untested on a real headset: the owner restarts `fleet watch` once, then the closed-tab test on q3u again.
Still running: the Experiments cards (`wf_b6399544-b8b`, worktree `starters`) and the event's laptop tools
(`wf_c4eece89-776`, plan row EV, worktree `event`, branch `event-fleet` from 2bc5b646).

**10:05 (10 December).** The Experiments set has its new cards (`wf_b6399544-b8b`, 0.93M tokens; branch `starters-shown`
merged, pushed f13c012b; plan row HB): *Draw lab: hidden balls* now opens on the Hidden balls scene after its 8 s title,
and six example stories, one from each new starter (network, cell, proteins, body, zoom, data), play without a voice. None
has an order (a per-story smoke block fails without a recording). Open for the owner: whether Draw lab and the six stay in
*Take all stories* and the performance run. Untested in a headset. Still running: the event's laptop tools
(`wf_c4eece89-776`, plan row EV).

**10:10 (10 December).** The owner: the q3u retest of the saved-hold fix waits for the event tools, so one `fleet watch`
restart covers both (the q3u closed-tab test and the event tools' first try together).

**14:00 (10 December).** The event's laptop tools are built and pushed (`wf_c4eece89-776`, 1.19M tokens; merged at
467dae85; plan row EV): `fleet open`, `fleet setup`, `fleet console`, `fleet ready`, `fleet mirror`, the runbook's laptop
section and `docs/event-fleet-check.md`, the owner's five-minute check. Review 2 medium and 21 low findings, every one
fixed; every check green; nothing tried on a real headset. Next: the owner pulls `dev`, restarts `fleet watch` once and
runs the five-minute check, then the q3u closed-tab retest of the saved hold; wwiznet's address asked. Started beside it: a
second look (ultracode on), fresh console pictures after the fix round and an adversarial check of the Wi-Fi password, the
AR press, the hold and the console's lock-down.

**14:15 (10 December).** The owner pressed *Bench mode on* for q3u in the overview at 14:10:47 (job coj4, done): q3u had
been off since *Bench mode off* at 08:47:48 (job 5g09), its page no longer listed, its helper asking under the page's id
with `held`; the helper took the open and q3u was idle in bench mode within seconds, then took its automatic *after an
update* plan (the Experiments cards). The full closed-tab retest (off, tab closed, `fleet watch` restarted, on) follows once
that plan ends, with the owner's restart for the event tools. The owner also gave wwiznet's stand-in for the check:
`https://iker.lab.lbi-netmed.com/` (three.js's own *START AR* button, shown only on a headset; its *Ideas to explore* panel
may cover it). The entry times above, 10:05, 10:10 and 14:00, were corrected from the commits' times.

**14:25 (10 December).** The owner pulled `dev` and restarted `fleet watch` (all four headsets, no names typed: `fleet
watch` alone serves every named headset). The q3u closed-tab retest passed (headset runs part 64; plan row HO): Bench mode
off, tab closed, restart, the helper still asking under q3u's id with `held`, Bench mode on brought the page back in about
20 s. Next: the owner's five-minute check of the event tools (`docs/event-fleet-check.md`, with step 4b on
`https://iker.lab.lbi-netmed.com/`); the second look (`wf_fdf00e7c-fb6`) still running.

**14:35 (10 December).** The second look at the event tools is in (`wf_fdf00e7c-fb6`, 1.65M tokens; plan row EV): 56
findings, 8 medium, 48 low, none refuted by the skeptics, and the console's look at 1280x800 (sheet in the scratchpad,
`event-look2/console-sheet.jpg`). The medium ones: the Wi-Fi password recallable with the Up arrow, shown on a non-TTY
stdin (Git Bash), a button inside a link pressed, no old-helper warning in the console, Reopen's bench page told by the
hash, a page's link unquoted in a ready-made command, the Bench page action following `--site`. Started the second fix
round (`wf_850d89a9-816`, worktree `event2`, branch `event-fleet-2`): every finding, a look again, two reviewers, a fix
round, a check; merged into `dev` once checked. The owner's five-minute check runs meanwhile on the pushed tools.

**14:55 (10 December).** The owner's five-minute check of the event tools on q3x, q2s and q2c (headset runs part 65; plan
row EV): everything worked, the event site, three.js's AR example and the owner's wwiznet stand-in
(`https://iker.lab.lbi-netmed.com/`) went into AR, the mirror worked, Bench page brought both back; one fault: our test
site on a bench headset comes back in bench mode with its bench bar over Enter AR. The second fix round was stopped after its
first two commits (06825c7f the Wi-Fi password, 7da8b443 the AR press) and restarted with the owner's results
(`wf_aa030ac3-ab7`, worktree `event2`, branch `event-fleet-2`); when it is merged the helpers need one more `fleet watch`
restart.

**15:05 (10 December).** The owner: "we should also put all headsets into a room, so lets also add that, or could be done
by giving an url?" It already works by address (`fleet open "https://stories.lbi-netmed.com/#s=XYZ" all --ar`, `&fresh` for
the defaults on joining); made one step in the second fix round (`fleet open ... --room XYZ [--defaults]`, a Room box in the
console, the five-minute check's step 7). The round was restarted once more for it (`wf_cedee5a4-096`; the first two commits
kept).

**17:05 (10 December).** The event tools' second fix round is merged into `dev` (`wf_cedee5a4-096`, 1.32M tokens, with the
two stopped starts 1.81M; merge f9a2fc2f, fourteen commits 06825c7f to 5013ceb2; plan row EV). The check passed: all 25
rounds of `tools/bench/adb/test.mjs` green, release, toc, scan, arch and guard checks fine after the merge. Done: the Wi-Fi
password (no history, no echo, `--password-file`, `FLEET_WIFI_PASSWORD`), the AR press (never a link, a language switch, a
faded box or a take-away word such as *Remove AR*), the hold and its locks, the owner's fault (`bench=off` and the kept
bench mode forgotten when this app is opened from the laptop; Bench page puts it back), the console's lock-down and look,
the owner's day (the owner's headset left out of `all`), the rooms (`--room XYZ [--defaults]`, the Room box and the Shared
room column). Left: pw-10 (the relay's ghost presence after a force-stop, a device check) and hold-8 (a laptop hold reads as
*switched off from the overview* in `bench.mjs status`; a CLAUDE.md line says it until the relay carries `held=laptop`).
Next: the owner restarts `fleet watch` once and re-checks (the test site in AR with no bench bar, step 7's room, several
headsets at once, `fleet setup` if wanted); every result above is against stand-ins until then.

**17:25 (10 December).** The owner asked how the headsets get the relay's password: "is there a way to give the headsets
the password for the relay via adb or a link or something or should i just host the relay locally without a password?"
Not by a link (the house rule); a laptop relay without a password costs a certificate accepted by hand on every headset.
The owner chose *Build fleet password*: `fleet password [names|all]` puts the main relay's password into each headset's
event-site page through its own Shared dialog over adb (v331's path), asked hidden or from `FLEET_RELAY_PASSWORD`, checked
once from the laptop first; `fleet setup --relay-password` on the cable. Started as `wf_9bd301c9-8d0` (worktree `relaypw`,
branch `fleet-password` from 44196436; plan row EV). When it is checked: merge, push, one more `fleet watch` restart, and a
one-headset try by the owner (q3x).

**19:50 (10 December).** The relay's password from the laptop is merged into `dev` (fc8b5401, plan row EV): `fleet password
[names|all] [--check] [--forget] [--replace] [--yes]` (the event site and `main.lab.lbi-netmed.com` by default; the word
asked hidden or taken from `FLEET_RELAY_PASSWORD`, which no process it starts inherits; one check from the laptop first, so a
wrong word touches no headset; each page given it through its own Shared dialog, v331's `#shHome`/`homeTry` or
`#shPass`/`authTry`; the first refusal stops the rest, since the relay counts wrong tries per address; over Wi-Fi it warns
that adb is not encrypted and asks; `--check` asks the relay whether each kept word still works), `fleet setup
--relay-password` on the cable, the console's Relay password (More, or the ticked headsets' bar). The page is left on the
site in 2D, held from the laptop: `fleet open --bench` or the console's Bench page puts a bench headset back. Reviews: 16
findings, one medium (a stale kept word read as kept), all fixed; the adb helper's test 494 checks, 0 failed, the round
`relaypw` proving three words in no output, adb command or environment, address, page message or file. 1.05M tokens
against about 1M said. Untested on a real headset: whether Quest Browser's page takes the typed word and Enter from
DevTools, whether the venue's network reaches the relay, whether the laptop's browser offers to save the console's field.
Next: the owner pulls, restarts `fleet watch`, and tries `fleet password q3x` (cable or the owner's own Wi-Fi), then
`fleet password q3x --check` (`docs/event-fleet-check.md`, step 8); the second fix round's re-check is still the owner's.

**02:10 (11 December).** The owner tried `fleet password q3x` over Wi-Fi (headset runs part 66): the laptop's check, the
Wi-Fi question, the open in place on the event site (v331, its kept room ZLP), the page's own check of its kept word and
`--check` all worked on the real Quest 3, and `fleet open --bench q3x` gave it back (idle in bench mode, in AR, v361). q3x
already kept the word, so the typing into the Shared dialog did not run: still untested on a headset. Next: `fleet password
all --check` shows which headsets keep no word; `fleet password <that one>` tries the typing without forgetting anything (or
`fleet password q3x --replace` if every one keeps it); if the typing fails, the word goes in by hand as before.

**02:20 (11 December).** `fleet password q2s --replace` (headset runs part 67): the kept word forgotten, the word typed into
the Shared dialog from the laptop, Enter, *kept and accepted* within a second, the page using main.lab.lbi-netmed.com. So
the typing works in Quest Browser, and with part 66 every step of `fleet password` has run on a real headset (v331). It took
the field for a relay that asks (`#shPass`), the page being in room ZLP; *Use the relay* (`#shHome`, a page in no room that
never kept the word) is the same typing in another field, not yet run on a headset. q2s is held on the event site until the
owner runs `fleet open --bench q2s`.

**02:40 (11 December).** The owner asked whether, once there is a fleet, the network's and the relay's passwords can be
typed once for all of them. Yes: `fleet password all` (the relay's, every headset on the Wi-Fi at once) and `fleet setup
--ssid <venue> --relay-password` (both, typed once at the start, each headset in turn on the cable); the Wi-Fi only where
that network is in range, and `fleet setup` not yet run on a real headset. The owner's choice: each headset gets the Wi-Fi
and both passwords when it is first added to the fleet, and "also give the option to read all from a text file so that i
do not have to type it each time". So the passwords file (plan row EV): `~/fleet-passwords.txt` by default (or
`--password-file`, `FLEET_PASSWORD_FILE`), `wifi:`, `wifi-password:`, `relay-password:` lines, read by `fleet setup`,
`fleet password`, the console and `ready`/`preflight`, never written, refused inside a git working tree; this relaxes the
rule that the relay's password is never in a file, for the laptop tools only, on the owner's word (AGENTS.md's line to be
reworded at the merge). Started as `wf_addcc233-c0b` (worktree `pwfile`, branch `fleet-pwfile` from e1494b5f). When it is
checked: merge, push, AGENTS.md's rule line, a `fleet watch` restart, and the owner's try (write the file on the Mac,
`chmod 600`, then `fleet password q3x` with nothing typed).

**04:10 (11 December).** The passwords file (plan row EV) is built, reviewed, fixed, checked and merged into `dev`
(2745ec80, `wf_addcc233-c0b`, 1.06M tokens against about 1M said). One text file the owner keeps outside any git tree,
`~/fleet-passwords.txt` by default (`--password-file`, `FLEET_PASSWORD_FILE`, `--no-password-file`), with `wifi:`,
`wifi-password:`, `wifi-security:`, `relay-password:` and `relay:` lines; `fleet setup` then asks only each headset's name
and gives the Wi-Fi and the relay's password on the cable (`--no-relay-password` leaves the relay's out); `fleet password`
asks only the Wi-Fi question; the console's Relay password dialog has a button that sends no password; `ready` and
`preflight` take the network's name from it and only warn on a fault in it. Never written, copied or printed; faults by line
number and label only; refused inside a git tree (a home folder that is itself a repository is named, with another place
suggested); warnings for a mode others can read (`chmod 600`), another owner or a folder others can write to. Review: 16
findings, four medium, all fixed; two kept on purpose and said in the output (a stale relay password stops setup, with
*Run again with --no-relay-password*; the file's relay beats `--site`). The adb helper's test 515 checks, 0 failed (round
`pwfile` 21, its secrecy proof with four words in up to 12 forms). AGENTS.md's rule line about the relay's password now
names the one file allowed (the owner's word of 11 December). Untested: the owner's Mac (TextEdit's substitutions, the mode,
zsh's `~`), a real headset joining with the file's Wi-Fi password, `fleet setup` on a headset at all. Next: the owner
restarts `fleet watch` after `git pull`, writes the file (runbook, "The passwords file", nano first), `chmod 600`, then
`fleet password q3x`; q2s is still held on the event site until `fleet open --bench q2s`.

**04:50 (11 December).** The owner asked whether dev's release (networks-v361) ran on all Quests, in multiplayer and with
every story ("i only need it for the current dev"). Found: on all four Quests the short run after the release, the long
run and the packages' short run (the Draw lab and the six starters) finished, 60 jobs, no failed step, no page error, 31
of 33 packages opened (hello and cellstress aside), the Quest 3s' means 8.3 to 8.6 ms; not done on v361: several headsets
in one room (last on v351, part 48), every story played whole (only hello), the full headless suites (last on v326). The
owner chose the lean way (scripts summarise each report): `wf_45e33147-f0c` (one agent runs all four in one bench room,
then every story whole on q3x and q3u at once; about 3 hours) beside the headless suites here (relay, smoke, audio, live,
then collab and the update from `main`'s v331), about 1M tokens said. q3u's bench page opened again on the owner's word.
**No push to `dev` until the headset run ends** (a push restarts the test relay and loses the jobs).

**09:00 (11 December).** dev's networks-v361 tested before the event, the owner's lean way. **On the headsets**
(`docs/headset-runs-2026-12-08.md` part 68): all four Quests in one bench room, 16 of 16 sync points on every headset;
every story whole on q3x and q3u, 64 jobs, all reached explore, no failed step, every story within budget but the dive (9.16
ms on q3x, 9.49 ms on q3u, as known since part 25). **The suites on v361** (headless, here): relay 1939 passed, 0 failed;
smoke 95 of 98 blocks, two of the three reds green alone (studio, studio sequences), *studio texture swaps* red alone too
(its two test pictures answered 404); audio one red in the suite run, green alone; live all good; update from `main`'s v331
all good. collab: the full run was cut at 75 minutes in its 32nd round (515 ok, 19 failed) and its main run threw at its first
story, so no story's own checks had run: the test still called airports' `setCloseK`, gone in v341 (F4); fixed to
`setNum('closeK', 20)` and a flag `--stories` added for the main run's own part (540a82f4, test only). Alone, nine of the
eleven red rounds went green (ships, smooth, hands, reset, hold, autojoin, studio, camera, preview; output too); `--all` failed
again (the All stories circle's arc: the grip grabs nothing, 2 checks); `--stories` twice (424/4, 426/2): *fresh shared space*
failed both times (2 checks: the two presses moved no page); the explore Recenter check and nearby's peer-to-peer rejoin
failed once each and passed again (nearby: red alone once, green inside the second `--stories`: flaky). The three repeating
reds (fresh shared space, the arc grip, studio texture swaps) went to `wf_df80c5c7-0fe` at 08:40: an investigator each
(cause, the test's or the app's, the same check run on `main`'s v331), one adversarial check, test-side fixes applied, one
review; an app fault is only reported, for the owner to decide. Cost so far: the headset workflow 0.26M tokens.

**10:30 (11 December).** networks-v362 released on `dev`: the three repeating reds of v361 found and fixed (plan row TD).
The All stories circle's arc: a grip aimed at one of its Stories cards grabbed nothing and skipped the lock notice
(`grabStation` passed over a hover of kind `home`; `arcHit` now takes that card's point), an app fault also in `main`'s
v331, untested on a real headset. The scripted fresh shared space: `HOST.collab.fresh()` had been the v328 key getter since
v328 (two `fresh` keys in one object; an ESLint duplicate-key pass over the shell and every story found no other); renamed
`freshSpace`, the buttons never touched. The studio's texture swaps and sequences blocks: their pages block the service
worker (a race, one run in three, also on v331). Checked on the v362 tree alone: relay 1939/0, collab `--all` 28/0,
`--reset` 16/0, `--stories` 428/0 (every story's room checks, peer to peer, nearby, names), texture swaps three runs and
sequences green. Reviewed by two Sonnet reviewers (the grip: none; the API and tests: the whatsnew text rewritten, one low
note kept: a smoke block leaves its context open when a step throws, as before). Open for the owner: whether `main` (v331)
takes the grip fix before the event; untested on a headset. Agents' cost for the whole test: 1.10M tokens.

**11:50 (11 December).** The owner, at the venue: "i meant put the current dev on main" (after first picking a hotfix of
v331 in the dialog by mistake: nothing of the hotfix was built). Before moving, the rest of the full tests on v362
(b2e384c1): smoke 96 of 98 blocks (`studio press` green alone; `goggles` *the game is not drawn in the scene* red in the
suite and once alone, then green three times alone and green on v361: intermittent, 2 of 6, sent to `wf_23bc26b8-fc6`),
update from `main`'s v331 all good, live all good, collab `--token` good, the studio's ik 79/0 and images 123/0, every
build's `--check`. `main` fast-forwarded d20a23a5..36d72593 at 11:45 (388 commits); stories.lbi-netmed.com and
main.lab.lbi-netmed.com served networks-v362 at 11:47, three times in a row. The event tools' hooks in the app (the Shared
dialog's password fields, `HOME_RELAY`, `auth`, `dialog`, `realignNow`) are the same in v331 and v362, so `fleet password`
and `fleet open --room` should work as tried on v331 (untested on v362 on a headset). Also: `tools/bench/adb/mac-setup.sh`
(36d72593), a fresh Mac made ready for the fleet tools in one script, for the owner's laptop at the venue (untested on a
real Mac). The owner's venue network is a router of their own; the passwords file takes a name with spaces as written.

**12:30 (11 December).** The goggles red traced (`wf_23bc26b8-fc6`, an investigator and a verifier): the test's, not the
app's. `HOST.flight.debug.page(true)` only asks for the goggles (`S.want`); they go on at the page's next frame, where
`run()` knows the head, and the game is drawn in that same frame. The test's wait passed at once because the headset step
before it had already built the proteins, so it often read the state a frame early. The same in v331 (11 of 12 red under
load there too): nothing a wearer sees, nothing for the event. The wait now also needs `state().on` (every check kept):
13 of 13 and 6 of 6 green alone in the scratch copy, green once here. A test change only, on `dev`; `main` stays at v362
(the smoke file is no app file; moving `main` for it is the owner's call).

**22:30 (11 December).** The owner at the venue, setting the headsets up with `mac-setup.sh` and the fleet tools: a
wrong Wi-Fi name fixed in the passwords file; `fleet` missing in a Terminal opened before the script (the long line);
Physical space features cannot be set over adb (by hand only; our findings say keep it on); several Quest 3S registered
to an organisation (work or school setup, an 8-character code, falling back after pairing) left out until their admin
releases them; the first pairing fails while system versions differ (the owner); the setup loop, sideloading system
updates and copying one Quest Browser to the others answered, untried here; what occlusion hides answered. All of it in
`docs/event-runbook.md`, "At the venue: what came up on 11 December 2026". The owner added every headset that set up;
the console, `fleet ready` and the room on v362 not yet reported back. `main` and `dev` serve the same app (v362); `dev`
is ahead by docs and the goggles test only.

**00:15 (12 December).** The owner asked for two room features on `dev`: presenter mode (plan row PR) and stories
switched off on the arc (plan row AC); the four answers (all the recommended ones) are in the plan's rows. Building in
`wf_11bb2a49-c28` (two Opus builders one after the other in `.claude/worktrees/presenter`, branch `presenter` from
91f6de20; two Sonnet reviewers; one Opus fix round with every finding; a Sonnet test run). No bench jobs: the headsets
are at the venue. When it ends: read its result, merge `dev` into `presenter` (docs written meanwhile), release v363
(VERSION, `release.mjs`, `whatsnew.json`, `arch.mjs`, AGENTS.md's line), fast-forward `dev`, push; `main` stays at v362.

**12:15 (12 December).** Presenter mode (PR) and stories switched off at the circles (AC) released as **networks-v363**
(FORMAT networks-78) on `dev`, 8b856cb7, pushed; `main` stays at v362 for the event. The workflow's tests all passed
(collab `--presenter`, `--arcoff`, `--same`, `--reset`, `--hold`, `--all`; relay test 1,939; smoke headset, home, start
page headset, start page, packages order; every build's `--check`); 0.94M tokens against 3 to 5M estimated. Nothing tried
on a real headset yet. The owner still has bench headsets with them until Monday morning (when they join the event
fleet): a group bench plan for them, `bench/plans/presenter.json`, is being written (`wf_ee0a5f50-e5c`: Opus builder,
Sonnet review, Opus fix; no bench job sent). Next: when it ends, read it, push it (tools only, no release), and once
`bench.mjs status` shows two bench headsets by name (the owner starts `fleet watch` on the laptop), run
`node tools/bench/bench.mjs run presenter --hs q3x,q2s` (or whichever two listen) and write the result up
(`docs/headset-runs-2026-12-12.md`). Before Monday morning the owner stops `fleet watch` (Ctrl+C); those headsets then go
onto `main` (v362) with the others.

**13:15 (12 December).** The bench plan for v363 (`bench/plans/presenter.json`, its probe, SPEC 43; `wf_ee0a5f50-e5c`:
builder, review with 9 findings, all fixed or said; 0.68M) pushed with the CLAUDE.md line, and run on the four bench
headsets the owner had started from the laptop: `run presenter --hs q3x,q3u,q2s,q2c`, group `g20261212-125908-txuw`, every
step on every headset passed (`docs/headset-runs-2026-12-08.md` part 69; the pictures show the presenter's beam on both
Quest 2 and the arc without the switched-off cards). Open: nothing for this; the owner's own try with real hands, and
whether `main` takes v363: asked at 13:20, the owner chose to keep `main` at v362 for the event (*Keep main at v362*);
the new features wait until after the event. Before Monday morning the owner stops `fleet watch`.

**14:45 (14 December).** The event is over (14 December, the main site on networks-v362, room FJV). The owner, after
the checkout was checked current (`dev` = origin/dev at 3dc3b2d, `main` at v362, 16 commits behind, nothing of its own): "event is
over, check the logs of the 14th, repair the cdk5 thing from the note and give me the command to add my headsets back to
dev testbench and lets plan the three.js update"; later "you can use all 4 headsets for benchs from now, will let you know
when i need one" (CLAUDE.md's headset line says so). **The headsets:** q2c, q2s and q3u came back listening in bench mode
on v363 by themselves; q3x's helper opened its bench page within about five minutes; all four idle in AR at 14:35 (the
laptop's way back, runbook section 6: `fleet open --bench <names>`, then `fleet watch`). **The logs of the 14th**
(`wf_cf693083-136`, 0.79M tokens: three readers, a writer, a verifier): headset runs part 70. Only two of about 22
event headsets sent a run log (both Quest 3, AR): lined up in every sample, no crash, reload or error; ppicell's explore
took the automatic quality ladder to 5r twice (3 and 5 minutes back to 0); a 985.7 ms freeze at the change to topo; 15
story changes in 9 minutes on one headset with no recorded cause; an 8.9 s gap as ppicell opened; in standby the relay
link was lost for about 7 minutes (8 retries, then none until waking; back 3 s after waking). The 13 other logs are bench
headsets on the test site overnight (hidden AR studio sessions, the Stories page). **The cdk5 note**
(20261211-113952-hzp4, recorded at the venue on v331 in chapter 3, transcribed today: "[Here] the small networks vanish
when I move in with my head like the networks did before. That shouldn't happen."; still open until its fix is pushed):
building in `wf_327b8f7e-d3e` (worktree `.claude/worktrees/cdk5near`, branch `cdk5-near` from 3dc3b2d: an Opus investigator
and a Sonnet sweep of every story for leftover eye fades, an Opus builder, two Sonnet reviewers, an Opus fix round, a
check). The lead: cdk5's `eyeFade` (`sets/core.js`) and its net's near fade (`sets/net.js`) are still there although
v281 meant to take them out. **The three.js upgrade (plan row TJ)**: planning in `wf_3f113a11-499` (three readers, three
Opus planners: a trial switch first, a compatibility file, stepwise releases; a judge; one plan with the owner's questions
as multiple choice), read only. Next: when the cdk5 fix is in, merge it into `dev`, push (a package only, unless an engine
part changed), check it on q3x and q3u, mark the note done; the three.js plan into this page's plan and the owner's
questions as a dialog.

**15:20 (14 December).** **The cdk5 fix** (`wf_327b8f7e-d3e`, 1.07M tokens: investigator, sweep, builder, two reviewers with 10
findings (2 medium: the veil is still keyed to the head, frame time with the head inside the balls), fix round, check:
all PASS) is on branch `cdk5-near` (6f3783c, be50b42; cdk5's package only, no shell release): the core takes no eye any
more (`eyeFade` gone), the net's near-eye fade gone; the veil, the depth cue and the size caps kept. The premise was wrong:
v282 brought every near-eye fade back on purpose, so cdk5 is now an exception, written into AGENTS.md, stories.md "A free
head" and history.md (d4a6363, local). Being measured before and after on q3x and q3u at once (`wf_91846047-31f`: the
fix as a bench overlay, view near and inside, the whole story); no push until it ends. **The owner's choice** on the other
stories' near-eye fades (asked "where are fades atm?", then multiple choice): *Take out the hides*, "Everything that makes
a part vanish near the eye goes in those eight stories, the dive's clear ball included; the gentle dims and size caps that
hide nothing stay" (dive, zoom, the LBI tour; topology, the tutorial's guide, nmd's discs, the pass story's light shafts,
endo's glass; PET's shrinking scan points, the exposome's size cap, endo's 25 % dim and the guide's dim stay; the flock,
the fish and sharks untouched; the robots' backing off not asked). Building in `wf_082c141e-0d4` (worktrees `hidesA` and
`hidesB`, branches `near-hides-a` and `near-hides-b` from d4a6363: two Opus builders, a review and a fix round each, one
check). After it: AGENTS.md's free-head line and stories.md's section say the new rule for every story (not an exception
for cdk5), the three branches merged, near and inside measured on q3x and q3u, the release notes.

**16:00 (14 December).** **cdk5 pushed** (merged at 2ef7d62, dev at dab80cc; the note 20261211-113952-hzp4 marked done)
and **checked with the head inside the small network** at the owner's spot on q3x and q3u (`wf_6dcc6efa-4dc`, 0.43M;
headset runs part 72): drawn and whole at 0.45, 0.30, 0.15 m and between NTRK2 and BDNF, 8.33 to 8.36 ms, no cost.
**The hides, first half** (dive, zoom, the LBI tour): branch `near-hides-a` (worktree `hidesA`, 42b60ba and the fix
round's bf1e11b) reviewed by two Sonnet reviewers (`wf_440f3594-de0`, 0.50M: 2 medium, the park's shadows cut square when
leaning in, now capped at 320 px, and frame time near the eye untested; 6 low), fixed and checked (all PASS: test-dive 23,
shot.mjs checks K and M, smoke free head, lbi, micro). The dive's nucleus fade and two size fades are now measured from
the seat, never from the live head (deleting them outright broke the 0.35 m rule from the seated eyes); the LBI tissue
splats became a 250 px cap and a 40 % dim. **The second half** (topology, the tutorial's guide, nmd, pass, endo) still
building (`wf_24fed35d-721`, worktree `hidesB`). **three.js**: the plan is on `dev` (f65df1c, the section "three.js from
r128 to r187 (TJ)" of `docs/plan-2026-12-08.md`); the owner's answers: the trial plus an inventory of what r187 already
has of ours ("i think sharp text layers should already be in there"; r187 is npm's newest), on `dev`, **r187's own look**
(not the recommended one), today's layer (stage A). Running: `wf_7fc771ae-1af` (the headless trial in two scratch copies
of dev under `/tmp/claude-0/s/752934113924/scratchpad/threejs/trial/`, a throw-away shim for the loud faults, same.mjs
over every story, test-own, three smoke blocks; the inventory checked against r187's sources; a report with gate 1's
questions). Next: when hidesB is in, merge both hides branches, the free-head rule rewritten for every story, near and
inside on q3x and q3u, push; the trial's report into the plan and gate 1's dialog.

**16:10 (14 December).** **Why not three.js's WebGPU renderer** (the owner's question): checked by `wf_9ed5942e-928`
(0.66M) and a read-only probe on q3x and q2s (headset runs part 73; the answer in the plan's section "Why not three.js's
WebGPU renderer"): it draws our 266 custom shader materials blank, skips the 19 patches, draws points 1 px; all at once;
not faster on 1 December; new today: the Quest Browser 158 offers `XRGPUBinding` on Quest 3 and Quest 2. **The owner's
answers** (multiple choice): r187's WebGL renderer for the move (the plan stands); *Yes, now beside the trial*: measure
r187's WebGPU renderer on real WebGPU in a headset session against its WebGL renderer, on a test page outside the app.
Building: `wf_9a099b46-b8b` (worktree `.claude/worktrees/wgpu`, branch `webgpu-test` from 5c1c62e6: the 1 December page
`bench/exp/multiview/` brought back from caeea052 with a variant `r=webgpu` and GPU timestamps `ts=1`; an Opus builder,
a Sonnet reviewer, an Opus fix round, a check). Then: merge and push to `dev` (tools only, no release), the measurement on
q3x and q3u at once from `/tmp/claude-0/s/752934113924/scratchpad/wgpu/plan.md`, a headset-runs part, the answer to the
owner. The page stays until the owner says (they had it deleted on 7 December).

**16:40 (14 December).** **Nothing vanishes near the eye, all eight stories on `dev`** (15016535; packages only, no
release): `near-hides-b` (`wf_24fed35d-721`, 0.59M: one builder, a reviewer, a fix round, a check, all PASS; topology's
H&E cells and nmd's discs keep the size they had where their old fade began, measured from the eye's distance to their
centre; the tutorial's guide no longer hides; nmd's aisle dust no longer fades; the pass story's light shafts dim to 35 %
instead of fading out; the endotypes' glass no longer fades) merged with `near-hides-a` (the dive, One thread, the LBI
tour); cdk5 rebuilt after the merge (its `look.js` from topo), smoke cdk5 ok; the rule rewritten for every story in
AGENTS.md, `docs/agents/stories.md` ("A free head", "Nothing vanishes near the eye") and `docs/history.md`. The merged
worktrees `cdk5near`, `hidesA`, `hidesB` and their branches removed (clean and merged). Measuring on q3x and q3u at once:
`wf_6c36713e-e2e` (a close-up plan at the risky moments, the whole dive, zoom, lbi, topo and nmd against part 68, a
headset-runs part 74). The WebGPU test page waits for the headsets after that.

**16:50 (14 December).** The owner: "measurements are not that important now, we need to redo them anyway if we move
three versions i guess, so lets make sure nothing blocks this". So the near-eye measurement `wf_6c36713e-e2e` was stopped
after its plan writer (no job of ours had been sent; the headsets' own *after an update* runs left alone): the eight
stories' near-eye change stays unmeasured on a headset until the three.js move's own runs (plan row TJ, slices 0 and 6).
Nothing waits on a headset now; docs go out at once.
The owner on the WebGPU test page (multiple choice, typed): "finish, and measure once ready, the routine checks should
never stop a push or block a check we need, the checks for the three move have priority for now". Written into CLAUDE.md
("The headset never holds back a push"): no push waits for any measurement; the relay already hands a cloud job before
any queued automatic part (`benchOrder`), so nothing needed to change in the bench. The WebGPU page `wf_9a099b46-b8b`
finishes, is merged and pushed, and is measured on q3x and q3u as soon as it is in.
Corrected by the owner the same minute: "pushes should be held back if we wait for measurements, routine measurements
should not hold back pushes". CLAUDE.md and the plan now say so: our needed measurements hold pushes while they run, the
headsets' routine runs never do.

**17:50 (14 December).** **The r187 headless trial is done** (`wf_7fc771ae-1af`, 0.63M against about 1.5M said; the
findings in the plan's section "The trial and the inventory (14 December): what they found"): 16 stories threw on bare
r187 (`updateRange` above all; also robots' texture copy, exposome's namespace write, pass and cdk5's ranges), all
repaired by a throw-away shim in the scratchpad; found besides the plan's list: `capabilities.floatVertexTextures` gone (the
people's bodies switched off silently), the bundle's namespace getter-only, `LoaderUtils.decodeText` gone (the studio's
loaders), fades staying opaque (`OPAQUE` in the program); the occlusion smoke block fails 9 of 22 on r187 (three.js's own
depth sensing beside ours); with r187's own look the ShaderMaterial stories barely change, lit built-ins go darker and
duller (starter-data 37 %, zoom up to 37 %, endo 10 %). Sharp text's layers are not in r187's WebGL renderer (only the
WebGPU renderer's). The estimate now about 17M said, 34M likely. Gate 1 asked next (multiple choice).

**18:20 (14 December).** **Gate 1 answered** (multiple choice): "go on to gate 2 but what does that mean for the plan, go
into detail before starting"; draw counts *Keep one pass* (`forceSinglePass`); after the detail, slice 0 *Probes only*;
on the A/B the owner typed: "in the long term i am planning to use the features that r187 provides instead of our r128
hacks, so we should actually compare r187 with the relevant features, get it?"; start: "lets discuss this in full before
we start". Nothing is built. Which of our workarounds r187 replaces (its projection layer with Sharp text on top, foveation,
reference space, depth texture, update ranges, warm-up, KTX2 and the add-ons ...), what each takes and loses, the A/B and
the revised slices are worked out read only by `wf_d5991bb7-7d9` for that discussion (plan, TJ, "The owner's decisions").
The WebGPU test page (`wf_9a099b46-b8b`, branch `webgpu-test`) is still being built and checked; measured on q3x and q3u
once merged.

**18:50 (14 December).** **r187 with its own features, worked out** (`wf_d5991bb7-7d9`, 1.01M tokens, read only; the plan's
new section "r187 with its own features"): adopt r187's projection layer (with a `'layers'` gate and one `HOST.xrLayer()`
for its about 20 readers), `setFoveation`, its render target in `settle()`, update ranges (`K.range`), its upload-settings
cache, `isReady` under PRIME, `forceSinglePass`, colour management, physical lights, the KTX2 transcoder, the studio's
add-ons later; keep ours where r187 has nothing or less: Sharp text's panel layers (beside r187's layer), occlusion (r187's
depth off), the frame rate, `dress()`, our bindings, hit test and anchors, controllers and hands, our instanced drawing.
The session on r187's path now comes before the first A/B: to gate 2 about 8.7M said, 17M likely; the whole move about
18M said, 36M likely. Four questions wait. Meanwhile the owner asked whether to spec what we want and write the whole
shell again on r187 ("i wonder if it would make sense to just spec out what we want and then redo the whole shell with no
legacy issues etc in r187, does that make sense?"): worked out read only by `wf_78326d83-7e9` (three ways judged).

**19:40 (14 December).** **Write the shell again on r187, or not** (`wf_78326d83-7e9`, 1.81M tokens, read only; the plan's
section of that name): yes to a spec, as a test (`contract.mjs`, green on today's shell first) and a keep list of the 44
behaviours learned the hard way (31 pinned by a test, 8 partly, 5 only in code and docs; 24 faults in the last month found
only on a headset, none by a test first); no to redoing the whole shell: 14,072 of 54,729 lines are tied heavily to three.js
(25.7 %), 31,551 name no three.js at all. Recommended: the move in place with the session gathered behind one seam
(`HOST.xrLayer()`, one session start), the clean-up of the other three quarters (the `shared.js` split, 47 skew guards, the
empty `MIGRATE` ...) as a row of its own after the flip. To the first fair A/B about 11 to 12M said, 22 to 24M likely; r187
done and r128 gone about 21M said, 42M likely; a full rewrite about 50M said, 110M likely, the old shell frozen 6 to 8
weeks. Also looked up: Sharp text upstream (the owner: phfr contributed it): no pull request by `phfr` in three.js; r187's
quad layers are only in its WebGPU renderer (WebGL 2 back end). The owner's dialog next.

**19:55 (14 December).** **The owner's answers on the three.js move** (multiple choice): the spec as a test, the move in
place with the session behind one seam, the clean-up of the rest after the flip; r187's projection layer with Sharp text on
top; our occlusion, plus one probe job on q3x showing r187's own depth sensing; start: **Wait**. Nothing is built; row TJ
and its section say what comes when the owner says start (the spec test and the probes first, recommended). Still running:
the WebGPU test page (`wf_9a099b46-b8b`, branch `webgpu-test`), measured on q3x and q3u once merged.

**20:15 (14 December).** The owner: "i need some time to rethink the whole three js move plan" (row TJ paused, nothing
built). Asked what else was open (multiple choice): the near-eye change's measurement and the event logs' findings "are not
important and can be thrown away, will run a session soon where we actually can do logs"; picked up: **the docs and rules
split with the guard hook's log** (row RP, steps 2 to 6, on hold since 10 December until after the event) and **the
ovary stall trace** (row M5: the aging ovary's cold-open stall traced on q3x and q3u with the browser's trace beside);
`main` stays at v362 ("Leave main at v362 for now"). The four logbook posts of the day are in (near-eye eight, WebGPU,
the r187 trial, the three.js choices).

**20:40 (14 December).** **The WebGPU test page is built** (`wf_9a099b46-b8b`, 0.95M tokens: builder, review with 14
findings (4 medium), fix round with one more found, check: all PASS) and merged into `dev` locally (f76df01f, branch
`webgpu-test`): `bench/exp/multiview/` back from caeea052 with `r=webgpu` (three.js r187's WebGPURenderer on real WebGPU
through XRGPUBinding), `ts=1` (GPU timestamps), `id=` (two Quests at once), errors and a lost device marked, no measure
inside a GL-counting window; its plan `/tmp/claude-0/s/752934113924/scratchpad/wgpu/plan.md` (17 rows, WebGL and WebGPU
alternately, an `aa=0` pair, devshots, battery). Not pushed while the ovary trace measures; measured on q3x and q3u after
it. Running: the ovary stall trace (`wf_88afd3f5-8e3`), the docs split (`wf_61da99e2-04e`, worktree `docs-split`).

**21:10 (14 December).** **The three.js order chosen** (after the owner's questions: whether r187 keeps our own parts on
its WebGL renderer, whether it brings r187's session and avoids deprecation, and what I suggest): **two stages**, onto r187
keeping ours with only the forced changes and today's look, the first A/B r128 against r187 as it is, the flip; then r187's
features one at a time, each with its own A/B; then small bumps every few months. r187's own look: "maybe later". Start:
still the owner's word. Plan row TJ and its section updated (local commit; pushed after the ovary trace).

**21:20 (14 December).** **three.js stage 1 started** (the owner: *Start with the spec test now, probes after the
measurements*): `wf_5d9dda05-40b` builds the spec in worktree `spec-test` (branch from dev): `tools/spec/contract.mjs`
(the HOST members stories use, the factory shape, peek and the bench's names, page ids, storage keys, address switches,
FORMAT and the version files; green on today's r128 shell; a `--three <file>` option for the second copy later),
`docs/spec/keep.md` (the 44 behaviours learned the hard way, file:line and test each), `docs/spec/worn.md` (the
worn-headset list), `docs/spec/README.md`; review, fix, check. The probes on q3x and q3u follow the ovary trace and the
WebGPU page's measurement.

**21:45 (14 December).** The owner: "we be running into the 5 hour token limit soon, so do not start new token intense work
in the next 50 minutes if possible". Stopped: the spec test (`wf_5d9dda05-40b`, its builder had just begun; resume later,
its worktree `spec-test` may hold a start) and the docs split after its two reviews (`wf_61da99e2-04e`: steps 2 to 6
committed on `docs-split`, 57cd8aa5 to 78c63b48; the reviews and the guard log's reading saved in
`/tmp/claude-0/s/752934113924/scratchpad/docsplit/res/`; the fix round and the check left). The guard log: one session,
431 commands, none flagged, workflow agents seen, no Agent-tool agent yet: the reader recommends staying in log mode (the
owner's question waits). **The ovary stall traced** (`wf_88afd3f5-8e3`, 0.68M; headset runs part 74; row M5): only the
first opening on a page stalls, about 6.1 s in on both Quest 3s, most likely the section set's slice-built objects; the
smallest fix (typed builder storage in `look.js`) waits; the bench's `reload` keeps the place, so a cold open needs
`open tutorial` first (CLAUDE.md's tutorial line to be corrected at the docs split's merge). Pushed with it: the WebGPU
test page (merged f76df01f) and the evening's plan notes.

**22:50 (14 December).** The owner: "token limit reset, go on". Resumed: the docs split's fix round (`wf_61da99e2-04e`, the
reviews from cache; the fix agent also merges dev into `docs-split`, carries the evening into `docs/now.md`, `docs/plan.md`
and `docs/headset-runs.md`, and corrects the bench's reload line) and the spec test (`wf_5d9dda05-40b`, from its builder).
Started: the WebGPU test page measured on q3x and q3u (`wf_32b897be-c83`, 17 rows each; pushes held while it runs) and
the ovary's fix (`wf_f2c1da06-3ea`, worktree `ovary-typed`: look.js's builder on typed growable arrays, the same bits
proven headless; its headset A/B after the WebGPU measurement).
