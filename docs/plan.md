# The plan

The plan, rewritten in place (plan row RP; the owner, 10 December 2026: "Shrink the daily paperwork. One running handover
file and one plan, rewritten in place, instead of new dated pages each day"). It holds every open row, the owner's
standing answers and "Left for later". A row that is done leaves this page in the same commit: its line goes to
`docs/now.md` as a step, its detail where it belongs (a detail file, a headset-runs part, `docs/history.md`). Where things
stand today is `docs/now.md`; the measurements are `docs/headset-runs.md`.

Taken over on 14 December 2026 from `docs/plan-2026-12-08.md` (frozen since; its rows keep their text there). The rows
below are copied from it word for word, each with a line added at its end where it moved on that day. The rows that were
done or dropped by then stay only on the frozen page, by code: P1, P2, L0 to L4, F1 to F6, F8, NA, V1 to V3, V1b, V1c,
V5, T1, S1 to S5, M0 to M4, AQ, AQ2, ST1, SM, P3 to P5, HO, EV, TD, PR, AC and L5 done, LB dropped (the owner: "exposome
is all good from my side, was just an idea a friend had"). The older pages, `docs/plan-2026-12-06.md` and
`docs/plan-2026-12-07.md`, are frozen too.

## The owner's standing answers

- Everything stays on `dev` until the owner says; `main` moves only on the owner's word (8 December 2026: "for now we
  keep everything on dev, if i want something on main i will let you know"). `main` is at v362 since 11 December ("i
  meant put the current dev on main"); 14 December: "Leave main at v362 for now".
- The headsets: all four are the bench's (14 December 2026: "you can use all 4 headsets for benchs from now, will let you
  know when i need one").
- Builds go as before: one Opus builder in a worktree of its own, one Sonnet review, one Opus fix round given every
  finding; the main conversation merges and releases. Shell releases go one at a time (one agent touches `sw.js`,
  `version.json`, `whatsnew.json`, `index.html`).
- Measurements: our needed measurements hold pushes back while they run, the headsets' routine runs never do (14
  December: "pushes should be held back if we wait for measurements, routine measurements should not hold back
  pushes"); the near-eye change of 14 December is measured with the three.js move's own runs (the owner: "measurements
  are not that important now, we need to redo them anyway if we move three versions i guess, so lets make sure nothing
  blocks this").
- After the event, one discussion with the owner about the docs as a whole, three.js and improvements of this kind (10
  December, about 09:40: "after the event we start a discussion about upgrading all docs, the three.js update and this
  kind of improvements"). Held on 16 December (eight points: rows BF to QC, the open ones below, VL, MB and QC done in v372; the research `wf_1c492d5a-02b`, 2.2M tokens). Its standing answer on the bench: "Keep it exactly as it is" (every job in front of a pretend standing head, occlusion off, its own floor, since 28 November).
- A change to the framework is tried on airports (and the starters, which stand on it) first; the other stories move once there is something stable to move to (the owner, 17 December 2026: "i would rather not move all stories for every step but only move airports for example and then move the others once we have something stable to move to"; and the same day, asked about twelve of them: "as stated before we can move them all in one once we have a stable system in place": all in one batch, when the owner calls the system stable; do not ask again).
- A headset that stops in the middle of a measuring is a hiccup the first time; a second stop of the same kind ends the measuring and the release is taken back (19 December 2026, from q3x's stop at 10:19 UTC; headset runs part 114; how to: `docs/agents/bench.md`, "Reading a measurement").
- Risk in a headset for a clean-up: a small risk is fine (the owner, 17 December 2026: "small risk is fine to iterate faster then we can still try to reach at least very similar output").

## The open rows

| # | Step | Branch | Size (doubled, as past runs ran) |
|---|---|---|---|
| TJ | **three.js from r128 to the newest, r187** (the owner, 10 December 2026: "i guess the r128 version just happened then ... so i guess its time for an upgrade"). The owner chose that morning (multiple choice): *After 14 December*, a trial first. **Planned on 14 December** (the owner: "lets plan the three.js update"; `wf_3f113a11-499`, 2.13M tokens); the headless trial done the same day (0.63M; 16 stories threw on bare r187, all repaired by a small shim; lit built-in materials darker and duller under r187's own look, to retune by eye; fades staying opaque, a fault; the occlusion clash and the bodies switched off found), nothing else built. Gate 1 answered the same evening (go on, one pass, probes only; then "compare r187 with the relevant features" and "lets discuss this in full before we start"); r187 with its own features worked out (1.01M) and the owner's question whether to write the whole shell again on r187 (1.81M); **the owner's answers at about 19:50**: a spec as a test and the move in place with the session behind one seam, the clean-up of the rest a row after the flip; r187's projection layer with Sharp text on top; our occlusion with one probe job showing r187's own; **Wait**: nothing is built until the owner's word; at about 20:10 the owner: "i need some time to rethink the whole three js move plan"; at about 21:10 the order chosen: **two stages**, onto r187 keeping ours with today's look, then r187's features one by one (its own look "maybe later"); start still the owner's word. **Stage 1 started** at about 21:20 (18:22 UTC; the owner: *Start with the spec test now, probes after the measurements*): the spec test (`wf_5d9dda05-40b`, worktree `spec-test`: `tools/spec/contract.mjs`, `docs/spec/keep.md`, `docs/spec/worn.md`, `docs/spec/README.md`), the probes on q3x and q3u after the ovary trace and the WebGPU page's measurement. The spec test and the docs split were stopped for the owner's token window at about 21:45 (18:33 UTC) and resumed at 22:50 (19:25 UTC; the owner: "token limit reset, go on"). The WebGPU test page measured on q3x and q3u from 19:25 to 19:47 UTC (headset runs part 75): real WebGPU runs in AR but draws a frame dearer than r187's `WebGLRenderer`, so the choice of the `WebGLRenderer` stands. **The spec test done** (`wf_5d9dda05-40b`, 1.01M; two reviews with 37 findings, all fixed; merged into `dev` at about 20:45 UTC): `node tools/spec/contract.mjs` (11 checks of the names the stories, tools and shell modules rely on, about 7 s, green on networks-v363 with r128; with r187 swapped in it names four dropped three.js names, two renderer members and two page errors in hello), `docs/spec/keep.md` (44 behaviours: 30 pinned by a test, 7 partly, 7 by hand) and `docs/spec/worn.md` (ten worn steps, W1 to W10); `docs/agents/testing.md`, "The contract test". The probes measured on q3x and q3u the same night (headset runs part 77). **Steps 1 and 2 released as v364** on 15 December at about 06:56 UTC (`wf_1530fb9c-4a7`, 1.07M; the second copy `three-r187.min.js`, `three-compat.js`, the tools and the per-device switch; r128 unchanged beyond the tools' own noise). Next: the first r187 look on q3x and q3u, and step 3 ("Stage 1, step by step" below). "three.js from r128 to r187 (TJ)" below | `dev` (r128 the default, every edit pixel-identical on r128 first), once the owner says start | the trial 0.63M, the two studies 1.01M and 1.81M (done); to the first fair A/B about 11 to 12M said, 22 to 24M likely; r187 done and r128 gone about 21M said, 42M likely; the clean-up row 4 to 6M said, 8 to 15M likely |
| RP | **The rules files split and one running record** (a reviewer's two suggestions, passed on by the owner on 10 December: "Split rules from memory. Keep AGENTS.md to invariants, move incidents to docs/history, and turn every rule a script can check into a script" and "Shrink the daily paperwork. One running handover file and one plan, rewritten in place, instead of new dated pages each day"). **Looked into** (`wf_214441bd-ea3`, read only, 0.74M tokens; three readers, a proposal, a critic, a revision): CLAUDE.md and AGENTS.md are 87 KB (about 22,000 tokens) at every agent's start, about 20 KB of it rules that must always hold; 63 of 129 commits in 27 hours were paperwork only. **The owner's answers** at about 09:00 (multiple choice): the full split (both files rules only, about 30 KB, the bench's never-list kept in CLAUDE.md; how-to steps to new `docs/agents/bench.md` and `releases.md`, incidents word for word to `docs/history.md`, status to the running file, every quote of the owner's ticked off where it moves); a guard hook refusing the commands already forbidden, after a live trial and a test of every allowed form, the less clear ones warned for a week; `docs/now.md` and `docs/plan.md` rewritten in place (`HANDOVER.md` stays the colleagues' page; one line a step kept 24 hours, older lines moved to history by a script; measurements once in `docs/headset-runs.md`); the old dated pages left where they are, frozen, each with a pointer line. Steps: the hook trial and the deny list for the task tools, the paperwork, AGENTS.md's map, CLAUDE.md's core with `bench.md`, AGENTS.md's rule sections with `releases.md`, `tools/docs/rules.mjs` warning only; checks 4 to 8 and `proofs.mjs` later. About 3 to 7M tokens for those steps (estimates here have run low). Step 1, the guard hook in log-only mode, **done** (`wf_6efc72ee-22e`, 0.86M tokens; commits ebf974dd and ed0bbdf3; `.claude/hooks/guard.mjs`, its test 1510 passed, the deny list for TaskCreate and TaskUpdate): Claude Code reloaded it in the running session; its log `.claude/guard-log.jsonl` shows the main conversation's and the workflow agents' commands (`agent_type` workflow-subagent), not yet an Agent-tool agent's; 13 review findings (1 medium, 12 low), 12 fixed, one wrong. It stays in log mode until after the event (the owner, 10 December, multiple choice: *After the event*); the log is read in the post-event discussion. **On hold after step 1** (the owner, about 09:40 on 10 December: "after finishing guard hook put the rest of the steps on hold for now so that we can concentrate on the event, after the event we start a discussion about upgrading all docs, the three.js update and this kind of improvements for now we work with the current state for the event"): steps 2 to 6 wait until after the event on 14 December, then one discussion with the owner about the docs as a whole, three.js (row TJ) and improvements of this kind. Until then the paperwork stays as it is (this page, the late handover, the headset-runs page) **Taken up again on 14 December 2026** (the owner, about 20:15 by the late handover's clock, multiple choice: *The docs and rules split, and the guard hook's log*): step 2, the paperwork, on branch `docs-split` (this page, `docs/now.md`, `docs/headset-runs.md`, `tools/docs/now.mjs`, the dated pages frozen); steps 3 to 6 next, the guard hook's log read in the same discussion. Steps 3 and 4 done the same evening on `docs-split`: `AGENTS.md`'s map a line a part (61.9 to about 41 KB; the old map word for word in `docs/history/agents-map-2026-12.md`), `CLAUDE.md` to its core (30.7 to about 14 KB) with the how-to in `docs/agents/bench.md` and `docs/agents/releases.md` and the owner's words in `docs/history.md`; steps 5 (`AGENTS.md`'s rules with `releases.md`) and 6 (`tools/docs/rules.mjs`) next. Step 5 done the same evening: `AGENTS.md`'s rule sections to the rules (41.6 to 31.2 KB; with `CLAUDE.md` 45.2 KB, not the about 30 KB first said: the map and `CLAUDE.md` would have to shrink further, the owner to say), the release how-to, the built-files table and the rebuild steps in `docs/agents/releases.md`, the test how-to in `docs/agents/testing.md`, the old paragraphs word for word in `docs/history.md` ("AGENTS.md's rules as they were"); step 6 next. Step 6 done the same evening: `tools/docs/rules.mjs` (warning only: size over 35 KB, tables of contents, the detail table, dated pages, stale steps, missing files, the never-list against the guard hook, undated quotes; its test `tools/docs/test-rules.mjs`); on the branch it warns only on the size, which waits for the owner. Two reviews (nothing lost; true and reachable) and one fix round, then `dev` merged into the branch and its evening carried over (14 December, after the token window): the TJ and M5 rows and the TJ section here, the steps in `docs/now.md`, headset runs part 74 moved word for word into `docs/headset-runs.md`; merge into `dev` next. **The owner's answers** (14 December, about 20:00 UTC, multiple choice): the size, *45 KB is fine, merge it* (`rules.mjs` warns from 46 KB); the guard hook, *Keep logging* (log mode until an Agent-tool agent has been seen in its log, then ask again). Merged into `dev` the same evening. | `docs-split` | 3 to 7M said |
| M5 | **The stalls' causes, measured first.** The q3x baseline of part 50 names them, each a single long frame: the aging ovary's chapter 2 (53 ms) and explore (44 ms), *into chapter 2* of Network theory (40 ms), the exposome (26 ms), proteins (27 ms) and the tutorial (37 ms), crowds' chapter 1 (37 ms), the studio's edit move (37 ms), the exposome's one explore frame (97 ms). Part 45 found the ovary's frame outside the page's script (no collection, no long task), so DevTools traces alone do not reach it: add a system trace to the adb helper (Perfetto: the GPU, the compositor, the browser's GPU process, the CPU's scheduling and its clock), catch each stall a few times on q3x with the bench's job-step traces, and name each cause. *Into chapter 2* in four stories points at something shared at a chapter's start (a set's first draw, an upload, a program) **First hunt done** (headset runs part 51, 26 jobs on q3x): no shared cost at a chapter's start; several long frames are major collections in the stories with 150 to 290 MB of heap (exposome, crowds, proteins); a frame about 1.1 s into the rays steps is likely the bench's own pretend hand; the threads' first appearance was no stall; single 37 to 41 ms frames outside the page's script wait for the system trace; follow-ups: Network theory's stall sits at story time 25.3 (its globe camera event at t 25, just before chapter 2), with a collection on q3u and 37 ms of other work on q3x; the exposome and crowds make 1 to 5 KB of garbage a frame on 123 to 190 MB of live heap, a 32 to 69 ms major collection every 1.5 to 2 minutes. **The fix round**: Network theory's t 25 traced and spread; per-frame garbage cut (found headless with a heap-sampling profile); the CPU copies of static buffers dropped after upload where nothing reads them, for a smaller live heap; A/B on q3x. **The tool, built with fleet care (L5) on 9 December 2026, branch `fleet-care-L5`, reviewed, its fix round in (names default-deny, frames apart from the gaps the renderer slept through, an aborted capture stopped, a smaller buffer):** the adb helper's system trace, `node tools/bench/bench.mjs send systrace --to adb --hs q3x [sec=10] [job=<id> step=<i>]`, or `--systrace` beside a page job's measured step as `--trace` (`tools/bench/SPEC.md` 38). Not Perfetto: atrace's text (`sched`, `freq`, `thermal`, `memreclaim`, `gfx`) and the GPU's kgsl files sampled every 20 ms, nothing installed on the headset, reduced on the owner's computer to per-process and per-thread busy time and longest run, 10 ms windows of CPU, each cluster's clock and the GPU's busy share and clock, and each frame over 20 ms with what ran in it; names from a fixed list only. Tried on no Quest build yet: the first run on q3x says which categories and kgsl files its build has, and checks the formats SPEC 38.7 lists **The fix round built** (branch `m5-stalls-fix`, 9 December): per-frame garbage cut in the engine's shared parts (indexed loops, no destructuring or key strings a frame, DEF's names kept in `DEFK`, the frame's story state and the explore answer filled in place) and in crowds' and the exposome's own explore code. On q3x, overlay A/B in one job (20261209-131617-1bf4): crowds' explore 25 to 12.5 KB a frame, the exposome's 17.9 to 14.7. The engine's part needs a release (headless, after 3,000 warm-up frames: the stories' and the engine's own garbage 7.8 to 3.8 KB a frame in Network theory's story, 12.2 to 5.5 in the exposome's), then the same census on q3x (its baseline at v353, job 20261209-130926-bak9: 10 to 16 KB a frame in story and explore, crowds 25). Network theory's t 25: no work of the story's at that second (headless frames about 1 ms; no stall in three logged passes on q3x), so nothing to spread; the q3u hits were the load's garbage collected at the same moment after opening, and q3x's 36.8 ms frame outside the page's script waits for the system trace. The CPU copies of static buffers stay: on a lost WebGL context the shell lets three.js upload again from them, so dropping them needs a restore path first; headless the live heap is 10 to 15 MB of objects (34 to 61 MB with typed arrays) against 120 to 190 MB on the headset, a gap a heap snapshot taken on the headset should explain. **Released as networks-v355** (9 December, about 15:00): the garbage fix round (part 53) with its review (three reviews, one high fault: the studio's intro state; all nine fixed, checked); the first system trace on q3x (part 54) named no cause: its reducer overflowed after 5 s (fixed in branch `fleet-firstrun`, merged with v355), and the ovary's and Network theory's stalls came once in 1 to 7 runs. Next: the census on v355 against v353 (`G-all2.json`) and a trace on the fixed reducer with `--keep-traces`. **Measured on v355** (q3x, census `20261209-153110-z6ok` against `20261209-130926-bak9`): garbage a frame down in every story (crowds 25.7 to 12.1 KB, the exposome's explore 17.8 to 11.8, three story modes 14 to 16 to 9 to 10), collections fewer in 9 of 10 rows, frame times no worse; hello still 27 KB. The fixed trace caught the ovary's cold-open stall (1 in 3): the renderer's main thread running, Chromium's thread pool busy beside it, so the page's own work; both Quest 3s trace it next with the browser's trace beside. **Picked up again on 14 December 2026** (the owner, with row RP): the ovary's cold-open stall traced on q3x and q3u with the browser's trace beside. **Traced on 14 December** (`wf_88afd3f5-8e3`, 0.68M tokens; headset runs part 74; the owner's pick that evening): only the ovary's first opening on a page stalls, one fixed moment about 6.1 s after the open on both Quest 3s (q3x 93.4 ms, q3u 87.1 ms of main thread with Chromium's thread pool busy beside it; worst page frame 39 and 38 ms, 56 and 48 missed against 1 to 17 warm), so "1 in 3" was the first opening; most likely the section set's slice-built objects (`packages/ovary/src/sets/section.js` `objects()`, `look.js`'s builder growing plain arrays, megabytes a slice and the collections they cause; medium confidence, headless timing); part 50's chapter-2 hitch most likely the same build. The smallest fix: typed, growable storage in `look.js`'s builder (same pixels), checked headless, then an overlay A/B of three true cold opens each way on q3x and q3u. A tool lesson: the bench's `reload` keeps the place (`HOST.live.reload('bench')` restores the story shown), so a true cold open needs `open tutorial` before `reload` (the line that the page comes back on the tutorial, from `CLAUDE.md`, corrected in `docs/agents/bench.md` at the docs split's fix round). M2b's 58 ms explore frame not seen; open. The fix waits (the owner's token window). The fix is building since 22:50 (19:25 UTC; `wf_f2c1da06-3ea`, worktree `ovary-typed`: `look.js`'s builder on typed growable arrays, the same bits proven headless), its headset A/B after the WebGPU page's measurement. Merged into `dev` as `9b9f97e1` (package only) and measured on 14 December (part 76, q3x and q3u, three true cold opens a side): the worst frame fell from 36 to 59 ms to 22 to 25 ms, missed refreshes from 43 to 55 to 28 to 37, the long run about 6 s after the open is gone in 5 of 6 tries (70 ms in the sixth, against 74 to 105 before); the early 45 to 76 ms frames at 1.8 to 3.6 s are still in every try, cause not named. Next, later: those early frames and the section's `stain()` and `noise3` garbage. | `m5-stalls` | measuring 0.5 to 1M; the fixes once named 1.5 to 3M |
| HB | **Hidden balls.** Nobody has counted how many balls are hidden behind others. Measure first, headless: draw each ball's number into a picture from a few views (outside, at the edge, inside) and count the numbers that show. The crowds bed already skips whole cells it can prove hidden, sorts cells front to back and drops balls smaller than a pixel, but in a packed crowd no cell is ever proved hidden; and its near balls write their own depth, which turns off the GPU's early rejection of hidden pixels, so a hidden ball costs as much as a seen one. If the count shows most are hidden from outside: skip the balls no outside view reaches, and try near balls without their own depth. In the shared parts (`BALLD`, `MOLC`), so crowds, ppicell's crowd and the protein starter gain at once; A/B on q3x The WebGL forms of cellVIEW's two ways (near balls that keep the GPU's early rejection; culling against a small depth pyramid of last frame's visible balls, read in the vertex shader) are in `docs/cellview-research.md`, with Mesoscale Explorer (Mol*, WebGL) to read first. The owner (9 December): "minimal visual difference is ok, show me the images and i decide" **Counted** (9 December, branch `hb-count`, `tools/engine/hidden.mjs`): hidden from outside 82 % of crowds' 100k balls, 91 % of the 1M, 78 % of ppicell's, 31 % of the protein starter's, 93 to 99.9 % at the edge and inside. Of the trial cuts, c (a depth pre-pass and a max pyramid) changed no pixel and drew 34 % / 2 % / 0.1 % of the 100k (outside, edge, inside); b1 (flat near balls) changed 12 to 73 % of pixels, b2 (80-triangle meshes near) is faceted close up, a (skip what no outside view reaches) leaves holes inside. Shown to the owner as four contact sheets; the owner asked instead for "an interactive scene with sliders/buttons where i can watch it inside the quest and decide and then you get my decisions directly and we also see the performance directly": a Draw lab scene, *Hidden balls*, being built (branch `hb-scene`, workflow `wf_1d032d7b-ac9`), with every cut switchable, a blink, a size control, live frame and GPU times, a measure-every-cut button and the choice sent back. **The scene is in** (9 December, branch `hb-scene` 649c6d53 and d6231800, merged into `dev`, a package change: workflow `wf_1d032d7b-ac9`, 0.81M tokens, one Opus builder, a Sonnet review of seven low findings, an Opus fix round): Draw lab, *Hidden balls*; crowds 100k, 1M and ppicell's cell; cuts before, a, b1, b2, c (c on the GPU alone, each eye its own depth pass and max pyramid, no read-back in the frame); Blink; sizes 1x, 3x, 10x; the live line (median and worst frame, missed, GPU time, balls drawn, read back at most once a second without waiting); *Measure every cut here*; verdicts and *Send my choice* (into drawlab's `ctl.hidden`, the note's log and the run log's events `drawlabhidden` and `drawlabhiddenchoice`); bench plan `bench/plans/hidden.json` (45 measures, two jobs, about 8 minutes). Headless: c 0 pixels against before, 2,754 of 36,714 balls in view drawn inside the 100k (cell 1,392 of 16,984). drawlab's state changed shape (`COLLAB_V` 2): `FORMAT` networks-76 with networks-v358. **First run on q3x** (9 December, v357, drawlab bc978979, jobs `20261209-190946-wbha` and `-ext5`, checked): the headset turns the headless picture round. b2 (meshes near) costs everywhere (2.9 to 5.2 million triangles, 16 to 40 ms): rejected. c (the depth pyramid) costs more than it saves outside (GPU +10 to +11 points on the 100k and the cell, 14.6 to 20.2 ms on the 1M) and helps only at the 100k's edge (GPU 94 to 81 %, as b1); on the 1M it saves 2.5 to 4.2 ms inside and at the edge, less than a or b1. b1 (flat near balls, the early depth test back) gives the largest GPU drop where 120 Hz already holds (the cell inside 84 to 63 %, the 100k's edge 94 to 81 %) and saves 6.2 ms on the 1M at the edge and inside. a (skip what no outside view reaches) is free on the 100k and the cell and the biggest saving on the 1M (outside 14.6 to 11.9 ms, the edge 23.9 to 14.3, inside 18.6 to 10.0, nearly 120 Hz), but its inside picture on the 1M differs from before's (holes or another moment: unverified). The steps carry no count of balls drawn. So the owner's eye decides between a (holes?) and b1 (flat near balls?), perhaps both together; c and b2 are out unless the owner sees otherwise. **v359 (21:10):** the scene gained the cut a+b1 (both at once, Cut row before, a, b1, a+b1, b2, c; its own verdict `v_ab1`; drawlab `COLLAB_V` 3, FORMAT networks-77; the plan `hidden.json` 54 measures; headless a+b1 looks like b1 less a's few balls), so the owner can judge both together. **Read on q3u too (9 December evening, jobs `20261209-194740-wkzz` and `-194741-7iiy`, shell 358, the same plan as q3x's `wbha` and `ext5`):** q3u agrees with q3x's verdict and its frame times lie within about 0.1 to 0.7 ms of q3x's. The 100k crowd and the cell hold 120 Hz (8.33 to 8.44 ms) for before, a, b1 and c in every view; b2 leaves it (15.7 to 40 ms, 3 to 5 M triangles, stalls of about 4 s); on the 1M a saves most (edge 23.20 to 14.01 ms, inside 18.15 to 9.76), b1 about 6 ms at the edge and inside and nothing outside, c +5.4 ms outside, b2 +16.9 ms at the edge. The one gap: q3u's adb GPU table is blank for the whole 100k and the cell's outside half, so b1's 100k GPU saving (94 to 81 %) rests on q3x; the cell's (edge 82 to 68 to 75, inside 82 to 61) is confirmed on q3u. Pictures not looked at (`bench.mjs pic <id>`). **On the Experiments set since 10 December** (the owner: "could not find the new things and the one that i should check out, can you add these to the experiments?"; `wf_b6399544-b8b`, 0.93M tokens, branch `starters-shown` merged, pushed f13c012b, a package change, no release): the card *Draw lab: hidden balls* (kick *For you to judge*, the ninth card of the Experiments set) plays an 8 s title and opens explore mode on the scene Hidden balls; beside it six example stories, one from each new starter (`starter-net`, `starter-cell`, `starter-protein`, `starter-body`, `starter-zoom`, `starter-data`; no voice, words on the panel), none with an `order` (with one the per-story smoke block fails on a story without a recording); listed, they go into *Take all stories* (Draw lab 2.0 MB), the performance run and `bench.mjs whole all` (seven stories more), the owner's to decide; every check green, `check.mjs --load` ok for all seven; untested in a headset (the Experiments row is now 20 cards, about 1.6 m away instead of 1.25 m) | `hb-cull` | count 0.3 to 0.5M; the build 1.5 to 2.5M |
| AD | **Set aside for now** (the owner, 23:10 on 9 December: "skip the adaptive detail for now"). **Adaptive detail, after HB.** One continuous detail knob under the quality ladder (the ladder steps the refresh rate; the knob trims counts first): points, links and balls drawn in priority order (hubs and the strongest first, as the links already are) with a fade at the edge, the share set by the frame-time windows the ladder already reads, falling fast and rising slowly; and big networks split into spatial cells culled outside the view. Per device, never in `state()`, like automatic quality | `ad-knob` | 3 to 4M |
| EK | **The event kit for newcomers** (the owner, 16 December: "one command then it opens a webpage and the rest can be done from there ... so noobs can handle it"; "make the launcher script so that it also works in windows cmd or powershell and linux if that is easy"). Step 1: one pasted line per system (sh for macOS and Linux, PowerShell plus a `.cmd`) fetches a pinned Node 22 (SHA-256 checked) and Google's adb into a user folder, no Homebrew, git or admin; a shortcut for later days; the console opens itself and gains Start a room, End of day and a passwords line. Step 2, later: the cable wizard and a Morning check tab. Cosmopolitan, Node SEA, Deno and Bun set aside (none passes Gatekeeper or SmartScreen without paid signing). **Step 1 done** (merged 16 December, `tools/bench/adb/kit/`, SPEC 42.15, the runbook's "The launcher"): one pasted line per system fetches Node 22.24.0 (SHA-256 checked) and platform-tools (SHA-1 checked) into a user folder, the tools from one commit, a shortcut for later days; the console opens itself, with Start a room, End of day and a passwords line. Untested on a real Mac, Windows and headsets. The one line takes `main` (the owner, 17 December: "The main branch"; merged 17 December, each run pinned to one commit of `main`; a kit change is tried with the dev trial lines in SPEC 42.15). `main` (v362) does not hold the kit yet, so the line answers that `main` lacks it until the owner moves `main`. Next: the owner moves `main` when ready and tries the kit on a fresh Mac account; then step 2. | `event-kit` | 2 to 4M |
| QR | **QR codes for anchors, a cheap trial first** (the owner, 16 December: "if its cheap lets try and test"). Quest Browser gives a page both passthrough cameras (part 58) but no lens data, no camera pose and no WebXR `camera-access`. Bench scripts on q3u: `BarcodeDetector`, decode time (jsQR in a Worker, never added to the app), frame time while decoding, capture timing; a print page for the owner's range test later. Anchors from codes are decided after the numbers. **Trial done** (headset runs part 88, 16 December): codes can be read only with our own decoder (`BarcodeDetector` is present but has no QR service), jsQR at 640 px costs about 0.2 ms a frame while reading 5 times a second, capture times are on the XR clock (each read can be paired with a head pose), no lens or pose data. **Next, the owner's range test**: the print page (three codes, 160, 108 and 71 mm) stood in front of q3u at 0.5, 1, 2 and 3 m, then `qr-range.js` (`tools/bench/camera/README.md`, "The QR trial"). Anchors from codes are decided after it. | `qr-trial` | 0.5 to 1M |
| XM | **Extras as modules: the spaceships first** (the owner, 17 December: "i want the planes functionality to be independent modules, like the stories they should be easy to remove or swap out without a lot of code changes, just removing or replacing the file should be enough"; chose *extras/<name>* "since it can be anything not just a game", the right stick's double click and A *stay for games* (stories never read them), the goggles start *any game they name*, and "spaceships need to be modular, not sure about the flight since that is a studio feature to me"). Each extra a folder `extras/<key>/` (its `extra.json`, code, sounds, tests, README), listed in `extras/index.json` by the scan with fingerprints, cached like a package, so a change to one needs no new `VERSION`; the shell's generic slot `HOST.extras` (load on demand, the two controls, the controllers held by one at a time, a menu entry, presence and effects under the extra's key, presenter mode, the debug line) replaces every `HOST.ships` line in the shell, the engine and the studio; deleting the folder leaves the shell offering nothing, without errors. The flight stays the studio's, its ties to the ships made generic; a goggles item may name an extra to start (the flight by default). `FORMAT` bump (presence, effects, the goggles record). Proof: a copy without `extras/ships/` passes every cheap check, the scan and a headset smoke block. **Released in v373** (17 December, `wf_a292fea0-225`, 0.6M tokens as the run counted them; `FORMAT` networks-80): the slot, the index, the ships moved with their sounds, the goggles' optional `game`, the three copies proven headless (without the folder, a stale index, the starter swapped in). Measured on q3x (headset runs part 90: the whole pass story within every mark; the extra loads in a headset session). Next: the owner's try in a headset (controls, the Spaceship row, goggles starting an extra, a shared room). | `extras` | 4 to 6M |
| OL | **Occlusion: find out first** (the owner, 16 December: "Occlusion still not working sometimes, why?"; chose *Log it, test sleep*; "i will check with r187 first and then we discuss again"). Occlusion's state, renews and gives-up into the automatic run logs; a sleep-and-wake bench job on q3x; W5's expected result in `docs/spec/worn.md` corrected (a Sharp-text panel is never hidden by a hand); the setting's note says what is never hidden. Fixes after the owner's worn check on r187. **Logging released** (v371, 17 December: occlusion's events and the depth's age in the run logs, the setting's note, W5 corrected, the bench's sleep step and plan `occl-sleep`); **Sleep job done on q3x** (17 December, headset runs part 89): occlusion came back granted and renewed after both a 60 s and a 300 s sleep, 0 errors, so waking from sleep does not explain the failures. Next the owner's worn check on r187, then the discussion. | - | 1 to 1.5M |
| MR | **The modularity and code review** (the owner, 17 December 2026: "review this for modularity, is the code clean, could it be better etc, discuss what we want to reach first"). **Read and ranked on 17 December**, read only (`wf_cf55ba85-a02`, `wf_50e3616a-cae`): 82 findings with a checker's verdict each (`docs/history/review-2026-12-17/`), a ranked list of 21 rows in five groups, what we want to reach and the standing choices discussed; its section is below. **Chosen on 17 December** (multiple choice): groups A and B (rows 1 to 10) go into the plan, C and D are noted for later ("note c and d down for now, we might do them later"), the smoke test loses its pasted copy, a change to the framework is tried on airports first. Groups A and B (rows 1 to 10) were built and released on 17 and 18 December (v374 to v381, each measured on q3x); group C (rows 11 to 16) was chosen whole on 18 December and is built and released (v385 to v395; the relay by family and the room test as rounds with no release); row 11's step 4 (alignment and the menu as closed units) waits for their takes to fall. **Paused on the owner's word since 19 December 2026** (*Pause the review here*): nothing more is built for it until the owner says. When it goes on, by the owner's order: the twelve older stories onto the declared hook in one batch; groups D and E on the owner's word. **Read again on 20 December** (the second modularity review, plan row MR2): eight of its built rows hold fully (1, 3, 4, 5, 9, 14, 15 and 16), six only in part (2, 7, 8, 10, 11 and 13), rows 17 to 21 stay open as they were; its ranked list's row 6 is rows 17 and 18 here. | none building, no worktree left (the 33 of group C removed on the owner's word, 19 December) | the review 1.77M (3 to 4M said); each row's size in its section |
| MR2 | **The second modularity review: stories and shell, the template and guides, quality and tests** (the owner, 20 December 2026: "modularity review: dont change anything for now, review this for modularity, stories and shell should be as independent as possible. how good a template and guidelines is it for creating new stories? what can be improved? code quality? test coverage?"). **Read and ranked on 20 December**, read only, on `dev` at networks-v395 (`wf_674be6e6-d9c`: 27 agents, 4.79M tokens; `wf_43371714-0ce`: 5 agents, 0.55M tokens): 108 findings (70 confirmed, 38 in part), the print-out in `docs/history/review-2026-12-20/`, seven ranked rows (the honest load check; the shell surviving a story that fails to start; the story rules on every push; `hello` rebuilt on the template and a short guide; new stories into smoke, room rounds and bench plans; the older stories, rows 17 and 18 of plan row MR; the contract given meaning); its section is below. Two example stories built from the templates are on `dev` as Experiments cards (`exring`, `exhubs`; packages only, no release; played whole on q3x and q3u, headset runs part 116), kept for good as the template's worked examples (the owner, 20 December, about 11:55 UTC). Chosen: *Plan and logbook*, *Keep, tables updated*; asked which rows to build first: *Nothing yet* (about 11:26 UTC), then **_Rows 1 to 5_** (about 11:55 UTC, the session's opening dialog). **Building**: rows 1 to 3 first, each in a worktree of its own (the honest load check, the shell surviving a failed story as networks-v396, the story rules on every push), then rows 4 and 5 (`hello` rebuilt and the short guide; new stories into the long suites); one review and one fix round each (section below, "Building rows 1 to 5"). | row 2 released as networks-v396 (20 December, 13:25 UTC; holds on q3x and q3u, headset runs part 117); rows 1 and 3 merged (tools only; row 3's push tier enforced on the owner's word, 16:30 UTC); row 4 pushed (16:57 UTC, packages and docs); row 5 merged and pushed (about 18:35 UTC, tools and docs, no release): rows 1 to 5 done, about 4.3M agent tokens; then on the owner's word (18:55 UTC) the protein crowd fix, released as networks-v397 (19:58 UTC; holds on q3x, headset runs part 119), row 7 released as networks-v398 (20:41 UTC; on both headsets, their short runs ok) and the push check on GitHub (merged; its slow contract on GitHub found and fixed, `06b18cf8`; green on GitHub; the branch rule on `main` the owner's to set) | the review about 5.3M (8 to 12M said); each row's size in its section |
| MR3 | **The newest stories: how independent they are, and how to make the next one** (the owner, 25 December 2026: "Review the newest stories in this repository (branch dev) for modularity, and for how easy it is to create a new story of the same quality"). **Read on 25 December**, read only, on `dev` at `f374df7` (4 agents, 1.0M tokens): the report, ten ranked changes and the state of MR2's seven rows are in `docs/history/review-2026-12-25/README.md`. **The owner, by dialog the same day: all four blocks**, film stories go on in parallel, the remakes' ties to the old stories stay, and all of it on the branch `claude/pensive-albattani-fhxyj7` ("do all of this work in your own branch for now just in case, also push to github"), not on `dev`. The order: *clear the way first* (1 the push check inside its time, 2 a new story through without edits to shared files, 3 the fixes that did not travel between copies: **built and reviewed on 25 December**), *one shared film layer* (4 openings in the engine's `frame` and `init`, one page card: **built and reviewed on 25 December**, networks-v407 on the branch; 5 loader, model reader, lens, light and materials of the six film stories: **built and reviewed on 25 and 26 December**; the nine other sculpted stories' light (those with the Python sculpting kit `kit.py`) and one reader for both model formats: later), *shared tools and a sharper check* (6 the story tools: **built and reviewed on 26 December**; 7 the load check: **built and reviewed on 25 December**), *the path to a film story* (8 script to timeline and camera, 9 the model kit: **both built and reviewed on 26 December**; 10 a film starter and guide chapter: **built on 26 December**, reviewed and tried by an agent that made *Why a leaf is green* from the guide alone; its 22 findings and the review's 14 mended). The owner (26 December): the leaf film as it is, under the earlier experiments, on this branch; then "merge it all into dev once the fixes are done": **on `dev` as networks-v407 since 26 December**. Twelve 3D stories measured whole before it (headset runs part 157): 112 to 119 pictures a second at 120 Hz, and the software cost estimate worth nothing for a headset, so pass3d is not too dear. After it (part 158): old and new in turn on one page are the same, so the film layer costs nothing. *Faster than the shark* draws in VR on q3x, 119 pictures a second. **networks-v408** (part 159): the haemoglobin of *Four seats for oxygen* made lighter (`FX.seen`: of a crowd only what the haze leaves), balls keep clear of the text panel, the haze steps back on a phone held sideways in every film. Released on 26 December; **networks-v409** mends the half balls that still stood out of the panel on q3x. The owner's answers of 26 December are in: fog sheets and the school allowed, the muscle line kept; the three places nearer than 0.35 m wait until the owner has looked at them in the headset. For the owner: three places nearer than 0.35 m to the face (cdk5live, topo3d, qubits3d; infection at the limit), pass3d's school of fish as a live simulation, future's unused AR code, how muscle's new line sounds |
| A3 | **All the way in 3: the whole story remade at the Cloud Forest vivarium's quality** (the owner, 22 December 2026: "rework the all the way in scene in high quality 3d like this: https://vivarium-12.vercel.app/", then "i do not want you to follow the old plan, make a new one and rework the whole all the way in"). It replaces row CF's plan of 21 December. A new story, key `dive3`, in Experiments; `dive` stays unchanged. Every scale is remade, from the Earth to the DNA, with the same steady fall and timing. Made for the headset first (90 Hz on the Quest 3); a laptop adds soft focus, glow and haze. First delivery: the rough whole journey with really good 3D models. **Planned** (`docs/history/all-the-way-in-3/`; `wf_ca8fce60-d2c`, `wf_5ef79d5b-10c`), **the base built and joined on `dev`** (22 December; stand-in shapes; 90 Hz held on q3x in every chapter, headset runs part 132; `wf_9d390373-d83`: B1a the fall, B1b the shared places, B2 the model kit `tools/forms/`, B3 light and materials, B4 the laptop lens). G, the gate: two reviews (17 findings, `wf_43f269bb-f34`), the fix round (`wf_12a8cf99-5ba`), the headset probes run (part 133: shading a third cheaper than planned, triangles five times dearer). The first scenes S9 and S4 modelled, judged and mended (`wf_5bceb9a2-11f`). References studied for every scene, and the frame-by-frame tool `film.mjs` built (`wf_b30a0d03-d4f`); the nucleus S8, the cell S7, the organs S5 and the park S3 modelled, judged and mended (`wf_38c132ce-4b9`). The tissue S6, the Earth S1 (from a colleague's globe, branch `airports-3d`) and the city S2 modelled and judged (`wf_38c132ce-4b9`; the tissue's finishing pass runs); what flickered in the shared base, and the nucleus's chromosomes anew (`wf_091cd9c2-5a5`); the opening without a stutter (`wf_2029074e-577`); the first end-to-end join with two cold critiques (`wf_7cc3e38e-999`), measured on q3x (part 134). **Being done**: the big join (`dive3-fall`) and three rebuilds the critics called for: the way into the body and the liver, the DNA thread and helix, the far world around you (`wf_1a5771b0-169`). **Next**: the cell as a crowded volume, the park with its sky, the person's close-ups; a fresh critique and another full pass; the final film; reviews, docs, release. The scenes in two lanes (S9 the DNA, S8 the nucleus, S7 the cell, S6 the lobules, S5 the liver and the wall; S4 the person, S3 the park, S2 the city, S1 the Earth and the river); J the joining, M the measuring, R the reviews, F the fix rounds, D the docs and release. **The owner's bar since 22 December, 11:55 UTC**: "someone who does this for a living would be impressed": held against real references, consecutive frames checked, looked at and mended in several passes, a fresh critique and another full pass after the first "done", a sharp final film, and at least 72 frames a second at all times on the Quest 3. Left out at first: the painted tissue rooms in VR, *In a ball*. **The first whole version came to `dev`** with networks-v403 (23 December); two cold critics and three full passes followed (sky and city, cell, nucleus and helix, liver and lobules, the way through the belly). **DONE 24 December 2026**: the last round is on `dev` (df2adeeb, a package only, shell networks-v404), 90 Hz in all twelve chapters in AR and VR on q3x, the first opening never under 72 (headset runs parts 143, 146, 149, 150); a code review's six findings mended. No long film: sharp stills and strips of 24 frames instead. Open: the owner's worn look (comfort, stereo, letters, the lobules' fine shimmer, the sound); four known reds of the pop sweep, looked at and left (`docs/agents/stories.md`). | the owner, by dialog: *Steady fall, as today*; *Headset first, laptop extra*; *New story, keep both*; "rough whole journey and make sure to also make the 3d models really great" | about 16M tokens said, 37M likely; the planning 2.9M (subagents) |
| EX | **One ordinary morning: the exposome told again in 3D** (the owner, 24 December 2026: "redo the the exposome but make everything even better and 3d whatever else you can think of, add it as an extra scene under experiments ... making sure it reaches at least 72fps at all times with our target being 90 in general"; then: "ok you can merge exposomenew back to dev now, put it under experiments"). A new story, key `exposome3d`, in Experiments; `exposome` stays unchanged. Eleven chapters, 8:58 with its voice, ten sets, one running image: a web in the window that was there all along. **Done: merged into `dev` on 24 December** (branch `exposomenew`); a cold critic between two full passes. Measured on q3u at 120 Hz (headset runs part 151): 117 pictures a second, no five seconds under 114. **Open: its very first opening** falls to 17 to 42 pictures in its worst second (the floor is 72): short programs asked for one at a time, as `ovary3d` and `dive3` do. Also open: a worn look, VR, two people in a room, the voice and the sounds heard by somebody, the authors' word on the remake and DisGeNET's and IHME's terms before `main`. | `exposomenew` | not guessed |
| FL | **The stowaway: how flu travels** (branch `claude/optimistic-thompson-l9bw52`; the owner, 25 December 2026, by dialog: *All three* of the finished branches). A new story, key `infection`, in Experiments: one virus in one shot from the airline network into a cell's nucleus and out, then each link of its way cut. Eleven chapters, 7:03 with its voice. **Done: merged into `dev` on 25 December.** 90 Hz in all eleven chapters on q3x, in AR and drawn as in full VR (headset runs parts 154 and 155); at 120 Hz it falls to 81 to 99 from *One breath* on, 63 in its slowest five seconds. **Open**: worn (comfort of an unbroken zoom, stereo), controllers in explore mode, two people in a room, the voice and the sounds heard by somebody. | `claude/optimistic-thompson-l9bw52` | not guessed |
| SL | **The one that got away: the soil told again in 3D** (branch `soilnew`; the same word). A new story, key `soil3d`, in Experiments; `soil` stays unchanged and gives its data files as they are. Eight chapters, 5:14 with its voice, one shot. **Done: in `dev` since 25 December**, 08:28 UTC, after its load was made lighter (the owner, by dialog: *I lighten its load*): its own `src/test-opening.mjs` gives 14 to 41 load steps over 15 ms (limit 90) and 2 to 13 over 30 ms (limit 24), where it gave 101 to 168 and 29 to 44; nothing it shows changed. **Open: an opening can still stall** for about 8 s at 13 to 23 pictures a second near its end, as *The stowaway* (row FL) and *One ordinary morning* (row EX) do: one fault of the loader they share, to be traced once for all three (headset runs part 156). *Loads in steps* in its smoke block is red by one task of 4.1 s (limit 4.0), the first picture in software graphics; `infection` and `future` are red there on their progress words (two `loadSay()` calls mend it, as in `exposome3d`): to settle before `main`. 88 to 90 pictures a second in every chapter on q3x drawn as in VR, slowest second 77 (parts 154 and 156). Weak by its makers' own word: the roots in the dune's face look like a net, sand grains have facets close up, single trees lumpy and clouds snowy from above, the fertiliser's dust far too thick. **Open: may the unpublished field trial stand on the public site** (`docs/data-and-permissions.md`, the row of `soil`, before `main`; `soil` itself is on `main` already); `tools/voice/check.mjs` red on 3 points on the cloud machine (one slow drawing, two late starts at a first jump); single frames of 41 to 66 ms; worn, controllers, two people, voice and sounds. | `soilnew` | not guessed |
| LO | **The living ovary: the aging ovary told again in 3D** (the owner, 23 December 2026: "check if a branch for it already exists and if not start working on one of them in a branch named like in this list ... redo the scene but make everything even better and 3d and whatever else you can think of, add it as an extra scene under experiments"). A new story, key `ovary3d`, in Experiments; `ovary` stays unchanged and lends its numbers. One running image: the ovary keeps a diary (every egg let go leaves a scar; a slice is a page; two readers; 255 people; fifty years; neighbors). Eight chapters, about 6.5 minutes, eight sets (egg, organ, room, mark, people, bench, page, grove) in the look of The future, remade (`FX`). Quest 3 first: 90 Hz the target, never under 72. **Done: on the test site under Experiments since 24 December** (branch `the-aging-ovary`, claimed 23 December, 17:21 UTC; 6:38 with its voice). Two full passes, a cold critic between them, a last round of four parts; measured on q3x in headset runs parts 142, 144, 145, 147 and 148: 90 Hz in all eight chapters in AR and VR. Open: a worn look (comfort, stereo, letter size, the lean of the ovary at 355 to 358 s), the voice and the sounds heard by somebody, the study authors' word on the remake, a source for how long the white scars last. | `the-aging-ovary` | about 15M tokens guessed; the study 1.1M (subagents) |
| NS | **The next stories told again in 3D, one after the other** (the owner, 23 December 2026, about 20:30 UTC: "Once you are done with one of the two stories you are currently working on ... check if a branch for it already exists and if not start working on one of them in a branch named like in this list: endotypes, three qubits, the mutation machine, pass it on. Do not claim one right away but only once you are only working on one story, and if you finished with one again later just select another one that has no branch yet and go again", each "as an extra scene under experiments", the quality, headset and method as in row LO). **Waits** until A3 or LO is finished; no branch is claimed before that. All four taken by other sessions since (seen 24 December, 05:30 UTC): `three-qubits`, `endotypes`, `the-mutation-machine` and `pass-it-on` (claimed, no work on it yet): none is left; look once more when A3 or LO is finished. Then: git brought up to date, the branches looked at, one without a branch claimed by pushing it at once. | - | as row LO, each |
| CT | **A cat, and a menu for what the right stick brings out** (the owner, 24 December 2026: "change the double press stick thing to show a menu where i can select planes or cat, and then i want you to design a cat pet that can be controlled with the stick, a is jump, b is meow"; "make sure that the animations are really high level impressive"; "if the cat is not operated for some time it should start doing its own thing and chill and play around the player who spawned it"; "when the cats meet they should interact naturally, two or in groups"). **Merged into `dev` on 25 December 2026, networks-v405** (the owner: "ok you can merge catpet back to dev now, also exposome and the other finished branches"; branch `catpet`). The chooser (`shell.md`, "Extras"), the extra `extras/cat/` (its `README.md`): our own mesh, fur in layers, every movement worked out as it happens, no recordings; it lives by itself, and cats of one room greet, brush past, wash, chase, wrestle and box, by two or in groups. A cold critic between two full passes. Then three hours on how natural it looks and acts: a lighter head and ears, shoulder blades that work, a round loaf, a real flop, kicks, the ball hugged and kicked, right of way among several. Headset parts 152 and 153: one cat at half a metre 108 frames a second over a heavy story, five at 1.3 m 104, five at 0.7 m 83. **Open**: worn (feel, size, strokes, buzz, sounds), AR's real furniture, cats in a real shared room. |
| CF | **All the way in redone at the Cloud Forest vivarium's fidelity** (the owner, 20 December 2026, about 22:00 UTC: "i am wondering if we could try the all the way in story again with our new frameworks and the goal to reach this level of visual fidelity, so keep the old story and redo it using these techniques, is it feasible?"; https://github.com/RWitzner/cloud-forest-vivarium, MIT). **Studied, read only** (`wf_bf6730e1-f5b`, five readers, a judgement, a sceptic, a report; their code never run): feasible as a new package beside `dive` (kept as it is), with the half of their look a headset can show (modelled form, glossy wet materials, studio light and a tone curve, baked grounding); their camera half (depth of field, glow, haze, a moving camera) does not carry into a headset; frame time is the limit (`dive` already 9.5 to 10.4 ms on q3x). Report: `docs/history/cloud-forest-study-2026-12-20.md` | the owner, about 23:00 UTC, by dialog: see first whether such fidelity is reachable in the headset with one scene ("i would like to see if we can reach such a fidelity in the headset so we can just try one of their scenes if that is easy or we build one of ours in that quality, discuss before we start"); *Experiments, beside it*; *72 Hz in heavy scenes*; *Our own rewrite*; then *One of ours*, *The person on the blanket*. Design (`wf_08865da3-914`, five agents, 0.97M): `docs/history/cloud-forest-picnic-design-2026-12-20.md`, a test package *On the blanket* (key `picnic`). The owner, about 23:10 UTC: *Stage A, then headset* (a rough person at full triangle count, measured on q3x against dive's picnic before the fine face), *Sunglasses on* (the eyes hidden; no eye switch), *Whole park, no sky* in AR. **Stage A built and measured** (headset runs part 120). On q3x in AR it holds 120 Hz at GPU 78 % (the old story's moment 83.5 %, with 128k triangles an eye against 47k), 90 Hz at 59 to 61 %, 72 Hz at 47 %; the look's extras cost 5 to 7 %. One finding: a 38 to 40 ms frame in a 90 Hz run at a chapter's start (suspect the panel card's repaint). The owner, 21 December about 05:50 UTC, by dialog: *Stage B now*, *Allow 90 Hz* (stage B may spend the headroom and settle at 90 Hz; its pass marks are read at 90), *Better trees in stage B* (the whole park kept in AR, the near and far trees given shape and light). **Stage B built, pushed and measured** (`wf_03ff8965-68c`, `09be8d05`; headset runs part 121): it passes the 90 Hz marks on q3x in AR (GPU 66 to 67 %, 0.05 to 0.09 missed a second, no frame over 25 ms); 120 Hz now misses about one frame a second; the far park is over its feature mark (10.3 % at 120 Hz, about 0.86 ms); in AR the trees read as trees. The panel's whole-card upload at each chapter change is the engine's, every story's; the owner, about 07:45 UTC, by dialog: *After the fix round* (the engine's panel repaints a frame later and uploads in three or four strips, behind a bench switch, A/B on q3x with the picnic and one other story, then every story rebuilt). A review (`wf_84bbff09-f9a`, three reviewers each with a verifier) found 32 things, none refuted; **the fix round built, pushed and measured on q3u** (`wf_5cce47af-fa4`, 0.67M; `6a12734a`, picnic `e796d03b`; headset runs part 122): all 32 findings fixed, refuted with a measurement or given a reason; on q3x (the verdicts; q3u the same) the whole GPU load falls a little (65 % against 66 to 67 % at 90 Hz), the far park 9 % at 120 Hz (about 0.75 ms, still over its 0.55 ms mark), the grass 3 %, the look 5.2 and 6.2 %; the 90 Hz marks hold but for one 36 ms frame at a chapter's start; the skin's new draw order saves nothing measurable. **The engine's chapter card in strips built as networks-v399** (one Opus builder, 0.11M; branch `engine-strips`, merged into `dev` locally, not pushed): a whole repaint at a chapter change a frame later and sent in four strips, the mipmaps once, behind the switch `engine.strips`; Sharp text's layer copy waits for the strips; reviewed (`wf_75f1d57d-ec8`, two reviewers and a verifier, 0.33M: five low findings) and all five fixed (0.26M: the layer copy now a frame after the last strip, the foot's layer in step, a smoke case for the gate); pushed as networks-v399 (11:12 UTC) and A/B on q3x (headset runs part 123): each round within its spread, but pooled the strips missed about 57 % more frames and kept the long frames, so by the rule set before the run they lose; they halve the bytes uploaded, so the chapter's long frame is the whole paint, not the upload (the next suspect, untimed on the headset). **networks-v400 puts the default back to the old way** (`engine.strips` 0; one Sonnet agent, 0.11M), the switch kept for trials; the owner, about 12:10 UTC by dialog: *Time the panel draw*: **one Sonnet measuring agent times the whole paint, the upload and the chapter frame on q3x** (bench script steps and a trace; no code), then fix ideas for the owner; **part 124 found** the paint's JS is 0.3 to 2.4 ms (a whole change about 3 to 5 ms of JS) and the excess (about 10 to 13 ms over two frames in the picnic, 8 to 10 in airports) lies mostly outside the page's JS, the GPU side unmeasured (the Quest has no GPU timer), and the 36 to 44 ms frame did not reproduce (whether it is the seek's is open, leaning against for the whole runs); **the fix put to the owner**: a control measurement first, then paint now and send the next frame, and no mesh upload under Sharp text's layer; the owner, about 13:02 UTC by dialog, *Control, then build*: **the control on q3x, then the fix it points to built as networks-v401 behind a bench switch** (one Opus builder, one review of two Sonnet reviewers and a verifier, one fix round; then the A/B on q3x), without asking again unless the control clears the card or is unclear; **the control** (q3x, 13:04 to 13:09 UTC) **found only drawing and uploading in one frame costly** (airports: 8.1 ms over six frames, 7 of 8 rounds missing a frame; sent the next frame 1.4 ms, none; an upload before the render 9.2 ms; the mipmaps off 8.6 ms; the paused picnic showed it once in eight), so **networks-v401 paints in one frame and sends the next** (`engine.split`, default 1; merge `43f0bad6`, pushed 14:06 UTC; review seven low findings, all handled); its A/B on q3x (14:13 to 14:38 UTC, headset runs parts 125 and 126) **found the split no gain across real chapter changes**: it missed 0.15 frames a second against 0.014 pooled over four rounds (worse by the rule in all four, the fourth only by tiny rates), p95 and mean unchanged, and the only frames over 30 ms (three, 40 to 47 ms) were in the split-on arm; the paused control did not carry over; **networks-v402 puts `engine.split` back to 0** (pushed 14:58 UTC, merge `0bfa6093`), the switch kept; with 3 s to settle after a seek the old way missed 0.014 frames a second at real chapter changes, so the chapter card's lump is small in play; the owner, about 16:25 UTC by dialog, *Cheaper far park*: **the far park (36.4k triangles an eye, about 0.75 ms on q3x against its 0.55 ms mark) made cheaper behind `picnic.far`**: one Opus design reading with a Sonnet critic, one Opus builder of the two best variants as new values of the switch (1 stays the default until q3x has measured them), one review and one fix round, then the A/B on q3x and pictures; **built and pushed** (17:57 UTC, picnic 7f3850c5, package only: `picnic.far` 2 fewer triangles, 3 the light at the vertices, 4 both; the design reading and its critic, one Opus builder, two reviewers and a verifier, nine findings, one fix round; `wf_c354c4c8-f23`) and **measured on q3x** (headset runs part 127): fewer triangles save nothing, the light at the vertices 0.12 to 0.16 ms but its backlit crown rims dimmer in the headset pictures, and no value meets the 0.55 ms mark (3 costs 0.62 to 0.66 ms against far 0); the default stays 1; most of the cost seems to be covering the view at all; the next step put to the owner; the owner, about 18:32 UTC by dialog, *Accept it, tidy up* (today's park stays the default at about 0.8 ms, over its mark; values 2 to 4 taken back out, one builder and one reviewer, a check on q3x) and *Look into them now* (the picnic's two red smoke steps, *sound effects: no cues* and *anchored placement: the grip does not move things after Anchor is off*, found on `dev` before the far park work: one Sonnet agent finds whose fault each is, one Opus fix with a review if the picnic is wrong); **done** (`wf_da578612-6a8`, merge `872d4248`, pushed 18:48 UTC): values 2 to 4 reverted (the picnic back to `e796d03b`, a *Tried and taken out* note in its `src/README.md`); both smoke reds were the test's (the picnic has no cues by design, now in `NO_CUES`; the anchored placement step grips the panel in every life-size story, read from `story.json`'s `life`), the picnic, flock and hello blocks green; reviewed, no findings; on q3x after the push today's park costs 9.2 % (0.76 ms) fixed and 8.0 % (0.66 ms) near against far 0, as before (headset runs part 128); the far park work closed; the owner, about 19:00 UTC by dialog, *Plan the whole story* (offered: *Wear the picnic first*, recommended; *Row 6 of the review*; *Three.js next step*): **planning *All the way in* at the new fidelity, scene by scene, with a cost estimate**, before the owner's worn check of the picnic (three readers, three planners from different angles, a judge, a merge, a proofread; read only); **planned** (`wf_211babec-a01`, eight agents, 1.62M; proofread `wf_3019683b-383`, 0.18M): `docs/history/cloud-forest-dive-plan-2026-12-21.md`: a new story beside `dive` (working key `dive2`) with dive's twelve chapters, words and *Around you* frame, in eight scenes; from the park inwards modelled the picnic's way, the Earth, the river and the city given the tone, glints and a noise texture; stages: 0 the owner wears the picnic (gates stage 3 on), 1 dive measured afresh at 90 Hz in AR and VR, 2 a copy of dive with a noise-texture test and a fill probe, glass and size tests in the picnic (**stop A**), 3 the look copied in, 4 the scenes in order of risk (the park and person, then skin to liver: **stop B**, the owner wears that slice beside dive; nucleus to chromatin: **stop C**; lobules to one cell; the Earth to the city; the helix), 5 narration and release, 6 worn and one fix round; about 18M tokens said, 36 to 51M likely, 3.5 to 5 weeks, the main conversation's own tokens (about 10 to 25M, unmeasured) not counted; five questions put to the owner; **the owner, about 19:45 UTC by dialog**: *Measure and test now* (stages 1 and 2 to stop A now, the scenes only after the worn check of the picnic), *Picnic's as it is* (the person as in the picnic; the shirt turns to glass with the skin, measured in the glass test), *Park inwards*, *Settle at 72 Hz*, *A dark medium* in VR; **stages 1 and 2 started**: one Sonnet agent measures dive afresh on q3x while one Opus builder makes the copy (`dive2`, with the noise-texture and fill-probe switches) and then a second the picnic's glass and size switches, each reviewed by Sonnet and given one Opus fix round. **21 December, 21:58 UTC: stage 1 measured** (24 jobs on q3x, part 129) **and stages 2a and 2b built, reviewed, fixed, merged and pushed** (`dive2` `b7251b07`, the picnic `6ab7ad52` with `picnic.glass` 0 to 3 and `picnic.size`; merges `a1917313`, `e3adc737`, the contract's record `d8a61e5a`; `wf_00d4ee2f-97b`); **22:45 UTC: stop A measured on q3x** (parts 130 and 131): the copy equals dive in 11 of 12 chapters (the city flagged on one run); the noise texture saves at least 1.66 ms in the city, 0.20 ms at the skin (under the 0.5 ms mark, so the plan's fallback, a dark medium plus carved geometry for the cut faces) and costs 0.53 ms in VR; the fill probe lands outside the cover model at all three values (a whole-eye layer 0.26 ms, not 1.5; shading 1.8 to 3.5 times the model's cost an operation), so the plan's shader rule is to be recalculated; the glass adds 0.64 ms (skin alone) and 1.09 ms (skin and shirt) near, every mark met; the size saves 0.57 and 1.76 ms. Dive's 5.8 s build is no regression (cold opens 2.6 to 6.0 s). **Stop A answered (22 December, about 04:05 UTC, by dialog): *Go with cuts*** (the noise texture only in the city's ground; the cut faces at the tissue scales as the dark medium plus carved geometry; the shader rules recalculated from the probe, at most about 150 operations a pixel over 30 % of an eye; the glass as chosen, the shirt's layer the first cut; `glass.bin` out of the downloads before any release) **and *Not into dive*** (`dive` stays as it is). Recorded at the end of `docs/history/cloud-forest-dive-plan-2026-12-21.md`. **22 December, about 04:10 to 04:20 UTC: the owner wore the picnic** (stage 0: "quite impressive but there are some issues": the left hand, an extra piece of arm sticking out; the fingers and toes blobby or too thick; a lifted blanket corner whose seam stays flat) and chose ***Straight through*** (no stops B and C; the whole story built, measured on q3x throughout, worn at the end). The picnic's fix round for the four faults and a close sweep was started (`wf_53d5c243-a46`, worktree `picnic-worn`) and **stopped on the owner's word at about 04:23 UTC ("stop the fix round, note everything down for now")**, nothing changed: by then the builder had found the extra arm's cause (`arms[6]`, the left forearm's ellipsoid on axes not at right angles, grows a spike cut off at the joint's ball) and taken 40 before pictures (scratch only). **Paused; waits for the owner:** the fix round, then stage 3 onwards straight through (the end of `docs/history/cloud-forest-dive-plan-2026-12-21.md` says how to take it up) | the study 1.86M (2 to 4M said); experiments 0 to 2 about 4 to 6M; the whole story about 40 to 70M, three to five weeks; the picnic test about 5 to 6.5M on paper, 10 to 16M planned (3 to 5M first quoted to the owner); stage A about 2 to 3M said, 0.46M tokens for its builders and 0.11M for the docs (subagents); stage B 3 to 5M said, its builders 0.59M, the review 0.85M, the fix round 0.67M; the engine strips 0.11M, their review 0.33M, their fix round 0.26M, v400 0.11M; the paint timed 0.20M, its checks, the design reading and part 124 0.84M, the control, v401, its review and fix round 0.92M; v401's A/B and parts 125 and 126 0.33M, v402 0.21M, the far park's design, build, review and fix 1.15M, its reading on q3x 0.11M, part 127's write-up 0.25M, the tidy-up and the smoke reds 0.48M, the whole story's plan 1.62M and its proofread 0.18M, stages 1 and 2 (the measuring, two builders, two reviews, two fix rounds) 1.29M, stop A's measuring and parts 129 to 131 0.82M, the stopped fix round's builder about 0.1M (subagents) |

TJ was paused at 20:15 on 14 December 2026 by the late handover's clock ("i need some time to rethink the whole three js
move plan"); that evening the owner chose two stages, and stage 1 (the spec test) started at about 21:20. Its section
follows as it was, with the evening's answers and the start added before "What stays out". AD is set aside (the owner, 9 December: "skip the adaptive detail for now").

## Small items left from done rows

Copied from the done rows' ends on the frozen page; none is being built.

- Row M2b (the single-frame hitches), **Open**: the ovary's rare 58 ms explore frame (not caught, outside the script; not chased), the panel's whole repaint in a text frame (3 to 5 ms), `updateStoryDOM`'s layout while presenting (1.7 to 1.9 ms); status: done for the shared cost (v348); three small items open (row M2b, the single-frame hitches).
- Row ST1 (the studio's editing), **Status: done (no code change); three small items left**: the relay's `bliss-xp` (the owner's, left as it is: 9 December, "maybe its just too many items"); the scene's own draws (merging or culling static items, a larger change, and about 10 calls only a room's editing draws, under 1 ms): later; a profile inside a room (`bench.js` refuses script steps in a room) (row ST1, the studio's editing in a room).
- Row EV (the event's laptop tools): every device step untested on a real headset until the owner's re-check, *Use the relay*'s field not yet run on a headset, the passwords file not yet tried on the owner's Mac or a headset; finding hold-8 (a laptop hold read as the overview's) needs the relay to tell the two apart (`tools/bench/SPEC.md` 42.2).
- Row L5 (fleet care): the volume is set by hand with the buttons (a Quest keeps it against every command; the owner: "do not further go into this"); its output to the relay merged on 9 December (117c0cc7, ee0409e2).
- Row HO (the headset overview), what only a headset can show (untested until tried): Quest Browser's battery against
  the helper's `dumpsys battery`; the volume read every 5 minutes on each Quest without a hitch; `depth` in real AR on q3x
  and q3u, and *none* on q2s and q2c; Meta's capture on a Quest 2; `open`, `renew` and `benchoff` from the page, and the
  helper holding its reopen; whether a Quest 3S names itself in the browser; a real tablet's browser on the page.
- Row L1 (ask a headset from the laptop), untested until tried: whether a wearer understands a question that comes
  unasked, how a remote Re-align lands.
- Rows PR and AC (presenter mode, stories switched off at the circles): real hands, the feel, the notices read by a
  person, the staff hold and real sticks stay untested.
- Row HB's new Experiments cards: whether the seven (Draw lab and the six starters' examples) go into *Take all stories*, the performance run and `bench.mjs whole all` is the owner's to decide.

## three.js from r128 to r187 (TJ): planned on 14 December; stage 1 (the spec test) started that evening

**Where it stands.** The owner, 10 December 2026: "i guess the r128 version just happened then, development was very explorative at the beginning, so i guess its time for an upgrade, what would you say will that take and where are the dangers?" The owner chose then, by multiple choice: *after the event*, a trial first, nothing built until the owner says so. The event is over. The owner, 14 December: "lets plan the three.js update". This section replaces the estimate of 10 December. Nothing is built yet. (Since about 21:20 that evening, stage 1, the spec test, is building: "Stage 1 started", below.) `main` is not touched by any of it.

How this plan was made:
- Three read-only inventories: the shell and the engine, the stories and the studio, and the upstream changes.
- Three competing plans, and one judge who checked each claim against the unpacked releases.
- Evidence is in the scratchpad (`/tmp/claude-0/s/752934113924/scratchpad/threejs/`): r128, r187 and the releases between them, unpacked; one r187 plain-script bundle; the colour pixel tests.

**The target.** `npm view three version` gives 0.187.0, published 30 October 2026. r188 is still in development. r187 is the target, and it stays pinned.

**What stands from 1 December** (`docs/history/multiview-2026-12.md`; `docs/history.md`, "Texture size, compressed textures and three.js r128"):
- **No speed at story size.** Script time was 0.87 ms on r128 against 0.86 ms on r187's `WebGLRenderer` at 17 objects.
- **With 200 more cubes,** script time was 3.65 against 2.51 ms (14 against 8 µs an object). The main thread was not free any sooner: the time went to waiting for the GPU's fence. GPU busy was 58 % on both.
- **Multiview only in `WebGPURenderer`.** It cannot run our 268 `ShaderMaterial`s or our 21 `onBeforeCompile` patches.

So this row is not for speed, multiview or the camera's picture. It is for current loaders, `BatchedMesh` for the studio's heavy scenes, three.js's own layer and foveation calls, and no longer depending on a 2021 library that nobody fixes.

### What we know now

**Verified by reading r128's and r187's sources** (file:line in r187 unless said):

- **The file.** The repository's `three.min.js` is npm's r128 file byte for byte. npm last shipped `build/three.min.js` in r160. From r161 there is no global build. r187 ships ES modules only, with no minified files.
  - A plain-script r187 is easy: r187's `three.module.js` bundled once by esbuild as a minified IIFE.
  - It makes `window.THREE` a plain, writable copy of the namespace, which the studio's add-ons need.
  - It loads in headless Chromium (REVISION 187, a WebGL2 context).
  - Size: 749,583 bytes against r128's 603,445; gzip 189,779 against 148,737 (+41 KB, +27 %).
  - An import map and a module bridge do not work for us. Module scripts are deferred, so classic scripts after the bridge see `THREE === undefined` (tried in headless Chromium).
- **`BufferAttribute.updateRange` is gone.** It was deprecated in r159 and removed in r169. r187 has `addUpdateRange` and `clearUpdateRanges` instead.
  - We use it 83 times on 52 lines in 20 files: LABELD, BALLD, MOLC, NETD, `K.upload`, the ships, the people, ten stories and the studio.
  - The failure is loud: a TypeError.
- **Three shader texts stop compiling** (loud):
  - `tools/engine/e2_scene.js:1452`: `#include <encodings_fragment>`, which is now `colorspace_fragment` (LABELD).
  - `shared.js:5642-5646` (the people's name signs): injects `mapTexelToLinear` and `vUv`.
  - `tools/studio/engine/e6zo_board.js:70`: the same.
  - The other 18 `onBeforeCompile` anchors still exist in r187.
  - GLSL needs no rewrite. r187 still turns `varying`, `attribute`, `texture2D` and `gl_FragColor` into GLSL ES 3.00, as r128 already did on WebGL2.
- **`copyTextureToTexture` has a new argument order** (r165). The old calls **throw** rather than copy wrongly, which corrects the 10 December text.
  - Sites: `e2_scene.js:1597` and `:2588`, `robots.js:860`.
- **Names r187 dropped that we use:**
  - `LinearEncoding` (8) and `sRGBEncoding` (7), all in the studio;
  - `LuminanceFormat`, a WebGL1-only branch at `e2_scene.js:4174`;
  - `DataTexture2DArray` at `occlusion.js:402`, now `DataArrayTexture`.

  The 10 December row "41 dropped `...BufferGeometry` names" is **0**.
- **Colour.** r187 turns colour management on by default. It has a pixel cost in our app:
  - `new Color(hex)` in a `ShaderMaterial` uniform drops from 128 to 55;
  - `Color(r,g,b)`, vertex colours and raw textures rise from 128 to 188 on built-ins.

  With `ColorManagement.enabled = false` and `outputColorSpace = LinearSRGBColorSpace`, every unlit case equals r128. This was proven by pixel tests in headless Chromium (SwiftShader) and in the code (`ColorManagement.js:46`). `outputColorSpace` is read when the session starts, so it is set in `makeRenderer`.
- **Lights.** r128's lights without `physicallyCorrectLights` multiply by π, and r187 has no such mode. Lights ×π give Lambert and Phong exactly r128's pixels (64 = 64, 255 = 255).
  - We have only hemisphere and directional lights (`e2_scene.js:21-22`, four story-own copies, the studio), plus one `AmbientLight` in the studio's converter. There are no point or spot lights.
  - Should one ever come: r128's falloff with `distance` 0 is none, so `decay = 0` matches, **not** 1.
- **Shading three.js changed itself** (no setting brings it back): Lambert is lit per fragment (r144), `MeshStandard`'s energy terms changed (r181), and PMREM is now built on cube render targets (r187).
- **Fades.** r187 bakes `transparent` into the program (an `OPAQUE` define, `WebGLPrograms.js:272`, `:603`). `kit.fade`'s `transparent` getter (`kit.js:114-123`) never asks for a new program, so about 75 fades on built-in materials in 15 stories would pop. r128 has no `OPAQUE` anywhere.
- **Draw counts.** Transparent `DoubleSide` built-ins are drawn in two passes unless `forceSinglePass` is set (r149). We have 129 `side: DoubleSide` in 72 files; how many are transparent built-ins is not counted.
- **Instanced meshes.** An `InstancedMesh` is culled by a bounding sphere computed once (r151). Everything sets `frustumCulled = false` except hello's `path.js:10` and `ring.js:14,33`.
- **Additive blending.** Non-premultiplied additive blending writes a different alpha. r128 called `blendFunc(SRC_ALPHA, ONE)`; r187 calls `blendFuncSeparate(SRC_ALPHA, ONE, ONE, ONE)`. That matters over passthrough in AR: about 150 uses in 20 stories.
- **Cached GL state and immutable textures.**
  - r187 caches `pixelStorei` (r184). Our raw `gl.pixelStorei` calls (12 lines in 6 files: every panel through `e6_panels.js:498`, `shared.js:7484`, the studio) leave its cache wrong, so a later upload can come out flipped.
  - Every texture uses immutable storage, so a texture whose size changes after its first upload errors unless disposed. Sites: `robots.js:859`, `e2_scene.js:1596-1599` and `:2588`, and the studio's converter, models and viewer.
  - Two DataTextures never set `needsUpdate` (needed since r136): `drawlab/src/sets/pics.js:81` and `nmd/src/sets/tower.js:214`.
- **The session:**
  - **Which layer.** r187 makes a projection layer whenever `'createProjectionLayer' in XRWebGLBinding.prototype` (`WebXRManager.js:438`). Otherwise it uses the classic `XRWebGLLayer`.
  - **Both paths draw into a render target of three.js's own**, set every frame (`:457-471`, `:865-866`). So `settle()` (`index.html:935`, which tests `getRenderTarget() === null`) would warn and count on every frame, and occlusion's `rawEnd` (`occlusion.js:557`) would leave the rest of the frame drawing to the wrong place.
  - **`renderState.baseLayer` is null on the projection-layer path.** That breaks Sharp text (`index.html:2875`), foveation (`:1924`), `XR.viewH` and so `uPx` in every point sprite (`e5_xr.js:868`, `home.src.js:274`, the studio's `e8_xr.js:998`), picture capture (`notes.js:257`), the performance run's eye size (`perfrun.js:697`) and the preview camera's pretend session (`shared.js:13700-13830`).
  - **AR does ask for `'layers'`.** It asks whenever Sharp text wants them and AR is at the top of its ladder (`index.html:1742`). An earlier reading said it never did.
  - **Foveation** defaults to 1.0, applied inside `setSession` (`:46`, `:522`). We set 0.5.
  - **The XR camera, and so the user camera, is the left eye** in r187 (#34275), about 32 mm off the middle. r186 still used both eyes. The user camera's `fov` and `zoom` are also rewritten during a session.
  - **`getCamera()` takes no argument**; `updateCamera(cam)` is new. Our four calls: `bench.js:1328`, `notes.js:260,430`, `shared.js:14294`.
  - **Its own depth sensing** (since r161): with `depth-sensing` and `gpu-optimized`, which is what we ask for, three.js reads the depth every frame, draws a full-view depth plane that cannot decode our formats, skips `scene.background` and overrides near and far (`:944-962`, `:666-669`). That would be occlusion twice, beside `occlusion.js`.
  - **The v228 eye lock** (`index.html:947-967`) still works and is harmless.
- **The studio's add-ons.** 14 three.js add-ons in `tools/studio/vendor/` (404,057 bytes; two of them r133) are pasted by `tools/studio/build.mjs`, which accepts only the shape `( function () { ... THREE.X = X; } )();`. The folder also holds fflate and meshopt, which are not three.js. r187's add-ons are ES modules (about 629 KB unbundled). Bundled the same way as the core, they load: an exporter and loader round trip worked headless.
  - In r187, `GLTFExporter.parse` takes `(input, onDone, onError, options)` and is asynchronous. That breaks `convert.js:1112` and the `toBlob` capture in `ktx2.js:387-400` silently.
  - `TransformControls` is no longer an `Object3D` (`tc.getHelper()`).
  - `uv2` is now `uv1`.
  - JPEG has to be chosen through `userData.mimeType`.
- **Consumers of `three.min.js`.** About 40 files besides the app load it: Node tests by `require` or `vm` (the `tools/engine/test-*.mjs`, `relay/test.mjs`, `collab.mjs:3772`, `tools/lowpoly/minis.mjs`, which counts triangles exactly) and about 15 harness pages.

**Not verified** (only a browser on the Quest or the headset itself can show it):
- Frame time, GPU busy and sharpness on r187 at story size.
- Whether r128's studio add-ons run on r187's core.
- Hiding `createProjectionLayer` across `setSession`'s await.
- The look over passthrough.
- Quest Browser's support of `WEBGL_multisampled_render_to_texture` and its own default foveation.
- Point sprites under foveation (three.js #23731: distorted on a Quest, not fixable upstream).
- Load hitches from r187's longer shader prefix.

### The way it is done

- **One `THREE` per page, r187 made once as a plain script.** `three-r187.min.js` is made by `tools/three/vendor.mjs`. It runs esbuild from the scratchpad, never as a dependency of the repository, and adds a `module.exports` footer so Node's `require` and `vm` keep working. The command, the npm tarball's hash and the output's hash go in `tools/three/README.md`, and `--check` re-checks them. three.js itself stays stock.
- **The choice is made when the page loads.** A short inline script before the tag at `index.html:899` writes one of the two tags with `document.write`: same-origin and synchronous, so everything after it sees the chosen `THREE`.
  - It writes the r187 tag only when `threeRev` is set on this device in developer mode or by the bench, and never on `stories.lbi-netmed.com`.
  - Otherwise it writes `three.min.js` (r128) exactly as today.
  - If r187 fails to load (offline), it falls back to r128.
- **The file and the service worker.** `three-r187.min.js` goes in the relay's `APP_FILES` but **not** in `sw.js` `SHELL`. No dev install downloads the extra 750 KB unless it chooses r187.
- **One compat file, `three-compat.js`** (in `SHELL`, loaded right after either copy). The code is written for r187's API, and the compat file teaches r128 that API. At the flip, the r128 half is deleted and nothing else changes.
  - On r128 it adds:
    - `addUpdateRange` and `clearUpdateRanges`, mapped onto `updateRange`;
    - `xr.setFoveation`, mapped onto `baseLayer.fixedFoveation`;
    - `DataArrayTexture`;
    - `colorSpace` and `outputColorSpace` as accessors.
  - On r187 it holds the look-keeping defaults:
    - colour management off and linear output;
    - `forceSinglePass` held true;
    - `ShaderChunk.opaque_fragment` without its `#ifdef OPAQUE` block. That is exactly r128's output and one program per material, so no fade pops and no fade compiles mid-story.
    - `THREE.LIGHT = Math.PI` (1 on r128), which the light sites multiply by;
    - r128's `updateWorldMatrix` (always recompute: 28 `matrixAutoUpdate = false` sites);
    - the session pieces of slice 3.
- **The rule that keeps `dev` safe.** Every edit to our code lands on r128 first, and must give **0 differences** in the repository's own tools against the commit before: `tools/engine/same.mjs` (every story at its moments, desk and phone), `xrsame.mjs` and `panelsame.mjs`. A change that moves a pixel on r128 is a fault, not a look change.
- **`tools/three/test-compat.mjs`** (in `node tools/test-own.mjs`) has one loud probe for each r187 internal the compat file relies on. Examples: the `'createProjectionLayer' in` line, the `updateRanges` array, the blend calls, the depth binding, `opaque_fragment`. If a later three.js moves one, it fails instead of going quiet.
- **The bench gets a `three` step.** A bench `ab` switch lives in memory and cannot swap a library (`tools/bench/SPEC.md` 23.1). So there is a new step `{ cmd: 'three', rev }`, allowed only just before a job's last `reload`, and `bench.mjs three <rev> --hs <id>`.
  - Bench mode going off clears it.
  - A library A/B is a plan of alternating `whole` jobs in ABBA order.
  - Every result, `status` row, run log, note and performance run records `THREE.REVISION`.
  - The owner gets the same choice on the Debug tab: *three.js: r128 / r187 (trial)*.
- **No `FORMAT` change.** Nothing in `state()` changes, so an r128 headset and an r187 headset share a room. That is tested once with `run together`.

### The slices, in order

Each slice follows the house rules:
- It is one release to `dev` that leaves r128 the default for everyone. That needs the owner's word (question 2).
- One review and one fix round; every finding goes to the fix agent.
- The cheap checks before each push: `node --check`, every build's `--check`, `scan.mjs --check`, `release.mjs --check`.
- Verdicts are read on **q3x**. q3u runs the same plan at the same time (all four headsets given back to the bench after the event, 14 December), each headset compared only with its own baseline. Quest 2 results are noted, never a reason to change anything.
- No builder runs a bench command while a measuring agent works.

**T. The headless trial: no push, no headset** (the owner's "a trial first").
- **What:** a scratch worktree of `dev` with `three.min.js` swapped for the r187 bundle (already made: `/tmp/claude-0/s/752934113924/scratchpad/threejs/build187/three.iife.min.js`). In it:
  - `same.mjs --shots` against the untouched checkout, every built story;
  - the console errors per story;
  - `node tools/test-own.mjs --no-browser`.
- **Result:** the real list of loud faults and of stories whose pictures differ, and this estimate corrected.
- **Gate 1:** the owner chooses go, pause or stop.
- **Cost:** 1 Sonnet runner and 1 reader. About 0.7M said, 1 to 1.5M likely.

**0. The r128 baseline (nothing in the app changes).**
- **Probes first** (tools only): a GL-error probe (`gl.getError` after a frame), `renderer.info.programs.length`, and draws an eye.
- **Headless pictures:** `shot.mjs` over every story's sets and the studio's test scene; `same.mjs` gets `--three 128,187` for later.
- **Headsets:** on the current release, q3x and q3u in parallel, one measuring agent a headset:
  - `whole <key>` for every story;
  - `budget <key> --read --against tools/bench/budgets/<device>.json`;
  - one AR job with occlusion on;
  - `pic` of panels and labels with Sharp text on and off.
- **The owner:** nothing.
- **Cost:** 2 Sonnet agents. About 0.5M said, 1M likely; 3 to 4 hours of bench time a headset.

**1. Both copies in the shell, the switch, the compat skeleton (no story change; a shell release).**
- **What:**
  - `three-r187.min.js`, `three-compat.js` (r128 half and the r187 defaults), `tools/three/vendor.mjs` and its README;
  - the chooser in `index.html`, the Debug line, `rev` in logs, notes and bench results;
  - the `three` step in `bench.js` and `bench.mjs`, a new SPEC section and its test round;
  - `relay/server.mjs` `APP_FILES`, `sw.js` `SHELL` (the compat file only), `tools/release.mjs`, `tools/smoke.mjs`'s file list, `tools/docs/arch.mjs`;
  - `tools/lib/three.mjs` (loads the chosen copy plus compat for Node, `THREE_REV=187`), with the ~40 Node and harness consumers moved to it (harness pages take `?three=187`);
  - `test-compat.mjs`;
  - a `VERSION` bump.
- **Checks:**
  - `release.mjs --check`, `relay/test.mjs`, `tools/update.mjs` (`sw.js` changed);
  - smoke one block at a time (`node tools/smoke-all.mjs --blocks "<id>" -j 1 --logs <scratch>`) for loading and the service worker on r128;
  - the bench's new test round;
  - on q3x, `bench.mjs three 187` then `three 128`, proving the reload, the recorded revision and the clearing at bench mode off.
- **The owner:** nothing.
- **Cost:** 1 Opus builder, 2 Sonnet reviewers, fix, check. About 1.6M said, 3M likely.

**2a. The shell and the shared engine, version-neutral (reaches all 32 packages; a shell release and every build).** Each item is proven pixel-identical on r128 before it lands.
- **`updateRange`:** moved to `addUpdateRange` and `clearUpdateRanges`. `K.upload`'s merging (`kit.js:209-232`) and the `onUpload(() => ...count = -1)` lines are simplified, since r187 merges ranges itself. Done in the engine parts and the shell's `shared.js`, `ships.js`, `flight.js`, `occlusion.js` and `bodies.js`.
- **Shader texts:**
  - `e2_scene.js:1452` drops its `encodings_fragment` include, which is an identity with linear output on both copies.
  - `shared.js:5642-5646` and the studio's board carry their own uv varying instead of `vUv` and `mapTexelToLinear`.
  - Every `onBeforeCompile` patch goes through `K.patch(src, find, put)`, which throws in developer mode when its search string has moved.
- **Texture copies** go through one wrapper, `K.copyTex`, that calls each copy's argument order.
- **Raw `pixelStorei` writes** put the values back afterwards, as Sharp text already does (`index.html:3031-3039`).
- **Textures resized after their first upload** are disposed first. The two DataTextures get `needsUpdate`.
- **PRIME's line** (`e2_scene.js:138`) becomes `rt.texture.colorSpace = r.outputColorSpace`, so PRIME's program matches the frame's. The WebGL1 `LuminanceFormat` branch goes. `occlusion.js:402` uses `DataArrayTexture`.
- **Light sites** multiply by `THREE.LIGHT`.
- **hello's three instanced meshes** get `frustumCulled = false`.
- **Floors:** the `PART_FLOOR` of every touched part becomes slice 1's shell, so no story using these parts is swapped into an older shell. `node tools/engine/all.mjs` rebuilds everything.
- **Checks:**
  - `same.mjs`, `xrsame.mjs` and `panelsame.mjs` on r128: 0 differences;
  - `node tools/test-own.mjs` once with `THREE_REV=128` and once with `187`;
  - `test-draw`, `test-globe`, `test-cell`, `test-protein`, `test-body`, `test-zoom`, `test-datak`, `test-panes`;
  - `all.mjs --check`, `pack.mjs --check`, `home/build.mjs --check`;
  - smoke one block at a time on both copies, with the GL-error probe on;
  - collab rounds for the people's signs (`--only`);
  - `tools/lowpoly/build.mjs --check` on r187 (exact triangle counts fail loudly if a generator changed).
- **Then one A/B on the headsets:** the `three` step in ABBA order on hello, airports and the starters, q3x and q3u at once.
- **Gate 2:** the owner gets what really broke, the frame-time table for both copies, the first contact sheet of looks that differ, and a corrected estimate. The owner chooses go, pause or stop. On stop, the switch stays at r128, and the r187 file can come out in one release.
- **Cost:** 1 Opus builder, 3 reviewers, fix, check, 2 measuring agents for the A/B. About 2.3M said, 4.5M likely.

**2b. The stories' own code** (the same rule: 0 differences on r128).
- `updateRange` in airports, cdk5, crowds, drawlab, mutation, nmd, pass, pet, qubits and topo.
- robots' map copy.
- The stories' own light copies (flock, pass, robots, tutorial).
- Whatever the trial listed.
- **Checks:** each changed story's `src/test-*.mjs`, `all.mjs --check`, `same.mjs` on r128.
- **Cost:** 1 Opus builder, 2 reviewers, fix. About 1.2M said, 2.5M likely.

**3. The headset session on r187: stage A, r128's classic layer path.**
- **The layer.** The compat file hides `XRWebGLBinding.prototype.createProjectionLayer` from three.js until `setSession`'s promise settles, so r187 builds its classic `XRWebGLLayer`. Sharp text's own quad layers use the method from their own binding, so the hiding must not reach them. A `test-compat` probe proves the hiding covers the await.
  - The browser's MSAA, Sharp text's wrap of `{ baseLayer }`, `XR.viewH`, `uPx`, picture capture, the performance run's eye size, the preview camera and the smoke and collab mocks of `XRWebGLLayer` keep working as today.
  - That holds for AR sessions that ask for `'layers'` too.
- **`settle()`** treats `getRenderTarget().isXRRenderTarget` as "on the headset". Occlusion's `rawEnd` saves and restores `getRenderTarget()` around `resetState()`, and drops `bindXRFramebuffer`, which no longer exists. The null mapping of one earlier plan is not used: three.js's own session end calls `setRenderTarget(null)` before `isPresenting` turns false (`WebXRManager.js:248`, `:260`), so the page would go on drawing into a dead target.
- **three.js's own depth sensing is off.** Its binding answers no depth (`getDepthInformation` gives null), which stops its plane, its second depth read a frame and its near/far override together. `occlusion.js` keeps its own binding and reads the real feature list.
- **Foveation.** Our 0.5 and the headset setting are set through `xr.setFoveation` after `setSession`, which applies 1.0 inside it (`index.html:1924`, `e5_xr.js:873`, `home.src.js:275`, `e8_xr.js:1003`).
- **The head.** After `updateCamera`, the compat file puts the user camera back between the eyes, where r128 had it. That fixes labels, near-eye fades, the bench's fixed view and smoke's pose checks in one place. It is behind an `ab` switch, `three.cam`, and measured once on q3x first. `getCamera(cam)` loses its argument at the four calls.
- **One helper for the layer.** Every `baseLayer` reader moves onto `HOST.xrLayer()`, which in stage A reads `baseLayer` as today. That readies stage B without a second hunt.
- **The tests.** Smoke's pretend headset gets a pretend projection layer, for a later stage B.
- **The canvas and pixel ratio.** r187 sets the pixel ratio to 1 and resizes the canvas during a session. Checked harmless for the stories' `setPixelRatio` (`e2_scene.js:13-14`, airports', proteins' and spatial's `model.js`).
- **Checks:**
  - smoke's XR blocks on both copies (eye lock, Sharp text, occlusion, the pretend seats);
  - collab `--presenter` and `--same` (the preview camera);
  - `tools/output/test-page.mjs`;
  - `live.mjs` (a swap in a session).
- **Headsets:**
  - `bench/plans/three-ab.json`: hello, airports, lbi, dive, drawlab's hidden balls, crowds and the studio's test scene, ABBA across jobs;
  - one AR job with occlusion on;
  - `pic` of Sharp-text panels and labels on each copy;
  - point sprites of dive, drawlab and ppicell (#23731).
- **The owner, wearing q3u switched to r187 on the Debug tab:**
  - Sharp text on;
  - AR with a hand in front of the scene (occlusion's edges);
  - two story hand-overs in one session;
  - the grip and placement;
  - comfort.
- **Cost:** 1 Opus builder, 2 reviewers, fix, 2 measuring agents. About 2M said, 4M likely.

**4. Looks: proven by pictures, tuned only where the owner says.**
- `same.mjs --three 128,187` and `shot.mjs` per set on both copies, diffed by a script. Agents look only at pairs above the threshold, as contact sheets of 640×400 tiles, about 20 images an agent.
- **A fade sequence:** 10 pictures through one `K.fade` in lbi and the tutorial, both copies.
- **Additive glows over passthrough:** one `pic` on q3x, both copies. Only if they differ, r128's blend comes back through `CustomBlending` behind an `ab` switch `three.blend`, measured.
- **Expected the same:** unlit built-ins, every `ShaderMaterial`, textures, vertex colours, point sizes, lines, Lambert and Phong with lights ×π.
- **Expected to differ** (the owner's look):
  - `MeshStandard` in lbi (19), ppicell (6), zoom (6), hello, micro, nmd, endo, qubits, soil, topo, mutation, starter-data and the studio;
  - Lambert per fragment in the tutorial's guide and the studio's ghosts;
  - lbi's cable morph (`mac.js:829`).
- **Headset pictures:** at most 20 a job, one a chapter for 8 stories, both copies, on q3x.
- **Cost:** 1 Sonnet sweep agent, 1 to 2 Opus tuning agents, 1 reviewer. About 2M said, 4 to 5M likely.

**5. The studio.**
- **The add-ons.** The 14 add-ons are rebuilt from r187's `examples/jsm` by `vendor.mjs` into the shape `build.mjs` accepts, in a new folder `tools/studio/vendor-r187/`, with r187's Basis transcoder pair.
  - The build pastes them into a part of their own per copy, loaded on demand like `studio-convert.js`, so the studio's code runs on either.
  - At the flip the old folder goes. Deleting it needs the owner's word, because "never edit `tools/studio/vendor/`" is a rule. The owner is asked when this slice starts.
- **The code:**
  - the asynchronous exporter and its new argument order (`convert.js:1112`, the `toBlob` capture in `ktx2.js:387-400`);
  - JPEG through `userData.mimeType` (`convert.js:1007,1027`);
  - `tc.getHelper()` (`e7_explore.js`, about 1557-1590);
  - `colorSpace` for the encodings;
  - `uv1`;
  - the `skinning` and `morph*` parameters dropped;
  - textures swapped after upload disposed first;
  - the studio's lights ×π;
  - PMREM looked at again.
- **Checks:**
  - `tools/studio/build.mjs --check`;
  - `test-images.mjs`, `test-prefab.mjs`, `test-ik.mjs`;
  - `convert.mjs` on the test models;
  - a GLB written and read back on each copy;
  - the examples' `make.mjs --check`;
  - the studio's smoke blocks;
  - the `datanet` bench plan on q3x.
- **The owner:** their own scenes on the relay (a model converted on the laptop, the grips, a prefab, the data network).
- **Cost:** 1 Opus builder, 2 reviewers, fix. About 2M said, 4M likely.

**6. Every story whole on r187.**
- `whole <key>` for every story on q3x and q3u at once, each against its slice 0 baseline and `budget --against`. An *OVER* row is a finding.
- The short run (`after.json`) on r187.
- `run together --hs q3x,q3u` with one headset on each copy.
- **The owner:** one worn session of the main stories on r187.
- **Cost:** 2 Sonnet measuring agents. About 0.5M said, 1M likely; about half a day of bench time.

**7. The flip, then r128 removed.**
- **Release F:** r187 becomes `three.min.js`, so every consumer keeps the name. The chooser keeps `three=128` for one release as the way back.
- **Every suite before `main` moves:**
  - smoke whole, block by block;
  - collab (about 50 minutes, 40 rounds);
  - `audio`, `live`, `update` (old worktree against new);
  - `relay/test`, `test-own`, `all.mjs --check`;
  - `run rooms`, `run presenter`.
- **Release F+1,** after the owner has used `dev` for a day: the chooser, the r128 half of the compat file and the old vendor folder deleted (with the owner's word), and the r128 lines in `AGENTS.md`, `README.txt`, `docs/agents/*` and `architecture.html` brought up to date.
- `main` moves only on the owner's word.
- **Cost:** 1 Sonnet builder plus suite agents. About 1.5M said, 3M likely.

**Docs and logbook** for each release: about 1.5M in all.

**Tokens.**

| Part | Said | Likely (past runs ran two to three times over) |
|---|---|---|
| T, the headless trial (gate 1) | 0.7M | 1 to 1.5M |
| Slices 0, 1 and 2a with the first headset A/B (gate 2) | 4.4M | 8.5M |
| Slices 2b to 7, docs and logbook | 10.7M | 21.5M |
| **The whole upgrade** | **about 16M** | **about 30M, perhaps 40M** |
| Stage B (projection layers), only if chosen | 2 to 3M | 5 to 7M |

This is above the 10 December figure (10 to 15M said, 20 to 30M likely). The reasons are `updateRange`, the session's render target, the fades and the studio's exporter, which were not known then. The trial alone is cheaper than said then, but going on to the first headset numbers costs about 4.4M said, and likely about twice that.

**Time.** About 10 releases on `dev`, over one to two weeks. About 1.5 to 2 hours of bench jobs a slice that measures. About an hour of the owner wearing a headset in all.

### How the looks stay the same, and where the owner decides

**The rule:** r128's look exactly, unless three.js changed the shading itself.

| Part | How it is kept | How it is proven |
|---|---|---|
| Colour | colour management off, linear output | `same.mjs`; the pixel tests already agree |
| Lights | ×π through `THREE.LIGHT` | Lambert and Phong exact by pixel; `same.mjs` |
| Fades | `opaque_fragment` without `OPAQUE` | the fade sequence |
| Draw counts | `forceSinglePass` held true | draws an eye in `shot.mjs` and the bench equal to r128's |
| Text and panels | `pixelStorei` put back; Sharp text on its classic layer | `panelsame.mjs`; `pic`; the owner's eye |
| Point sizes | `uPx` still from `XR.viewH` (stage A) | headset pictures of dive, drawlab, ppicell |
| Glows over passthrough | r128's blend only if the picture differs | AR `pic` on q3x |

**Where the owner decides:**
- Lambert per fragment;
- `MeshStandard` after r181;
- the studio's PMREM-lit models;
- the studio paint's attenuated points;
- the miniatures if their triangles moved;
- any pair that still differs after slice 4.

Each comes as one contact sheet: r128 left, r187 right, a third column after tuning. Tuning changes only roughness, metalness and intensity in a story's own sources.

### What can be gained, and how it is measured on the headsets

| Gain | What it is worth | How it is measured |
|---|---|---|
| Speed at story size | nothing expected (1 December) | ABBA `whole`: missed frames a second, GPU busy (VrApi), script ms, draws, programs, first-stretch hitches |
| Many objects | about 40 % less script an object, but the GPU's fence ate it on 1 December | the studio's heavy scenes |
| Multiview | none: `WebGPURenderer` only | — |
| three.js's own depth | none: no smoothing, no switch, no quality ladder, cannot decode our formats | kept off |
| Foveation | nothing new: a cleaner call for what we already set | — |
| Downloads | larger: +146 KB raw, +41 KB gzip; the studio's add-ons grow from 404 KB to about 630 KB | — |
| Real gains | current loaders, a maintained KTX2 transcoder, `BatchedMesh` (r159), `compileAsync` against first-sight hitches (r158), `setReferenceSpace` instead of our offset-space trick, upstream fixes | each a row of its own after the flip, measured on q3x |

### The dangers, the worst first

| # | Danger | How it is caught | Way back |
|---|---|---|---|
| 1 | The headset session: the render target on both paths, hiding `createProjectionLayer` across the await, foveation, the left-eye camera and the `fov` rewrite, the canvas resize, point sprites under foveation | stage A; `test-compat`; ABBA on q3x and q3u; `pic`; the owner wearing q3u | the switch (one reload); release F reverted after the flip |
| 2 | Silent look changes: colour, lights, fades, additive alpha, two-pass transparency, Lambert, PBR, instanced culling | the compat defaults; `same.mjs`, `shot` and `panelsame` diffs; the fade sequence; the AR `pic`; draws in the budgets | the switch; per story, parameters in its sources |
| 3 | Raw GL against r187's cached state: `pixelStorei`, immutable storage, `resetState`, `occlusion.js`'s `__webglTexture` writes, panel uploads | the GL-error probe; panel and label pictures; the AR occlusion job | the switch |
| 4 | Occlusion twice | AR job: one depth read a frame, near and far unchanged; the owner's hand test | the compat's depth stub |
| 5 | Loud breaks on rare paths: name signs (rooms only), the studio's converter, exporter and handles, triangle counts | console errors in the trial; smoke and collab on both copies; the studio's tests; lowpoly `--check` | fixed before the release; the switch meanwhile |
| 6 | First-sight hitches: PRIME's key, r187's longer shader prefix | hitches and `progs` per story, both copies | per part |
| 7 | The half state: every edit runs on both copies until the flip; other engine work on `dev` meanwhile | the 0-difference rule on r128; `test-own` on both; one owner of `three-compat.js`, `sw.js` and `index.html`; slices kept short | revert commits (never a force push) |
| 8 | The test net mocks the old path | stage A keeps that path; the pretend projection layer added in slice 3 | — |
| 9 | Mixed copies in one room | one `run together` with one headset on each | none needed (`FORMAT` unchanged) |

`main` is untouched throughout.

### The trial and the inventory (14 December): what they found

Run by `wf_7fc771ae-1af` (a trial runner and an inventory writer on Opus, a checker and a report writer on Sonnet; 0.63M
tokens against about 1.5M said). Headless only, nothing pushed, no headset. The owner's answers it follows: the trial and
the inventory, on `dev`, r187's own look, today's layer (stage A). A picture sheet of six stories, r128 left and r187
right: `/tmp/claude-0/s/752934113924/scratchpad/threejs/trial/gate1/gate1-sheet.png` (scratch).

### The trial (14 December)

#### What was run

- **Two copies of `dev`** at `f65df1cf7f4cfd1ec99e0911e73a85cb7dc54038` (`r128/` and `r187/`).
  - In `r187/`, `three.min.js` is the esbuild IIFE bundle plus one footer line, `if(module) module.exports=THREE`. Without the footer Node's `require` returned `{}`.
  - Also kept: `three.bare.js` (no shim), `three.shim.js` (bare plus `shim.js`), and the original r128 as `three.r128.js.orig`.
- **Error pass.** Each of the 32 packages and the studio was opened, seeked to half its length, then taken into explore mode. Console errors, page errors, three.js warnings, `renderer.info` and `gl.getError()` were logged.
- **Pixel pass.** `tools/engine/same.mjs` r128 against r187, desk view, 4 batches of 8 stories.
  - Tutorial was re-run after a shim fix.
  - A noise run of r128 against r128 on 8 stories.
  - The ovary was shot again after a 20 s wait.
- **Tests.** `node tools/test-own.mjs --no-browser` in both copies, and the smoke blocks `eye lock`, `sharp text`, `occlusion`, `headset` and `airports`, one at a time, in both copies.
- **Look setting.** The owner chose r187's own look, so colour management, `outputColorSpace` and light units were left at r187's defaults. The shim only repairs API names, nothing about looks.

#### What broke loudly on bare r187 (r128 had none, in any story)

| Story | Error | Where in our sources | Drew? |
|---|---|---|---|
| nmd | Cannot set 'offset' of undefined, in listLinks | `updateRange`, nmd `src/sets/tower.js` | partly |
| endo, pet, micro, hello | reading 'count' of undefined, in K.upload | `tools/engine/kit.js:221` | yes |
| qubits, mutation, topo, soil | 'count' of undefined, every frame (up to 184 times) | `updateRange` in each story's set upload | yes |
| starter-cell | 'count', 271 times | `tools/engine/e2_scene.js:733` (BALLD) | 1 draw |
| drawlab, starter-protein | 'count', in mark | `e2_scene.js` BALLD/MOLC `mark` (1044, 1055) | no (load timed out) |
| zoom | 'count', in upload | kit and `e2_scene.js` `updateRange` | no (load timed out) |
| starter-zoom | none logged (swallowed) | probably the same | no (load timed out) |
| starter-net | none logged | `updateRange` in LABELD/NETD (`e2_scene.js` 1463-1483, 2095, 2139), probably | 1 draw, 0 triangles |
| pass | 'offset' of undefined, in fishSend | `packages/pass/src/sets/fish.js:767` | no (load timed out) |
| cdk5 | 'offset' of undefined, in setPair | `packages/cdk5/src/sets/net.js:385` | no (load timed out) |
| exposome | Cannot set property SphereGeometry of #<Object> which has only a getter | `packages/exposome/src/sets/cell.js:288-290` | no (load timed out) |
| robots | reading 'x' of undefined, in copyTextureToTexture, from mapSend | `packages/robots/src/sets/robots.js:847` (old argument order) | yes, but the map is not updated |
| lbi | warning only: `morphTargets` and `morphNormals` are not properties of MeshStandardMaterial | lbi's materials | yes |

- Threw nothing bare: airports, ovary, proteins, spatial, ppicell, flock, tutorial, cellstress, crowds, dive, starter-body, starter-data, and the studio.
- `gl.getError()` was empty everywhere on bare r187.
- No shader compile error showed, because LABELD never compiled bare.

#### Silent faults the plan did not list

- **`renderer.capabilities.floatVertexTextures` is gone in r187** (removed r163).
  - `shared.js:5379` (`bodiesCan`) and `bodies.js:1009` (`can`) then read false.
  - So the people's bodies never load, and the tutorial's guide falls back to grey boxes.
  - Setting it to `maxVertexTextures > 0` took the tutorial from 6 to 12 % different pixels down to 0.05 to 0.95 %.
- **The IIFE's namespace is getter-only and non-configurable.** The plan said "a plain, writable copy". It is not, and it breaks exposome's `halfSpheres`. The real vendor script must emit data properties.
- **`THREE.LoaderUtils.decodeText` is gone** (r165). The studio's vendored GLTFLoader (line 175) and FBXLoader (3576, 3841) call it, so loading a .glb would throw. `tools/studio/test-ik.mjs` already fails on it.
- **starter-net, starter-zoom and drawlab** failed with no error logged. Their errors are swallowed in the load steps.

#### What the shim covers (for the compat file's design)

1. A writable copy of `THREE`.
2. `updateRange` as an r128-style `{offset, count}` getter, plus `updateRanges` and `clearUpdateRanges`.
3. `LinearEncoding` and `sRGBEncoding` (3000, 3001), `Texture.encoding` onto `colorSpace`, `LuminanceFormat` onto `RedFormat`, `DataTexture2DArray` onto `DataArrayTexture`.
4. Shader chunks: `encodings_fragment` onto `colorspace_fragment` (LABELD), and `mapTexelToLinear` and `vUv` defines for the people's name signs and the studio's board.
5. A `WebGLRenderer` subclass: `copyTextureToTexture` in the old argument order, `outputEncoding` onto `outputColorSpace`.
6. `capabilities.floatVertexTextures`.

With the shim every story loads with no console error. One exception: starter-net's explore view once read `gl.getError()` = 1281 (INVALID_VALUE) and did not come back, so its source is not found.

#### How the looks differ with r187's own look

Share of pixels that differ, desk view, r187 with the shim.

- **Noise check:** r128 against r128 is 0.00 % at every story moment.
- **Explore mode is noisy** (Turn and drift): cdk5 11 %, zoom 15 %, starter-net 5.7 %, crowds 4.1 %, endo 2.2 %, exposome 1.2 %. Read the explore columns with care.

| Story | t25 / t50 / t75 / explore (%) | What changed | Cause |
|---|---|---|---|
| starter-data | 36.6 / 38.7 / 36.2 / 36.5 | Lit bars and the globe much darker and duller (cyan to teal, yellow to ochre) | r187 light units (no ×π) |
| zoom | 0.01 / 31.7 / 28.4 / 36.7 | Lit surfaces (mitochondrion, chromatin) greyer, darker, less saturated | light units, Lambert per fragment, MeshStandard's terms |
| starter-zoom | 0.03 / 0.03 / 66.5 / 2.8 | At t75, cell outlines and organelles stay visible over the protein cube; a tiled pattern is gone | fades: `transparent` baked into the program (OPAQUE), so a fading set stays opaque |
| ppicell | 0.7 / 1.9 / 0.6 / 0.6 | Organelles (magenta) drawn solid where r128 shows them faded | the same OPAQUE cause |
| starter-net | 0.2 / 0.2 / 12.0 / 14.7 | Label boxes larger and a lighter blue-grey | LABELD's `colorspace_fragment` now sRGB-encodes the output; the larger size is unexplained (maybe the atlas copy) |
| tutorial | 6 to 12 before the floatVertexTextures fix, under 1 after | Guide was a grey box figure | floatVertexTextures |
| endo | 9.8 / 0.0 / 0.0 / 0.1 | Muscle fibres paler pink, some spheres grey, membrane less bright | light units, plus additive alpha or fades (not separated) |
| qubits | 3.7 / 0.1 / 0.1 / 0.9 | The chip (lit) greyer | light units |
| lbi | 2.7 / 0.0 / 0.8 / 2.0 | Protein tubes darker and duller | light units |
| hello | 2.0 to 2.7 | White glowing beads grey; cyan bars darker | light units |
| nmd | 0.0 / 0.0 / 5.5 / 3.4 | Hardly visible at tile size | small colour or blend changes |
| ovary | 0.0 / 4.7 / 0.0 / 0.4 | Stain's nuclei missing at 2.5 s; after 20 s r187 shows the section with its follicles | the between-frames build reaches a different point: timing, not drawing |
| starter-protein | 0.0 / 2.7 / 0.0 / 1.9 | Fine stipple on far surfaces gone, smooth instead | probably the distance fade (OPAQUE baked); not proven |
| micro, pet, mutation, topo, soil, spatial, cellstress | under 3 at moments | Slightly darker lit ribbons and shapes; mostly explore noise | light units, noise |
| robots, flock, pass | explore 5.9 / 11.9 / 6.7 | Live simulations; robots' room looks the same | noise |
| cdk5, exposome, crowds | moments 0.0; explore 13.7 / 13.8 / 19.2 | cdk5's nodes have slightly whiter highlights; the rest is rotation | mostly noise |
| airports, proteins, dive, drawlab, starter-body | at most 0.14 | the same | globe and ShaderMaterial stories do not include `colorspace_fragment` |

**Reading.** Stories drawn with ShaderMaterial (most of ours) barely change under r187's look. Lit built-in materials get darker and duller, which is the retuning work under the owner's choice. Fades staying opaque is a fault, not a look: it is fixed in the code, not retuned. The robots map copy and the studio's board shader were made to run by the shim, but no picture checked them.

#### Tests

**`node tools/test-own.mjs --no-browser`**

- r128: 49 passed, 1 failed (`test-extend`, 2 checks). It fails in both archive copies, so it is not r187's fault.
- r187 with the shim: 47 passed, 3 failed. The two that fail only on r187:
  - `tools/engine/test-protein.mjs`, "PROTK.packer packs ppicell's cube again to the last bit": 3600 against 3600 but not bit-equal. ppicell's `crowd.js` uses Euler and Quaternion maths, whose last bits changed in r187, so the packing lands a little differently.
  - `tools/studio/test-ik.mjs`: `THREE.LoaderUtils.decodeText is not a function`.
- Bare r187 only: `test-cell` and `test-zoom` also fail (the `updateRange` TypeError), and `test-protein` adds the same.
- Pass bare: `test-draw`, `test-body`, `test-globe`, `test-datak`, `test-prefab`, `test-ktx2`, `test-images`.

**Smoke blocks**

| Block | r187 with shim | r128 |
|---|---|---|
| eye lock | ok, 7 of 7 (also ok bare) | ok |
| sharp text | ok, 12 of 12, 201 s | ok, 192 s |
| headset | ok | ok |
| airports | ok, 9 of 9 | ok |
| occlusion | **FAILED: 13 ok, 9 failed** | ok, 22 of 22 |

- The occlusion block's first error is "a binding from before the depth started again throws on every frame ...: InvalidStateError". The steps after it fail the same way.
- This fits the plan's warning: r187's own depth sensing reads the depth through its own binding every frame, beside `occlusion.js`.
- The smoke's pretend headset takes the classic layer (no `createProjectionLayer`), so Sharp text and the eye lock pass there. That says nothing about a Quest.

#### GL errors and programs (airports)

| | `gl.getError()` at start, mid, explore | Programs | Draw calls | Triangles |
|---|---|---|---|---|
| r128 | none | 13 / 14 / 14 | 5 / 7 / 6 | 44,033 / 46,849 / 44,033 |
| r187 | none | 14 / 15 / 15 | 5 / 7 / 6 | same |

- GL error count over the whole trial: 1 (starter-net's explore view on r187, 1281, not reproduced).
- r187 makes more programs in many stories (lbi 75 against 72, nmd 48 against 38, endo 72 against 55, pet 62 against 41).
- The tutorial drew 25 calls against 15 and drawlab 1 call and 0 triangles against 2 calls and 600,000 triangles. Each number is one frame, so not firm.

#### Where the pictures are

- Pairs, r128 left and r187 right, 640x400 tiles: `/tmp/claude-0/s/752934113924/scratchpad/threejs/trial/sheets/pair-1.png` to `pair-12.png`, and `/tmp/claude-0/s/752934113924/scratchpad/threejs/trial/sheets/ovary-wait.png`.
- `same.mjs`'s own sheets: `/tmp/claude-0/s/752934113924/scratchpad/threejs/trial/shots/b1/sheet-1.png` to `b4/sheet-1.png`.
- Single pictures: `/tmp/claude-0/s/752934113924/scratchpad/threejs/trial/shots/b1` to `b5/` (`desk-<key>-<moment>-before.png` and `-after.png`).
- Shim: `/tmp/claude-0/s/752934113924/scratchpad/threejs/trial/shim.js`. Smoke logs: `/tmp/claude-0/s/752934113924/scratchpad/threejs/trial/smoke/`. Notes: `.../trial/notes.txt`.

### What r187 already has of ours

**Short answers to the owner**

- **"I think sharp text layers should already be in there."** No, not for our renderer.
  - r187's quad and cylinder layers (`createQuadLayer`, `createCylinderLayer`, `renderers/common/XRManager.js:907` and `:1002`) exist only in the WebGPURenderer's XR manager.
  - They also need the projection-layer path, and they render a scene into the layer instead of copying our canvas.
  - `WebGLRenderer` and `renderers/webxr/` have nothing like them (grepped).
  - Our Sharp text (`index.html:2836-3040`) stays. Moving to r187's version would mean WebGPURenderer and stage B, with no gain for us.
- **"Is r187 the newest?"** Yes. npm's latest is 0.187.0, published 30 October 2026. Nothing newer is published; r188 is only in development.

Rows were checked against r187's sources (18 confirmed, 2 wrong, 3 partly or unverified). The corrections are applied below.

| # | Our part | r187's | Usable on WebGLRenderer | Gain | Recommendation |
|---|---|---|---|---|---|
| 1 | Sharp text, quad layers beside the classic layer (`index.html:2836-3040`; `createQuadLayer` :2899; `updateRenderState` wrap :2871) | Quad and cylinder layers in WebGPU's `XRManager` only | No | None | Keep ours. **Correction:** r187 uses a projection layer by default whenever `XRWebGLBinding.prototype.createProjectionLayer` exists (`WebXRManager.js:438-497`), and only falls back to `{ baseLayer }` (`:452`) when it does not. Our wrap expects `{ baseLayer }`. Stage A must hide `createProjectionLayer` or Sharp text, foveation and `layerStep` all break. The plan does this in slice 3; the check says prove it first on a Quest (unverified) |
| 2 | Multiview (we have none) | Only in WebGPU's XR path, which itself warns "does not support multiview yet. Disabling multiview" (`XRManager.js:789`) | No | None | The 1 December statement is confirmed |
| 3 | Offset reference space: `dress()` wraps `getViewerPose`, `getPose`, `getJointPose`, `fillPoses` (`index.html:2480-2590`) | `xr.setReferenceSpace` (`WebXRManager.js:338`), used at :206, :856, :1007, reset at session end :524-525 | Partly | Less patching of XRFrame methods | A row after the flip. Not one for one: `dress()` also feeds automatic quality and `moveSee`, moves only some spaces, and keeps the raw pose for `benchPlace`; readers of `getReferenceSpace` (`index.html:2509`, `:3764`, `shared.js:10673`, `occlusion.js:768`) would get the offset space |
| 4 | Foveation: `layerStep` (`index.html:1921-1935`) | `setFoveation` and `getFoveation` (`:774-808`), default 1.0 applied inside `setSession` (`:522`) | Yes | A cleaner call | Slice 3 as planned. **Correction:** our 0.5 must be set after `setSession`, or the headset looks different; the path (`baseLayer` :805-807 or `glProjLayer` :801) depends on row 1 |
| 5 | Depth sensing and occlusion (`occlusion.js`) | `WebXRDepthSensing.js`: hard full-view depth plane reading `.r` only. Starts by itself with `gpu-optimized` depth (`WebXRManager.js:944-958`), which we ask for (`index.html:2283`). Drawn first, skips `scene.background`, overrides near/far | Yes, but worse and it clashes | None | Keep ours. r187's must be off (slice 3's binding stub). **The trial's occlusion smoke failure (9 of 22) is this clash** |
| 6 | Our own `XRWebGLBinding`s (`index.html:2895`, `occlusion.js:292`) | `xr.getBinding()` (`:366`) | Yes | One binding instead of three | Keep ours; sharing would hide depth from `occlusion.js` too |
| 7 | Hit test (`shared.js:13345`), anchors (`index.html:3181`) | Not found (r187 side unverified by the check) | | | Keep ours |
| 8 | Room planes and meshes (`occlusion.js:727-733`, `shared.js:11194-11210`) | `examples/jsm/webxr/XRPlanes.js` (reportedly one box per plane; not read). Event at `WebXRManager.js:1017` | Yes | Nothing: ours draws real polygons and meshes | Keep ours |
| 9 | Controllers and hands (our bodies, raw `getJointPose`) | `XRControllerModelFactory`, `XRHandModelFactory`, fetching from cdn.jsdelivr.net (`XRControllerModelFactory.js:16`) | Yes | Nothing; adds an outside download | Keep ours |
| 10 | Light estimation (none) | `XREstimatedLight.js` | Yes; Quest support unknown | Possibly AR lighting | Idea for later only |
| 11 | Eye cameras and the v228 eye lock | `updateCamera(camera)`: user camera becomes the left eye, `fov` rewritten (unverified by the check) | | | Slice 3: put the user camera back between the eyes |
| 12 | `K.upload` and `mark` (`tools/engine/kit.js:220-235`; `e2_scene.js:723,734,1044,1106,1463-1483,2095`) | `addUpdateRange`, `clearUpdateRanges`, in-place merging (`core/BufferAttribute.js:189,198`; `WebGLAttributes.js:83-138`). No diffing | Yes, and required | Simpler code | Slice 2a: keep our word diff, push one `{start, count}`, read `updateRanges[0]`, drop the `onUpload(count = -1)` lines |
| 13 | PRIME warm-up (`e2_scene.js:95-145`) | `compileAsync` (`WebGLRenderer.js:1519`), `isReady()` with KHR_parallel_shader_compile (`WebGLProgram.js:951-960`). `compile()` no longer waits for the link; checks run at first use | Yes | Could remove first-sight hitches | Not a plain swap: a link hitch PRIME paid in a quiet frame could land on the first frame that shows the object. Slice 2a: call `program.getUniforms()` after compiling, or use `compileAsync`. Measure in slice 6. Quest support of the extension unknown |
| 14 | BALLD, MOLC, NETD (own instanced buffers, impostors) | `InstancedMesh` (bounding sphere over all instances, `objects/InstancedMesh.js:100`), `BatchedMesh` | Partly | Nothing for our balls | Keep ours; BatchedMesh a row after the flip. **Culling changes now:** these meshes lack `frustumCulled = false`: hello `path.js:10`, `ring.js:14,33`; lbi `int.js:1243`; nmd `hpc.js:81,159`; ppicell `sites.js:52`; tutorial `guide.js:63` and `:135` (`emblem` and `spine` follow moving figures); zoom `chromatin.js:161`, `nucleus.js:226`. Set it on all in slice 2b |
| 15 | LABELD (label batches) | No text in core; `Text2D.js` makes one canvas plane per text | Yes | Nothing | Keep ours |
| 16 | NETD ribbons and fat lines | `Line2`, `LineMaterial` (in r128 too; r187 adds `worldUnits`) | Yes | Nothing | Keep ours |
| 17 | `kit.fade` and `solid`: `transparent` as a live getter (`tools/engine/kit.js:116-132`) | `transparent` is now part of the program (`WebGLPrograms.js:272,603`, `#define OPAQUE`) | | | A fault, seen in the trial (ppicell, starter-zoom). Fix in slice 2a (`needsUpdate` when the getter flips, or two materials). `alphaHash` changes the look, so keep ours |
| 18 | KTX2 path (vendored r133) and NETD's transcoder worker (`e2_scene.js:1812-1846`, `basis/`) | `KTX2Loader.js`, `libs/basis/basis_transcoder.{js,wasm}` | Yes, as ES modules made plain | Maintained loader | Slice 5. If `basis/` is replaced, check that NETD's worker calls still work |
| 19 | Studio add-ons (GLTF, exporter, TransformControls, FBX, OBJ, PLY, STL) | Current versions in `examples/jsm`; no `examples/js` | Yes; required | Upstream fixes | Slice 5. **Trial:** they need `LoaderUtils.decodeText`, which r187 dropped, so they cannot run on r187's core as they are |
| 20 | meshoptimizer simplifier 1.3 | `meshopt_simplifier.module.js` is 1.1 | Yes | None | Keep ours (newer) |
| 21 | Studio's hand-made reflection room (`tools/studio/engine/e2_scene.js:457-473`) | `RoomEnvironment.js` (also in r128); `Scene.environmentIntensity` and `environmentRotation` new (`scenes/Scene.js:95,104`) | Yes | Small; with r187's own look, standard lighting for glTF | Optional in slice 5 (question 2) |
| 22 | Clock, Raycaster, audio | `Timer`; no raycaster structure; we use no `THREE.Audio` | | Nothing | Keep ours |
| 23 | Frame rate (`updateTargetFrameRate`, `index.html:1869-1881`) | Not found | | | Keep ours |

**Stage A gate.** Before the layer work is trusted, prove on a Quest which path r187 takes and that Sharp text and occlusion's bindings still work. This is headset-only and untested. Untested too: foveation, the eye camera, occlusion with three.js's depth off, PRIME's hitches, and Quest Browser's KHR_parallel_shader_compile.

### The plan after the owner's answers

**The answers:** the target is r187, "187 trial" first (done above). The work goes on `dev` and r128 stays the default; r187 is used only on devices switched to it; `main` is untouched. The look is **r187's own**, retuned by eye. The session is **stage A** (the classic `XRWebGLLayer`); projection layers come later only if an A/B shows a gain.

**What the owner's look choice changes everywhere**
- The compat file no longer holds colour management off, linear output, or lights ×π. r187's defaults stand.
- The rule "0 differences" still holds for every edit on r128: a pixel that moves on r128 is a fault. It does not hold across copies: r128 against r187 now differs on purpose where lit built-ins are drawn.
- What stays in the compat file is not look but fault repair: no fade pops (`OPAQUE`), the old API names, and the session pieces.

**Slice by slice (only what changes)**

- **T, the trial: done.** Its findings feed the slices below.
- **0, the r128 baseline.** Unchanged, plus one small read-only probe on q3x: which layer path r187 takes with `createProjectionLayer` hidden and not hidden, and whether Sharp text's binding still works (the check's most important open risk). Frame-time baselines still come from r128.
- **1, both copies in the shell, the switch, the compat skeleton.**
  - `tools/three/vendor.mjs` must emit a writable namespace (data properties, not getters) and be checked for it.
  - The compat file's r187 half loses colour-management-off and lights ×π.
  - It gains the shim's repairs: `capabilities.floatVertexTextures`, `LuminanceFormat`, the renamed encodings and `DataArrayTexture`.
  - It gains `LoaderUtils.decodeText` (from r164's code) until slice 5.
  - `test-compat.mjs` adds a probe for each of these.
- **2a, the shell and shared engine.**
  - Keep: `addUpdateRange` and `K.upload`, the shader-text fixes, `K.copyTex`, `pixelStorei`, texture disposal.
  - Add: `kit.fade` made program-safe (the trial's ppicell and starter-zoom fault); `floatVertexTextures` made explicit in `bodiesCan` and `bodies.js`; PRIME's `getUniforms()` or `compileAsync` step.
  - Drop: the "light sites multiply by `THREE.LIGHT`" item (replaced by slice 4's retuning). Light sites get a per-story light factor as plain data, tuned in slice 4.
  - Slice 2a gets bigger: LABELD and BALLD also need their label colour path checked, since LABELD's output is lighter and its boxes larger on r187.
- **2b, the stories' own code.** Larger than planned.
  - Trial list: `updateRange` in nmd, endo, pet, micro, hello, qubits, mutation, topo, soil, pass (`fish.js:767`), cdk5 (`net.js:385`), zoom and the three starters.
  - exposome's `halfSpheres` assignment (`cell.js:288-290`); robots' map copy (`robots.js:847`, old argument order).
  - Set `frustumCulled = false` on the 11 meshes of row 14.
  - Find the swallowed errors in starter-net, starter-zoom and drawlab.
  - lbi's `morphTargets` warning.
  - ppicell's packing: r187's maths gives a bit-different pack. Test it per revision, and say plainly that a ppicell crowd lands a little differently on r187.
- **3, the headset session, stage A.** As planned (hide `createProjectionLayer` across the `setSession` await, binding stub for depth, `xr.setFoveation` after `setSession`, user camera back between the eyes). Added: the smoke's occlusion block (9 of 22 failing on r187) is its first proof. The owner's headset test unchanged.
- **4, looks, now retuning by eye instead of matching r128.**
  - A lit-story list, from the trial: starter-data (36 %), zoom (28 to 37 %), endo (9.8 %), qubits, hello, lbi, plus micro, pet, mutation, topo, soil, nmd, the tutorial's guide and the studio's ghosts.
  - Per story, one light factor and, where needed, one colour change, judged on contact sheets. Stories drawn with ShaderMaterial (airports, proteins, dive, drawlab, starter-body at most 0.14 %) are left alone.
  - The fade sequence and additive glow over passthrough stay (blend `ab` switch only if AR differs).
  - Quest 3's picture is the judge; a Quest 2's look is noted.
  - **Cost goes down per story but up in count:** retuning by eye takes more judging than diffing.
- **5, the studio.**
  - The add-ons need rebuilding from r187 as planned.
  - `LoaderUtils.decodeText` is the first thing to fail, before any converter code.
  - The reflection room: RoomEnvironment is a question for the owner (question 2); either way PMREM is looked at again with the new look.
- **6, every story whole on r187.** As planned; each story compared with its own slice 0 baseline for frame time (looks are no longer compared with r128).
- **7, the flip.** Easier: the look is already r187's. Release F+1 removes the chooser and the r128 half of the compat file (with the owner's word for the old vendor folder).

**Tokens** (said and likely; past estimates ran two to three times over)

| Part | Said | Likely |
|---|---|---|
| T, the headless trial (done; the 14 December runs; not separately metered here) | 0.7M | 1 to 1.5M |
| Slices 0, 1 and 2a with the first headset A/B (gate 2) | 4.8M (was 4.4M: the stage A probe, the shim repairs, the fade and PRIME fixes) | 9.2M |
| Slice 2b | 1.4M (was 1.2M) | 3M |
| Slice 3 | 2.2M (was 2M: the first-proof probe) | 4.4M |
| Slice 4, retuning by eye | 2.5M (was 2M) | 5M |
| Slice 5, the studio | 2M | 4M |
| Slices 6 and 7 | 2M | 4M |
| Docs and logbook | 1.5M | 3M |
| **The whole upgrade** | **about 17M** | **about 34M, perhaps 45M** |
| Stage B (projection layers), only if chosen | 2 to 3M | 5 to 7M |

Up from 16M said and 30M likely before the trial. The trial found more loud faults than the plan counted (16 stories with errors, bodies silently off, the studio's add-ons unable to run on r187's core, the occlusion clash). It removed the colour-matching and light-matching work.

**Headset measurements wait for the move** (the owner, 14 December: "measurements are not that important now, we need
to redo them anyway if we move three versions i guess, so lets make sure nothing blocks this"): story changes made
meanwhile (the near-eye hides of 14 December among them) are measured with the move's own runs, not before. The move's
own measurements hold pushes back while they run (a push loses the running job); the headsets' routine runs never do
(the owner, 14 December: "pushes should be held back if we wait for measurements, routine measurements should not hold
back pushes").

### Why not three.js's WebGPU renderer (the owner's question, 14 December)

The owner: "ok, about the three js move, why not use the new webgpu renderer?" Checked by `wf_9ed5942e-928` (0.66M
tokens: the web, r187's sources, our code, a claim check) and a read-only probe on q3x and q2s (headset runs part 73).
- **It cannot run what the stories are made of.** r187's `WebGPURenderer` draws a `ShaderMaterial` as a blank material
  (r187 `NodeBuilder.js:3628-3634`) on both of its backends, never calls `onBeforeCompile`, and draws points 1 px
  (`PointsNodeMaterial.js`, the WebGL backend's `gl_PointSize = 1.0`, `GLSLNodeBuilder.js:1749`). Ours: 266 custom shader
  materials in 92 files (about 7,500 lines of shader text), 19 patches, 116 uses of big points in 65 files, our own graphics
  calls in occlusion and Sharp text. Every one would be rewritten as a node material (three.js's newer way of describing a
  surface, in JavaScript instead of shader text): about 65M tokens said, 130 to 190M likely, against this plan's 16M said,
  30M likely.
- **All at once.** One page has one renderer bound to the headset session; r187's own fallback swaps renderers, it does
  not run two. So the shell, every story and the studio would move together.
- **Measured on 1 December:** on its WebGL 2 backend it cost 0.4 ms more before drawing anything and missed 74 frames in
  20 s; multiview (only on that backend) halved the draws but its script (2.86 ms) stayed above r187's `WebGLRenderer`
  (2.51 ms), and the GPU's load did not change.
- **New on 14 December:** the Quest Browser 158 offers the WebXR-WebGPU binding (`XRGPUBinding`) on Quest 3 and Quest 2
  (part 73), so real WebGPU in a headset session is possible now; r187 has no multiview on that path
  (`XRManager.js:789`), and whether it draws a frame cheaper is not measured.
- **What it would give:** three.js's own quad layers (Sharp text's base; not in `WebGLRenderer`'s `WebXRManager`),
  multiview on its WebGL 2 backend, compute shaders, timestamp queries, faster shader compiling.
- **So:** r187's `WebGLRenderer` first, as planned; the same package holds `WebGPURenderer`, so a later try-out starts
  from r187, not r128. It becomes worth it when a measurement on q3x shows a real frame-time gain on real WebGPU, a story
  needs compute or another WebGPU-only feature, or three.js drops its `WebGLRenderer`.
- **Measured on 14 December** (headset runs part 75, the WebGPU test page `bench/exp/multiview/` with `r=webgpu`, 17 rows
  on q3x and q3u at once, 0.46M tokens): real WebGPU runs in a Quest 3's AR session (binding used, both eyes, no error),
  but it draws a frame dearer than r187's `WebGLRenderer` on both headsets: at 200 cubes 4 to 5 % fewer frames, 25 to 70
  missed in 20 s against 1 to 5, p95 10.2 to 11.1 against 9.0 ms, GPU busy 10 to 14 points higher; the page's main
  thread waits less, the browser's GPU process does about 1.5 ms more a frame. Points draw 1 px. The page set no
  foveation on the WebGPU layer (its own timing fault, a two-line fix for a later round), which cannot explain the lost
  frames. So the choice stands: r187's `WebGLRenderer`; WebGPU is asked again when three.js has multiview on WebGPU XR or
  a Quest Browser release changes its WebGPU path.

### r187 with its own features (14 December, for the discussion before anything is built)

The owner: "in the long term i am planning to use the features that r187 provides instead of our r128 hacks, so we should
actually compare r187 with the relevant features, get it?" and "lets discuss this in full before we start". Worked out read
only by `wf_d5991bb7-7d9` (two Opus designers, one for the headset session and one for drawing and loading, a Sonnet check
of every claim against r187's sources and ours, an Opus proposal; 1.01M tokens). The evidence:
`/tmp/claude-0/s/752934113924/scratchpad/threejs/features/` (scratch). Four questions follow from it (the layer, occlusion,
what is in before the first A/B, the start); they wait for the owner's next question, whether to write the shell again on
r187 from a spec, which is being worked out beside it.

This proposal was written read-only. Every point from the two design results and their check is applied. Points nobody has verified are marked **(unverified)**. Points only a Quest can answer are marked **(headset only)**. Nothing has been built, measured or run on a headset.

Two words used throughout:
- **"Ours on top"**: we use three.js's feature and keep a small part of our own code over it.
- **"The compat file"**: one small file that gives r128 the r187 names where r128 can do the same thing.

Corrections the check made to the earlier plan, applied below:
1. **The head position.** The earlier plan wanted to put the user camera back between the eyes. That fix is dropped. On r128 the user camera was already the left eye (r128 `WebXRManager.js:380-381`, `:448`). What moves on r187 is the cameras' group (`getCamera()`): it moves from a point between and behind the eyes to the left eye. By calculation that is about 4 cm **(unverified)**. Labels and near-eye fades read the headset's pose, not the camera (`e5_xr.js:846-850`, `e8_xr.js:975-977`), so they do not move.
2. **Projection layers without asking for `'layers'`.** r187 makes a projection layer without checking that the session asked for `'layers'` (`WebXRManager.js:438`). Whether the browser then throws is not shown by any source. r187's own WebGPU manager makes projection layers without the feature too (`renderers/common/XRManager.js:386-388`, `:1297`). So the gate in row 1 below is a cheap safeguard, and slice 0 answers the question **(headset only)**.
3. **More readers of the old layer** than the plan listed: `e2_scene.js:2710` (networks' point size), `ships.js:1067` (the shell's `ships.js` until v373, now `extras/ships/ships.js`; lines as then), `flight.js:741`, `crowds.js:727`. More readers of the reference space too: `flight.js:565`, `:683`, `ships.js:422` (likewise).
4. **Occlusion's smoke block on r187:** 13 checks pass and 9 fail, of 22.
5. **GL error 1281 in starter-net** stays a hypothesis. The trial's run with a wrapped GL did not reproduce it.
6. **Without the `settle()` fix,** the cost is a counter and a warning every frame. The picture is lost only after occlusion's `rawEnd`.
7. **The preview camera** must swap in a stand-in binding class. It must not delete the browser's own: r187 reads it when the call is made (`WebXRManager.js:438`).
8. **Things r187 does not have:**
   - No anchor code anywhere in its renderers.
   - No multiview in `WebGLRenderer`. Multiview is only in the WebGPU manager's WebGL 2 backend (`XRManager.js:1256`).
9. **`getCamera()` on r187** no longer updates the eyes' positions when it is called (`WebXRManager.js:763-767`). The four places that call it read the state of the last render.
10. **Line numbers that moved:** `index.html:922` (renderer), `:6788` (early controllers), `crowds.js:525`, `hidden.js:321`.

---

#### 1. What r187 with its own features means

The target: r187 runs the headset session and the drawing on its own features, with our code kept only where r187 has nothing, or less than we need.

### The headset session

| Our workaround today | r187's feature | Verdict | What the owner would notice |
|---|---|---|---|
| The classic layer (`XRWebGLLayer`, the older kind of picture the app hands the headset). The browser smooths edges (MSAA). | The **projection layer** (the newer kind of picture: three.js draws straight into the headset's own picture) (`WebXRManager.js:487-497`). Three.js smooths edges itself (`:511`). | **Adopt, ours on top**: a gate that uses it only when the session asked for `'layers'`, and one helper, `HOST.xrLayer()`, that every reader of the layer uses. | Nothing by design. Edge smoothing is done differently: a picture check (headset only). |
| **Sharp text**: our own panel layers, which the headset draws crisper than the scene. | **Nothing** for `WebGLRenderer`. Panel layers exist only in WebGPU (`XRManager.js:907`). | **Keep ours**, re-wrapped to sit beside r187's projection layer (`index.html:2872-2926`). | Nothing. |
| Foveation (fewer pixels at the edge of view): our `layerStep` writes the layer each frame (`index.html:1923-1935`). | `setFoveation()` (`WebXRManager.js:792-811`). | **Adopt, ours on top.** The headset setting and the automatic quality ladder (0.5, 0.75, 1) stay ours. | Nothing. The values are the same. |
| Picture scale: `setFramebufferScaleFactor`, already three.js's call (`index.html:1905-1912`). View scale at quality steps L3 to L5 (`aqView`, `:2180-2198`). | The same scale call. **Nothing** for view scale. | **Keep** as it is. | Nothing. Whether the deep steps still work on the projection layer is headset only. |
| Frame rate, 72/90/120 Hz (`index.html:1869-1881`). | **Nothing** (searched for both calls: not found). | **Keep ours.** | Nothing. |
| `dress()`: our moved reference space (the room's origin shifted for the sticks and the bench's fixed view), on the head, rays and hands only (`index.html:2581-2591`). | `setReferenceSpace()` (`WebXRManager.js:338`). | **Keep ours.** r187's moves everything, so anchors, the room's planes and hit tests would travel with the sticks. Nothing to gain. A row after the flip at the earliest. | Nothing. |
| Our own WebXR bindings (the object that hands out the headset's textures) for Sharp text and occlusion. Occlusion makes a new one after the headset sleeps (`occlusion.js:288-293`, `:322-339`). | `getBinding()`: one binding kept until the session ends (`WebXRManager.js:366-376`). | **Keep ours.** r187's binding is wrapped so that its depth answer is "none" (see next row). | Nothing. |
| **Occlusion** (real hands and furniture hide the scene in AR): our depth read, bias, three formats, **smooth edges**, room scan, the Quest 2 and phone path, recovery after a sleep (`occlusion.js`). | r187's own **depth sensing**: a flat depth plane with no bias, no smooth edges and no formats. It keeps only the first frame's texture (`WebXRDepthSensing.js:82`). It reads with no guard, so one throw skips our whole frame (`WebXRManager.js:953`). | **Keep ours; turn r187's off.** Adopt r187's `ExternalTexture` (a way to hand three.js a texture made outside it) under ours, in place of a private-field hack (`occlusion.js:400-404`). | Nothing. With r187's own, the smooth edges, recovery after a sleep and the Quest 2 path would be lost. |
| The eye cameras: our v228 eye lock (`index.html:958-966`). Heads read from the headset pose. | r187's cameras: the group is the left eye (`WebXRManager.js:927-930`). Both eyes are culled (`FrustumArray.js:98-110`). | **Adopt r187's.** The note snapshot's head moves to the headset pose, so a replay across copies is not about 4 cm off. | Perhaps the order of see-through objects very near the eye. Headset pictures will show it. |
| `settle()` and occlusion's `rawEnd` put r128's headset framebuffer back (`index.html:934-940`, `occlusion.js:554-559`). | r187's headset render target (`isXRRenderTarget`, `WebXRManager.js:520`). r128's call is gone. | **Adopt**; this is required. About 10 lines. | Nothing. |
| Controllers and hands drawn by us. | Model factories that download from cdn.jsdelivr.net (`XRControllerModelFactory.js:16`). | **Keep ours** (house rule: no outside scripts). | Nothing. |
| Hit test, anchors. | **Nothing** (searched: not found). | **Keep ours.** | Nothing. |
| Planes and meshes merged into one depth mesh. | `XRPlanes`, a demo: a random-coloured box per plane. | **Keep ours.** | Nothing. |
| No light estimation (most stories are unlit). | `XREstimatedLight` (whether the Quest supports it is unknown). | An idea for after the flip. | Nothing now. |

### Drawing and loading

| Our workaround today | r187's feature | Verdict | What the owner would notice |
|---|---|---|---|
| `K.upload`: send only the changed part of a buffer (`kit.js:213-232`), plus about 39 hand-set ranges **(count unverified)**. | `addUpdateRange` and its merge (`WebGLAttributes.js:80-138`). It does not compare old and new, and it makes a little garbage per call. | **Adopt, ours on top**: one helper, `K.range`, with our comparison over it. | Nothing. |
| Raw texture patches for panels and labels, which leave the upload settings changed (`e6_panels.js:491-505`). | r187's cache of upload settings (`WebGLState.js:1131-1140`). | **Adopt the cache** (`K.pix`), and `dataReady` for empty DataTextures (`e2_scene.js:1477`, `:2560`; probably starter-net's error 1281). Keep our raw patches. | Nothing. Without it, panels could come out upside down. |
| PRIME and warm: prepare shaders and textures in quiet frames (`e2_scene.js:60-145`, `e7_app.js:294-321`). | Linking without waiting, `isReady()`, and parallel linking where the browser has `KHR_parallel_shader_compile` (`WebGLRenderer.js:1400`, `WebGLProgram.js:956-960`). | **Adopt, ours on top**: our queue waits on `isReady` (`K.linked`). PRIME's draw moves to the frame's own colour variant. | **The one possible gain:** fewer hitches when a story opens or something first shows. Only if the Quest offers parallel linking (slice 0 asks). |
| Fades via a live `transparent` getter (`kit.js:111-131`). | Opaque objects get alpha 1 (`#define OPAQUE`). See-through two-sided objects draw twice. | **Adopt**: `forceSinglePass` (one pass, as the owner chose). A fade bumps the material's version, with its variant warmed at load. Our getters stay. | In AR, solid objects no longer let passthrough show through. Fades unchanged. |
| Linear output, no colour management. | r187's colour management (sRGB output). | **Adopt** (the owner's choice). Our own shader materials keep their colours. Canvas textures drawn by three.js's built-in materials are marked sRGB. LABELD drops one include. | Lit stories look different (chosen). Panels keep their colours. Shrunken text is very slightly different. |
| Lights ×π implied by r128. | Physical light units only. | **Adopt**, with one light table as data, retuned by eye. | Lit stories retuned (chosen). |
| Our instanced balls, molecules, networks and labels, never culled. | `InstancedMesh` culling (worked out once, lazily). `BatchedMesh` (many shapes in one draw). | **Keep ours**, culling off everywhere. `BatchedMesh` for the studio after the flip. | Nothing. |
| Frame loop, `renderer.info`, GPU time from adb `vrapi`. | The same. **No GPU timers in `WebGLRenderer`** (searched: not found). | **Keep ours.** | Nothing. |
| KTX2 transcoder from r133. | r187's transcoder, same API (`KTX2Loader.js:644-772`). | **Adopt.** It works on both copies. | Nothing. |
| The studio's 14 r128 add-ons (vendored). | r187's add-ons (`examples/jsm`): meshopt, newer glTF materials, asynchronous exporter. | **Adopt** in the studio's slice. That needs the owner's word to lift "never edit the vendor folder". | Models that fail to load today load. The studio's download grows from about 404 to about 630 KB **(unverified)**. |
| The studio's hand-made reflection room. | `RoomEnvironment`. | The owner's look call, in the studio's slice. | The studio's models' shine. |
| Our simplifier 1.3; our indexed icosphere. | Simplifier 1.1; icosphere still unindexed. | **Keep ours.** | Nothing. |

**Where r187 has nothing, and what stays ours for good:**
- Sharp text's panel layers.
- Occlusion with its smooth edges, bias, formats, room scan, recovery and Quest 2 path.
- The frame rate.
- View scaling at the deep quality steps.
- Hit test and anchors.
- The moved reference space for the sticks.
- Our own WebXR bindings.
- Controllers and hands.
- Our instanced drawing.
- GPU time from `vrapi`.

---

#### 2. The A/B that answers it

**What is compared:** r128 as it is today against r187 with its features. Both run on the same release, so each A/B is its own baseline (the owner's "Probes only").

**On which headsets:**
- **q3x** gives the verdict.
- **q3u** runs the same plan at the same time. Its numbers are compared only with its own arms.
- **Order:** ABBA across whole jobs (r128, r187, r187, r128), so warming and heat do not favour one side.
- A Quest 2 result is noted, never a finding.

**Which stories, and why:**

| Story | Why |
|---|---|
| airports | The main story: our own shaders, labels, panes, the globe. Also the **one AR job with occlusion and smooth edges on**. |
| lbi | Lit built-in materials, fades, see-through objects near the eye: colour, one pass and the camera's sort order. |
| tutorial | Fades, and the first story most people see. |
| dive | Points and a long zoom: hitches when things first show, parallel linking. |
| drawlab's hidden balls | `BALLD`, update ranges, sprites. The owner's own decision scene. |
| crowds | `MOLC`, heavy update ranges. |
| starter-net | `NETD` and `LABELD`, the empty-texture error 1281, sharp pictures. |

The studio stays out until its slice: r128's add-ons cannot load a GLB on r187.

**Putting a gain or a loss down to one feature (switches on r187 only):**

| Switch | The two ways | How it is set |
|---|---|---|
| `three.layer` | projection layer / classic layer | Fixed at session start: a device value set by a bench step before the job's last reload. Whole jobs, ABBA. |
| `three.zdepth` | depth sent to the headset / no depth (three.js's cheaper edge smoothing) | The same as `three.layer`. |
| `three.link` | link waited for at once, as r128 / parallel, polled with `isReady` | In memory, an `ab` switch inside one job. |
| `three.ranges` | our envelope / r187's own merging | In memory. |
| `three.fade` | version bump / the shader text without the opaque part | In memory. |
| `three.twopass` | off / on | Run once, only to show what one pass saves. The owner has already decided. |
| `three.patch` (optional) | raw panel patch / `copyTextureToTexture` | In memory. |
| `three.srgbtex` (once) | tagged / untagged | Proves the colour tagging costs nothing. |

**Features with no switch:**
- **Foveation:** a parity check. The value read back must match the ladder on both arms.
- **`settle()`:** its counter (`HOST.xrSettled`) must read 0 in every job.
- **r187's own depth sensing:** off on both arms. One optional probe job can show the owner what it looks like. It is expected to throw after a sleep.

**What is read in every job:**
- frame time (script ms, frame ms);
- missed frames a second;
- GPU busy (`vrapi`);
- draws an eye;
- programs (`renderer.info.programs`);
- links during play;
- hitches in the first stretch after something appears, and the load's ms;
- uploaded KB;
- GL errors (slice 0's probe);
- sharpness by picture (`pic`): Sharp-text panels and labels, a story's first frames under the loading card, see-through sets near the eye.

**Recorded per job, so a number can be put down to its cause:** the three.js revision, layer kind, eye size, whether depth is sent, which edge smoothing ran, foveation read back, scale, frame rate, `xrSettled`.

**What must be in place before the A/B is fair.** Without these, the A/B measures our faults, not r187:
1. The `'layers'` gate (the projection layer only when the session asked for it, never for the preview camera).
2. Sharp text beside the projection layer.
3. `HOST.xrLayer()`, with every reader moved: foveation (without it r187 sits at 1.0, faster and blurrier), point sizes and fill (`XR.viewH`, `uPx`, NETD, crowds), picture capture, the performance run's eye size, the automatic quality's logs, ships and flight.
4. r187's depth off, through the wrapped `getBinding`.
5. `settle()` and `rawEnd` working with r187's render target.
6. The loading card's second render: fixed, or measured on the `three.zdepth=none` arm. A projection layer may lose the picture under a second render **(headset only)**.
7. `K.range`, `forceSinglePass`, fades made safe and their variants warmed, `K.linked` in PRIME and warm, `K.pix` and `dataReady`, canvas textures tagged sRGB, `floatVertexTextures`, textures disposed before a resize, `K.copyTex`.
8. The stories' own fixes for the seven A/B stories (2b's part for them).
9. The bench's session switches and the per-job records.

---

#### 3. What this does to the slices

**The rules that do not change:**
- **r128 stays the default until the flip.** r187 runs only on devices switched to it.
- **Every edit changes no pixel on r128.** It is proven with `same.mjs`, `xrsame.mjs` and `panelsame.mjs` showing 0 differences, and `test-own.mjs` with `THREE_REV=128`.
- **The compat file teaches r128 r187's names where r128 can do the same thing:**
  - `addUpdateRange` and `clearUpdateRanges`, mapped onto r128's single range;
  - `setFoveation` and `getBaseLayer` on the classic layer;
  - `K.linked` returns at once, since r128 already waits inside `compile`;
  - `K.pix` writes raw;
  - `colorSpace` and the colour-space argument are ignored, so no pixel moves;
  - light factor 1.
- **Where r128 has no such feature, the r128 side keeps today's way:** the classic layer, occlusion's placeholder texture, the fade getters.
- **The owner's earlier choices fit:**
  - r187's own look: colour management in slice 2a, lights retuned in slice 4;
  - one pass: `forceSinglePass`;
  - `dev` only;
  - Probes only: no every-story r128 baseline.

**What changes from the plan agreed earlier today:** the session on r187's own path (the old "stage B") is built **before** the first A/B, not after it. The old stage A minimum is not built at all: r187 kept on the classic layer, and "user camera between the eyes", which is dropped as wrong. So the A/B at gate 2 compares r128 with r187 as the owner means it.

| Slice | What | Before the first A/B? |
|---|---|---|
| **0. Probes only** (no app change) | **Headless:** a GL-error probe, the program count and draws an eye on both copies. **On q3x and q3u, as bench probe scripts (`bench/probes/`, as `datanet.js`):** the browser's extensions (`KHR_parallel_shader_compile`, `WEBGL_multi_draw`, `EXT_disjoint_timer_query_webgl2`). With raw WebXR and no three.js: does `createProjectionLayer` throw in a session without `'layers'`; panel layers beside a projection layer from another binding; `getViewSubImage` with a view scale. Whether a probe script can start its own session is **unverified**; if not, these wait for slice 1's switch. | Yes |
| **1. Both copies, the switch, the compat skeleton** (a shell release) | As planned: `three-r187.min.js`, `three-compat.js`, the chooser, `rev` in every log, the bench's `three` step, `tools/lib/three.mjs`, `test-compat.mjs`. **Added:** the session switches `three.layer` and `three.zdepth` as device values set before the last reload; the per-job records. | Yes |
| **2a. The shell and the shared engine on r187's features** (a shell release and every build) | `K.range`, `K.pix`, `dataReady`, `K.linked` (PRIME, warm, `compileLate`, the studio's and the people's warm) with PRIME's draw on the frame's colour variant, `forceSinglePass`, the fade flip with its warm, sRGB tags on panels, menus, sprites and cards, LABELD's include, `floatVertexTextures`, `K.copyTex`, disposal before a resize, the shader-text fixes, the light table (factor 1 on r128). 0 differences on r128. | Yes |
| **2b, first part. The A/B stories' own code** | airports, lbi, tutorial, dive, drawlab, crowds, starter-net: their update ranges, warnings and swallowed errors from the trial's list. | Yes |
| **3. The session on r187's own path** (a shell release and every build) | The `'layers'` gate. `HOST.xrLayer()` with every reader moved (corrected list, about 20 sites). Foveation via `setFoveation`. Sharp text beside `{ layers }`. `settle()` and `rawEnd`. The wrapped `getBinding` (depth "none"). The loading card's second render. The preview camera's stand-in binding class. A pretend projection layer in smoke and collab, so the r187 path has a headless proof before a headset sees it. **Checks:** smoke's XR blocks on both copies, occlusion's block 22 of 22 on r187, collab `--presenter` and `--same`, `live.mjs`, the output page. | Yes |
| **Gate 2: the first A/B** | Section 2 on q3x and q3u at once: 7 stories ABBA, the two session switches on three stories, `three.link` and the others in memory. **The owner, wearing q3u on r187 (about 30 min):** Sharp text, AR with a hand in front, two story hand-overs, grip and placement, comfort. The owner chooses go, pause or stop. On stop: r128 stays, r187 comes out in one release, and the edits made on the r128 side stay as cleaner code. | The A/B itself |
| **After gate 2** | The rest of 2b (the other stories). `ExternalTexture` in occlusion. The note snapshot's head on the headset pose. The view-scale check at L3 to L5. `robots`' region copy. The transcoder. Then **4** looks retuned by eye, **5** the studio (add-ons, exporter, UV rule, `RoomEnvironment`), **6** every story whole on r187 against its own r128 arm, **7** the flip, then r128 removed one release later. | No |

Releases to gate 2: four on `dev` (1, 2a, 2b's part, 3), about one week. Bench time for gate 2: about 3 to 4 hours a headset, both at once. Our measuring jobs hold pushes back while they run; the headsets' routine runs do not.

---

#### 4. Tokens and time

Past estimates ran two to three times over. An agent that reads and reports costs about 0.2M; a builder costs more.

| Part | Said | Likely |
|---|---|---|
| 0. Probes only | 0.4M | 0.8M |
| 1. Both copies, switch, compat, session switches, records | 1.8M | 3.5M |
| 2a. Shell and engine on r187's features | 2.0M | 4M |
| 2b, first part (the seven A/B stories) | 0.5M | 1M |
| 3. The session on r187's own path | 2.8M | 5.5M |
| The first A/B (2 measuring agents, 1 reader) | 0.8M | 1.6M |
| Docs and logbook to gate 2 | 0.4M | 0.8M |
| **To gate 2** | **about 8.7M** | **about 17M, perhaps 22M** |
| 2b, the rest | 1.0M | 2M |
| 4. Looks, retuned by eye | 2.5M | 5M |
| 5. The studio | 2M | 4M |
| 6 and 7. Every story whole, the flip | 2M | 4M |
| The rows that follow (`ExternalTexture`, snapshot head, view scale) | 0.5M | 1M |
| Docs and logbook after gate 2 | 1.1M | 2.2M |
| **The whole move** | **about 18M** | **about 36M, perhaps 50M** |

**Against the figures after the trial:**
- To gate 2, those figures were 4.8M said and 9.2M likely. **To gate 2 now costs about twice as much**, because the session on r187's own path (the old stage B) now comes before the first numbers.
- In all, those figures were 17M said and 34M likely, with stage B extra at 2 to 3M said and 5 to 7M likely. **The whole move costs about the same as then with stage B added, a little less**, because stage A is not built first and then replaced.

**Time:**
- About one week to gate 2.
- About 10 to 11 releases on `dev` in all, over two to three weeks.
- About an hour of the owner wearing a headset in all.

---

#### 5. What we lose or risk

- **More work before the first number.** If r187 shows no gain or a loss, about 9M said (17M likely) is spent before we know, instead of about 5M (9M likely). All of it sits behind the switch, and the r128-side edits stay as cleaner code.
- **The projection layer is new ground for us (headset only):**
  - a session without `'layers'` may fail to start;
  - three.js's edge smoothing may copy the picture every frame and cost more than the browser's;
  - a second render in one frame (the loading card) may lose the picture under it;
  - panel layers from our binding beside three.js's layer;
  - see-through over passthrough;
  - whether the deep quality steps still shrink the view.
- **The browser's own edge smoothing is replaced** by three.js's. Sharpness is judged by pictures.
- **The headless tests cover the projection path only through a pretend layer.** Three.js's cheaper edge smoothing is never seen headless.
- **Occlusion.** r187's own depth must stay off. A missed seam loses every frame after the headset sleeps (`WebXRManager.js:953`).
- **Parallel linking may not exist on the Quest.** Then the one speed candidate gives nothing, and we have the same hitches as r128.
- **Colour.** A canvas texture left untagged comes out washed-out on r187. The desk pictures do not show it; only the panel and headset pictures do. Additive glows may look more solid over passthrough (headset only).
- **The camera.** The order of see-through objects very near the eye is now worked out from the left eye.
- **Two copies of everything for two to three weeks:** both paths, the compat file, more tests, fixes made twice.
- **The look.** The lit stories change by the owner's choice, and retuning by eye costs judging time.
- **The studio** is out of every A/B until its slice.
- **Error 1281's cause** is still a hypothesis.
- **Estimates** have run two to three times over before.
- **Measuring holds pushes back** while it runs.

**Sharp text upstream (the owner's question, 14 December, about 19:20):** "isnt there a fix by phfr somewhere in three.js
that should fix the text things? he is my collegue who created the sharp text layer hacks and said he contributed it
upstream". Looked up on GitHub that evening: the account `phfr` has no pull request and no issue in `mrdoob/three.js`; its
32 public pull requests are to `menchelab/datadivr`, `menchelab/netviz-iactive-`, `anthbapt/multixrank-tools`,
`zkemail/email-wallet` and its own repositories, none to a WebXR project. What three.js does have: quad and cylinder layers
(`createQuadLayer`, `createCylinderLayer`, r187 `renderers/common/XRManager.js:907`, `:1002`, made at `:1743`, `:1755`
through an `XRWebGLBinding`, the same hole-in-the-scene pattern as ours), added by Mugen87 (#30365, January 2025) and
cabanier (#30730, March 2025) to the WebGPU renderer's XR manager only, and only for its WebGL 2 back end; the two attempts
for `WebGLRenderer` (#20696, 2021; #25254, 2023, both cabanier) were closed unmerged, and #33286 (danrossi, media layers)
is open. So the correction to the row above: panel layers are in r187's WebGPU renderer (its WebGL 2 back end), not in
the `WebGLRenderer` we keep, and they need that renderer, which cannot run our 266 ShaderMaterials. Sharp text stays ours
unless phfr's contribution is found under another name (the owner asked to send the link).

### Write the shell again on r187, or not (the owner's question, 14 December)

The owner: "i wonder if it would make sense to just spec out what we want and then redo the whole shell with no legacy
issues etc in r187, does that make sense?" Worked out read only by `wf_78326d83-7e9` (three Sonnet readers: the shell feature
by feature, what a rewrite must learn again, the contract with stories, rooms and tools; three Opus designers: move in place,
rewrite from a spec, a new core beside the old; two Opus judges: risk and cost, the end state and the owner's intent; an
Opus answer; 1.81M tokens against 2 to 3M said). The evidence: `/tmp/claude-0/s/752934113924/scratchpad/threejs/rewrite/`
(scratch). The answer, as written for the owner (the questions go to the owner in one dialog with the layer, occlusion and
the start from the section above):

*(For the chat and the plan page. Read only: nothing changed and no bench command ran. "Counted" numbers come from `wc -l` and grep over the files. "Said" is the agents' estimate, "likely" is about twice that, "bad" about three times, because past estimates here ran two to three times over. "The shell" here means the app outside the stories: the main page, the shared-rooms code, the shell modules and the shared engine.)*

#### 1. The short answer

Writing down what we want first makes sense. It works best as a test that has to pass on today's shell, plus a checklist of the behaviours we learned the hard way. Redoing the *whole* shell does not make sense. About three quarters of it has nothing to do with three.js (the 3D drawing library; r128 is our version, r187 the new one), so r187 gives that part nothing. That same part holds the rooms code, which has our strongest tests. The r128 workarounds sit in about a quarter of the code, mostly the headset session, panels and uploads, and that quarter is what should be redone on r187. So I recommend this: the spec first, then the move to r187 on `dev` with all the session code gathered into one place, then a separate clean-up of the rest once r187 has settled.

#### 2. What "the shell" is

The map's ranges, regrouped. The rows add up to the 54,729 lines mapped (counted). "Heavy" means lines that build or draw with three.js, or that drive the headset session through it.

| Part | Lines (counted) | How tied to three.js | Legacy it carries |
|---|---|---|---|
| Headset session and renderer plumbing (main page, occlusion's session part, the preview camera's pretend session, the bench's and notes' view code, the engine's controllers and session start) | 3,467 | All heavy. Almost every r128 workaround lives here | Three ways to start a session; r128 eye and layer workarounds (about 20 places read `baseLayer`, r128's old way of reaching the headset's picture) |
| Panels, Sharp text, labels, canvas uploads, the loading card | 1,477 | All heavy, with raw GL (hand-written graphics calls) | Four copies of "send a canvas to a texture"; Sharp text (the sharper text drawn as a separate headset layer) has four modes; the losing arm of the `sharp.read` A/B (a kept-in switch between two ways) |
| Engine drawing parts and kit (`e2_scene.js`, `kit.js`) | 6,277 | About 5,128 heavy, 1,125 maths only | 15 `updateRange` lines (an r128 call renamed in r187); WebGL1 branches (WebGL1 is the old graphics standard, which r187 drops); reaches into three.js internals |
| The shell's own 3D (people, bodies, ships, flight, takes, occlusion's mask, the Stories screen in a headset, name signs) | 6,752 | About 4,000 heavy | Name-sign shader code that will not compile on r187; bodies switch themselves off on r187 without a word; 14 `updateRange` lines in shell files |
| The rest of `shared.js`: rooms, relay client, circles, alignment, places, camera mode, talk | 12,754 | None (9,358), maths only (3,396) | One 16,592-line file; 47 version-skew guards (checks for an older file of the same release); an empty `MIGRATE`; names of deleted things |
| The headset menu and its tabs | 1,645 | None | Lives inside the same 16,592-line file |
| The rest of the main page: loading, packages, updates, cards, start page, developer mode, page layout | 5,016 | None (4,026), maths only (990) | `HOST.count` with no caller; a loading arm that can no longer be reached; the fallback for a missing home.js; the arrangement editor loaded on every headset (880 lines) |
| Sound (`HOST.audio`, `sfx.js`) | 1,785 | None | Two sound engines, which your rule keeps |
| The app's own tools (bench outside its view code, notes, perfrun, output, service worker) | 6,650 | None, a little maths | Small |
| Engine maths, data, state, timeline, panes, and `ik.js` | 8,906 | None, or maths only | The paste model: 84 variant blocks and 91 blocks no story uses. Some maths copies r128 to the last bit |

In all, 14,072 of 54,729 lines are heavy (25.7%, counted). 31,551 lines name no three.js at all (57.6%), and 9,106 use only maths classes that r187 keeps (16.6%).

#### 3. The three ways side by side

| | A. Move in place | B. Rewrite the whole shell from a spec | C. New core beside the old |
|---|---|---|---|
| What is built | r187 beside r128 on `dev`, with a per-device switch. Engine and session move onto r187's own features step by step. Legacy goes in whichever step touches its file | A new shell, written fresh on r187 behind the same `HOST` contract (the set of names stories and tests call) and at the same address. The old shell is frozen meanwhile | Today's three.js-tied code moved out into `core-128.js` behind a clean interface; `core-187.js` written fresh. Everything else stays |
| First r187 with its features on a headset | Day 3 to 5 | Day 10 to 14 | Day 7 to 10 |
| To the first fair A/B (said / likely / bad) | 9.5M / 19M / 28M tokens | 16M / 35M / 48M | 15M / 30M / 45M |
| The whole job (said / likely / bad) | 20M / 40M / 60M | 50M / 110M / 150M | 26M / 52M / 75M |
| Calendar | Flip in 3 to 4 weeks | 6 to 8 weeks, old shell frozen | Flip in 3 to 4 weeks |
| Risk | Low. 27 of the 44 hard-won behaviours sit in code it never opens | High. It rewrites all 13 behaviours that no test pins, plus the kept-place rejoin that the bench hid for weeks | Medium. 12 behaviours rewritten, all in session code; r128 devices stay safe |
| End state | About 1,000 to 1,500 lines of legacy go (estimate). `shared.js` and the paste model stay | Cleanest: all 12 legacy items gone, `shared.js` split into about 10 files | A clean session seam. The rest stays until later clean-ups |
| Can it stop halfway? | Yes. At the first A/B the cleaner code stays | Badly. Stopping after the first A/B throws away about 10M likely of new-shell code | Yes, but the extraction was scaffolding |

**A** is the cheapest and safest. It reaches a headset fastest, and none of the 45,375 test lines (counted) needs porting. Its weakness is that it does not give you what you asked for. The new session code goes in next to the old, inside the main page's 7,170 lines. The runtime repairs that put r128 shapes back onto r187 could outlive the flip. Most of the "no legacy" wish stays unmet.

**B** matches your words most closely. But most of its money goes on code r187 does not touch: rooms, menu, sound and page chrome. That re-opens faults we first met on a headset: the kept place rejoining every 10 s, calibration vanishing in fresh AR rooms, standby. Its first A/B sets the old shell on r128 against the new shell on r187, so it cannot say whether a frame-time change comes from the shell or the library. Two of its figures were corrected:
- Its cost calibration counted only the second review and second fix round of the event tools, so the real cost is higher.
- The shell went from v250 on 30 November to v363 on 12 December, which is 113 shell releases in 12 days (counted). A 6 to 8 week freeze would change how you work.

**C** puts the work where the workarounds are. Two of its claims failed on checking:
- 1,438 of its 5,666 "core" lines are engine parts that are pasted into every story and read by `peek` (the tests' and bench's window into a running story). They cannot be moved unchanged.
- Its best argument, "WebGPU later is just a third core", does not hold. `new ShaderMaterial(` (a hand-written shader) is constructed 250 times in the stories and engine, against 14 in the shell (counted). WebGPU would mean rewriting the stories' shaders, not swapping a core.

#### 4. What a rewrite must not lose

We have **44 behaviours that were learned the hard way** (counted from history, the headset-run pages and the detail docs):
- **31 are pinned by a named test.** These are mostly rooms, loading, updates and settings.
- **8 are pinned only partly**, where the test protects the code path but not the fault itself. Examples: controllers after standby, calibration in fresh AR rooms, automatic quality's thresholds, a note's voice lost without a word.
- **5 live only in code, docs and bench runs.** Examples: Sharp text's wait for the GPU process, no address write inside a headset frame, the frame-time rules.

18 of the 44 were first seen on a headset or in real use. In the last month, 24 faults were found only on a headset (counted from the docs): 11 by you, 13 by measuring on a Quest. **None was caught by a test first.** The pretend headset in the tests reproduced none of them.

What that means for a spec:
- A spec in prose alone would keep the 31 and quietly lose the 13. Those 13 are exactly where the faults came from.
- So the spec must be four things:
  - **A test, `contract.mjs`,** that checks the names stories and tools rely on and passes on today's shell first, which proves it describes the app as it is. Those names are the 45 `HOST` members stories use, the factory shape, the names `peek` reads, the page ids, storage keys, address switches, `FORMAT networks-78` and the version file.
  - **A keep list** of the 44, each with its file:line and test status.
  - **The bench budgets** as the frame-time acceptance test.
  - **A short worn-headset list** for what the bench cannot run: standby, leaving AR through the Meta menu, rejoin, hands, and a hand in front of the scene in AR. This is about 30 to 45 minutes of you wearing q3u each time.

#### 5. My recommendation

Both judges came out between A and C. Merged, with their corrections, it runs in seven steps:

1. **The spec as a test and a keep list** (from B): `contract.mjs` green on today's shell, the 44-row keep list, the worn list, and at most 8 multiple-choice questions to you. About 1M said, 2M likely.
2. **Probes only first.** Slice 0, as you decided: raw headset checks on q3x and q3u, with no app change.
3. **r187 on a headset early** (from A). The second copy of three.js and the per-device switch go in. r187 then runs on the old layer path on q3u by about day 3 to 5. That is the first look at function and look, not speed. Runtime repairs serve only engine and story code during the overlap and are deleted at the flip. Nothing r128-shaped is kept on r187.
4. **The engine through named helpers.** `K.range`, `K.pix`, `K.copyTex`, `K.patch` and `K.linked` replace the scattered reaches into three.js. The one pass for see-through two-sided built-ins goes in here. The WebGL1 branches, four losing A/B arms and three of the four upload copies go.
5. **One session seam** (C's seam, without C's extraction). When the session moves onto r187's own path anyway, the shell's session code goes into one file behind `HOST.xrLayer()` and one session-start helper. That is about 3,240 lines in shell files (counted). There is no `core-128.js`: today's r128 code stays where it is and goes at the flip. The engine's own XR parts stay in the engine.
6. **The first fair A/B** on q3x and q3u at once, plus about 30 minutes on q3u for you. Then go, pause or stop. After that come the other stories, looks by eye, the studio, every story whole, the flip, and r128 removed one release later.
7. **The "no legacy" clean-up of the other three quarters** as its own row after the flip, with contract.mjs and the rooms tests as judge. It covers the `shared.js` split, the 47 skew guards, the empty `MIGRATE`, the arrangement editor loaded only on demand, the names of deleted things, and possibly the paste model. About 4 to 6M said, 8 to 15M likely, and it is your decision when.

Cost:
- To the first A/B: about 11 to 12M said, 22 to 24M likely.
- To r187 done and r128 gone: about 21M said, 42M likely.
- The clean-up row on top, if you choose it.
- These are estimates, not measured.

How it fits what you already decided:
- r187 with its `WebGLRenderer`, not WebGPU.
- Work on `dev`, with r128 the default until a flip and r187 only on devices switched to it.
- r187's own look, with lit stories retuned by eye.
- The one pass for see-through two-sided built-ins (step 4).
- Slice 0 probes only.
- Rooms stay at `networks-78`, so an r128 headset and an r187 headset on `dev` share a room. `main` is at `networks-77` (checked), so `main`'s devices already share no room with `dev`'s, and no new split is added.
- Nothing starts until you answer, as you asked ("discuss in full first").

Two things to know plainly:
- **The next three.js update after r187 will cost most in the stories, not the shell.** Their own sources hold about 4,300 `THREE.` uses (two counts: 4,318 and 4,342) and the 250 shaders. A shell rewrite cannot remove that.
- **All of the following stays untested until tried on a Quest 3, whichever way you choose:** the projection layer (r187's way of handing the picture to the headset), Sharp text beside it, occlusion after a sleep, and standby.

**The owner's answers** (14 December, about 19:50, multiple choice, after both studies above):
1. Approach: **Spec as a test, move in place, clean up the rest after** (the recommended answer): `contract.mjs` and the keep
   list of the 44 behaviours, the move on `dev` with the headset session behind one seam, the clean-up of the code outside
   three.js a row of its own after the flip (asked again before it starts).
2. The layer: **r187's projection layer, with Sharp text kept on top** (the recommended answer; this replaces the morning's
   *Today's layer*, stage A). A switch also runs r187 on the old layer, so a gain or loss is put down to the layer.
3. Occlusion: **Ours, plus one test job showing r187's own** (not the recommended one): ours on r187 with r187's depth
   sensing off, and one probe job on q3x that shows r187's own depth sensing (its flat edges and its cost) to the owner.
4. Start: **Wait**. Nothing is built; the plan stays here until the owner's word. Kept as defaults unless the owner says
   otherwise: ordinary shell work goes on during the move, each change proven to change no pixel on r128; the first stop is
   after the first fair A/B plus about 30 minutes worn on q3u.

**The owner's questions after the pause and the answers** (14 December, about 20:50 to 21:10). Asked: "we could also move
easily to that and keep most of our custom things when we do not switch to the webgpu renderer is that right?" (yes: on
r187's WebGL renderer our shaders, Sharp text, occlusion, instanced drawing and panels keep working; the trial ran every story
with a small shim; what still changes: the renamed calls, about 10 lines of the session, three.js's depth sensing off, the
four silent faults, the studio's add-ons), then "and that would mean we get r187s headset session and other new things and
do not run into the risc of our methods or versions getting deprecated?" (mostly: r187's session code and 59 releases of
fixes and features, its newer session features ready to switch on; our browser-API parts are not three.js's to take away;
no deprecation of `WebGLRenderer` or `ShaderMaterial` in r187's code and none announced; but new XR features have gone to the
WebGPU renderer only since 2025, and we must keep up with small bumps every few months), then "so what would you suggest
regarding r187?". **Answers** (multiple choice): the order **Two stages: onto r187 keeping ours, then its features one by
one** (the recommended answer): stage 1 the spec test, both copies behind the per-device switch, only the changes the move
forces (renamed calls, the session's render target, r187's depth sensing off, the silent faults, one pass, the studio's
add-ons), today's look kept, a first A/B r128 against r187 as it is on q3x and q3u plus about 30 minutes worn on q3u, the
flip, r128 out one release later (about 11M said, 22M likely); stage 2 r187's features one at a time, each with a switch and
its own A/B (the projection layer with Sharp text on top, `setFoveation`, parallel linking, update ranges; about 7M said,
14M likely); then a three.js bump every few months. r187's own look: **"maybe later"** (typed): the move keeps today's look
(the compat file's colour management off and the light factor stay), and the retune is not planned until the owner asks.
This replaces the earlier order (the session on r187's path before the first A/B) and the morning's *r187's own look*.
Start: still the owner's word (the answer at 19:50 was *Wait*).

**Stage 1 started** (14 December, about 21:20; the owner: *Start with the spec test now, probes after the
measurements*): the spec test is built first (`wf_5d9dda05-40b`, worktree `spec-test`): `tools/spec/contract.mjs` (the
HOST members stories use, the factory shape, peek and the bench's names, page ids, storage keys, address switches,
FORMAT and the version files; green on today's r128 shell; a `--three <file>` option for the second copy later),
`docs/spec/keep.md` (the 44 behaviours learned the hard way, file:line and test each), `docs/spec/worn.md` (the
worn-headset list) and `docs/spec/README.md`; review, fix, check. The probes on q3x and q3u follow the ovary trace and the
WebGPU page's measurement. Stopped for the owner's token window at about 21:45 and resumed at 22:50 ("token limit reset,
go on").

**The probes measured** (14 December, late evening UTC, q3x and q3u alike; headset runs part 77): nothing r187 needs costs frame time; the classic `XRWebGLLayer` beside quads works on r187 at the projection layer's cost, a raw `baseLayer` throws while `layers` is granted, Sharp-text quads are clean and cheap (a 10 Hz one costs 0.5 % missed frames), foveation 0.5 holds, r128's head origin is about 3.9 cm left of the mid-eye against r187's left eye, `KHR_parallel_shader_compile` is absent, r187's look is much darker (check colour per story), and r187's own depth sensing hides all seven test posts and cuts the scene's edges in hard steps, so it stays off until a person judges it in a headset.

**The owner's answers before a night's sleep** (14 December, about 20:55 UTC). Asked "where do we stand with our current
plans, anything open for me to answer? r187 move still worth it?" (answered: yes, on the test page r187's `WebGLRenderer`
needed 25 to 35 % less script than r128 at 200 draws with no frames lost; the cost and the headset-only risks stand; gate 2
is the exit), then, to *What after the probes?*: "run the whole thing by yourself, verify in the test headsets and ask any
questions you have for me now since i will be sleeping for a few hours soon". The answers (multiple choice):
1. How far: **All the way to the flip**: r187 the default on `dev` once every story is whole on r187 on the bench; r128
   removed one release later only on the owner's word; the owner's worn check (`docs/spec/worn.md`) when they are back.
2. Budget: **"just go, the change is needed anyway"** (typed): no cap; work waits out a five-hour window and resumes.
3. Rooms: **Yes, run them before gate 2**: `run together` and `run presenter` with one headset on r187 and one on r128,
   and the reverse, written up as a headset-runs part.
4. Blockers: **Work around it, list it for gate 2**: r187 kept off for that part (r128 stays the default until the flip),
   the rest goes on, each leftover listed with pictures and numbers for the owner.

### Stage 1, step by step (14 December, night)

The build plan for stage 1 through the flip, written after two checks of the draft (every finding taken in). The full
plan, the builders' briefs and the measuring agents' briefs are kept beside the work (`final.md`, `brief-<step>.md`,
`bench-<step>.md` in the session's scratch). Rules for every step: `dev` only, `main` stays at v362; every edit gives 0
pixel differences on r128; r128 is the default until the flip; FORMAT stays networks-78; Opus builds, Sonnet reviews and
measures, one review and one fix round with every finding; q3x gives the verdicts, q3u is the second Quest 3, the Quest
2s are noted only; our measuring jobs hold pushes, the headsets' routine runs never do.

**Where it stands** (15 December, about 06:56 UTC): steps 1 and 2 are done and released as **v364** (`wf_1530fb9c-4a7`,
1.07M with the restart's lost work not counted: the container restarted mid step 1 and a second builder finished it from
the first one's notes). The two reviews found nothing high; the fix round took every finding: r128's opaque draw order
and light falloff kept on r187 by compat, the chooser no longer hides `three.min.js` from the preload scanner,
`128-fallback` then `128-failed`, GL errors read only at a stretch's start and end, a compat miss falling back to r128,
`same.mjs --fixed` (a paused clock, so the explore views compare exactly). Known on r187 for step 3: the LBI tour's two
shader errors (`vColor` as a vec4 in the colour chunks) and the label pages' empty-texture GL errors (1281). Next: the
first r187 look on q3x and q3u (step 2's measurement, with the owner's one depth probe on q3x), step 3 built alongside. The first look is done (`docs/headset-runs.md` part 78, 15 December): r187 matches r128 in frame time except Dive (+0.7 ms), Protein crowds draws no balls on r187 (GL error 1282), the depth probe needs a new session, and Sharp text is not answered; step 3 fixes the first two. **Step 3 is released as v365** (15 December): the shell and engine on r187's names (update ranges, `DataArrayTexture`, `copyTextureToTexture`'s order, the pixel store, empty textures, lights), compat's repairs down to 5, crowds' balls drawn on r187. Its headset look is done (`docs/headset-runs.md` part 79): r128 as at v364, GL errors 0 on r187 in every story, crowds' balls and the tutorial's guide drawn, Dive still +0.6 to 0.8 ms on r187. **Step 4 is merged** (15 December, about 19:26 UTC, package only): the stories' own code on r187's names, lbi's shader errors and the stories' own lights fixed on r187, r128 unchanged. **Step 5 is released as v366** (the studio on both copies: r187's own add-ons, parts of its own, compat with no repairs left, `test-compat --final` 91 of 91); its headset look is done (`docs/headset-runs.md` part 81): every edit step passes on both copies, frame times alike, but the studio's editing tags come out garbled on r187 on both Quest 3s (a fix is being built, release v367 after gate 2). **Step 6, the shared rooms with one headset on each copy, is done** (part 82, 15 December): no finding, every step and sync point as on v363. v367 fixes the tags (a picture that grows after it reached the GPU, r187 keeps its first size). Step 9's reserve for r187's two known gaps is in v368: `MeshStandardMaterial` lit as r128 lit it (it was about 4 % darker), and r128's order of the eyes behind `COMPAT.eyeOrder` (off) for Dive's +0.7 ms, for the bench's probe `eyes` to judge. **Gate 2 is done** (`docs/headset-runs.md` part 83): frame times alike, no errors, pictures alike. v367 and v368 are measured on q3x and q3u (part 84, 16 December): the studio's tags are drawn right on r187 (gone, not smaller), the standard material is as bright as r128's (every moment within 0.1 %), the eye order `'object'` gives no saving that counts (dive -0.12 ms on q3x, -0.34 ms on q3u, both inside the spread; kept at `'eye'`, code off in compat), the session, foveation, GPU and script rows read as equal (H1 and H2 pass) and the hello stretch is a cadence difference (r187 better), and the programs still differ by r187's own keying (tutorial 3 against 0, listed). One row stays: dive's missed frames a second on q3x (+0.93 against +0.6; q3u +0.22), which nothing in compat holds; it goes to the owner as one multiple-choice question at the flip (flip and list it, recommended under 1 missed frame a second). **Step 8 is done** (16 December, every story whole on both copies on q3x and q3u, release v368): 26 of 28 stories pass on q3x and all 28 on q3u; cellstress and drawlab, over by the letter once, pass in an A B B A round on q3x (+0.75 and +0.2 missed frames a second); H1 passes; robots' pictures differ only where the live robots stand. The budget found r187 compiling shaders mid-story (endo 8, starter-protein 4, zoom 4, tutorial 3; r128 none) and starter-protein's chapter 3 with half the triangles on r187: a fix is being built for v369 (step 9). **v369 is released** (16 December): r187 builds every shader at load (its `opaque` key and a placeholder's geometry held in compat) and the story's camera keeps its own lens in a headset, as on r128 (starter-protein's crowd was coarser on r187 because r187 gave the camera the eye's projection). v369 measured on q3x and q3u (part 86): programs after an open at most r128's in every story, starter-protein's crowd as on r128, every frame-time row within the marks (dive +0.79 missed frames a second on q3x, listed as the owner chose). **The owner's answers** (16 December, about 10:30 UTC, multiple choice): dive, *Flip and list it*; the shaders, *Flip if frame time passes* (a story left with one to three mid-story shaders after the fix is listed, not held). **The flip is released as v370** (16 December): r187 the default on `dev`, r128 a developer-mode choice (`three-r128.min.js`) until step 11 on the owner's word; the whole smoke suite and its four red blocks fixed (r187's foveation at a session's start held in compat, two test fakes, the performance run's pin). Measured on q3x (part 87): every report on r187 with no switch, pictures as v365's, airports and tutorial whole within the marks, dive as listed; stage 1 is done but for step 11 (r128 removed, on the owner's word). Next: the owner's worn check of the flip, then step 11 only on the owner's word, after the owner has used `dev` on r187.

**Stage 2's list** (16 December, after the flip; stage 2 starts on the owner's word, each item with its own switch and A/B on q3x): r187's features in the owner's order of 14 December: the projection layer with Sharp text on top, `setFoveation` (compat now writes it only while presenting, so the story's own value holds), parallel shader linking, update ranges. Listed by the owner's choice *Flip and list it*: dive's extra missed frames on q3x on r187 (gate 2 +0.93 a second, v369's round +0.79, v370's look +0.41 ms in chapter 7; headset runs parts 83, 86 and 87), with r128's order of the eyes behind `COMPAT.eyeOrder` (off) as the first thing to try. Nothing else is listed: after v369 no story builds more shaders after its open on r187 than on r128.

**Step 1. The second copy, the compat file and the tools.** No release; it goes out with step 2.
- What: r187 as a second file (`three-r187.min.js`, made by `tools/three/vendor.mjs`). `three-compat.js`: on r128,
  r187's names over r128's calls; on r187, today's look and behaviour kept (colour management off, linear output, the
  light factor, one pass, the opaque chunk, the additive blend, r128's culling, see-through sort and rotation, links
  checked at compile, r187's depth sensing off, its projection layer hidden), and a list of temporary repairs for calls
  not yet moved. Tools: `tools/lib/three.mjs`, `test-compat.mjs`, `count.mjs` (draws, programs, GL errors), and
  `--three` on the checks that load the page.
- Proof: the identity proof on r128 (every story, panel and studio picture the same as before: 0 differences);
  `test-compat` on both copies; `test-own` recorded on r128 before any edit, then on both.
- Headset: none. Tokens: 1.95M said, 3.9M likely.

**Step 2. The switch in the shell.** Shell release **v364**.
- What: the per-device chooser before `three.min.js` (r187 only with developer mode on, never on the main site, back to
  r128 if r187 fails to load); a Debug tab row *three.js: r128 | r187*; the revision in every bench job, note and run
  log; the bench's `three` step, `bench.mjs three`, a stepwise `three-ab`, `--three` and `--pics`, three plans; the two
  session fixes r187 forces (`settle()`, occlusion's `rawEnd`).
- Proof: the identity proof (0 on r128); smoke blocks on both copies; collab rounds on both; relay, live and update
  tests.
- Headset (q3x and q3u at once, about 45 minutes): the look plans on each copy, a Sharp text devshot and an AR glow
  devshot on each, the owner's one probe of r187's own depth on q3x. Stop if a session fails, a frame freezes or
  `xrSettled` rises; r187 then stays off and step 3 goes on.
- Tokens: 2.5M said, 5.0M likely.

**Step 3. The shell and the shared engine on r187's names.** Shell release **v365**; every story rebuilt.
- What: the shell and `tools/engine/` call what both copies share; the engine's repairs leave compat. DataTextures made
  without data are safe on r187 (the GL error 1281 goes); lit sets keep r128's brightness; bodies and the tutorial's
  guide are drawn on r187.
- Proof: 0 on r128; on r187, before against after, only the intended differences; GL errors 0 on r187 in every story.
- Headset (both, about 30 minutes): the look plans on each copy; r128 unchanged against v364.
- Tokens: 2.4M said, 4.8M likely.

**Step 4. The stories' own code.** Package-only, in parallel with step 5.
- What: each story's own old calls moved (robots' map copy, lbi's morph flags, the rest); the stories that use the new
  calls need shell 365.
- Proof: 0 on r128 per story; the set harness on r187 for the stories without a standard frame.
- Headset: none of its own; gate 2 and step 8 play the changed stories whole on both copies.
- Tokens: 1.2M said, 2.4M likely.

**Step 5. The studio on both copies.** Shell release **v366**.
- What: r187's loaders, exporter, KTX2 and the edit arrows beside r128's, chosen by revision; the second UV set; no
  repairs left in compat (`test-compat --final`).
- Proof: the studio's identity proof on r128; its tests and smoke blocks on both copies; a model converted on each.
- Headset (both, about 45 minutes): studio editing, the data network and the studio's start on each copy, with a
  devshot. Never the owner's own scenes. If the studio cannot load a model on r187, Convert says to use r128; listed.
- Tokens: 2.9M said, 5.8M likely.

**Step 6. Shared rooms, mixed.** No release.
- What: `run together` and `run presenter` with both on r128, then q3x on r187 with q3u on r128, then the reverse; `run
  rooms` on r187 alone.
- Pass: the same steps and sync points as with both on r128; name signs and bodies alike in pictures.
- Headset: both, about 1 hour. Tokens: 0.45M said, 0.9M likely.

**Step 7. Gate 2: r128 against r187 as it is.** No release.
- What: airports, lbi, tutorial and the dive whole (ABBA on q3x, BAAB on q3u); drawlab's hidden balls, crowds, the
  network starter, hello and the studio's example as stretches; the AR look with glow devshots; budgets on q3x.
- Pass (on q3x): no new errors, GL errors 0, the session as before (H1); foveation the same (H2); no budget over, draws
  equal or fewer (H3); pictures alike, brightness within 5 % (H4); frame time within the marks, for example missed
  frames a second at most 0.5 more, or twice the spread when that is larger (H5). q3u is the witness.
- Headset: both, about 2 h 50 min, plus 30 minutes of budgets on q3x. Tokens: 1.1M said, 2.2M likely.

**Step 8. Every other story whole.** No release.
- What: the other 28 stories whole on each copy, both Quest 3s, in halves and in an order that cancels drift; budgets of
  every story on q3x.
- Pass: H1, H3, H4 as at gate 2; on q3x missed frames at most 1.0 a second more, GPU at most 5 points more, the weakest
  chapter's worst 5 s at most 1.5 ms more. A story that fails gets one more A/B.
- Headset: both, about 5.5 hours, plus 1.2 hours of budgets on q3x. The flip's full headless suite runs meanwhile.
- Tokens: 0.9M said, 1.8M likely.

**Step 9. One fix round.** A reserve, used only if steps 6 to 8 find something.
- What: one Opus builder given every finding; one A/B again for each changed story on both Quest 3s.
- A frame-time row no repair can hold waits alone; the owner gets one multiple-choice question for it (flip and list it,
  wait for a fix, or keep r128). Everything else goes on.
- Tokens: 1.0M said, 2.0M likely.

**Step 10. The flip.** Shell release **v367**.
- What: `three.min.js` becomes r187; r128 stays as `three-r128.min.js`, chosen per device in developer mode. The tools
  default to r187.
- Proof: the whole smoke suite and the collab main run on r187, the relay, live and update tests, `test-own` on both.
- Headset (both, about 50 minutes): no switch set gives r187; the short run after a release, the look plans, airports
  and the tutorial whole on q3x, one switch back to r128; each Quest 2 one look, noted. Then the owner's worn check on
  q3u (`docs/spec/worn.md` and about 15 minutes of stage-1 items).
- Tokens: 1.55M said, 3.1M likely.

**Step 11. r128 out.** Only on the owner's word, one release after the flip.
- What: r128's file, compat's r128 half and the revision branches removed; the miniatures moved to r187; a shell
  release.
- Tokens: 0.8M said, 1.6M likely (not counted below).

**In all:** about 16M tokens said and 32M likely through the flip (48M if the estimate runs three times low, as some
have); about 14 hours of q3x bench time, q3u alongside. Tonight reaches v364 and its first look, likely v365. The flip
is at the earliest the evening of 16 December.

**Not settled yet** (each is checked in its step): whether today's Quest Browser still hides r187's projection layer;
the additive blend over passthrough; the KTX2 transcoder with r187's loader; the 1281's cause on a real device; how far
a note snapshot's head moves on r187 (3 to 4 cm expected); the see-through order near the eye; Lambert shading in lit
stories; the miniatures' counts on r187; r187's own depth on the classic layer; the release numbers if another shell
release comes first.

### What stays out

- `WebGPURenderer`, TSL, node materials and multiview.
- three.js's depth sensing as our occlusion.
- Projection layers (stage B), unless the owner chooses them.
- Colour management on, or looks tuned beyond matching r128, unless the owner chooses it.
- ES modules or an import map in the app.
- Rewriting shaders to GLSL 3.
- Intermediate releases (r151, r160, r172): one plan proposed four stops on the way. That was about 35 to 50M likely, and it would have held engine work for a week or more, so it was not chosen.
- `BatchedMesh`, `compileAsync`, `setReferenceSpace` (rows after the flip).
- r188.
- Quest 2 tuning.

### The owner's decisions

Asked now (the dialog):
1. **How far before your next look.** Recommended: the headless trial only.
2. **Where the work goes.** Recommended: `dev`, r128 the default, every edit pixel-identical on r128 first.
3. **How the stories look.** Recommended: exactly as now.
4. **The headset session.** Recommended: today's layer path (stage A).

**The owner's answers** (14 December, multiple choice):
1. The trial, with more (typed): "187 trial and also think about which of our custom things are already in there, for
   example i think sharp text layers should already be in there, is r187 the newest?" r187 is the newest: npm's
   `latest` is 0.187.0 of 30 October 2026, nothing newer is published. The trial and an inventory of what r187 already has
   of ours run as `wf_7fc771ae-1af` (a trial runner and an inventory writer on Opus, a checker and a report writer on
   Sonnet; about 1.5M said, up to 2.5M likely).
2. **On `dev`** (the recommended answer).
3. **r187's own look**, not the recommended one: r187's colour pipeline and lighting, the lit stories retuned by eye. So
   the compat file's colour-management-off and lights ×π defaults go, and slice 4 becomes retuning instead of matching r128;
   the trial shows the looks with r187's defaults.
4. **Today's layer** (stage A, the recommended answer).

Asked later, each at its own point:
- At gate 1, whether to go on. **Answered** (14 December, about 18:00, multiple choice, after the trial and the inventory):
  "go on to gate 2 but what does that mean for the plan, go into detail before starting"; draw counts: **Keep one pass**
  (the recommended answer: `forceSinglePass` on see-through two-sided built-ins, drawn in one pass as on r128).
  Then, after the detail (multiple choice): slice 0 **Probes only** (the recommended answer: no every-story r128 baseline
  first; each A/B alternates r128 and r187 on the same release for its own baseline); on the A/B the owner typed:
  "in the long term i am planning to use the features that r187 provides instead of our r128 hacks, so we should actually
  compare r187 with the relevant features, get it?" So the A/B compares today's r128 with r187 using its own features
  where it has them (its projection layer, foveation, reference space, depth texture, update ranges, warm-up and so on),
  not r187 bent to behave like r128, and this reopens answer 4 above (today's layer, stage A). Start: "lets discuss this in
  full before we start": nothing is built until that discussion is had. Which of our workarounds r187 replaces, what
  adopting each takes and loses, and the A/B that answers it are being worked out read only (`wf_d5991bb7-7d9`).
- At gate 2, whether to go on to the session and the rest.
- At slice 5, the studio's add-ons rebuilt from r187 (lifting "never edit `tools/studio/vendor/`" this once).
- At the flip, when r128 goes (recommended: one release after, once you have used `dev` for a day).
- Before the flip (16 December, about 10:30 UTC, multiple choice): dive's +0.93 missed frames a second on q3x, **Flip and list it** (the recommended answer); r187's mid-story shaders if the fix leaves one to three in a story, **Flip if frame time passes** (the recommended answer).

The evidence: `/tmp/claude-0/s/752934113924/scratchpad/threejs/` (scratch, lost when the machine is reclaimed; workflow `wf_3f113a11-499`, 2.13M tokens). The estimate of 10 December it replaces is in git history (`docs/plan-2026-12-08.md` before 14 December).

## The modularity and code review (MR): read on 17 December 2026; groups A, B and C built and released (17 to 19 December), D and E noted for later

The owner, 17 December 2026: "review this for modularity, is the code clean, could it be better etc, discuss what we want
to reach first, start now, make sure git is current".

**How it was read.** Read only, at commit `fb3646e` on `dev`: eight areas (the shell page, `shared.js`, the engine and
the package tools, the story packages, the shell's modules and the extras, the studio, the relay, the tools and tests),
each with one Sonnet reader and one Sonnet checker who tried to refute every finding against the code
(`wf_cf55ba85-a02`, `wf_50e3616a-cae`: 16 agents, 1.77M tokens; 3 to 4M was said). 82 findings, each with the checker's
verdict, and 19 more that the checkers added. The print-out, an area a file: `docs/history/review-2026-12-17/<area>.md`
(Grep it; the ids below, such as shell-6, are its headings). Counts are as read that day; where the checker corrected
the reader, the checker's count is used here.

**The owner's answers** (multiple choice, 17 December, about 14:55 UTC):

- What the review aims for: all four, *Work on one part alone*, *Parts removed by their folder*, *Cheaper, safer
  sessions*, *Ready to hand over*.
- How far: *Ranked list, then you choose*. Nothing is built before the owner picks rows.
- The standing choices (no build step for the app, `index.html` and `shared.js` pasted from parts, built files in git):
  "if you think anything is not smart or future proof please discuss, long term this should be a place for story telling
  like the stories that we have with good modules to support that but also have the studio that gives a lot of freedom
  and options and spatial alignement etc. if anything can be done better we are free to discuss it".
- Risk to how the app behaves in a headset: "small risk is fine to iterate faster then we can still try to reach at
  least very similar output".

### What we want to reach (proposed from the owner's words; the owner confirms or corrects)

One platform with two front doors, the stories and the studio, on the same services.

- **The platform (the shell)**: the session and its quality, sound, loading and the cache, the settings, the headset
  menu, the shared rooms, and spatial alignment (the room's frame, the anchors, where this headset is). Each is a unit
  with a written surface; none names a story, and the studio only through a page's contract.
- **Stories**: packages on one framework. An author reads the package and `AUTHORING.md`, nothing else; the shell reads a
  story only through declared hooks, never through names inside its closure.
- **The studio**: a page on the same services, its records described once as data, its item kinds registered, so
  freedom there does not mean a new special case in the room code.
- **Extras and developer tools**: folders, removed by their folder alone.
- **The relay**: a file a family of endpoints. **Tools and tests**: one kit, one command that checks everything, and
  pure logic tested in Node in seconds.
- **How we know**: the traced changes go from dear to fair or cheap (today dear: a new headset setting, a new room key,
  a new item kind in the studio, a new built file, a change to how a package is fetched; fair: a new shell module, a
  new menu page, a new smoke block, a release; cheap: a new story from a starter, a new effect, a new shared drawing
  part), and each rule in `AGENTS.md` that only keeps copies alike goes when its copy goes (the readers named about a
  dozen: the file lists, the seats of the pretend headsets, the test pages' settings, the hooks and sound-effect lines
  kept identical, `FPS_FAKE`, a bare `--blocks`).

### What is good and stays the model

- The shell page's modules are real: each `HOST.<module>` is its own closure and calls go through `HOST`; no globals on
  `window`, no inline handlers.
- `HOST.mods` (one table, a fingerprint, a refusal of another release's file) and the extras' contract (a folder is the
  whole unit).
- `three-compat.js`: one file that runs on a page and in Node, with its own test. The same shape in the studio
  (`makeConverter`, `makePREF`, `makeImages`) and the relay (`makeTrackers`, `makeOsc`, `makeOverlay`).
- The engine's guards made from data, not from habit: `late.mjs` (the same `assemble` in Node and on the page),
  `kept-names.json`, `hooks.mjs` (a shrink-only list of what stories still replace), `uses.mjs`, the kits that run a
  part's own text in a test.
- The studio's one choke point for records (`norm`, `setRec`, Undo); the relay's generic key check (a new room key
  needs no server change); `tools/bench/` (a dispatcher and a file a command); `smoke-all.mjs` (a block a process).
- Almost no `TODO`, comments that say why.

### The ranked list

Sizes: S hours, M a day or two for one builder, L several days, XL a project of its own. Each L and XL row starts with
a design step, and its size is firm only after it. Ids in brackets are the print-out's.

**A. One source instead of lists and copies. Cheap, tools and tests only, nothing a headset can show.**

1. **One list of the app's files** (S to M; shell-6, modules-3, relay-4, engine-6). A shell module's file name is
   written in seven places (`sw.js` `SHELL`, the relay's `APP_FILES` and `SHELL_FILES`, `release.mjs`, `live.mjs`, the
   spec scan, `arch.mjs`, the page's `FILES`) and one test holds them together; `release.mjs` keeps a third copy of the
   module table; the fingerprint function exists at least six times outside the tests. One manifest the tools read and
   stamp, one `fingerprint.mjs`.
2. **One kit for the tests** (M; tools-1). The browser's launch is copied in 10 tools, the pretend headset in about 7
   places, and smoke's `XR_SEATS` and collab's `SPOTS` are two seat tables with different numbers; three rules in
   `AGENTS.md` exist to keep them alike. The launch kit first, one seat table second, one pretend headset last.
3. **One command that checks everything, and arguments that refuse** (S to M; tools-3, tools-6, engine-5). About 20
   tools carry a `--check`, two tools each run a different half, and the order is written only in the docs; the big
   tools ignore an unknown flag, and a flag without its value starts the whole suite (the rule about a bare
   `--blocks`). One table (`test-own.mjs` already holds half of one), one runner, declared flags.
4. **The smoke test as plain files with a runner, no pasted copy** (M; tools-4, tools-9). `tools/smoke.mjs` is a Node
   tool no site serves and is run a block a process; pasting it means 2.5 MB committed twice and blocks found by a
   regex over the file's own text. This takes back 16 December's pasting for the smoke test only: **the owner's call**.
5. **The shell's parts named and cut by module** (S; shell-9). Story loading sits in the part named for the sticks;
   part 06 is 1,521 lines holding some 25 things. A pure move: the pasted bytes stay the same, so no release.
6. **Small faults in waiting** (S each; rooms-7, rooms-6, relay-7, relay-5, stories-3). The room code reads whether the
   studio is busy by a string run inside the studio's closure (a rename there quietly lets a reload cut an upload): a
   hook instead. The extras' effect hook swallows an error with no log line. The relay's `log()` should scrub tokens
   itself rather than each caller; the relay has no handler for an uncaught error. `check.mjs` should warn when a new
   story shares state with no `COLLAB_V`.

**B. Declared contracts between the shell and what it carries. Small risk; one shell release each.**

7. **A declared hook instead of strings run inside a story** (M for the shell and the engine, L with the tests;
   shell-3, engine-8, modules-4, stories-7, tools-5). The shell reads a story's insides by evaluated strings at 11
   sites (one of them writes the story's state), the developer modules at 49, the stories' sweeps at 50, the tests at
   several hundred. A small read-only `info()` on every story and a named hook for the one that writes; `peek` stays
   for the console and the bench. The contract test, which checks these names in four stories today, checks all 32.
8. **`HOST` written down in three groups** (S to M; shell-4, rooms-10): what a story may use (52 names today), what is
   the shell's own, what is for tools and tests; the contract test refuses a story that uses a name outside its group.
   The same for `HOST.collab` (about 400 lines of forwards with the three audiences mixed).
9. **One table of settings** (L; shell-2). A headset setting is a string in about eight places (its getter and setter,
   its storage key, the menu rows, a second menu for camera mode and phone AR, the reset list, the Debug tab, the
   docs, the rule that keeps it out of `state()`). One definition (key, default, this device or the room, reset) that
   the menu, the reset and the Debug tab read. The menu is drawn on a canvas, so a worn check.
10. **One loader, and the developer tools out of every visitor's cache** (M; modules-2, modules-1, modules-7,
    shell-5). The flight, the bodies and the output page have three hand-written loaders beside `HOST.mods`; the bench,
    the performance run, the takes and the notebook (490 KB) are cached by every phone and headset, and the copy
    editor and developer mode (about 95 KB, not recounted) are in every page. Through `HOST.mods`, or as extras with a
    `dev` mark: **the owner's call which**.

**C. Real units inside the big closures. Larger; a design step first; small to medium risk in a headset.**

11. **`shared.js` as units with written surfaces, inside the same pasted file** (XL in all, L for the first two
    steps; rooms-1, rooms-3, rooms-4). 16,782 lines in one closure, 1,458 top-level names, one state object with 140
    fields used 2,184 times; more than half is not the room (the menu 1,795 lines, the room's frame and anchors 1,818,
    talk 1,216, camera mode 1,204, the notes' test list 1,045, subtitles and pointing 993, getting around and trackers
    968, phone AR 952, the set-up guide 741). First a measurement (which part reads whose names); then out come the
    ones that already talk through hook objects (talk, the trackers), then camera mode and phone AR, then alignment
    (the room's frame and anchors, the service both front doors need), the menu last, its pages as data (`drawPanel`
    is 753 lines with 51 comparisons of the page's name).
12. **The studio's records described once, then its kinds registered** (L and L; studio-2, studio-1, studio-3,
    studio-7). The record's shape is written by hand in `layoutOut`, `LAYOUT_LISTS`, `ITEM_KEY`, `roomState` and the
    prefab's tables; a field added to one and not another loads and is lost on Save (the checker rates this high).
    A description a kind, from which those derive, proved by reading and writing the example layouts byte for byte.
    Then a registry of kinds (651 tests of a kind's letter; the link card's kind is in 11 files); at once and cheap,
    the build's guard against a name declared twice widened to all 2,302 top-level names.
13. **The studio as a page with a contract, not special cases in the room code** (L; studio-6): about 120 mentions in
    `shared.js`, 35 in the relay. With row 11.
14. **The relay by family** (L; relay-1, relay-3, relay-6): the handlers (the bench's is 280 lines) move into their
    helper files in the shape three helpers already have; a table of routes answers 404, 405, the password and the
    body limit once. The relay's own test judges it; no headset.
15. **`collab.mjs` as rounds with a runner** (L after row 2; tools-2, rated high by the checker for reading and merge
    cost): 14,242 lines in one scope, 44 flag constants, four places to edit for a new round.
16. **`HOST.xr` by concern** (L; shell-1): about 1,300 lines holding the session's ladders, the look, the refresh
    rate, automatic quality, the sticks and sharp text. Frame pacing, so a run on q3x.

**D. The stories on one way of building. XL, a story at a time; the ear and a headset judge.**

17. **The older stories onto the standard story** (XL; stories-1, stories-2, engine-1). 8 of the 32 packages keep
    their chapters and words as data (airports, hello, the six starters); 24 keep chapters, panel text and the voice's
    words inside one function of 200 to 540 lines, and 26 carry their own panel and app files, held alike by
    comparing tools. **The owner's call**: move each when it is next touched, move them now in a chosen order, or
    freeze the older ones by word.
18. **Sets that three or more stories take become engine parts** (L; stories-5): lbi's body, micro's organs, ppicell's
    cell and balls; the two copies kept by hand become real takes.
19. **Big data out of the code files** (L; stories-4): zoom's `main.js` is 2.1 MB because it pastes 1.5 MB of
    ppicell's data, so a change to that data makes devices fetch zoom again; the committed `main.js` files weigh
    16.6 MB. Data as the package's own files, fetched at the load step; the load time measured on q3x.

**E. Legacy out. On the owner's word for r128 (plan row TJ, step 11).**

20. **r128's removal done whole** (M; shell-10, studio-5, tools-9): the chooser in the page, `three-r128.min.js`,
    `three-r187.min.js` (byte for byte `three.min.js`), compat's r128 half, the studio's r128 twins (303 KB in every
    cache) and its 34 `R187` branches, the empty `STORY_LIST`.
21. **History out of the comments** (M, low; shell-5, rooms-5, relay-8): about a third of the page's script bytes are
    comments (not recounted), with 183 version tags and owner's words that `docs/history.md` already holds. Keep the
    why, move the when. Last, since it changes every built byte and nothing else.

Also noted, small: 12 stories have no test of their own (stories-8); `sweep.mjs` is copied into 16 packages
(stories-6); the central build tools `release.mjs` and `paste.mjs` have no test (tools-7).

### The standing choices, discussed

- **No build step at run time, no framework, a folder copied to a host: keep.** No finding traces to it, and it is the
  reason the app will still open in ten years.
- **Pasted parts: keep for `index.html` and `shared.js`, and see them for what they are, a filing system.** A boundary
  comes from a closure with a written surface, and several of those fit inside one pasted file. Native ES modules would
  not do that work for us: untangling the shared state is the cost either way, and the stories' assembly by name needs
  one closure. For the smoke test the pasting buys nothing (row 4).
- **Built files in git: keep for what the sites serve** (a build on the host would be a new moving part). Lower the
  weight instead: data out of code (row 19), r128's twins out (row 20), the smoke test's copy out (row 4).
- **The engine's pasting by name: keep.** It is a home-made module system, but a guarded one. Its weak side is that the
  shell, the developer modules and the tests read a story by strings (row 7).
- **Not future-proof as they stand**: two generations of stories side by side, so every rule has to hold twice (row
  17); the studio's records implied by code in hand-kept lists, in the half where growth is wanted (row 12); the studio
  and alignment living inside the room's closure (rows 11 and 13); a setting spread over eight places (row 9).

### What the review found right as it is (no row)

- The empty `MIGRATE` in `shared.js` is a seam that is reached, not dead code: it stays.
- The relay keeps no second table of room keys.
- The 16 stories without `COLLAB_V` (soil has none either; counted when row 6 was built) are at version 0 by design since v371 (the room compares the versions itself); no
  bump for all of them, only the warning in row 6.
- `engine.js` as one shell file (a part's change is a shell release) is the price of putting stories together when
  they open; the kept names only ever grow on purpose.
- `HOST.audio.fx()` and the one-line helpers copied between modules (`clamp`) are fine as they are.
- The names the shell reads by `.peek(` are checked by `tools/spec/contract.mjs`, in four stories: the read of
  17 December called them unchecked.

### The owner's choices (17 December 2026, about 15:20 UTC, multiple choice)

- **Groups A and B go into the plan now** (rows 1 to 10). **C and D are noted down**: "note c and d down for now, we
  might do them later". Group E waits on the owner's word for r128, as before.
- **The smoke test without its pasted copy** (row 4): *Yes, plain files*. `index.html` and `shared.js` stay pasted.
- **The older stories** (row 17): "if its costly to have two sets of rules we can rethink that but i would rather not
  move all stories for every step but only move airports for example and then move the others once we have something
  stable to move to". So a change to the framework is tried on airports (and the starters, which already stand on
  it); the other stories move once, when there is something stable to move to, and none is moved for each step.
- **The studio** (row 12): *Yes: records and kinds*, both steps, when group C is taken up.

**How A and B are built**: in the house way (an Opus builder in a worktree of its own, a Sonnet review, an Opus fix
round given every finding; the main conversation merges and releases), on two tracks that touch different files. The
tools and tests: row 4 (branch `smoke-files`), then row 2, then row 3. The shell: row 5 (`shell-parts`, the pasted
bytes unchanged) and row 6 (`small-faults`, one shell release), then row 1, then B's rows 7 to 10, each of B's with a
design step first. Said before the start: about 4M tokens for the first three, 16 to 18M for A and B together.

**Two more answers** (17 December, about 15:29 UTC, multiple choice):

- **How far this run goes**: *All of A, then B as plans*. Rows 1 to 6 are built, merged and released on `dev` (about
  8 to 9M tokens said); B's four rows (7 to 10) are designed and brought to the owner as plans before any of B is built.
- **Row 10, the developer tools**: *Folders, the bench last*. The notebook, the takes and the performance run become
  folders with a developer mark, fetched when developer mode first needs them and removed by their folder alone; the
  bench moves last, once a run on q3x shows the same numbers.

The first three builds run as `wf_1c6deb98-521` (rows 4, 5 and 6).

### Built so far

- **Row 4, the smoke test as plain files** (branch `smoke-files`): `tools/smoke.mjs` is a 103-line runner; the blocks are ES modules in `tools/smoke/` (`head.mjs`, `fakes.mjs`, the `NN-words.mjs` files; parts 04 and 05 joined, since the studio block ran across both), converted by a script with the TypeScript parser, block bodies unchanged. `--list` (573 lines) and `--blocks` (99 ids) give the same output line for line; each block's longer timeout is declared with the block and `smoke-all.mjs` reads it (its `LONG` map is gone). Both tools refuse an unknown flag or a flag without its value with exit 2, so `smoke-all.mjs --blocks` with nothing after it no longer starts the suite. `tools/perf.mjs` and `tools/bench/test.mjs` import `FPS_FAKE`, `OCCL_FAKE` and the seats from `tools/smoke/fakes.mjs`; `tools/paste.mjs` pastes only `shared.js` and `index.html`. Proof: three blocks before and after (panel back, eye lock, switch while loading) and `node tools/test-own.mjs` (59 of 59); the whole suite was not run. The review had two low findings; the fix round also found that the new runner cut `--list` short at 64 kB into a pipe (314 lines of 573) and fixed it, and a step whose name `--list` cannot read now says so when it runs. Left open: the guard hook's reason text for a bare `--blocks` (`.claude/hooks/guard.mjs`, about line 392) is untrue now; the owner rewords it or narrows the rule.
- **Row 5, the shell's parts named and cut by module** (branch `shell-parts`): the ten parts of `index.html` are 26, cut where one `HOST.<module>` ends and the next begins. `index.html` is byte for byte the same (cksum 3604953459 571921 before and after), so it had no release of its own; `tools/shell/index/README.md` lists the parts and maps every old part's lines to its new part. The review found nothing.
- **Row 6, the small faults** (branch `small-faults`): the studio's returned object has `busy()` (uploading, converting, saving, recording) and the room code calls it instead of a string run inside the studio; a throw in an extra's hook or in the room's calls into the extras goes once for each key and hook (at most 64) into the room's log as `extra hook failed`; the relay's `log()` scrubs every line itself and an uncaught exception ends the relay with exit 1 (its test: 1,946 checks, two new); `tools/packages/check.mjs` refuses a story that shares state without `COLLAB_V`, except a shrink-only list `STATE_V0` of the stories at version 0. That list has 16 stories, not the 15 the review counted: soil has none either. Four review findings (one medium), all handled. Untested: the wait for a busy studio and the extras' log line need two devices in a room; nothing was tried on a headset. The relay's container takes the change at its next deploy.
- **The merges and the release.** `shell-parts` and `smoke-files` were merged first; in merging `small-faults` the old part `06-packages-and-loading.js` (cut by row 5, edited by row 6) was kept deleted and `node tools/paste.mjs` took the merged edit of `index.html` into the new part `11-modules-extras-and-miniatures.js`; the contents table of `docs/agents/shell.md` was settled by `toc.mjs`. Release **networks-v374** (`FORMAT` networks-80 unchanged, shell 374), commit `0d25e1e`, pushed to `dev` on 17 December at 15:53 UTC: rows 4, 5 and 6. The release, paste, studio build, scan, toc, rules, now and arch checks are green; `node tools/spec/contract.mjs` kept everything (7.3 s). No measuring job of ours, since nothing in it changes a frame or how anything looks. The logbook has the day's three posts (the review and the owner's choices, group B's plans, v374), sent at about 15:57 UTC.
- **Cost.** `wf_1c6deb98-521`: 8 agents (three Opus builders, three Sonnet reviews, two Opus fix rounds), 1.21M tokens against about 4M said.
- **Row 2, one kit for the tests** (branch `test-kit`, built in `wf_39819b70-125`): `tools/lib/browser.mjs` holds the Playwright import, the launch arguments by named profile and the test pages' settings; ten tools use it (audio, collab, live, narration, pace, perf, room-test, sfx-cues, the smoke test, update) and the smoke test's two own browsers. `tools/lib/seats.mjs` holds the seat rule and both tables (the smoke test's `XR_SEATS` in degrees, collab's `SPOTS` in radians, no number changed); the shared pretend headsets moved byte for byte to `tools/lib/fakexr.mjs`. Proof: every tool's launch and settings were shown unchanged by a recorded trace before and after. Found: the rule that every test page sets the same six settings was not true; several tools leave some unset (the table is in `docs/agents/testing.md`, "The test kit"), and each gap is now written as `null` at its call. Left for later: one seat table, the settings that drifted between tools made the same, about 35 other tools that still launch Chromium themselves, `XR_LYING` in `tools/bench/test.mjs` (it repeats the seat's pose helpers), and the split of `collab.mjs` (group C).
- **Row 3, one command that checks everything, and arguments that refuse** (branch `check-all`): `node tools/checks.mjs` runs every cheap check in order (27 checks, about 30 s; `--all` adds the 7 that need a browser or take long, `--list`, or a name for one) over one table, `tools/lib/manifest.mjs` (36 rows; `test-own.mjs`'s own lists moved into it). The "Built files" table of `docs/agents/releases.md` is printed from it (`--write-doc`) and a check holds the two together. `tools/lib/args.mjs` gives `collab.mjs`, `release.mjs`, `paste.mjs`, `engine/all.mjs`, `test-own.mjs` and `perf.mjs` declared flags that refuse an unknown flag or a missing value with exit 2. New tests: `tools/test-paste.mjs` (34 checks), `test-checks.mjs`, `test-args.mjs`; `node tools/test-own.mjs`: 62 passed. Left for later: `release.mjs` as functions with a test of its own (it does its work at import), and the smoke test's two tools on `args.mjs` (they refuse with their own code). The builder ran `git stash list` once (it only reads; the briefs forbid any `git stash`) and said so itself.
- **Row 1, one list of the app's files and one fingerprint** (branch `app-files`): `tools/app-files.mjs` is the one list a person edits (FILES, MODULES, DIRS). `node tools/release.mjs` stamps `sw.js`'s `SHELL`, the page's module table (`FILES`, `MODS_FP`) and the relay's `APP_FILES`, `APP_DIRS` and `SHELL_FILES` from it (the relay's image holds no `tools/` folder, so its lists are stamped text); `--check` is red when one is out of step, when a named file is missing, or when a fingerprint copy differs. `tools/lib/fingerprint.mjs` is the one fingerprint for the Node tools, and the three copies that must stay text (the page, `sw.js`, the relay) are held to it on four sample texts. A dry run of adding a module found a fault in the release tool (the shell's id was taken before the page's table was stamped, so `--check` went red after any release that adds a module): fixed. Left for the loaders' row (row 10): a module that is handed a link still needs its own line in the page's `linked()`; a one-line comment above each stamped text in `sw.js` and the page (they would change bytes, so they go with a release).
- **The merge of rows 2, 3 and 1** (branch `group-a-merge`, `wf_6fa00e49-48b`: one Opus integrator, one Sonnet review that found nothing; 0.25M tokens), merged into `dev` as `ba51dbc` and pushed at 16:57 UTC. Order: check-all first, then test-kit (conflicts in `collab.mjs`, `perf.mjs` and a generated contents table), then app-files (conflicts in six files); two repairs: the generators' table carries the release's stamped lists, and one sentence of `AGENTS.md` was shortened because `AGENTS.md` and `CLAUDE.md` together came over the 46 KB at which `node tools/docs/rules.mjs` warns (now 47,063 bytes, 41 under the mark: the next rule line needs something moved to `docs/agents/` first). No release: `sw.js` and `index.html` are byte for byte as in v374 (cksum 3568855077 25853 and 421692588 572589), so `dev` stays at v374; `relay/server.mjs` changed (its lists are stamped text, the same names as before), so the test place's relay takes it at its next deploy. Proofs on the merged tree: `node tools/checks.mjs` 27 of 27; the contract test all kept; `collab.mjs --hands` 14 ok; `live.mjs` 25 ok; the smoke blocks developer mode (10 steps), engine and eye lock; the relay's test 1,946 checks; `test-own.mjs` 62 passed. Not run: `tools/bench/test.mjs`, the whole smoke test, the whole of `collab.mjs`. Nothing was tried on a headset: no app file changed.
- **Group A is done.** Cost: `wf_1c6deb98-521` 1.21M, `wf_39819b70-125` 1.52M (9 agents: three Opus builders, three Sonnet reviews, three Opus fix rounds), `wf_6fa00e49-48b` 0.25M tokens: 2.98M in all against the 8 to 9M said. The whole day's agents so far, with the review (1.77M), group B's plans (1.38M) and the docs agents (about 0.3M): about 6.4M.
- **Row 7, the declared hook, its first release** (branch `story-hook`, built in `wf_bcbaf0e9-c66`; the plan's steps 1 to 4): the object a story returns carries `info` (`v: 1`; `chapters`, `end`, `chapterEnds`, `camera`, `building`, `inXR`, `stories`, `inStory`, all functions made once) and `openStories(inStory)`, inline in the engine's storyReturn part (`tools/engine/e7_app.js`), so the 20 programs that take the part have them (`node tools/engine/reach.mjs --since`). The shell gives a story object without `info` the same members read through its peek, `v: 0` (`legacyInfo`, called once where a story is made): the twelve older stories with their own returned object and the studio. Every reader in the shell moved onto them: automatic quality (`chapters()`, and `building()` once a frame), the loading card's fade (`camera()`), `HOST.place` and `HOST.putPlace` (`inXR()`, `stories()`, `inStory()`, `openStories`), focus mode (`chapters()`, `end()`), live updates (`stories()`, `chapterEnds()`, `camera()`) and the Stories screen's `storyBusy` in `home.js`. One `.peek(` is left in `tools/shell/index/`, inside the stop-gap; the notebook, the takes, the performance run and the bench still peek, as planned. No file under `packages/` changed. Checks: `tools/packages/check.mjs` asks every engine story for `info` and `openStories` (`INFO_TODO`, the twelve, shrink-only) and for the names the hook reads (`CH`, `T_END`, `narrT`, `GL`, `XR`; not `PRIME`, against the plan: it is read with `typeof` and 18 stories have none); the contract's factory lists both; the smoke `engine` block has a step for both paths (airports `v: 1`, ppicell `v: 0`; `building()` forced and put back; `PRIME`'s queue on endo and drawlab). Proof: pictures before and after 0.00 % on airports, hello and ppicell, desk and phone (`tools/engine/same.mjs --fixed`); the headset code's 35,886 values the same (`xrsame.mjs`); smoke engine, home, auto quality, away idle and developer mode ok; `live.mjs` all good; `test-own.mjs` 62 passed; the contract all kept. The review (four low findings): `building()` counts `GL.jobPend` only when it is `true` on both paths, as automatic quality's old read did; the stop-gap keeps `GL` only once it is made; the smoke step asks `PRIME`'s queue too. Not seen on a desktop: `building()` true while a set really builds (a fast machine builds within its load steps), so the q3x runs are the proof. The rule is in `AGENTS.md` ("The shell reads a story only through `HOST.cur.info` and its named hooks"), paid for by three details moved to their detail files; `docs/agents/shell.md` has the new section "What the shell reads of a story".
- **Release networks-v375** (`FORMAT` networks-80 unchanged, shell 375 `4ff72a0806502980`, commit `ee430a4`), pushed to `dev` on 17 December at 18:45 UTC, after the baseline runs on q3x had ended: row 7's first release. `node tools/checks.mjs`: 25 ok, the docs' step-line warning settled by `now.mjs`, and `syntax` red on `tools/engine/e7_app.js` (an engine parts file never parses alone; the check, not the file: repaired with row 8). The contract all kept (6.8 s), `host.json` rewritten for the new release (its `about` line and two list orders).
- **The baselines on q3x at v374** (taken while the two builds ran, for every release of group B to be judged against): the airports and ppicell stories played whole twice each (airports 8.39 and 8.38 ms a frame, 0.78 and 0.63 missed a second; ppicell 8.41 and 8.41 ms, 1.18 and 1.17 missed a second) and the developer plan (`bench.mjs run dev`, three jobs a run) twice, its 67 measured rows at 8.393 and 8.399 ms on average; two runs of the same kind differ by 0.01 ms in the mean and at most 0.15 missed frames a second. Headset runs part 91 (commit `ebecc38`).
- **Row 10's first step, the one loader** (branch `one-loader`, built in `wf_bcbaf0e9-c66`): `flight.js`, `ik.js` (`makes: 'makeIK'`), `bodies.js` (`after: ['ik']`) and `output.js` are entries of `MODULES` in `tools/app-files.mjs`; the release stamps them into the page's module code as `FILES`, a new table `HOW` (each module's `after`, `makes` and `link`) and `MODS_FP`. `HOST.mods.load` loads a module's `after` entries first and fetches every module from the app's one root (`HOST.appRoot()`, with `HOST.appGen`; `shared.js` reads the same two instead of its own copy of the test). The three hand-written loaders are gone (the page's flight loader, the bodies' in `shared.js`'s station icons part, the output page's in its phone-AR part); `HOST.flightLoad` stays as a one-line alias, so the built studio needed no rebuild; `linked()` reads the stamped table; a comment above each stamped text says it is stamped and never edited by hand. A behaviour change, kept and written down: a failed fetch of one of the three is asked for again after the loader's 30 s, not at the next call. Proof: the collab output round first opens a page under `s/5/` and sees `output.js` fetched once from the root with its fingerprint; a new last step of the smoke bodies block sees `ik.js` then `bodies.js` once each from the root and a `bodies.js` of another release refused; smoke bodies, goggles, headset, start page headset and developer mode ok; `node tools/studio/test-ik.mjs` 79 checks; the relay's test 1,946 passed (one run showed 1 failure not seen again); `test-own.mjs` 62 passed; the contract all kept. The review (six low findings): the retry timing and the modules setting `HOST.quiet` themselves are said in the comment and in `shell.md`; the cheap checks' `syntax` check reads a changed part of `shared.js` as the pasted file. Left: live updates' own copy of the root test (it goes with row 10's second step); the spaceships smoke block not run (its allowance is over 900 s). Untested until worn: the goggles' flight, people's bodies in a room, the output page on real MIDI or OSC hardware, these files offline.
- **Release networks-v376** (`FORMAT` networks-80 unchanged, shell 376 `c19046bf64a6f8c7`, commit `d67c5d8`), cut on `dev` on 17 December at 18:48 UTC, held back until v375's runs on q3x had ended, and pushed at 19:41 UTC. The spaceships smoke block, which the builder could not run, passes on it (14 checks, 25 s). The merge: `dev` was first merged into `one-loader` in its own worktree (five conflicts, all generated or stamped: the module table's fingerprints, `index.html`, `architecture.html` and two contents tables; settled by `paste.mjs --from-parts`, `toc.mjs` and `arch.mjs`), then the branch into `dev` with none. `node tools/checks.mjs` 27 of 27; the contract all kept (8.6 s).
- **v375 measured on q3x** (headset runs part 92, commit `054e04b`; jobs `20261217-185034-cczh`, `185727-7aas`, `190241-vwgg`, `192217-aqwn`): the airports and ppicell stories played whole twice each, against part 91. Airports 8.38 and 8.38 ms a frame (v374: 8.39, 8.38), 0.59 and 0.59 missed a second (0.78, 0.63), GPU 76 %; ppicell 8.40 and 8.40 ms (8.41, 8.41), 0.97 and 1.02 missed a second (1.18, 1.17), GPU 70 %; script time per chapter within 0.07 ms, the building first chapters no slower. One worse figure: ppicell's longest frame, 61 and 56 ms against 50 and 50 (run 1 had six of its twelve frames over 25 ms in chapter 1, run 2 none; the totals 12 and 6 as at v374): read as the noise of a building chapter, which two runs cannot prove. Not shown: the whole-story jobs borrow automatic quality off, so automatic quality's steps were not compared, and `building()` answering true by itself on a real headset is still unseen: a read-only script job for it goes with v376's measurement.
- **The usage limit** cut every agent at about 19:05 to 19:15 UTC on 17 December (reset 19:20): the second wave's three builders and the agent measuring v375. All had committed and kept notes; the same workflows and the same agent were resumed at 19:23 UTC (0.92M tokens of the builders' first try are spent twice only where a builder rereads).
- **v376 measured on q3x** (headset runs part 93, commit `72b97e2`). The headset's own short run after v376 against the one after v375 (24 measured steps): the means 8.355 and 8.360 ms on average, the 95th percentile 9.115 and 9.155, no step beyond the largest spread of part 91; the studio's scene step is the largest move (95th percentile 10.57 against 9.88 ms, missed frames 15 against 10) and is looked at again at v377. The loader on the headset (a script job, the studio in an AR session): `flight` and `out` resolved in about 140 ms and `HOST.flight` and `HOST.out` exist afterwards; `bodies` and `ik` were loaded already; all four files answer at the app's root with `?v=` and this release's fingerprint from the service worker's cache (a replay by the script: the page's resource timing buffer was full at 250 entries, so the loader's own requests left no entry). `info.building()` sampled every XR frame for 25 s of a fresh open, beside the old read through peek: airports (`v` 1) 2,213 frames, ppicell (`v` 0) 2,095 frames, never true and never disagreeing: a fresh open builds its sets in its load steps, which `building()` does not cover, so its true case is still unseen on a headset; v377's measurement seeks through chapters to bring it about. The whole airports story with automatic quality left on (`--with asis`): 11.25 ms a frame, the headset's own 90 Hz, no step down; the whole-story result carries no automatic-quality lines (the performance run's log has them). Untested: the goggles' flight flown, people's bodies in a room, the output page open.
- **Row 8, `HOST` written down in groups** (branch `host-groups`, `wf_20ee0b30-9dd`: an Opus builder cut by the usage limit and a second one that finished, a Sonnet review with two low findings, an Opus fix round; 0.77M tokens in all), merged into `dev` on 17 December at 19:50 UTC; tools and docs only, no release (`index.html`, `shared.js`, `sw.js`, `engine.js`, `home.js`, `packages/`, `host.json` and `page.json` unchanged). All four steps of its plan: `tools/spec/surface.json` puts every `HOST` name and every `HOST.collab` member in one of three groups (story, shell, tools), seeded from v376 and edited by hand (`contract.mjs --write` never touches it); the contract has a static check `groups` (no page); `tools/packages/check.mjs` refuses a package whose own `src/` uses a name outside the story group or an `only` name not listed for its key, with the line; `tools/spec/surface.mjs` writes the story group's table into `tools/packages/SPEC.md` and the collab table into `docs/agents/shared-rooms.md` between marks (`--check`); `groups` and `surface` joined `node tools/checks.mjs` (29 checks now). Counts: 108 `HOST` names in use (43 story, 53 shell, 12 tools) and 5 set but called nowhere (`count`, `loadLate`, `loadSrc`, `lowpolyUrl`, `next`); 7 `only` lists (`bodies` tutorial; `curKey` flock, pass; `flight`, `flightLoad`, `occlusion` the studio; `globe` airports; `notes` drawlab); 2 names split by their second name (`bench`: `ab`, `hold`, `on` story, the rest tools); 253 `HOST.collab` members grouped, 42 with no caller found, listed as unused and not refused. The fix round went one step past the review: a story's code or an engine part that reaches `HOST` in a form the scan cannot read is refused (`const H = HOST`, destructuring, `HOST` passed as a value, `HOST?.`, `HOST[name]`, `window.HOST`); none is used today. With the row came the repair of the cheap checks' `syntax` check: a changed engine part is parsed as every story the engine puts together (each `main.js` assembled with the parts as they now are), a story's own engine file as its story, a studio part as `stories/studio.js`. Found by the second builder: the pass build's git-ignored copy of airports' sources (`packages/pass/src/gen/`) turned the check red once a build had run; skipped now. Proof: `tools/spec/test-contract.mjs` 87 of 87 (the refusal fixtures), the contract all kept, `check.mjs` on every package, `test-check.mjs` 113 of 113, `test-checks.mjs` 33 of 33, `test-own.mjs` 62 passed (one timing check of `test-draw.mjs` red under load, green alone), `node tools/checks.mjs` 29 of 29 on the merged tree. `AGENTS.md` has the rule (a story's own code and the engine's parts use only the story group; a new name is placed in a group when first used); to pay for it the framework line lost its list of part names, which are in `tools/engine/SPEC.md` and `docs/agents/stories.md`; `AGENTS.md` and `CLAUDE.md` are 135 bytes under the mark. At the merges of the next two branches the list takes their names: `settings` (shell) and the collab members `defaults` and `defaultsSkip` (tools); `HOST.extras` split so that `tool` and `fps` are the shell's.
- **Row 10's second step, the extras' slot learns developer tools** (branch `dev-tools-slot`, `wf_73903909-f88`; the builder cut by the usage limit, its successor finishing from its commit and notes; a Sonnet review with five findings, one medium; an Opus fix round): `extra.json` gains `dev`, `global` (the `HOST` member the file sets) and `link`; the scan accepts them and refuses, for a developer tool, `controls`, `menu`, `room`, `load: 'xr'`, a missing `needs` or `global`, a `needs` below 377 (`DEV_SINCE`, the first shell that knows `dev`: an older shell would load one as a game), a `global` the shell sets itself and two extras with one global. In the slot a developer tool is found by its global; `each`, `frame`, `xr`, the menu rows, the Debug lines, presence and the effect hooks skip it; `link` hands it `HOST.shellLink` or `HOST.notesLink`; new `tool(name)` and `fps()`; `HOST.mods.load(name)` asks the slot for a name not in its own table, so `HOST.mods.load('<name>')` and `HOST.<name>` stay the one seam when a tool moves. Every extra and the index come from `HOST.appRoot()` (the addresses `sw.js` already caches them under); live updates' own root test is the shell's now. `sw.js`'s `takeMains` skips developer tools; one fetched is kept by its fingerprint. `bench.js`'s signature of a release carries the extras' fingerprints (two lines; no measuring code), so a change inside an extra's folder posts the short run as a new shell does. The studio's goggles list skips developer tools (the studio rebuilt). No tool moved. A new smoke block `developer tools` makes copies of the app with a throwaway tool: listed, never fetched at a headset session, no menu row or control, loaded once by name from the root with its fingerprint, linked, from the cache offline (the step goes red on a mutated `sw.js`), and a tool that needs a newer shell refused. Fixes: a refused tool gives the member `HOST` already has and never fetches over it; the `needs` floor; the block's copies in one temporary folder named in its log. Proof: the scan's refusals in `test-check.mjs` (124 checks), `check.mjs` on every package, smoke developer tools 7, developer mode 10, goggles 3, headset 1 and (on v377, the main conversation) spaceships 14; `live.mjs` 25; the contract all kept; `tools/bench/test.mjs` 110 ok with the whole-airports part passing alone and the ghost check red on `dev` too; `test-own.mjs` 62. Not proven: a page under `s/<n>/` fetching an extra from the root (reasoned from `sw.js` and the relay's routes).
- **Release networks-v377** (`FORMAT` networks-80 unchanged, shell 377 `727a4e411a78d2c2`, commit `54a762e`), cut on `dev` on 17 December at 19:57 UTC, held back until v376's runs on q3x had ended, and pushed at 20:04 UTC: row 10's second step. Before the merge `dev` was merged into the branch in its worktree (two contents tables settled by `toc.mjs`) and the written list took the slot's two members: `HOST.extras` is split so that `tool` and `fps` are the shell's. `node tools/checks.mjs` 29 of 29; the contract all kept (8.1 s).
- **Row 9, one table of the headset settings** (branch `settings-table`, `wf_73903909-f88`; the builder cut by the usage limit, its successor finishing; a Sonnet review with seven findings, four medium; an Opus fix round): `HOST.settings` is a store in the shell's sound module, before `HOST.audio` (`def`, `load`, `save`, `raw`, `put`, `get`, `set`, `byDefault`, `has`, `list`); 47 true settings are each declared once beside their owner with their storage key, default, kind, scope, reset row and link word; keys and stored words unchanged; values stay in the owners' memory and every getter and setter name stays; the four storage helpers are thin aliases (literal storage keys in the shell 90 before, 16 after; "storage blocked" catches 73 before, 26 after). **The room's reset reaches every true setting but anchors and the copy of three.js** (the owner's answer): 20 rows reset 45 defs, 2 are skipped by name, and it reaches every other device in the room (pages, phones and the preview camera too, never the output page and never the device that pressed). Newly reset: the page's sound (off until turned on), the sound engine (automatic), All rings shown (off), focus mode (the device's own default), the preview camera's speed, keys, mouse, labels and cards; developer mode goes off on pages too. The reset's words in the app, `README.txt` and the detail files say so. A Node test written first from the old code's words (`tools/shell/test-settings.mjs`, 1,264 checks: every def against the old getters and setters on a storage seeded with every word ever written, blocked storage, the reset rows); a smoke step (every def in one reset row or skipped; each def moved off its default leaves airports' and the studio's `collab.state()` as it was; the reset brings all back but the two); the collab reset round rewritten. Proof: smoke headset settings 13, developer mode 10, bench 1, bodies, auto quality, sharp text, stick moving, occlusion, phone ar and focus mode ok; collab reset and narration rounds ok; `test-own.mjs` 62. Not run: smoke frame rate (allowance over 900 s). Merged with `dev` at v377 in its worktree: the contract's scan reads a def's `store:` key (without it the contract named 51 storage keys as gone), the test is one of the cheap checks (30 now), and the written list has `settings` (shell) and the collab members `defaults` and `defaultsSkip` (tools). Released as v378; a script job for q3x is written (`HOST.settings.list()` beside the old getters and the table's own reading of each stored word; a set and put-back of hz, fps and automatic quality).
- **v377 measured on q3x** (headset runs part 94, commit `acc7bd5`). **`info.building()` seen true on the real headset**, the point left open since v375: a script job jumps a story's clock to each chapter's start (`A.seek(t)`, as the bench seeks) and reads once per XR frame for 30 s, `info.building()` beside the old read through peek: endo (`v` 1) 298 true frames, micro (`v` 1) 728, ovary (`v` 1) 450, drawlab (`v` 0, the stop-gap) 105, cdk5 none in 12 jumps; 1,581 true frames of 13,358, no disagreement, no error; true 14 to 34 ms after a jump for 0.5 to 2.5 s, none on a second jump to a built chapter. The short run after v377 against v376's (24 steps): the means 8.351 against 8.360 ms, the 95th percentile 9.082 against 9.155, missed frames 36 against 57; one step beyond the spread, airports, faster by 0.12 ms; cdk5's 95th percentile +0.31 ms with 4 missed frames against 0 (inside the spread, looked at again at v378); the studio's scene step as at v376 (95th percentile 10.41 against 10.57; v375 9.88). The extras, read only: the ships listed, loaded from the app's root out of the cache (`extras/index.json`, `ships.js?v=`, `sounds.js?v=`), holding `stick2` and `a`, not flying; `fps()` is an object of fingerprints by key; `tool()` and `HOST.mods.load()` of an unknown name give null and throw nothing. The short run was posted by the headset itself, once, 22 s after the page was back. **Odd: the headset did not come to v377 by itself.** Its page stopped asking about a minute after the push (the relay was restarting then: the logbook upload of 20:05 got a 502), the adb helper said the bench page was not in front, and after eleven minutes one `send open --to adb` brought it back on v377 at once; at v375 and v376 it came by itself within four minutes. Not known whether that is v377 or the restart; v378's arrival, the first handled by v377's own update code, is watched line by line. The signature's extras part alone (a push that changes only an extra's folder) is not tried yet: it is tried when the first tool has moved.
- **Release networks-v378** (`FORMAT` networks-80 unchanged, shell 378 `3af25dbf51f168aa`, commit `b3f3b8f`), cut on `dev` on 17 December at 20:08 UTC and pushed at 20:37 UTC when v377's runs had ended: row 9, the settings table, with the reset's new reach said in `whatsnew.json`. On the released tree: `node tools/checks.mjs` 30 of 30, the contract all kept (10.4 s), smoke headset settings 13 and frame rate 6 (the block the builder could not run), the collab reset round ok.
- **v378 measured on q3x** (headset runs part 95, commit `13870bb`). **The arrival**: the headset came to v378 by itself, about 2 min 40 s after the push, with nothing sent (the page asked on v377 until 20:38:28, the first v378 row at 20:40:09; the adb helper said "bench page in front, proximity held" at every look), so v377's own update code is not what kept the headset away at v377; why its page stopped asking then is not explained (the relay was restarting). **The settings** (script job `20261217-204902-7r60`, sent `--with asis --view asis`): 47 rows; the device's defaults sharp text `layer`, its size `half`, 90 Hz; 44 rows with no stored word, three with one (`devMode` on; `xrAnchor` 0 and `storyRepeat` off, equal to their defaults); hz, fps and automatic quality each moved and put back with the stored word as before; skip list `[xrAnchor, threeRev]`, 20 reset rows. `disagree` named `voice`: the script's own pairing, since in a headset session `HOST.xr.voice()` answers the headset's own narration (`xvoice`, `xrNarration`), not the page's `narrationOn`; both rows read right against their own stored words. Not shown: that developer mode was on before the update (no earlier job printed it). **The short run** against v377's (24 steps): the means 8.359 against 8.351 ms, the 95th percentile 9.090 against 9.082, missed frames 51 against 36; one step beyond the spread, proteins (+0.16 ms in the mean, 12 missed frames against 0: one frame of 67.9 ms, looked at again at the next release); cdk5 back (95th percentile 8.94 against 9.35); the studio's scene step 10.23 ms (10.41 at v377). Posted by the headset itself, once. Untested: the reset's new reach in a room, focus mode on a phone, sound.
- **Cost.** `wf_73903909-f88`: 0.59M tokens lost to the usage limit on the first try, 0.98M on the second (two Opus builders, two Sonnet reviews, two Opus fix rounds).
- **Row 10's third step, the notebook as a folder** (branch `notebook-folder`, `wf_68439e20-3a6`: an Opus builder, a Sonnet review with three low findings, an Opus fix round): `notes.js` moved by `git mv` to `extras/notebook/notes.js`, byte for byte (cksum 1272202256 102832), with an `extra.json` that makes it a developer tool (`dev`, `global: 'notes'`, `link: 'notes'`, `needs` 377: the first shell whose slot knows `dev`; a shell that still has `notes` in its own table never asks the slot). The key is `notebook`, not `notes`: `sw.js`'s rule for the notes page lets a path that holds `/notes/` go to the network and never caches it. The notebook left `tools/app-files.mjs`'s `FILES` and `MODULES`, so the release no longer stamps it into `sw.js`'s `SHELL`, the page's module tables or the relay's lists; `HOST.mods.load('notes')` and `HOST.notes` are the unchanged seam and no call site changed; the slot hands the notebook its link (`devLink`), so `shared.js`'s second link of it is gone and it is linked exactly once. Shared tools made general for any developer tool in `extras/`: `tools/spec/scan.mjs` (`devExtras`, `devScripts`: a developer tool's scripts count for peek and its folder is the tools' audience), `tools/lib/app-files.mjs` (a gap in the shell's fingerprint places is allowed, nothing renumbered), `tools/docs/arch.mjs` (a group *Developer tools in extras/*, read from the index). Found on the way: `tools/notes/test.mjs` had stopped at its start since the smoke test became plain files that morning (it took the pretend headset from `tools/smoke.mjs`); it takes it from `tools/lib/fakexr.mjs` now and runs again. Proof: the scan current (notebook, ships; the ships' entry unchanged), `check.mjs` on every package, the contract all kept (the notebook's names set by its folder's file), the relay's test 1,947 checks (the root `notes.js` answers 404, the folder's file is served), the notebook's own test, collab `--recall` (Record every device on devices without developer mode, 16 checks) and `--reload` (19), a headless check of no developer mode, developer mode, offline and an older shell (9 of 9: listed and not fetched; fetched once by name and linked once; from the cache offline; a page of an older shell gets 404, has no notebook and throws nothing), the smoke blocks developer tools (now with the real notebook offline), developer mode, occlusion, sharp text, bench, takes and start page headset, `live.mjs`, `test-own.mjs`. Accepted and written down: a developer headset that never fetched the notebook online has none offline.
- **Release networks-v379** (`FORMAT` networks-80 unchanged, shell 379 `5420e6a8e5b82895`, commit `38b3f56`), pushed to `dev` on 17 December at 21:24 UTC: row 10's third step. `dev` (v378) was first merged into the branch in its worktree (the module table's stamp and two contents tables settled by their tools). On the released tree: `node tools/checks.mjs` 30 of 30, the contract all kept (8.2 s), smoke developer tools 7, developer mode 10 and takes 4, the notebook's own test 54 passed, 0 failed.
- **v379 measured on q3x** (headset runs part 96, commit `bc26d92`). The arrival: by itself, 3 min 53 s after the push; the headset first finished its own long run (40 steps, all ok; a step of it noted "stale shell: runs networks-v378, the site serves networks-v379") and reloaded 2 s after. The notebook, read only (job `20261217-213638-fpo7`): listed (`dev` true, `global` and `link` `notes`, not refused), loaded; `HOST.notes` the notebook's own object (27 members); `HOST.mods.load('notes')` and `HOST.extras.tool('notes')` give that very object and fetch nothing; one resource entry, `extras/notebook/notes.js?v=233e525c6b22a6df` under the app's root, transfer 0 (the cache), 102,832 bytes; no entry for a root `notes.js`, and the old root address answers 404; `HOST.mods.loaded()` no longer names `notes`. The short run against v378's (24 steps): the means 8.349 against 8.359 ms, the 95th percentile 9.052 against 9.090, missed frames 37 against 51; proteins back to normal (no frame over 10.1 ms; the 67.9 ms frame at v378 a one-off); nmd +0.12 ms in the mean with one 39.65 ms frame; the studio's scene step 9.71 ms at the 95th percentile, the lowest of the evening. No automatic run log on v379 on the relay: by the notebook's own rule a run is never recorded by itself while the bench is on, so a bench headset has none. Untested: a note spoken, pins, the menu's Notes page.
- **Row 10's fourth step, the takes and the performance run as folders** (branch `takes-perfrun-folders`, the same workflow: an Opus builder, a Sonnet review with three low findings, an Opus fix round), built on v377 beside the notebook's move: `takes.js` and `perfrun.js` moved by `git mv` to `extras/takes/` and `extras/perfrun/`, byte for byte (cksum 2830791663 84274 and 3249942919 66870), developer tools with `needs` 377 (`global: 'takes'` with `link: 'shell'`; `global: 'perfRun'`); both left `FILES` and `MODULES`; the seam `HOST.mods.load` and `HOST.takes`, `HOST.perfRun` unchanged; `bench.js` unchanged. New: `HOST.extras.listed(name)`, and developer mode's cards and the Debug tab's Performance run and Hands-on test buttons are offered only while the performance run is listed (a copy without the folders offers nothing, `#perfrun` does nothing, nothing is thrown: a new step of the smoke block developer tools).
- **The two moves joined** (`wf_aebfee45-39a`: an Opus integrator, a Sonnet review with four findings, an Opus fix round; 0.42M tokens). The notebook's and the takes' branches had changed the same lists and three shared tools each in their own way: 17 files in conflict. `dev` at v379 was merged into `takes-perfrun-folders` in its worktree, one general form kept in each shared tool, the released one as the base: `tools/spec/scan.mjs` (`devExtras`, `devScripts`; peek reads `index.html`, `shared.js`, `bench.js`, every developer tool's scripts and the tools' sources; a developer tool's folder is the tools' audience; no line for a single tool in `FILES_SEED` or `surface.json`), `tools/docs/arch.mjs` (one group read from the extras' index, all three tools), the smoke block `developer tools` (one loop over every real developer tool of the index: not taken at install, loaded by name as `HOST[global]`, cached, there offline; and the copy without the folders), `tools/app-files.mjs` (none of the three has a row; `dev`'s numbers kept with their gaps, the branch's renumbering undone), the collab reload round's list (old root names only for the copy of v135 from git). Generated files by their tools; `host.json` and `page.json` written in a stamped copy, every changed line a move to a folder's file or an addition (`extras.listed`). The docs name all three tools in one sentence each, and the performance run's and the takes' files by their folders. Proof in a stamped copy: the three files' cksums and `bench.js` unchanged; `release.mjs --check` sound; the contract all kept and its test 87; smoke developer tools 8, developer mode 10, takes 4, bench 1, focus mode 19, perf run 3 of 3 alone; the notebook's test 54; collab `--recall` and `--reload`; the bench tool's tests 198 and 51; `live.mjs`; the relay's test 1,947; `test-own.mjs` 63.
- **Release networks-v380** (`FORMAT` networks-80 unchanged, shell 380 `1b2a2c321feec1d9`, commit `6408e02`), pushed to `dev` on 17 December at 22:09 UTC: row 10's fourth step. On the released tree: `node tools/checks.mjs` 30 checks with none failed, the contract all kept (7.3 s), smoke developer tools 8, developer mode 10, takes 4 and bench 1; the block `perf run` red in its cards step when run whole (the browser's frames, see above) and green when that step is run alone against the released tree. On q3x: the short run, a read-only look at the tools loaded from their folders, then the developer plan twice and the whole airports story twice against part 91: the proof before the bench moves.
- **v380 measured on q3x (headset runs part 97, commit `9ba6e51`, pushed 23:24 UTC): the proof holds, with one thing to place.** The headset came by itself 6 min 11 s after the push (it first finished a part of its own long run that had started on v379). The short run against v379's: 8.346 against 8.349 ms over 24 steps, 27 missed frames against 37, no step beyond the spread; nmd's single 39.65 ms frame is gone. The takes and the performance run are listed as developer tools, each fetched once from its folder with this release's fingerprint, the same objects by the old names, the old root addresses 404. The developer plan twice against part 91's two runs: 205 of 205 steps ok in all four, the same 67 rows and labels, errs 0, the same single NOT COMPARABLE row; the plan's mean 8.397 and 8.397 ms against 8.393 and 8.399; no row's 95th percentile beyond the baselines' range by more than 0.24 ms (spread 0.85); draws and triangles equal in 51 rows and within the baselines' own jitter in 16; every row counts 3 textures and 3 programs fewer than at v374 (read as page housekeeping). Whole airports twice: 8.38 and 8.38 ms against 8.39 and 8.38, GPU 76 % busy in all four. **Not simply equal: the studio's three rows**, in script time a frame (v374 twice, v380 twice): viewing bliss-xp 3.38 / 3.42 / 3.47 / 3.44 ms, edit idle 3.96 / 3.97 / 4.15 / 4.12, edit move 4.53 / 4.60 / 4.76 / 4.73; the means 8.75 and 8.75 against 8.87 and 8.83 ms; missed frames in editing fewer, not more. No story shows it; it cannot be placed in one of the six releases from the runs at hand (no developer plan between v374 and v380). Being placed read-only since 23:27 UTC (`wf_6b77d5de-6f7`: two Sonnet readers, one through the releases' diff and one from the studio's own frame, then a skeptic who writes a timing probe for the headset); a repair, if one is found, is a release of its own after the bench's move, measured by the developer plan's studio rows. The measuring agent: 0.21M tokens.
- **The studio's rise in script time: the reading found no cause** (`wf_6b77d5de-6f7`, ended 23:37 UTC, 0.59M tokens: two Sonnet readers and a Sonnet skeptic, read-only). The studio's own built code differs between v374 and v380 by six lines of the goggles' card, off the frame. On the shell's side every candidate was refuted with its lines: the stop-gap `legacyInfo` (the studio has no `info` hook) keeps its two peeks after the first frame and is asked only in the seconds after a moment; `HOST.extras.frame` walks four entries instead of one (tens of nanoseconds, and every story pays it); the goggles' `flightLoad` is not reached without goggles in the scene (bliss-xp has none); `HOST.settings` is read at start and written on a change, with no reader in a frame (every owner keeps its value in a plain variable); no `delete` of a `HOST` member anywhere. Left, and only a measurement shows it: many cheap `HOST` reads a frame that each got slower (the studio's editing asks the shell some hundreds of times a frame), garbage, or the page's state. Two measurements since 23:38 UTC (`wf_28ac4968-9cb`, two Sonnet agents): the skeptic's probe on q3x (a census of the shell's members called a frame on the studio page, viewing and editing, each wrapped, counted, timed and put back; pushes wait for it), and headless Chromium with v374's tree against v380's in alternating pairs, with a bisect over v375 to v379 if the rise shows there.
- **Row 10's last step, the bench as a folder: built, reviewed, fixed and released as v381** (`wf_64f53ecf-b86`: one Opus builder, one Sonnet review, one Opus fix round, 0.40M tokens; branch `bench-folder`, merged at `aba70a1`). `bench.js` went byte for byte into `extras/bench/` (cksum 2861192609 236590; file fingerprint `f7ea60f386288ce2`, folder `82f19f40120955f6`; `extra.json`: `dev: true`, `global: "bench"`, `needs` 377, no link); it left `FILES` and `MODULES` in `tools/app-files.mjs`, and `HOST.mods.load('bench')` asks `HOST.extras.tool('bench')`. **The start** (`tools/shell/index/26-boot-and-offline.html`, `bTry`): while bench mode is wanted (`#bench=on`, or kept and not run out, developer mode on) a failed load forgets nothing (`benchOn`, the room's marker `benchRoom`, `benchId`, `HOST.benchSoon`), shows the bar `#benchWait` after 2 s and a line on the Debug tab (`HOST.benchWait()`, with `HOST.extras.why('bench')`), and asks again 3, 6, 12, 24, then every 30 s with the index read anew and an earlier 404 forgotten (`HOST.mods.load('bench', true)`); a page not in bench mode never starts asking. **The slot**: `tool(name, fresh)`, `why(name)`, `HOST.mods.loaded()` ending in `bench@<folder fp>`, and from the fix round `timed`: the extras' index is given up after 20 s and an extra's file after 60 s (its body included), for every extra. **Status** has a last column `bench` (the folder's first 8 hex, `shell` for an older page). **The smoke block `perf run`'s cards step** waits until frames run. The review: four low findings; fixed: the stall (a fetch that never answers left the start waiting for ever) and a leftover root `bench.js` in the contract's own test; not fixed: a waiting page sends no hello, so status loses it after ten minutes (a later row: a *waiting for the bench* hello), and the bench tool's `APP_TOP` check red until the release's restamp (green on the released tree).
- **Release networks-v381** (`FORMAT` networks-80 unchanged, shell 381 `1a7b9f9d1c2633d8`, commit `a347dd2`), pushed to `dev` on 17 December at 23:59 UTC: row 10's last step. On the released tree: `node tools/checks.mjs` 30 of 30, the contract all kept (7.9 s), `tools/bench/test-tool.mjs` 199 passed, the bench test's `--only start` 21 checks (150 s) and `--only folder` 3 checks (53 s), smoke bench 1, developer tools 8, developer mode 10, focus mode 19, spaceship 14, `tools/live.mjs` all good. **The smoke block `perf run`: ok once, red twice**, on a machine busy with the headless comparison below: once its cards step (*no length from perfrun.js on the card*, the old symptom) and once its first step (*the plan: []*: the step reads the plan as soon as `state().on` is true, before the run has made it); each step passed in the other two runs. Both are the test's waits, not the app's; the builder's repair holds on a quiet machine (three in a row in its stamped copy) but not under load: a firmer wait is owed (wait for the plan's length; a longer wait for the card's length). On q3x since the push: the arrival watched (the headset must come back in bench mode by itself; the cable helper's open is the fall-back), the short run, a read-only look at the bench on the page; then a push of a comment-only change inside `extras/bench/` and the developer plan twice.
- **v381 on q3x: the headset came back in bench mode by itself** (one Sonnet agent, 0.12M tokens; its files in the scratchpad's `v381-q3x/`, the write-up follows as a headset-runs part). The page booted on v381 2 min 46 s after the push; its first v381 row came after 3 min 02 s with the `bench` column `82f19f40`, the four matches after 4 min 04 s (00:03:02 UTC on 18 December); nothing was sent and nothing cancelled. The long run's running part (`20261217-235627-qpxp`, from auto, on the v380 page) is recorded *lost* with all its 40 steps done: the reload came as the part ended, before its result was posted (at v379 and v380 the result went first; the v380 page's own code, noted, not this release's). The short run posted by itself: 8.365 against v380's 8.346 ms, the 95th percentile 9.123 against 9.065, 68 missed frames against 27: five steps with one stall of 39 to 47 ms each (nmd, mutation, cdk5, exposome, spatial; cdk5 alone beyond the spread, +0.16 ms in the mean), in the minutes when the cable helper's care line said another app was in front on the headset (00:07:47); no step beyond 0.85 ms in the 95th percentile. The developer plan twice shows whether stalls stay. The look on the page: the bench listed as a developer tool (`dev` true, `global` `bench`, not refused), fetched exactly once from `extras/bench/bench.js?v=f7ea60f386288ce2` out of the cache (236,590 bytes), the same object by `HOST.mods.load('bench')` in 0 ms, `HOST.mods.loaded()` naming `bench@82f19f40120955f6`, `HOST.benchWait()` empty and no bar, `HOST.benchSoon` false, the old root `bench.js` 404. Not seen, because it only shows while the bench is missing: the bar and the Debug tab's line on the real device, and the asking again.
- **A change inside the bench's folder alone** (commit `4a96c32`, pushed with these lines at 00:15 UTC on 18 December): two comment lines at the top of `extras/bench/bench.js` saying where it lives (cksum 1264628113 236819; its fingerprint `6ad91c05d3c28d2d`, the folder's `64c74221e1889854`), `extras/index.json` rescanned, no release (`node tools/release.mjs --check` clean, the cheap checks 30 of 30). So from here the bench's bytes differ from the baselines' by those two lines. Being watched on q3x: the headset reloads at idle by itself, posts its short run, and status's `bench` column reads `64c74221`; then the developer plan twice against parts 91 and 97.
- **A fault found on the headset: the folder change did not arrive by itself.** Twenty minutes after the push the site served the new index (bench `64c74221`), the headset had sat idle from 00:16 to 00:28 UTC, and its `bench` column still read `82f19f40`; no reload, no short run. The cause, read in `extras/bench/bench.js`: the bench page hears of a new release by itself (`servedNew`: `version.json` asked once a minute, since v238, because the relay restarts on a push with the new files already in place and its `--watch` then tells a page nothing), but nothing asks for a changed `extras/index.json`; the bench test's `--only folder` round passed because its relay ran with `--watch`. So SPEC 46.3, `docs/agents/bench.md` and v381's what's-new text promise more than the real site does: on a headset a changed bench is taken at its next reload, not by itself. **Being repaired** since 00:48 UTC on 18 December (`wf_2978a402-498`, branch `bench-poll`: one Opus builder, one Sonnet review, one Opus fix round), all inside `extras/bench/` and the tools, so no release: the bench page asks for the extras' index as it asks for the release and reloads at idle, at most once for one served index (no reload loop, whatever the page then runs); a job's result is posted before any reload (the long run's part lost at v381's arrival); the folder round proves it against a relay without `--watch`. To bring it to q3x the page there needs one `send reload` (its bench has no such check yet); a second small change then proves the arrival by itself. The developer plan's two runs for v381 are measured meanwhile with the bench as the baselines had it (`82f19f40`).
- **The studio's rise in script time: measured two ways, not placed.** (1) The probe on q3x (job `20261217-234027-c1qe`, 23:40 UTC, everything put back, nothing cancelled): reading a member of `HOST` costs 2.7 ns against 2.3 ns on a plain object of ten members (`HOST` has 109 own names, `HOST.collab` 296), a call of `HOST.collab.live()` 0.023 to 0.027 microseconds, so the shape of `HOST` is not it; the shell's members called a frame (`collab.live` 16 a frame viewing and 23 editing, `room.away` 9, `collab.cameraMode` 7 in editing, some thirty others once or twice) cost together about 0.242 ms a frame viewing and 0.242 ms editing, the largest `xr.sharpStep` 0.067, `home.hosted` 0.053, `xr.aqFrame` 0.024 to 0.029 and `extras.frame` 0.018 ms; storage is read 0.01 times a frame; `info.v` is 0 (the stop-gap) and `building()` costs 0.1 to 0.3 microseconds. The rise is 0.12 ms larger in editing than in viewing, the shell's calls are not: it is not in them. (2) Headless Chromium, v374's tree against v380's in one browser in alternating blocks of 300 frames (13 runs, 65 cycles; the container's restart at 00:45 UTC cut the second batch at 5 of 8): script time a frame v380 against v374, the two batches' medians: viewing +0.1 % and +1.9 %, edit idle +1.4 % and +1.4 %, edit move -0.05 % and -0.4 %, each with a standard error of 1 to 2 %; memory allocated a frame equal within 0.2 % in every phase. On the headset the rise is 1.5 % viewing and 4 % in both editing rows. So headless does not show it (at most a third of it in edit idle, inside its noise), no release could be bisected there, and no code path was found: what is left is something of the device's page (the order in which code is compiled and laid out, or its garbage), and the editing rows' extra over viewing (0.57 and 1.17 ms at v374, 0.68 and 1.29 at v380) says it sits in what editing adds. `wf_28ac4968-9cb`: about 0.5M tokens before the restart cut it; its files in the scratchpad's `studio-js/`. Two more readings come with v381's developer plan; whether to chase it further (a sampling profile on the device needs a header from the relay) is the owner's to say.
- **v381 measured on q3x (headset runs part 98, commit `3345806`, pushed 01:28 UTC on 18 December): the bench measures the same from its own folder.** The developer plan twice (00:37 to 01:00 and 01:01 to 01:24 UTC: jobs `20261218-003609-2y2s`, `-003610-fws1`, `-003611-ui1w`, then `-010103-5t27`, `-010104-czpr`, `-010104-jdet`), both with the bench as the baselines had it (`82f19f40`), against part 91's two runs at v374 and part 97's two at v380: 205 of 205 steps ok in both, errs 0, the same 67 rows and labels, the same single NOT COMPARABLE row; the plan's mean 8.393 and 8.389 ms (8.393 and 8.399 at v374, 8.397 twice at v380), the mean 95th percentile 9.205 and 9.191 (9.224, 9.221, 9.199, 9.207), missed frames 454 and 418 (461, 519, 453, 470); no row beyond the spread (the largest step outside a row's earlier range 0.06 ms in the mean, 0.52 ms in the 95th percentile); draws equal in 53 rows and triangles in 60 over all six runs; rows with a frame over 25 ms 7 and 8 (12, 16, 9, 11 before), so the first short run's stalls did not stay. **The studio's rows** in script time a frame (v374 twice, v380 twice, v381 twice): viewing bliss-xp 3.38 / 3.42 / 3.47 / 3.44 / 3.44 / 3.41, edit idle 3.96 / 3.97 / 4.15 / 4.12 / 4.01 / 4.01, edit move 4.53 / 4.60 / 4.76 / 4.73 / 4.63 / 4.62: v381 gives back about half of v380's rise with no change to the code those rows run, which fits the two measurements above (something of the device's page from one load to the next, not a path in the code). The two measuring agents of v381: 0.31M tokens.
- **The repair: the bench page asks for the extras' index itself** (`wf_2978a402-498`: one Opus builder, one Sonnet review with four findings, all repaired in one Opus fix round, 0.48M tokens; branch `bench-poll`, merged at `c56bcd7` and pushed at 01:42 UTC on 18 December; no release, shell 381 unchanged; the bench's folder then `ce42ede538065581`). In `extras/bench/bench.js`: `servedX` reads `extras/index.json` past every cache once a minute (`T.served`) and compares it key by key with the extras the page runs, each side as `HOST.extras.fps()` sees it (the extras this page refuses left out on both sides, so one that needs a newer shell never costs a reload); on a difference `takeShell` reloads at idle under the guards of a new shell (no job, no result being posted, not busy, no bench room, not within ten minutes of the last reload); the served view is marked first in localStorage `benchXFor` (the last 50) and never reloaded for again, whatever the page then runs, and where storage keeps nothing there is no reload for extras at all; an index that does not come, is not JSON or lists no extras concludes nothing. Jobs are never handed back for extras; the report's new field `extrasStale` shows in status's `bench` column (`82f19f40 (the site serves bench 64c74221: not reloaded yet)`), and a hello goes at the loop's next turn when that text changes. **A job's result before the reload**: `hold()` and `takeShell` also answer while the result's post is under way (`B.ending`), the post is tried again after 2, 5 and 10 s (no answer, a 5xx, a 429), and the watchdog waits meanwhile; the window (`B.job` cleared before the post, HOST.live's held reload slipping in) is the one that lost `20261217-235627-qpxp`. **The test** `tools/bench/test.mjs --only folder` now runs against a relay without `--watch` (11 checks: one reload, one short run, the column moves; answers that conclude nothing; a stale copy costs one reload; a refused extra none; no storage none; a late result's post with and without `--watch`; the old `hold()` fails it). On the merged tree: folder 11, start 21, auto 13, smoke bench and developer tools ok, the contract all kept (it names `HOST.extras.api` and the stored key `benchXFor` now), the cheap checks 30 of 30, `node tools/release.mjs --check` current; `tools/bench/test-tool.mjs` 194 with 1 failed once (*fetch failed* to its own relay in its checks step) and 199 of 199 alone, as the fixer had seen once too: a flake of the test's, noted. **To q3x**: one `send reload` (job `20261218-015429-96kz`, 01:54 UTC), the page loaded at 01:55:40 with `bench@ce42ede538065581`, its short run posted by itself; then a second small change inside `extras/bench/` alone (one more comment line; the folder `78a66fd37a8996f3`), pushed with these lines once that short run had ended, to arrive by itself: being watched (the page reloads no sooner than ten minutes after its last reload).
- **The proof on q3x: the second change arrived by itself** (headset runs part 99, commit `9865318`, pushed 02:20 UTC on 18 December; one Sonnet agent, 0.14M tokens). The push went out at 02:03:22 (commit `70c5d95`, after the headset's short run had ended); the site first served the new index between 02:05:00 and 02:05:21; the ten-minute guard since the page's load at 01:55:40 ended at 02:05:40; the first row after it, at 02:06:24, was phase *enter* with the `bench` column `78a66fd3` alone: 3 min 02 s after the push and about a minute after the site served it. One reload only (the column stayed `78a66fd3` through the 12 minutes watched), the release column networks-v381 throughout, no row missing, one short run posted by itself at 02:06:32 (six jobs, why *update: shell 381*, all done). Phase A before it: the `send reload` asked 01:54:29 and taken 01:55:38; four rows with `ce42ede5` from 01:55:50; the short run with the repaired bench measures as before (8.364 ms against v381's 8.365 and v380's 8.346; the 95th percentile 9.082 against 9.123 and 9.065; 58 missed against 68 and 27; no step beyond 0.85 ms in the 95th percentile). **Not seen on the real device**: the words *not reloaded yet* in status (the agent's looks fell before and after the minute in which they would show), a refused extra, storage that keeps nothing, a result posted late before a reload (no job was running when the change came). Small things noted: the short run's *why* names the shell (*update: shell 381*) for a bench-only change; the agent's two reading loops in the scratchpad end by themselves at about 03:52 UTC.
- **Group B is built.** Rows 7, 8, 9 and all of row 10 are released (v375 to v381) and measured on q3x, the last step's fault found on the headset and repaired without a release. The firmer waits of two tests, owed from it, are built (the next entry); the twelve older stories' move onto the declared hook waits for the owner's word that the system is stable; the worktrees and branches of group B (`story-hook`, `one-loader`, `host-groups`, `dev-tools-slot`, `settings-table`, `notebook-folder`, `takes-perfrun-folders`, `bench-folder`, `bench-poll`, `test-waits`) are merged and clean and wait for the owner's word to be removed.
- **The two tests' firmer waits, the last thing owed from group B** (workflow `wf_08e78bfb-35c`: an Opus builder, a Sonnet review with two low findings, an Opus fix round; 0.40M tokens; branch `test-waits`, merged as `49e62bb` and pushed at 03:38 UTC on 18 December; `tools/smoke/27-focus-standby-perf-run-bench.mjs`, `tools/smoke/head.mjs`, `tools/bench/test-tool.mjs` and `docs/agents/testing.md` only: no app file, no release). **The smoke block `perf run`** now waits for what each step reads. Its first step waits for the run's plan, not only for `on`: in `extras/perfrun/perfrun.js` `begin()` sets `on` first and makes the plan and pins automatic quality one task later. A second fault showed while testing: after the reload the step waited to see `on` again, but under load the resumed run could finish between two polls of a busy page, and the 60 s timeout looked like *the reload was not picked up*; the step now waits for the resumed run's own result by its id (up to 240 s). The cards step polls by time (250 ms, up to 90 s) for the card's length, which needs developer mode, the cards, the extras' index and `extras/perfrun/perfrun.js` fetched and run, none of it a frame; a red result there now says the card's text and `HOST.extras.why`. Headless Chromium was seen to send no frame for about 30 s after the pretend headset's part, and Playwright's click then waited 30 s for its stable check: every wait in the block is by time and the three page presses are dispatched clicks, which no longer prove that a card is visible and uncovered (said in `testing.md`). New and off by default: `SMOKE_TIMES=1` prints each step's seconds. The builder's proofs: 5 of 5 alone (77 to 93 s) and 5 of 5 beside another headless block run again and again (load up to 3.7 on 4 CPUs). **The bench tool's test**: the cause of its one red step is found and provoked in a scratch script. The test's tool calls run by `spawnSync`, which holds Node's event loop for longer than the relay's 5 s keep-alive; the relay closes the idle connection and Node's `fetch` uses it again before it has seen the close (`UND_ERR_SOCKET`: 2 of 4 tries after a 6 s block; 0 of 4 with a fresh connection). Its header object now carries `Connection: close`, so every request to its relay opens a new connection; no retry, no check loosened. 199 of 199 five times in a row. On the merged tree: the cheap checks 30 of 30, the block ok once (83 s, 3 steps), the tool's test 199 of 199. **Not explained**: why headless Chromium sends no frame for about 30 s there (the block works round it); the night's failing load came from a whole headless run, which the proof beside one other block does not repeat exactly. **Possible follow-up, not built**: `tools/bench/test.mjs` and `relay/test.mjs` hold the loop with `spawnSync` too (the bench test's tool helper, the relay test's start-up refusals) and could fail with `fetch failed` the same way; no such red has been seen in either, and the bench test's requests use many header objects of their own, so the cure there is one wrapper of `fetch` in the test, not a line. A `fetch failed` in either is the test's own until then.
- **Group B's cost**: about 8.5M tokens in agents and workflows (the main conversation's own use not counted), against 13 to 20M said.
- **The owner's answers after group B** (18 December, about 04:43 UTC; one dialog, three questions). What next: *Pause, I try v381*: nothing more of the modularity and code review is built until the owner has tried v381 in a headset; after that the owner says whether the twelve older stories move onto the declared hook (one batch, one release, measured on q3x; 2 to 4M tokens said), whether group C starts (the studio's records and kinds, as a written plan with its own questions first) or whether `main` moves (the whole smoke suite and every suite the changes touch run first, their results reported before it moves). The studio's small rise in script time: *Leave it, watch it*: the studio's rows are compared at each developer plan from now on (edit idle 3.96 and 3.97 ms at v374, 4.15 and 4.12 at v380, 4.01 twice at v381; edit move 4.53 and 4.60, 4.76 and 4.73, 4.63 and 4.62; bliss-xp 3.38 and 3.42, 3.47 and 3.44, 3.44 and 3.41) and it is acted on only if it grows; no profiling on the device, no relay header for it. The ten worktrees and branches of group B: *Remove all ten*: removed at 04:43 UTC (`git worktree remove`, `git branch -d`, no force; all ten merged into `dev` and clean); no worktree and no branch but `dev` is left on the cloud machine.
- **v374's two untested changes get their tests** (the owner, 18 December, asked whether two bench headsets could not do them, then chose *Headless and two headsets*; about 1.5M tokens said). The two changes of row 6 (a busy studio waits, 30 s at most, before it obeys the room's update order; an extra's failing hook writes one line `extra hook failed` into the room's log) had no test at all, headless or on a device: they were only read in the review. What they need is two members in one real room and a fault made on purpose, not headsets as such. **Built, merged and run on 18 December** (`d2b14c2` and `13b781b`, pushed at 06:18:34 UTC; tools, docs and bench files only, no release). Headless: cases 8, 9 and 10 of the room test's update round (`tools/collab.mjs --reload --cases 8,9,10`: a studio really busy with an upload the test holds back waits until it ends; busy for good it goes after 30.4 to 30.8 s; a control) and a new round `--extralog` (the spaceships' own hooks and the room's call into the extras made to throw: one line each; the other page undisturbed; the room path's cap of 64). On two headsets: `bench/plans/room-faults.json` and `bench/probes/room-faults.js` (`tools/bench/SPEC.md` 47), with a round of 13 checks in the bench's own test (`tools/bench/test.mjs --only room-faults`). **Run on q3x and q3u at 06:21 UTC: every check passed on both, neither reloaded (headset runs part 100):** the busy studio obeyed 3 ms after busy ended and, busy for good, 30,018 ms after its own wait; each throwing hook wrote exactly one line. Still unseen: a real busy studio (busy is pretended on the headsets; headless it is a real upload), a real reload after an order (a test hook stands in), the index's own cap of 64 lines (it needs 64 extras). One check of the bench round was red once on the merged tree and green on the rerun: the check was too narrow (a member whose group breaks may end at its sync point, or be told to stop before its next step; both are right and the check took only the first), repaired in the test (`8a9eaaf`, four runs 13 of 13, both endings seen; an Opus agent). **A shell fault found on the way, to decide** (a repair is a release): the order's log lines pass the order's id as `n`, which overwrites the line's number, so the upload of a headset's log to the relay never takes them (`tools/shell/shared/01-head-and-session.js`, `log()`; headset runs part 100). **Cost:** the build 1.00M tokens (`wf_65c07ee3-4b4`, six agents), the headset run and the merged tree's tests 0.21M (`wf_6d530e41-82b`, two Sonnet agents): 1.21M against 1.5M said. As it was asked for: the workflow of two Opus builders, a Sonnet review and an Opus fix round each built **headless** (branch `faults-headless`), new cases in the room test's update round and for the extras (`tools/collab.mjs`), two pages in a room on the round's own relay; **on two headsets** (branch `faults-bench`), a committed bench plan and probe, `bench.mjs run room-faults --hs q3x,q3u`, in the group's own bench room: a committed probe because the bench runs no uncommitted script in a room, no headset really reloads (`HOST.collab.reloadTest`), the studio opens a generated example scene and nothing is written to the relay's scenes. No app file changes and no release are meant. After the merge the plan runs on q3x and q3u (q3u's page is not asking now: the cable helper opens it first).
- **Two requests of the owner on 18 December: built, and released as v382** (outside the review; workflow `wf_5b8f15d4-0f5`, two Opus builders, a Sonnet review and an Opus fix round each: 1.09M tokens against about 1.5M said; merges `a80a9e0` and the idle page's, release `e5dc099`, pushed at 07:49 UTC). The idle page: `tools/bench/SPEC.md` 48; the page closes what the last job opened through the shell's own `HOST.home.toBare()` and hides the Stories screen's cards through the home's new `HOST.home.empty(on)` (the one shell change, hence the release: with the cards up a frame still drew 46 calls); after emptying 2 draw calls a frame against 64 in bliss-xp; never during a job, between a plan's parts, with bench mode off, while held, in a room or outside a session; a step that needs a story then says *no story is open: the bench emptied this page after 2 min without a job; open one first*; the round `idle-empty`, 34 checks, each seen to fail under a mutation. The password: SPEC 42.16; `NOTES_TOKEN`, else the passwords file's `relay-password` when the file is this relay's, else asked hidden at a terminal, tried against the relay (`/api/ping`), written as that one line (a file made with mode 600; every other line byte for byte; never a file kept for another relay); the helpers get it only in their environment; the round `watchpw`, 16 checks. The contract's list took the six names the day's new tests read (`contract.mjs --write`: all kept). **Not yet seen on a device:** the AR session staying up with nothing drawn and the heat of an emptied headset (both Quest 3s watched once a minute since 07:49 UTC), the question in a real terminal. **The owner's three answers at 07:52 UTC:** *Keep the wearer's story* (only what a job left open is closed; inside `extras/bench/`, no release), *Repair it now* (the update order's log lines, a shell release, v383), *Remove all four* (the merged worktrees `faults-headless`, `faults-bench`, `bench-idle-empty`, `fleet-watch-password`: removed). The first two **built, reviewed with nothing found, merged and released as v383** (`wf_29fd9a41-25d`, two Opus builders and two Sonnet reviews: 0.59M tokens against about 1.3M said; release `3a992c8`, pushed at 08:43 UTC). The log: `log()` (`tools/shell/shared/01-head-and-session.js`) writes its own `t`, `n` and `ev` and keeps a caller's field of those names as `_t`, `_n` or `_ev`; the update order's lines carry the order's id as `order`; and the search for the same mistake found about twenty more lines that passed a count or a time as `n` or `t` and so never reached the relay either (presence gone, stories off, scenes, anchors made, frame times, place, the takes' and the notebook's lines among them): each names its value now (`count`, `frames`, `spots`, `take`, `note` ...). The readers follow (the room faults probe takes `order` first and `n` on an older shell; the reload round; two smoke blocks). The reload round's new case 11 reads what a pretend headset sends to the relay after an order: red on v382, green now. `FORMAT` unchanged. The wearer's story: `tools/bench/SPEC.md` 48.9; a change of what is on show while no job runs is a wearer's and keeps the page from emptying until a job has run and ended; `status` shows *<key> (by hand)*; the round `idle-empty` has 42 checks; inside `extras/bench/`. **Seen on q3u (headset runs part 101):** the page emptied two minutes after its last job three times and kept its AR session with nothing drawn for up to 13 minutes; the long runs began from the emptied page by themselves; the skin reading fell 3 to 5 C within about three minutes (60 to 62 C emptied against 65 C idle in bliss-xp); q3u's CPU reading is stuck at 87 C and says nothing. **The room faults plan again at v383 (headset runs part 102, 10:31 UTC, once the owner had q3x back):** every check passes as in part 100, and on both headsets every line of the room's log has a number that only rises, the update order's lines among them with the id as `order`. The relay's own copy of a headset's log is a file in the relay's `--logs` folder with no address to read it back: not seen from the cloud; by the code the lines are sent now. The day's new rounds were green once on the merged v383 tree. Cost of the rerun and those rounds: 0.23M tokens against 0.4M said. Not yet seen: the relay's file, a real wearer's story kept, and the CPU side of the heat (q3x's reading is live; q3u's is stuck). The worktrees `bench-wearers-story` and `order-log-lines` were removed on the owner's word at 08:45 UTC (*Remove both*). As it was asked for: (1) *"bench mode should not leave the headsets in bliss xp but in an empty space so that they do not constantly run hot"*: after two minutes without a job a bench page closes what the last job opened and stays in its session with nothing drawn; the next job runs as before; inside `extras/bench/` alone if it can be (no release), branch `bench-idle-empty`. Decided here, not asked: the headset stays in its session (leaving it would make every job wait for the helper to press Enter), and two minutes. (2) *"the fleet watch should ask for its password if it does not have it and save it on the computer if possible so it survives restarts"*: asked where, the owner chose *The passwords file* (`~/fleet-passwords.txt`, `relay-password`; the rule that no tool writes the password is lifted for this one line, and `AGENTS.md` says so): `fleet watch` reads it there, else asks once at a terminal, typed hidden, tries it against the relay and writes that one line; branch `fleet-watch-password`. Behind both: on 18 December the helpers were away from the relay for over an hour (a terminal without `NOTES_TOKEN`) and both Quest 3s sat in bliss-xp since their long runs ended (headset runs part 100, "Beside the run").
- **The owner's trial of v383 done, and what follows (18 December, about 16:40 UTC; headset runs part 105).** The owner tried v383 worn: *"everything felt good"*; the recorded run reads as the worn runs before the review (0.14M tokens to read it). **The pause on the review ends with it.** The owner's two answers: group C, *Plans for all six rows* (read only, a planner and a critic a row and one integration, as group B's were: `wf_5ba42cb7-f56`, about 2M tokens said; nothing is built until the owner chooses from them); the main site, *Leave it for now* (nothing is run for `main` and it is not raised again until the owner does). Three things from the trial's logs noted, none shown to be the review's: Back into the cell's open at 3.46 s (2.3 to 2.6 before; a bench run of that open would tell), most of the session at 72 Hz with automatic quality on (its default unchanged), a three.js warning at a room join (`toNonIndexed`, the stations' icons).
- **The order of what is left, the owner's (18 December, said again after a wrong recommendation of this session).** *"we will first finish the whole shell and modules and then bring them in"*: group C comes first (rows 11 to 16: the shared-room code as units, the studio's records and kinds and the studio as a page with a contract, the relay by family, the room test as rounds, the session code by concern), each with a written plan first; the twelve older stories move onto the declared hook only after that, all in one batch, because what they attach to is still going to change and they would otherwise be moved twice. Until then the compatibility path (`legacyInfo`) stays, on purpose. No session proposes the stories earlier.
- **What of the review can still be checked without the owner, and the plan together run (18 December, 16:12 UTC; headset runs part 104).** Asked which of the trial could be done automatically, the session said what already had been (every story opened and played on q3x after each release, the settings read from the real headset, the loader and the developer tools read there, two room plans on two headsets) and offered three more; the owner chose the plan `together` alone (not the whole smoke suite, not a new plan for the settings' reset). It ran on q3x and q3u at v383: the room keeps in step (16 of 16 sync points, frame time as in part 82; 0.11M tokens against 0.2M said). **Found:** the room's calibration by hand falls back to the bench's spots on both headsets since v382 (also on q3x in part 102). **Cause found and repaired, released as v384** (pushed 18 December, 17:07 UTC; `wf_0de2cb49-fcb`, an Opus builder, a Sonnet review, an Opus fix round: 0.39M tokens against about 0.8M said): it was the shell's, not the bench's. On an emptied page the Stories screen's cards are hidden (v382), and the home's trigger handler swallowed every first press to bring them back, even one aimed at a calibration mark or a menu button; the pretend hand's first press marked nothing and its second took spot A. q3u passed at 10:31 because, seeing, it had opened the studio first and was no longer emptied. A wearer was hit too: the first press on a menu button in a waiting bench headset was lost. Now a press at the shell's own thing is made and the cards come back after it; a press at nothing brings the cards back as before (`tools/home/home.src.js`; `tools/bench/SPEC.md` 48.10). The bench test's `together` round starts from emptied pages now (22 checks) and `idle-empty` checks the first press (43 checks), red on v383's `home.js`. **Seen on the real headsets (headset runs part 106, 19:42 UTC):** the plan `together` on q3x and q3u at v384, both pages emptied before it: the calibration by hand takes both spots on both, no fallback, and the room keeps in step (0.11M tokens). One timing check of `idle-empty` (the wearer's story emptied after the time: 5.3 s against a floor of 5.5 s) was red in 2 of 4 runs on a loaded machine, on the old and the new code alike: a flake to look at.
- **The cable helper's heat reading corrected (18 December; tools only, no release; headset runs part 103).** The owner asked whether q3u, whose CPU reading had stood at 87 C all day, needed a reboot, and pasted its thermal report: the 87 C was an old *cached* value (current 68.9 C, GPU 66.5 C, emptied), because `parseHeat` took the hottest of each kind over the report's cached and current lists alike; and the reading called *skin* (60 to 67 C) is a board sensor beside the chip, the surface estimate being 39.6 C. Built in two steps on one branch, each with a review and a fix round (`wf_8fb74dd6-e65` 0.36M and `wf_6c8a768e-27f` 0.42M tokens: 0.78M against about 0.8M said): the helper reads the current list and says *cached* otherwise (`tools/bench/SPEC.md` 39.3, 39.4); it names the surface estimate and sends it as the headset's heat, and names the board sensor, the cell and the power chip; q3u's real report is the test's fixture. `bench.mjs status`'s first temperature for a Quest 3 is the surface estimate from now on: no number is compared across this change. The owner, asked whether idle headsets should run cooler than the empty session makes them (61 to 69 C at the chip, about 40 C at the surface, no throttling): *Leave it as it is*. Takes effect when the owner pulls and starts `fleet watch` again; not yet seen there.
- **Cost.** `wf_68439e20-3a6`: 1.08M tokens (two Opus builders, two Sonnet reviews, two Opus fix rounds); the four measuring agents of v375 to v378 0.62M in all; the diagnosis below 0.14M.
- **The smoke block `perf run`, its cards step: red, and not the app's** (found while the takes' builder met it; a read-only diagnosis, one Sonnet agent). The step that presses developer mode's performance-run card on the Experiments set fails with a click that times out or with *no length from perfrun.js on the card*, on v374, v378 and, through `smoke-all.mjs`, v373's tree alike. Cause: after the block's second step (the pretend headset's run-through) headless Chromium fires no `requestAnimationFrame` for about 30 s, on a fresh blank page too (0 frames in 600 ms at +0, +8, +16 and +24 s, 11 at +32 s, 38 at +40 s); Playwright's "stable" check before a click and `waitForFunction`'s default polling both wait on it. The card itself is visible, enabled, steady and uncovered, and a click opens the start card in 36 to 155 ms; run alone the step passes. Not found: why the second step leaves the browser without frames, and which change of v374 made it happen every time (v370, v372 and v373 passed when run with `smoke.mjs --only`). The repair is the test's (wait until frames run before the step, or poll by time and click without the stable check); it goes with the bench's move, which edits the same smoke file. `docs/agents/testing.md` names the symptom as a flake with "run it again"; it gets the cause.
- **Cost so far for group B.** `wf_bcbaf0e9-c66` (rows 7 and 10's first step: two Opus builders, two Sonnet reviews, two Opus fix rounds): 0.99M tokens; the baseline agent 0.14M.

### Group B's plans (rows 7 to 10), written on 17 December 2026; the owner chooses

Written read only as `wf_67a3aef0-2ff` (9 agents: four Opus planners, four Sonnet critics, one Opus integration; 1.38M tokens), final wording below; said for group B: 13 to 20M tokens. One thing these plans leave with the main conversation: once the notebook, the takes and the performance run leave `sw.js` `SHELL`, a developer device that never fetched them online has none offline; the bench headsets are always online.

**Order.** Group A first, as being built: rows 4, 5, 6, then 2, 3, 1. Group B then:

1. **Row 8 (the groups, tools only)** starts as soon as row 1 has merged: it builds on row 1's file list and edits
   `scan.mjs` and `contract.mjs`, which rows 4, 3 and 1 also edit. It cuts no release, so it can be built side by
   side with any shell row. Merge it after row 7, so its seed sees `info` and `openStories`, and add its check to
   row 3's one command.
2. **Row 7 (the declared hook)** is the first shell release of group B: small, and it moves the shell's own readers
   before rows 9 and 10 reshape the same modules. It needs row 5's module names. Its later steps (the 12 stories,
   package only) run whenever the owner calls airports stable and need no shell slot.
3. **Row 10, step 1 (one loader)** next: it needs row 1's list and fixes a real page-and-file skew.
4. **Row 9 (the settings table)** after that: it edits the same boot code and `shared.js` parts as row 10's first
   step, so one after the other.
5. **Row 10, steps 2 to 6** last, one release at a time, the bench after the q3x proof.

Side by side: row 8 with any one shell row; row 7's later package-only step with anything. Rows 7, 9 and 10 each
cut shell releases and go one after the other, built in separate worktrees but merged and released in turn.

Row 7: M, release 1 one builder, one review, one fix round, about 2.3 to 3.8M tokens; the 12 stories later 0.7 to 1.2M; the seam's removal 0.3 to 0.6M.
Row 8: S to M, three agents, about 1.4 to 2M (up to 3M by the record); no release.
Row 9: M, four agents (with one q3x check), about 1.8 to 3M; one shell release.
Row 10: L, about 17 agents over five shell releases and one proof run, about 7 to 10M.
Group B in all: about 13 to 20M tokens; read the upper end, since estimates here run two to three times low.

### Row 7: A declared hook instead of strings run inside a story

**The design.** Every story's returned object gains two members, written once in the engine's part that builds
that object (the storyReturn part, `tools/engine/e7_app.js:916`, beside `peek` at 944). The first, `info`, is a
fixed object of small read-only functions: what the shell reads of a story today. The second,
`openStories(inStory)`, is the one write: it opens the headset's Stories screen where the shell hosts it, as the
string in `HOST.putPlace` does now. Twenty programs take that part from `engine.js` when they open (14 stories by
their own `e7_app.js`, the 6 starters by `tools/engine/defaults/e7_app.js:93`), so one shell release reaches them
with no story rebuilt and no package fingerprint changed. Twelve stories carry a returned object of their own
(crowds, dive, drawlab, exposome, flock, pass, ppicell, proteins, robots, spatial, tutorial, zoom), and so does the
studio. They are served through one seam: in `HOST.start`, right after the line that makes the story, a shell
function `legacyInfo(cur)` gives any story object without `info` the same members, built from its `peek` with
today's exact strings. After that every reader reads `HOST.cur.info.x()` alone. `peek` stays for the console, the
bench, the performance run, the developer notebook, the takes and every test.

**The interface.** Inline in the storyReturn part (no new part, so no part floor and no `needs` change):

```
info: {
  v: 1,                                            // the seam's copy says v: 0
  chapters: () => CH,
  end: () => T_END,                                // a let (e3_story.js:26): read when called
  chapterEnds: () => CH.map(c => narrT(c.b)),
  camera: () => GL.camera,
  building: () => !!(GL.jobPend || (typeof PRIME !== 'undefined' && PRIME.q.length)),
  inXR: () => !!XR.on,
  stories: () => !!XR.stories,                     // the raw flag, as live updates and takes read it
  inStory: () => !!XR.inStory,
},
openStories(inStory) { const k = typeof xrHomeOK !== 'function' || xrHomeOK(); XR.stories = k;
  XR.inStory = !k || !!inStory; return !!XR.stories; },
```

- Functions, not values: `T_END` is a `let` and `building` changes every frame.
- Not `info()` returning a fresh object: automatic quality reads `building` once a frame, and a fresh object a frame
  is garbage in the headset's frame.
- `stories` and `inXR` are two members, so `HOST.place` reads `inXR() && stories()` (today's `XR.on &&
  XR.stories`) and live updates read `stories()` (today's bare `XR.stories`): every read stays exactly as it is.
- `openStories` matches today's write at the loading code's line 1164, which only ever opens: no `open` argument.
- The seam, in the loading code's `HOST.start` (`06:1081` today; row 5 renames the part):
  `if (this.cur && !this.cur.info && typeof this.cur.peek === 'function') legacyInfo(this.cur);`
  `legacyInfo` builds `info` (v: 0) and `openStories` from `cur.peek` with the strings the shell runs today. It
  reads `GL` and `PRIME` once and keeps them, caching only an object that came back (a `null` from a peek that
  threw is read again next time).

Rejected: getters (reads that look like fields but hide calls); a new engine part (a part cannot pull in another,
so the 20 would need a rebuild); `HOST.storyInfo()` (a new HOST member every module would need); reading `info` or
`peek` at each of about 12 sites (two rule sets); rebuilding the 12 now (against moving airports first); removing
`peek` (the bench and the tests read hundreds of names through it).

**The facts.**
- `peek` is defined once in the engine: `tools/engine/e7_app.js:944` `peek: src => eval(src)`.
- 20 built `main.js` files keep `//#use storyReturn`; the 12 named above each have their own `^return {` in
  `src/engine/e7_app.js`; the studio has its own peek (`stories/studio.js`).
- A part's change reaches the stories that take it by a shell release alone: `docs/agents/shell.md` 279-330.
- Only one line sets `HOST.cur` to a story: `06:1081`; `06:998` sets it to null.
- The shell reads a story through peek at 12 expressions in 10 sites: automatic quality (`04:374-376`, three
  names, read once a frame by `aqBuilding` at 391), the fade (`06:688`), `HOST.place` (`06:1153`), `HOST.putPlace`
  (`06:1164`, the write), focus mode (`07:32`, `07:43`), live updates (`08:124`, `08:129`, `08:333`).
- One shell module the planner missed: the Stories screen's `storyBusy` (`tools/home/home.src.js:500`) peeks
  `GL.jobPend` and `PRIME.q`, the same read as `building()`.
- The developer modules: `bench.js` 27 peeks, `notes.js` 11, `perfrun.js` 8, `takes.js` 3 (`grep -o '.peek('`).
- The contract test's peek scan (`tools/spec/scan.mjs:71`) sees only the literal `.peek('...')`: the seam's
  strings and automatic quality's local `peek('CH')` wrapper are invisible to it today.
- `tools/packages/check.mjs:243-249` already assembles a package's program in Node with the engine's parts.

**The steps.** One shell release first; FORMAT and every COLLAB_V stay.

1. The engine part: `info` and `openStories` inline in storyReturn. Builds: `node tools/engine/pack.mjs`,
   `node tools/engine/all.mjs --check`, `node tools/engine/reach.mjs` (it must name the 20). Proof: no file under
   `packages/` changes; `node tools/packages/check.mjs` on airports and hello.
2. The seam `legacyInfo` in the loading code. Build: `node tools/paste.mjs`.
3. The readers: automatic quality, the fade, `HOST.place`, `HOST.putPlace` (`this.cur.openStories(P.inStory)`),
   focus mode, live updates, and the Stories screen's `storyBusy` (built `home.js`, its own fingerprint). Each read
   keeps its try/catch. The notebook, the takes, the performance run and the bench stay on peek in this release.
   Proof: exactly one `.peek(` left in `tools/shell/index/`, inside `legacyInfo`; the home build's `--check`.
4. The checks and the release. `tools/spec/contract.mjs` FACTORY gains `info` and `openStories`. A check in
   `tools/packages/check.mjs` (it already assembles): a program outside a shrink-only list `INFO_TODO` (the 12
   keys) must carry `info:` and `openStories`; one inside it must not yet; and every name the members or the seam
   read must be declared (`CH`, `T_END`, `narrT`, `GL`, `PRIME`, `XR`). `contract.mjs --write`: read the whole
   `host.json` diff (peek roots and chains shrink, not only two names) and see that no root a test still peeks
   has dropped out. The smoke `engine` block gains: `info.v` is 1 in airports and 0 in ppicell; `building()` is
   true while a set builds and false after load, on one story of each path; `openStories` on both paths gives
   the same Stories screen. Bump VERSION, `node tools/release.mjs`, `whatsnew.json` (nothing a visitor sees).
   Proofs: `contract.mjs`, `test-contract.mjs`, `node tools/test-own.mjs --only tools/spec/`, the identity tools
   `same.mjs` and `xrsame.mjs` before and after on airports, hello and ppicell; smoke blocks one at a time:
   engine, home, auto quality, away idle, developer mode; `node tools/live.mjs` once.
   On q3x after the push: `bench.mjs whole airports --hs q3x` and the same for ppicell (one story through `info`,
   one through the seam); compare frame time and automatic quality's step and moment lines with each story's
   last q3x baseline.

Later, package only, no VERSION: the 12 move, each by taking `//#use storyReturn` where its object differs only in
its effects or comments, or by carrying the same lines; one publish each; `INFO_TODO` loses the key. Proofs:
`check.mjs`, `xrsame.mjs` before and after, smoke `engine`, one q3x whole run for pass and ppicell.
Last, a small shell release: the seam and `INFO_TODO` go; `check.mjs` refuses a program without `info`.

**The older stories.** The one seam is `legacyInfo` at the only line that sets `HOST.cur` to a story. The 12
own-copy stories and the studio are read through it exactly as today; airports, the starters and the other
storReturn stories are on the new path from the first release with no rebuild. `INFO_TODO` names who still leans
on the seam and only shrinks. "Moved" means: the program returns `info` with v: 1 and `openStories`, it is out of
`INFO_TODO`, and its peek is used only by the console, the bench, the developer modules and the tests.

**The risks.**
- A wrong `building()` lets automatic quality judge while sets build (always false) or never judge (always true),
  and changes when the Stories screen says it is building. The smoke assertion and the q3x runs guard it.
- A peek once a frame in the seam would cost time in every unmoved story: the cache is a review point.
- A typo in the part breaks all 20 stories at opening; pack, all.mjs, check.mjs and the contract catch it first.
- Untested until worn: the Stories button and cards after a story change and after a live swap in a headset.
- Two devices in a room: nothing changes (no `state()`, effect or room key is touched).

**The size.** M. Release 1: one Opus builder (1.5 to 3M tokens), one Sonnet review (0.3M), one Opus fix round
(0.5M): about 2.3 to 3.8M, plus the q3x runs. The 12 stories later: S (about 0.7 to 1.2M). The seam's removal:
S (0.3 to 0.6M). Three releases: the shell; the 12 by package; the seam removed.

**The rules that change.** AGENTS.md's layout line on `packages/<key>/` lists `info, openStories` in the returned
object. A new rule under "The shell and stories": the shell reads a story only through `HOST.cur.info` and its named
hooks, never by a peek string; the bench, the developer modules and the tests may peek. `docs/agents/shell.md`
(automatic quality's moments, the note on the shell's peek names, a short section "What the shell reads of a
story" with the seam and `INFO_TODO`), `tools/engine/SPEC.md` (the storyReturn part), `tools/packages/AUTHORING.md`
and `SPEC.md` (the factory's members), `docs/agents/testing.md` (the contract and the engine block). The rule that
keeps the shared hooks identical in every story stays until the 12 have moved.

### Row 8: HOST written down in groups, and the checks refusing a story that leaves its group

**The design.** The groups are written once as data the page never loads: a new file `tools/spec/surface.json`
puts every HOST name, and later every `HOST.collab` member, in one of three groups: story (what a story's code and
the engine parts may use), shell (the shell's own code, the Stories screen, the shell's modules, the extras) and
tools (the bench, the developer modules, the tests). The studio has its own audience below story: a name only the
studio uses is marked `only: ["studio"]`, so it is not open to every story. One field, `only: [keys]`, is the one
seam for the older stories: it lists the packages that may still use a story name the moved stories may not. The
first file is seeded from today's scan, so today's code passes; after that a person edits it and `--write` never
touches it. Not a byte of `index.html`, `shared.js`, `engine.js` or any story changes: no release, no VERSION,
FORMAT or COLLAB_V. Grouping `HOST.collab` on the page itself (`HOST.collab.story` and so on) is not done now: it
would mean a shell release, ten packages renamed and the flat names kept beside them.

**The interface.**
- `tools/spec/surface.json`: `{ about, files, host: { <name>: { g, only?, forms?, why? } }, collab: {...},
  unused: { host: [], collab: [] } }`. `g` is `story`, `shell` or `tools`, the lowest audience allowed. `only`
  narrows a story name to the keys listed and may only shrink. `forms` splits a member by its second name
  (`HOST.bench.ab` story, the rest of `HOST.bench` tools). `files` maps folders and globs to audiences, so a new
  module that matches none fails the check instead of falling through.
- `only` is legal only for a name no engine part uses (an engine part reaches every story); the check refuses an
  `only` name used in `tools/engine/`. So `HOST.focus`, which the engine uses, is plain story.
- `tools/spec/scan.mjs`: `audienceFiles`, `allowed`, `groupBreaks`, `seedSurface` (pure functions). They build on
  the file list row 1 exports, not on the hand lists `storySources`, `toolSources` and `SHELL_FILES`.
- `tools/spec/contract.mjs`: a static check `groups` (no page): each audience uses only what it may, and every
  name used is in a group. The static scan of names assigned as `HOST.x =` is the list of what exists; the page
  snapshot's `Object.keys(HOST)` is a second, partial look (modules set their members only when they load, and
  `HOST.globe` is never set).
- `tools/packages/check.mjs`: refuses a package whose own source files (`packages/<key>/src/`, not the assembled
  program with the engine in it) use a name outside the story group or an `only` name not listed for its key.
  `publish.mjs` runs `check.mjs` (`tools/packages/publish.mjs:178`), so authors meet the rule too.

Rejected: a frozen `HOST.api` in the page (bytes, a release, and nothing enforced without a Proxy, which costs
frame time); real sub-objects of `HOST.collab` now (two sets of names); the groups inside `host.json` (rewritten
by `--write`); a warning in `lint.mjs` (it never fails).

**The facts.**
- The story side's code reaches `HOST.collab` by direct calls only, with one alias in the studio
  (`tools/studio/engine/e6_items.js:1559` `const Co = HOST.collab`); no optional chaining or brackets (grep).
- The stories' own code calls `HOST.collab` in 10 packages; `ray` and `press` reach every story through the engine
  (`tools/engine/e5_xr.js:1288`).
- `HOST.bench.ab`, `hold` and `on` are a story-facing hook read by the engine (`e2_scene.js:2215`,
  `e5_xr.js:330`, `e6_panels.js:370`, `383`).
- Older-story names: `HOST.notes` (drawlab), `HOST.curKey` (flock, pass), `HOST.dev.on` (crowds, exposome, nmd),
  `HOST.globe` (airports, `packages/airports/src/sets/model.js:383`, a name the page never sets).
- `HOST.collab` is one literal at `tools/shell/shared/18-talk-and-live-sound.js:791`. The planner's counts of its
  members by audience (294 in all, about 55 with no caller found) come from a scratch scan not rerun; the builder
  recounts them.
- The contract's static checks open no page (`contract.mjs:87`).

**The steps.** No release; one merge to dev, pushed with the md files.

1. HOST names only. The four scan functions; `surface.json` seeded for HOST names (about 109), then the `only`
   lists and split forms edited by hand; the `groups` check in `contract.mjs`. The refusal cases are fixtures in
   `tools/spec/test-contract.mjs` on a fake root, not a hand edit: a story using a shell name, a tools name, an
   `only` name from another key, an `only` name used by an engine file, a studio-only name in a story, a name in
   no group, a file in no audience. Proofs: `test-contract.mjs` (those cases fail where they should),
   `contract.mjs --only scan,groups` green on today's tree, and `git diff --stat dev -- index.html shared.js sw.js
   engine.js packages` empty.
2. The package check refuses, on source files: `tools/packages/check.mjs` and one case in `test-check.mjs`;
   `check.mjs` green on airports, hello, drawlab and starter-net.
3. `HOST.collab` members and the page's second look: the members grouped (those with no caller listed as
   `unused`, reported not refused), the page snapshot compared, and `tools/spec/surface.mjs` writing the story
   group's table into `tools/packages/SPEC.md` and the collab table into `docs/agents/shared-rooms.md` between
   marks. Proofs: `surface.mjs --check`, then `node tools/docs/toc.mjs --check`, `rules.mjs`, `kept.mjs`.
4. The `groups` check joins row 3's one command.

**The older stories.** The one seam is `only`. The story group is seeded so today's code passes; no story is
touched or rebuilt. "Moved" means a package's key is in no `only` list. When a list empties, the name either
becomes plain story or leaves the story group. Airports' own leftover, the `HOST.globe` read, is a package change
(and pass takes that file, so it is rebuilt too), done when airports is next touched.

**The risks.** The seed records today's leaks as allowed; the `only` marks are a judgement read at review. A use
through an alias escapes the form-level check (one today, in the studio). Nothing runs differently on a device:
nothing for a worn headset or two devices in a room to show.

**The size.** S to M. One Opus builder (0.8 to 1.2M), one Sonnet review (0.2M), one Opus fix round (0.4M): about
1.4 to 2M, by this repository's record perhaps up to 3M. No release. If it splits, steps 1 and 2 first.

**The rules that change.** AGENTS.md, "The shell and stories": a story's and an engine part's code uses only the
story group of `tools/spec/surface.json`; a new HOST name or `HOST.collab` member is placed in a group when first
used. `tools/packages/SPEC.md` (the rule and the generated table), `docs/spec/README.md` (host.json records,
surface.json prescribes), `docs/agents/shell.md` ("How modular things are"), `shared-rooms.md`, `testing.md`,
`layout.md`.

### Row 9: One table of the shell's headset settings

**The design.** A small registry, `HOST.settings`, goes in the module that holds `HOST.audio` (the part named
"host and sound" today; row 5 names it by module), before `HOST.audio` and `HOST.xr` read their values at boot.
Each true setting is declared once as data beside its owner: its name, its storage key, its default, the raw words
it is stored as, its scope (this device, the room's look, or this device's own over the room's default), whether
the room's reset reaches it, and its link word. One store owns `localStorage` and the try/catch. Behaviour stays
the same: the owners keep their values in memory and every getter and setter name; only their read at boot and
their write on set go through the store. The scope is the shell's headset settings, not every storage line: the
three.js chooser (`tools/shell/index/02-body.html:188-214`, which reads `threeRev` and `devMode` before HOST
exists), the stories' language keys (`tools/engine/e3_story.js:952-1040`), the studio's store, `output.js` and the
bench keep their own. The menu rows, the phone sheet and the dialog are not drawn from the table in this row:
they word the same setting differently, and the page as data is row 11's.

**The interface.**

```
HOST.settings = {
  def(spec)            // one setting; a second def of the same key throws
  load(key)            // the decoded stored value, or the default
  save(key, value)     // encoded and written; a value equal to an unset word removes the key
  raw(store), put(store, rawOrNull)   // remembered state and test switches: the same one try/catch
  get(key), set(key, v)               // the owner's getter and setter
  list()               // every spec, for the reset check, the tests and the Debug tab
}
spec = { key, store, def /* a value, or a function where it depends on the device */,
  kind: 'bool' | 'pick' | 'num' | 'json', on, off /* null: the key is removed */, values, min, max,
  scope: 'device' | 'room' | 'ownOverRoom', reset: '<row words>' | false, link: '<word>' | false,
  mem: false /* true: keep a page-only copy when storage is blocked, as focus mode's helper does */,
  get, set }
```

- Store keys and raw words unchanged, so installed headsets, the bench's raw put-back (`bench.js:127-160`) and the
  tests' keys set before load keep working.
- Values stay in the owners' memory: `look()` and `labels()` are read a dozen times a frame.
- The defs of sound effects and occlusion are declared in the shell's table, their getters stay in `sfx.js` and
  `occlusion.js`, so `list()` is the same whether or not those modules have loaded.
- Camera mode's wrappers of `HOST.xr.labels` and `sig` (`shared/16:401-407`) stay; `get` calls the owner's name.
- No store-wide revision in the menu's signature: automatic quality writes `xrAqScale` mid-session (`04:455`), and
  a repaint would upload the whole menu card (the v136 fault).

Rejected: one JSON blob under one key (every headset's choices migrated, the bench's put-back broken); getters
reading storage on each call (frame time); the table in `shared.js` (too late at boot); moving the room's
resolution into the store (the look key and the narration rules); the reset rebuilt from the table (each row's
reset is a hand-written closure of side effects, `shared/05:283-305`, so little is gained); the 22 link lines as one
loop (each parses differently, `index/10:700-726`); the menu, phone sheet and dialog rows from the table (row 11).

**The facts.**
- The reset is 18 hand-written rows (`shared/05:283-305`); the collab test counts 18 (`tools/collab.mjs:6037`).
- Four local storage helpers (`index/03:122-123`, `index/07:264-265` and `431-432`, `shared/01:166-167`); the one
  in focus mode keeps a page-only memory when storage is blocked. The planner counts 84 literal keys and 67
  "storage blocked" catches (a scratch count; the builder recounts).
- The words differ by key: `on`/`off`, `1`/`0`, `circle` or removed, `all` or removed, `shown` or removed, `0.9`
  or removed (`index/04:156-176`, `index/03:133`, `shared/18:10-12`, `shared/04:353`, `shared/07:450-461`,
  `shared/11:507`, `index/04:455`).
- Device defaults: sharp text by browser and its size half on a Quest (`index/05:399`), occlusion `depth`
  (`occlusion.js:914`).
- Stories read settings only through names that stay: `xrLabelMode`, `xrCardMode`, `xrFreeOn`, `xrSig` in the
  engine (`tools/engine/e5_xr.js:145-151`, one copy in `engine.js`, none in any `main.js`); only the tutorial reads
  `HOST.xr.voice` itself.

**The steps.** One shell release; FORMAT and every COLLAB_V stay.

1. A Node test written first, from the old code's words: a table typed from the old getters and setters, and each
   old getter run against a storage seeded with every word it ever wrote, before and after. It covers the three
   blocked-storage behaviours of today's helpers.
2. The store and the defs: `HOST.settings` before `HOST.audio`; every true setting declared beside its owner; the
   boot reads and set writes through `load` and `save`; remembered keys through `raw` and `put`; the four helpers
   become thin aliases. Builds: `node tools/paste.mjs`, `node tools/release.mjs` (`sfx.js` and `occlusion.js`
   stamped again).
3. A check instead of a rebuilt reset: every def's store key is named in exactly one reset row or in an explicit
   skip list (a Node check over `list()` and the reset table); and a smoke check that moving each def off its
   default leaves airports' and the studio's `collab.state()` unchanged, and that only room-scope defs change the
   look. Bump VERSION, `whatsnew.json`.

Proofs: `node --check`, `paste.mjs --check`, `release.mjs --check`, `scan.mjs --check`, `contract.mjs` (a new HOST
name: `--write` with the diff read); the round-trip test; smoke blocks one at a time: headset settings, frame rate,
bodies, auto quality, sharp text, stick moving, occlusion, phone ar, focus mode, developer mode, bench (its borrow
and put-back); collab `--reset` and `--narration`. On q3x after the release has reached it: a script job that
prints `HOST.settings.list()` values beside the old getters (the device defaults: sharp text, its size, 90 Hz); a
set and put-back of hz, fps and automatic quality; the routine short run against the last release's.

**The older stories.** Nothing moves for any story, airports included: settings are the shell's and stories only
read them through `HOST.xr.labels()`, `cards()`, `free()`, `subs()`, `sig()`, `voice()`, `HOST.panels` and
`HOST.sfx`. Those names are the one seam and keep their behaviour. "Moved" will mean, later, the engine's
`e5_xr` reading `HOST.settings.get(...)`, which reaches every story at once through `engine.js`; tried on airports
and the starters first.

**The risks.** A wrong word or default quietly resets a choice on every installed headset (the round-trip test
and the q3x print guard it). A def placed after its reader throws at boot (every suite sees it). Two devices in a
room: the look and the own subtitles and narration are untouched; collab rounds cover them headless.

**The size.** M. One Opus builder (about 1M), one Sonnet review (0.2M), one Opus fix round (0.4M), one Sonnet q3x
check (0.2M): about 1.8 to 3M. One shell release.

**The rules that change.** AGENTS.md's rule listing the headset settings becomes: a headset setting is one def in
`HOST.settings` (key, default, scope); none is ever in a story's `state()` or `collab.state()` (the smoke check
holds it). `docs/agents/shell.md`: the storage-key sentences in the settings sections point to one new section
"Settings (HOST.settings)" with the table; `shared-rooms.md`, the reset's paragraph (the key check). The review's
cost "add a new headset setting: dear" becomes fair once row 11 lets the menu read rows.

### Row 10: One loader, and the developer tools as folders, the bench last

**The design.** One loader, `HOST.mods`, and the names the code already uses: `HOST.mods.load('<name>')` and
`HOST.<name>`. That pair is the one seam, so no story, engine part or tool call site changes. First the three
hand-written loaders (flight, the bodies with their joints, the output page's library) become entries of the
loader's table, fingerprinted, fetched from the app's root. Then the extras slot learns developer tools: a
`dev: true` extra registers by setting its HOST member, so its file moves byte for byte. For a name not in its own
table, `HOST.mods.load` asks the slot. Then the tools move one release at a time by `git mv`: the notebook, the
takes, the performance run, a proof run on q3x, the bench last. Removing a folder (and scanning again) removes the
tool: every call site already checks `HOST.<name>` first.

**The interface.**
- The loader's table (module "packages and loading"), stamped from row 1's list with its fingerprints: `name ->
  { file, fp, after?: [names], makes?: 'global' }`. New: flight; ik (`makes: 'makeIK'`, `ik.js:73`); bodies
  (`after: ['ik']`); out. `HOST.flightLoad` stays as a one-line alias, so the built studio needs no rebuild.
- One root for every entry and every extra: today `HOST.mods` fetches relative to the page (`06:185`), while the
  bodies and output loaders use `appRoot()`, which gives `../../` on a `/s/<n>/` page
  (`tools/shell/shared/01-head-and-session.js:384`). The loader takes the same test, shared by the page and
  `shared.js`, so nothing is fetched from a new address. The table's `engine` and `globeLand` entries, which every
  story takes at opening, keep their bytes.
- `extra.json` gains `dev: true`, `global` (the HOST member the file sets, unique, not one the shell sets),
  `link: 'shell' | 'notes'`, and `needs` required for a dev extra (older shells refuse it, `06:244`, instead of
  loading it as a game at a headset session, `06:304-305`). The scan accepts the fields and refuses `controls`,
  `menu`, `room` and `load: 'xr'` on a dev extra.
- The slot: register by global; `each`, `xr`, the effect hooks, `frame`, `menu` and `line` skip dev extras (the
  shell already calls `HOST.takes.frame` and `.menu`, `05:272`, `shared/08:85`); `link` links them (both tools'
  `link` is plain assignment: `notes.js:1365`, `takes.js:1208`); new `tool(name)` and `fps()`. The studio's
  goggles list filters `!m.dev` (a studio rebuild).
- `sw.js` `takeMains` (line 122) skips dev extras; a dev file fetched once is kept by its fingerprint.
- Reaching a running page: the relay already tells an extras index change as a shell file
  (`relay/server.mjs:2046-2049`), and the page reloads on it (`08:409`), which the bench accepts as kind `shell`.
  So no new reload kind; the static main site picks the change up at its next reload.
- The bench's automatic plans compare the shell id and the packages' fingerprints (`bench.js:501-527`); once the
  measuring tools leave the shell id, a change to them would post no short run. The extras' fingerprints
  (`fps()`) join that signature, added while `bench.js` is still at the root; no measuring code changes.
- Folder keys: `extras/notebook/` (not `notes`: `sw.js:288` never caches a path with `/notes/`), `extras/takes/`,
  `extras/perfrun/`, `extras/bench/`.

Rejected: a second folder `devtools/` (a second index, worker route and scan); the tools in the loader's table
only (not removable by folder); wrapping each tool in a factory (bench.js would lose its byte-for-byte move);
dev extras only in developer mode (a room's Record every device loads the notebook on every device,
`shared/05:449`; a copy with takes plays anywhere, `09:326`); a new reload kind `extra` (the relay already pushes).

**The facts.** The four tools are 490,277 bytes and flight, bodies, ik and output 307,130 (`wc -c`); all eight are
in `sw.js` SHELL (line 15). `HOST.mods` knows seven names (`06:142`), `linked()` hard-codes two links
(`06:165-173`). The bench and the performance run load other tools by name through `HOST.mods` (`bench.js:130`,
`779`, `2023`, `2945`; `perfrun.js:619`). No story or engine part loads these tools; stories read only
`HOST.bench.ab`, `on`, `hold`, `HOST.notes` (drawlab) and `HOST.needBodies` (tutorial), each guarded.

**The inventory.** About 85 sites in about 35 files: the loading module (table, load, linked, loaded, the slot,
the developer cards), `shared.js` (station icons, phone AR, menu buttons, the duplicate notes link at
`shared/18:1202`, removed only once the slot links), `sw.js`, `relay/server.mjs` (two lists), `release.mjs`,
`tools/live.mjs`, `tools/spec/scan.mjs`, `contract.mjs`, `test-contract.mjs`, `tools/docs/arch.mjs`,
`tools/collab.mjs`, smoke parts 26, 27 and 28, `relay/test.mjs`, `tools/notes/test.mjs`, `tools/bench/test.mjs:247`,
`test-tool.mjs`, `test-overview.mjs`, `cmd/overlay.mjs`, `tools/packages/scan.mjs`, the studio's goggles,
`README.txt`, and the docs.

**The steps.** Each a shell release; FORMAT and every COLLAB_V stay.

1. One loader: flight, ik, bodies and out on the table with one root. Proofs: `paste`, `release`, `scan`
   `--check`; `contract.mjs`; smoke blocks bodies, goggles, spaceship, headset, start page headset; collab
   `--output`, shown to run on a `/s/<n>/` address (or a round added); `node tools/studio/test-ik.mjs`; q3x: the
   short run against the last release's. Untested until worn: the goggles, people's bodies in a room.
2. The slot learns developer tools, tried with a throwaway dev extra in a test fixture; no file moves. The scan,
   `sw.js`, `fps()` in the bench's signature, the goggles filter. Proofs: `scan.mjs --check`, `check.mjs`,
   `node tools/bench/test.mjs`, smoke developer mode, headset, spaceship (an ordinary extra unchanged).
3. The notebook moves (`cksum` the same before and after). Proofs: `node relay/test.mjs`, `node tools/notes/test.mjs`,
   collab `--recall` (the notebook on devices without developer mode) and `--reload`; a headless offline check
   that the notebook comes from the cache after one online load.
4. The takes and the performance run move; the developer cards and menu buttons offer the performance run only
   when listed. Proofs: `cksum`; smoke takes, perf run, developer mode, focus mode, bench; collab `--reload`; q3x:
   the short run, then `bench.mjs run dev` against two baseline runs taken before step 1.
5. The proof before the bench moves (no release): on q3x, two runs of the same plan (`run dev` and `whole
   airports`): the same verdicts, each story's median frame time within the spread of the baselines, equal draws,
   triangles and textures. Written up in `docs/headset-runs.md`.
6. The bench moves. Its boot keeps bench mode while the extras index or the file is slow or missing, retrying
   instead of forgetting the bench room; a case in `tools/bench/test.mjs` serves the index late and then 404 and
   checks it. Proofs: `cksum`, `test-tool.mjs`, `test-overview.mjs`, `contract.mjs`, smoke bench; q3x: the
   release's short run starts by itself, status shows the bench's fingerprint, the step 5 plan compares equal;
   then a comment-only change inside `extras/bench/` pushed: the headset reloads at idle and status shows it.

**The older stories.** Nothing moves for any story: where a file lives is decided inside `HOST.mods` and the slot
alone. "Moved" could mean, after row 8, a story reading its A/B switches through a declared hook instead of
`HOST.bench`; that is row 8's.

**The risks.** A bench headset whose boot cannot read the extras index loses bench mode (step 6's retry and test).
A page on an older shell asks for root files the server no longer has until it reloads (developer devices only).
A developer device that never fetched a tool online has none offline (bench headsets are always online). Only a
worn headset shows: the goggles and bodies through the loader, the takes' rows, an offline developer headset. Only
two devices in a room show: Record every device, people's bodies. No per-frame code changes; step 5 guards the
recorder the bench measures through.

**The size.** L. Five shell releases, each one Opus builder, one Sonnet review, one Opus fix round, plus two
Sonnet measuring agents: about 7 to 10M tokens. Step 1 stands alone and is worth shipping even if the rest waits.

**The rules that change.** AGENTS.md layout: the shell's modules on one table (sfx, occlusion, flight, ik, bodies,
output); the notebook, takes, performance run and bench are developer tools under `extras/`. AGENTS.md releases: a
change inside an extra's folder needs no VERSION. CLAUDE.md "The headsets": a change to `extras/bench/` is no
release; it has reached the headset when status shows its fingerprint. `docs/agents/bench.md` ("After a push"),
`shell.md` (modules on demand, extras), `extras/README.md` (the fields, why `notebook`), `testing.md`,
`releases.md`, `layout.md`.

**The questions asked, and the owner's answers** (multiple choice, 17 December 2026, about 16:04 UTC):

- How the twelve older stories with their own returned object move onto the declared hook (row 7): "as stated before
  we can move them all in one once we have a stable system in place". So all twelve in one batch, when the owner calls
  the system stable, not straight after airports; the stop-gap in the shell stays until then. This was already the
  owner's standing answer: it is not asked again for a later row.
- Whether the written list of `HOST`'s groups stays a file the checks read or also becomes objects on the page (row
  8): *The written list only*. No byte of the page changes, no release.
- Which settings the room's reset covers (row 9): *Every true setting*. Everything except anchors and the three.js copy
  goes back to its default, on pages and preview cameras in the room too. This is a change in behaviour, so row 9's
  first release is no longer "no change in behaviour" for the reset: the table marks only anchors and the three.js copy
  as skipped, the release says so in `whatsnew.json`, and the smoke check of the reset is rewritten for it.
- How far the one loader takes the goggles' flight game (row 10): *Onto the one loader*. A folder of its own stays a
  later step.

**The owner's go** (17 December 2026, about 17:08 UTC, multiple choice): *All of group B*. Rows 7 to 10 are built in the house way, a shell release at a time, each measured on q3x where it touches the shell: the declared hook (row 7) and the one loader (row 10, its first step) first, built side by side and released one after the other; then the written list of `HOST`'s groups (row 8, no release), the settings table (row 9) and the extras' slot for developer tools; then the notebook, the takes and the performance run as folders, a proof run on q3x, and the bench last. Said: 13 to 20M tokens. The same dialog: the seven merged worktrees and branches of the day *Remove all seven* (done), and the guard hook's reason for a bare `--blocks` *Reword its reason* (done; the hook's test passes 1,510 of 1,510).

### Group C's plans (rows 11 to 16), written on 18 December 2026; the owner chooses

The owner tried v383 worn on 18 December ("everything felt good", headset runs part 105) and chose *Plans for all six
rows*. Written read only as `wf_5ba42cb7-f56` (13 agents: six Opus planners, six Sonnet critics, one Opus integration;
1.97M tokens against about 2M said), final wording below. The order of what is left is the owner's: the whole shell
and the modules first, these six rows; the twelve older stories move onto the declared hook only after them, in one
batch. So no plan here moves a story, and each keeps the one seam (`legacyInfo`) working at every step. Nothing is
built until the owner has chosen.

**The order: 15 and 14 side by side, then 16, then 13, then 11 with 12 built alongside.**

1. **Row 15 (the room test as rounds)** and **row 14 (the relay by family)** first, side by side. Neither changes an
   app file, so neither needs a release or a headset, and they touch different files (`tools/collab*` against
   `relay/` and the stamp tools). Row 15 goes first among all rows because every other row uses the room test as a
   proof: done first, they rerun one round with `--round` and edit a small file, not a 14,000-line one. Its two long
   runs must have the machine to themselves, so row 14's whole `relay/test.mjs` runs are not run at the same time as
   them. Row 14's three pushes each restart the test place's relay and wait for our measuring jobs.
2. **Row 16 (HOST.xr by concern)**: the smallest shell release (index part 05 only, no shared.js), M, with its own
   q3x round. It shares no file with rows 13 or 11 and can be built while row 15 runs; it is released first of the
   shell rows.
3. **Row 13 (the studio as a page)**, two small shell releases. This corrects the order told to the owner: it goes
   before row 11, not with the studio's rows at the end. It removes STUDIO, PAGE_ROW and the scene circles from parts
   04 to 09 and 18, so row 11's units take fewer names and carry no studio special cases. It also goes before row 12
   because its step 2 edits `e10_app.js`, a file row 12 touches too.
4. **Row 11 (shared.js as units)**: step 0 (tools only) may be built during rows 16 and 13; its wraps go one shell
   release at a time after row 13.
5. **Row 12 (the studio's records and kinds)** builds in its own worktree alongside row 11 (studio files only, no
   shared.js part), but its studio releases interleave with row 11's: one shell release at a time, each measured
   on q3x before the next. Its step 0 is tools only and can run any time.

What leans on what: every row leans on row 15 for cheaper proofs; row 11 leans on row 13 (fewer takes); row 12 leans
on row 13 for `e10_app.js` and the seed-version check; row 14 leans on nothing. Two rows that cut a shell release (16,
13, 11, 12) never release at the same time.

**The size, a row a line.**

- Row 15, the room test as rounds: 4 agents (builder, review, fix, runner), 1.6 to 2.9M said, up to 4M.
- Row 14, the relay by family: 12 agents (4 builder rounds of 3), 4.5 to 8M said, up to 10M.
- Row 16, HOST.xr by concern: 4 agents, 1.2 to 2.1M said, up to 4M.
- Row 13, the studio as a page: 5 agents (builder, review, fix, 2 measuring), 1.3 to 2.2M said, up to 3M.
- Row 11, shared.js as units (steps 0 to 3): about 14 agents, 6 to 9M said, up to 15M (alignment and the menu later,
  5M or more).
- Row 12, the studio's records and kinds: about 17 agents (5 steps of 3, 2 more measuring), 7 to 10M said, up to 15M.
- Total: about 56 agents, about 22 to 34M tokens said; with the house's two-to-three-times record plan for up to about
  51M.
- Shell or studio releases: row 16 one, row 13 two, row 11 four, row 12 four: eleven, one at a time, each measured on
  q3x.

**The owner's answers (18 December 2026, about 19:40 UTC, multiple choice):** how much to build, *All six, in the planned
order* (the main conversation reports after each row and each release, and the owner can stop it between rows); the
relay's route table, *Yes, as its last step*; the shared-room code's wraps, *Talk, trackers, camera* (four shell
releases; alignment and the menu checked but not wrapped); the studio's kinds, *Both halves*. The questions as asked:

1. **Room units.** The shared-room code (shared.js) gets its units written down and checked, with no change to the
   file. After that, how far should we go in wrapping units in their own closures, each wrap a shell release
   measured on the Quest 3?
   - *Talk, trackers, camera (Recommended)*: Four shell releases: talk, the trackers, camera mode and phone AR.
     Alignment and the menu stay checked but unwrapped until they are less tangled. About 6 to 9M tokens.
   - *The check only*: No shell release. The check refuses any new crossing between units, and the code stays as it
     is. About 1 to 1.5M tokens.
   - *Every unit, the menu too*: Also alignment and the menu wrapped now, about two more releases. Their written
     surfaces are very wide (99 and 261 names), so the gain is small. 5M or more on top.
2. **Studio kinds.** The studio's records will be described once, so a field can no longer be lost on Save. Should the
   studio's item kinds then also get a registry, replacing the 779 tests of a kind's letter spread over 41 files?
   - *Both halves (Recommended)*: Two more studio releases: first screens, link cards and data networks (about 20
     copied chains), then the other ten kinds and the item card. Each measured on q3x.
   - *Screen-like kinds only*: One more release. The other ten kinds keep their if-chains until a new kind is added.
   - *Records only*: Stop after the description. The lost-on-Save risk is gone; the letter tests stay as they are.
3. **Relay table.** The relay is first split into a file for each family of endpoints with every answer kept byte for
   byte. Should the same row then replace the 28 hand-copied 'method not allowed' answers and the body limits with
   one route table?
   - *Yes, as its last step (Recommended)*: Tests for every answer's status, Allow header and order are written first
     against today's relay, then the table. About 1.5 to 3M tokens more; a new endpoint becomes one row.
   - *Move only*: Each family keeps its own guard lines. Safest, about 3 to 5M tokens in all; adding an endpoint stays
     as it is today.
   - *Also the rooms core*: Also make joining, writes, takeover and the bench crowd a pure module with its own tests.
     About 2 to 3M more, with care around message order.

**Built of group C so far** (each row as it lands)

- **Row 15, the room test as rounds with a runner: built, reviewed, fixed and merged** (18 December 2026, merge `1b82aac`, pushed at about 23:05 UTC; tools and docs only, no release). `tools/collab.mjs` is a runner of 125 lines (14,498 before). Its rounds are 46 files in `tools/collab/`, loaded in name order: `00-main` to `35-output` in the main run's order, then `36-p2p`, `37-near` and `38-names`, then `40-follow` to `46-calib`, which run only by their flag. Each registers itself once with `def(id, { flag, flagId, about, main, stories, options }, run)`: that one call replaces the header paragraph, the flag rows, the constants, the dispatch lines and the main-run lines. What the rounds share is in `head.mjs` (the run's state, `check`, `round`, `def`, the browser, the relays, the pages), `kit.mjs` (the pose maths, the pretend headset, `setRoom`, following a person) and `stories.mjs` (`STORIES`, `applyKeys`); no round imports another. The split was done by a script on the TypeScript parser, each statement moved with its comments; no body line changed (the checks' names give the plan's checksum `3171930681 126821`, 864 checks). New: `--round <id,...>`, `--keys <a,b>` (it always keeps the last story, flock, and says so when the chosen rounds have no per-story part), round flags given together each run, and the cheap check `collab-flags` in `node tools/checks.mjs` (every round's flag and every flag of the runner is named in `docs/agents/testing.md`; on its first run it found `--three` missing there). The plan said 47 round files: its own count adds up to 46. Two deviations, both kept: the round files load before the command line is read, since the flags come from their registrations (`OPT` is null until `configure`, so a round that read a flag while loading would fail in the cheap check); and steps 2 and 3 came as one runner. The whole run before and after, each alone on the machine: 40 rounds in the same order, 987 ok and 3 failed both times, the same three known reds (headset Recenter in explore, the arc's grip, the camera in the headset's people list); the main part 700 s on `dev`, 635 s after. One Sonnet review (four low findings), one Opus fix round (three fixed, one needs no change). Not run on the new runner: `--three 128` and `--port` (passed through as before).
- **Row 14, the relay by family, its first push (steps 1 and 2): built, reviewed, fixed, merged and pushed** (18 December 2026, merge `bacf885`, pushed at about 23:05 UTC; the relay only, no release). `relay/http.mjs` holds the shared answers (`reply`, `json`, `plain`, `noStore`, `answerEarly`, `smallBody`, `binBody`, `sendBytes`, and `makeCors`, since the CORS answer needs the server's origin rule). `relay/api/` holds five families, each a factory `make<Family>Api(ctx)` returning `{ prefix, handle, ... }`: `bench.mjs` (the bench, the overlay, groups, the system traces, preflight; `start()` for the 5 s sweep), `notes.mjs` (the notes and the run logs), `nets.mjs` (shared networks), `logs.mjs` (the headsets' `POST /api/log`) and `rooms.mjs` (health, ping, near, the rooms list, a new room, one room and its reload order; `GET /api/health` is the family's `open()`, answered before the password). `relay/server.mjs` is 3,489 lines (4,603 before); its `api()` is CORS, then the family by prefix, its open answers, the password, the family's handler. Scenes, prefabs, the watch and the trackers are still written out there (step 3). Every handler moved line for line with its own guards; the old shared 405 line is split by path (the paths do not overlap). The proofs: a free-name check after each cut (eslint's `no-undef`, its config outside the tree), which found one hidden dependency (`BENCH_GID`, still used by the keep code); a differential probe of 6,592 identical requests to `dev`'s relay and to the branch's (4 configurations, 59 paths, 5 methods, with and without the password and an Origin, large bodies for the 413 answers): every status, header and body the same once times and random codes are masked, the start-up lines too; and the relay's whole test on the merged tree (`node relay/test.mjs`: 1,949 checks passed, none failed, 263 s). One Sonnet review (three stale references in comments and docs), all fixed. The builder said one slip of its own: an `rm -f` of a scratch file that did not exist yet (nothing was deleted). Red on this machine and on an unpacked `dev` alike, so not this branch's: `tools/bench/test.mjs`'s ghost-hands check and `tools/notes/test.mjs`'s silent-microphone check. Only a deploy shows the proxy headers, R2 and CORS from a real page; only the owner's devices a worn room rejoining after the restart. **After the push** (23:03 UTC): the test place's relay restarted with the new code (uptime 84 s at 23:05), q3x and q3u asked again within a minute, a short script job on q3x came back in 2.2 s (`20261218-230646-hxaa`, a round trip, no measurement), and the relay answers health (one kept room, as before the push), ping, the rooms list and an unknown room's 404 as before.
- **Cost.** `wf_578f2582-733`: 6 agents (two Opus builders, two Sonnet reviews, two Opus fix rounds), 1.14M tokens against 3 to 5M said, 3 h 12 min (the room test's whole runs).

- **Row 14, the relay by family, its second push (step 3): built, reviewed, fixed and merged** (18 December 2026, merge on `dev` at about 23:47 UTC; the relay and the tools that read its stamps, no release). `relay/api/files.mjs` (`makeFilesApi`) holds the app's files: the types, content tags, packed copies, `serve`, `sendFile`, `sendBuf`, the page heads and the upload page, with the three stamped lists (`APP_FILES`, `APP_DIRS` with `APP_DEEP`, `SHELL_FILES`) and the fingerprint's copy at its top, in column 0, where the stamp patterns find them. `relay/watch.mjs` (`makeWatch`) holds `--watch` and `--build` with `GET /api/watch`. `relay/api/scenes.mjs` (`makeScenesApi`) holds the scenes, uploads, prefabs, the scenes' change stream, R2 and the `/scenes/` file route; `relay/api/video.mjs` is made inside it. `relay/http.mjs` gained `sse`. `relay/server.mjs` is 1,829 lines (3,489 after the first push, 4,603 before the row); its `api()` holds only the families and the trackers' route. Each section was cut line for line by a script and its factory is called where the section stood, so the start-up order and the SIGTERM order are unchanged. Outside the relay, `tools/lib/app-files.mjs`, `tools/lib/fingerprint.mjs`, `tools/release.mjs`, `tools/bench/test-tool.mjs` and `tools/lib/manifest.mjs` look for the stamped lists and the fingerprint in `relay/api/files.mjs`; a stamp whose text is not found fails `node tools/release.mjs --check` (shown twice on a scratch copy). The proofs: a differential probe of 36,726 identical requests to `dev`'s relay and the branch's in 8 configurations (static with the watch and a password, without, public behind a proxy, bare with `--app`, a scenes folder with and without ffmpeg, read only, R2's stand-in; 9 header sets, 5 methods, real uploads, layout saves and removes): every answer and every log line the same, masked only for the port, dates, job ids, the packed form of a HEAD and the tally windows; the first push's probe again (6,592 the same); the free-name check clean; the relay's whole test 1,952 of 1,952 on the branch and again on the merged tree (274 s); `relay/test-r2.mjs` 39 of 39; the bench tool's test 200 of 200; `tools/live.mjs` good; the smoke blocks takes, studio prefabs, recorder, paint, dnetconv and examples green. One Sonnet review, which ran the probe again itself (six findings: four doc lines pointing at the wrong file, the rest low), one Opus fix round (five fixed, one needs no change). The builder said one slip of its own: an `rm -rf` with no arguments in the scratch folder (it did nothing). **Pushed** at 00:46 UTC on 19 December with the two tools-only first steps, once row 16's baselines had ended; after it the test place's relay restarted with the new code (uptime 95 s at 00:48), q3x and q3u asked again within two minutes, a short script job on q3x came back in 2.1 s (`20261219-005033`, a round trip), the relay served the app's files with their types, tags and cache rules and none of its own files, listed its scenes, and answered health (one kept room) and ping as before. For step 4: the scenes family's start can end the process (the R2 start check), and the answers the route table's tests must pin are listed in the builder's notes (`wf_2b5a997f-301`).
- **Row 16, the headset session code by concern: built, reviewed and fixed; released as v385** (18 and 19 December 2026, branch `session-by-concern`; merged and released as **networks-v385**, commit `5a93f3f`, pushed at 00:50:52 UTC on 19 December, `FORMAT` networks-80 unchanged; both Quest 3s came to it by themselves within two minutes; the baseline at v384 and the measurement on q3x: headset runs part 107). Index part 05 (777 lines) is three parts: `05-headset-session.js` (190 lines: the two ladders, `watch`, `request`, ask and send), `05a-look-and-narration.js` (161 lines: the look and narration settings and members, fps and body) and `05b-frame-rate-and-quality.js` (450 lines: the refresh rate, foveation and scale, automatic quality, `frameTimes`). Every body moved byte for byte except the two planned edits: 05b wraps `HOST.xr.watch` and runs `layerWatch` first for a new session (the call order is unchanged: part 13's begin, part 11's extras, part 06's hook, then `layerWatch`, then the ladder), and `setHz`'s guard reads `HOST.session === HZ.s`. The proofs: a line-multiset comparison (only the frames, headers and the two edits differ); a lettered part sorts between 05 and 06 in every tool that lists the parts (28 parts); the contract test all kept; an old-against-new script with a pretend session whose two outputs are byte-identical (the same 47 settings keys in the same order, 92 `HOST.xr` members with the same types, the rate asked once a session before the ladder's open mark, `setHz` asking nothing with no session); two lasting checks of those rules in the smoke block *frame rate*; the smoke blocks auto quality, sharp text, frame rate, headset, start page headset, stick moving, eye lock, occlusion, phone ar, bench, away idle and headset settings green; the room test's rounds `--narration`, `--circles` and `--walk` good. One Sonnet review (two low doc findings), both fixed. Only a worn headset shows the ladders' early-close counting, the refresh rate a device grants and Sharp text's layers after a drop.
- **Cost.** `wf_2b5a997f-301`: 6 agents, 0.96M tokens against 2 to 3.5M said, 38 minutes.

- **Row 11, step 0, the units of the shared-room code written down and checked: built, reviewed (nothing to fix) and merged** (19 December 2026, about 00:10 UTC; tools and docs only; `shared.js` byte for byte, cksum `4162003078 1305466`). `tools/shell/units.json` records six units, each anchored on its first and last top-level binding, with what it gives, what it takes and which fields of the room's state `C` it reads and writes: talk (18:1-791: gives 40, takes 14, reads 8 fields, writes none), the trackers (11:483-970: 25, 53, 7, none), camera mode (16: 29, 57, 14, none), phone AR (17:1-187: 8, 33, 2, none), alignment (13 to 15:741: 99, 118, 22 read, 12 written) and the menu (08 and 09: 34, 261, 29 read, 2 written). `node tools/shell/units.mjs --check` is one of the cheap checks (0.3 s, no dependency): it lexes the pasted parts, walks them with one scope a function and a block, and is red when (a) code outside a unit names something inside it that the unit does not give, (b) a unit names an outer name or a `C` field its surface does not list, (c) a unit gives a `let`, (d) code that runs while the closure loads reads a const declared further down, (e) a unit's edges no longer fall where its anchors are, or (f) the table in `docs/agents/shared-rooms.md` ("The units of shared.js") is stale. `--fit` fits the lines to the anchors again and re-measures; a name that vanished is dropped, a new take is refused with its line (tried on a copy that pretends row 13's merge). The second gate, the TypeScript checker run from outside the tree, agrees on all 1,552 top-level names and 16,123 uses and on every unit's surface; how to run it again is in `tools/shell/README.md`. The planner's figures hold but for two: talk gives 40 names at 82 sites (the plan's range ran two lines too far), and the closure has 7 top-level `let`s (the plan counted parts 11 to 18 only); none is given by a unit. `AGENTS.md` took the units' line and a rule line and is 9 bytes smaller than before (47,036 with `CLAUDE.md`). `test-units.mjs`: 11 of 11.
- **A fault the units check found in the room's saved places, repaired in v386 (below)** (case (d); read again in the code by the review and by the main conversation). `placeOk` (shared part 13, line 80) tests a place's area with `AREA_ID`, and `placesLoad()` runs at line 139 while the closure loads, before `const AREA_ID` at line 241. For a stored place that belongs to an area of a room (it has a `pair`), that read throws; `placesLoad` catches it and empties the whole list. So a device that has ever kept a place for an area starts every page load with none of its saved places, and the next thing that stores places writes the shorter list over the stored one. A device whose places have no area is not touched. The check lists it as known (`_knownD` in `units.json`) until it is repaired: the const moves above `placeOk`, with a check that fails before and passes after, as a small shell release of its own.
- **Row 12, step 0, the studio's build refuses a top-level name declared twice: built, reviewed, fixed and merged** (19 December 2026, about 00:10 UTC; tools and docs only; the built studio byte for byte, six cksums the same). `tools/studio/top.mjs` holds the reader `test-prefab.mjs` had (`statements`, `declared`, `topNames`, `topClash`), now passing over comments and regular expressions, since the build reads the raw text; `tools/studio/build.mjs` uses it for its old guard and for the new refusal, which names the name and both places by file and line (shown on scratch copies; the three `let M` lines inside the workers' template literals are no false alarm). The built studio has 2,833 top-level names, none twice. The guard adds about 0.2 s to the build and to its `--check`. `test-prefab.mjs` keeps its 777 checks; the new `test-top.mjs` has 20 and runs with the own tests (`tools/test-own.mjs`). One Sonnet review (two low findings: the test removed its own temp copy, which it no longer does; the other needs no change).
- **Cost.** `wf_9c15ce4f-fe5`: 5 agents, 0.72M tokens against 1.6 to 2.5M said, 18 minutes.
- **Row 16, v385 measured on q3x against the v384 baseline: it holds** (19 December, 00:56 to 02:41 UTC; headset runs part 107; one Sonnet measuring agent, `wf_38ae883a-60f`, 0.15M tokens against 0.3M said). The same seven runs as the baseline, and one more whole airports run. The frame-weighted mean is within 0.02 ms of the baseline in all three pairs (airports whole +0.007 ms, ppicell whole +0.018 ms, the developer plan +0.004 ms). Missed frames are a little higher in every pair (airports 0.81 and 0.84 a second against 0.75 and 0.77, the extra run 0.93; ppicell 1.38 and 1.53 against 1.06 and 1.22; the developer plan 0.99 and 1.07 against 1.00 and 0.96), and v385's whole runs are above every earlier whole run of the same two stories on q3x. Script time is 0.13 ms (airports) and 0.26 ms (ppicell) above the evening's baseline in the whole runs, but chapter by chapter v385's airports figures are those of v374, v375 and v380 (parts 91, 92 and 97), and the evening's baseline is the low one; the developer plan, measured in the same two sessions, shows no step (+0.04 ms). The cut adds one call at a session's start and nothing per frame, and a cost per frame would show in the developer plan's steps too. A difference this small between two sessions cannot be told from the sessions' own drift without an A/B round, which the rule keeps for effects over 1 ms: **the missed frames and the script time are watched in the next releases' runs**. Automatic quality at 90 Hz: level 0 throughout in both, the rate's steps only (the baseline one soft step near the start, v385 one step 127 s in, 12 s at 72 Hz; one run each). Two v385 job records read *AR at 72 Hz* in their header: the session's rate when the job was taken, a step down of the waiting scene just before; the baseline's developer-plan records show the same.
- **The saved places' repair: built, reviewed (nothing to fix), merged and released as v386** (19 December 2026, branch `places-load-order`; **networks-v386**, commit `3c98870`, pushed at 02:45:00 UTC, `FORMAT` networks-80 unchanged; q3x and q3u on it by 02:48:47). `const AREA_ID` sits above `placeOk` in shared part 13 (line 80), words unchanged, with a comment saying why; `_knownD` in `tools/shell/units.json` is empty and the units check is green with no note. What the builder read in the code beyond the first account: only a version 4 store with at least one place that has a `pair` throws (a version 3 store forces `pair: ''`); the catch empties the whole list, and the older `roomFrame` key is not read either; nothing is written at load, but the next `storePlaces` or `storeSaved` writes the shorter list; and **the anchors go too**: at every headset session's start `HOST.anchor`'s tidy-up deletes each persistent anchor that `HOST.room.handles()` does not list, so a device already hit cannot get its places back and calibrates once more in each room. `placesLoad`'s other caller, `HOST.room.places({ reload })`, runs after the closure has loaded and never threw, which is why no round caught it. The new round `node tools/collab.mjs --placesload` (`placesLoadRound` in `tools/collab/22-places.mjs`, in the main run, about 1 s) stores three places, one an area's, does a real page reload, finds all three, writes the list again and finds all three stored: red on the page before the repair (no place read, the store removed), green after. The rounds for places, areas, the guide, joining by itself and calibration pass (22, 21, 43, 7 and 3 checks); the contract test all kept. With the release: a comment in index part 09 names `relay/api/files.mjs` (the relay review's third finding). **On the headsets**: neither Quest 3 holds an area's place today (read-only script jobs, counts only: q3x stores none, q3u stores five and lists five, on v385 and again on v386), so the fault was not live on them and the repair itself is shown only headless; whole airports once on v386 (job `20261219-025025-8jmk`): 8.397 ms, 0.87 missed a second, script 1.31 ms, no frame over 25 ms, as v385's three runs. Untested: a real area's place surviving a real reload and a new session; a headset already hit asking simply for one calibration.
- **Row 14, the relay by family, its last step (step 4): the seams and the route table: built in two rounds, each reviewed, merged; the third push** (19 December 2026, branch `relay-seams`, merge `9ca98f6`; the relay only, no release). **Round 1, the seams, a pure move** (cut by a script, word for word, only indented into factories): `relay/ws.mjs` (`makeWs`: the frame class and the cork; `makeUpgrade`), `relay/keep.mjs` (`makeKeep`: `--keep`, started where its section stood) and `relay/peer.mjs` (`makePeer`: the introduction server for peer to peer, with `PEER_PATH` and `PEER_KEY`); the stop is one function, `stopRelay()`, in the old order; `relay/server.mjs` 1,829 to 1,459 lines. Proofs: a scripted WebSocket session against the old relay, with and without a password (joins, writes, effects, pings, a fragmented message, bad UTF-8, a too-large frame, the same id again, a newer version taking over, the peer server's HTTP and sockets, then SIGTERM): every frame of every client and every log line the same; the `--keep` file byte for byte, read both ways. **Round 2, the route table, tests first**: `node relay/test.mjs --routes` (917 checks) pins every family's status, Allow, HEAD and the order of 401, 404, 405 and 413 as the relay answered before, green on the relay before any router existed (the reviewer ran the new tests against the older relay too); then `makeRouter(routes, { auth, missing, refuse })` in `relay/http.mjs` and each family's endpoints as a table of routes (`{ method, path, open?, body?, allow?, run }`), family by family, a commit each; `api()` is CORS, the family's router, else the password and 404. Proofs: three differential probes against the relay as it was (17,236 requests over every method on 141 paths with large bodies, and the two earlier probes of 6,592 and 36,726): every answer and log line the same; the whole relay test 2,872 of 2,872 (again on the merged tree); R2 39 of 39; the bench tool's test 200 of 200; peer to peer and live updates good; the room test's main run 1,022 ok with the three known reds and one microphone timing red that passes alone. Two Sonnet reviews found no defect (three low points: one already done, one a comment fixed with v386, one this note). **Left outside the table on purpose**, each because it answers before the method or the body and moving it would change the order of the answers: the app's files and `/upload` (`files.mjs`), `/scenes/...` (`sceneFile`), `/peerjs` (`peer.mjs`), the overlay helper's two 405s; and these body reads stay inside a route's run: a new note, run log or network (a limit per address first), a new room, a reload order and `/api/log` (413 with `Connection: close`), the bench's rooms, group sync and group room (a main-host check first), preflight, a picture and a raw trace, every scenes and video upload (Content-Length first). A new endpoint uses the table's `body` field only where its body read is a plain limit. **Where families answer differently today** (kept as they were; the owner could align any pair later): 405 with or without Allow; `not found` against `no such endpoint`; `/api/prefabs` answering 405 before its 404; `/peerjs` answering 405 before the password; three shapes of 413. With this the row is whole: `relay/server.mjs` 4,603 to 1,459 lines, a family of endpoints a file.
- **Row 13, the studio as a page with a written contract: both steps built, reviewed and fixed on `studio-page`; its two releases come next, one at a time** (19 December 2026; step 1 ends at `f8bc6c9`, step 2 is `474fbfa` with the review's fixes `eb2571e`). Step 1: the studio's entry in `stories/list.js` declares its room (`room: { lock: 'own', hide: true, pick: true, many: true, scenes: true, title, present }`), the shell reads it through `HOST.page(key)` and `HOST.pages()` (index part 14, group shell), and every site that named the studio by key reads the declaration instead (shared parts 01, 03 to 09 and 18, index parts 11, 14 and 26; part 13 untouched); the room's bytes, `FORMAT` and every `COLLAB_V` unchanged; a new cheap check `pages` (`tools/shell/test-pages.mjs`, 56 checks, mutation-tested) refuses a `STUDIO` name or a comparison with the key and counts the code lines that still say studio against a list that only shrinks; `units.mjs --fit` dropped one take of the menu unit. Step 2: the studio declares its own `info` (v 1) and `openStories`, so the shell's seam serves only the twelve older stories; `contract.mjs` gains a check of each opened story's `info.v`. `AGENTS.md` and `CLAUDE.md` come out 91 bytes smaller (the trigger cubes' send exception moved word for word to `studio.md`). Proofs: the contract test all kept after each step; the studio's own info equal to the seam's, member for member; four smoke blocks and eight room rounds green. One Sonnet review: nothing wrong, two low points, both fixed.
- **Cost.** `wf_e1ef3b10-7c5`: 10 agents (four Opus builds, four Sonnet reviews, two Opus fix rounds), 1.73M tokens against 4 to 6.5M said, 2 h 25 min; the measurement of v385 0.15M against 0.3M said; the write-up of part 107 0.18M (not said beforehand).
- **Row 13, step 1, released as v387** (19 December 2026, merge `842cd33`, release commit `dccd684`, pushed at 03:08:53 UTC; `FORMAT` networks-80 unchanged; both Quest 3s on it within three minutes). Merged through a branch at the end of step 1 (`studio-page-step1`, `f8bc6c9` with `dev` brought in): the three conflicts lay in generated tables of contents; `shared.js` and `index.html` merged in step with their parts; the units check green without a fit. On the merged tree: the page check 56 of 56, the contract test all kept, the smoke block *studio* 23 of 23, the room rounds for studio scenes and menus good. Measured on q3x: see the next entry of this block.
- **The relay's last step pushed and seen** (19 December, pushed at 02:58:48 UTC with headset runs part 107): the relay restarted on the new code (uptime 87 s at the first look after it), both headsets asked again within three minutes, health `rooms: 1` and the ping's flags as before, the rooms list `[]`, an unknown room 404, the scenes listed (17), the app's files served with their types, tags and cache rules, `/relay/server.mjs` and `/relay/api/files.mjs` 404, the kept jobs listed after the restart, a script job to q3x and back through the bench's routes (`20261219-030209-0eyn`, done), and the logbook pulled and sent through the scenes' routes. Untested: a worn room rejoining after such a restart.
- **Row 11, step 1, talk and live sound as an inner closure: built and reviewed (nothing to fix); waits for its release** (19 December 2026, branch `talk-unit`, commits `6a0105b` and `cc8c1ea`). Part 18's first 791 lines are the body of `const TALK = (() => { ... return Object.freeze({ 40 names }); })();` with one alias line after it, so no site outside was renamed and `HOST.collab` and `HOST.room` are member for member the same. **The hoisting trap, proved away**: the 40 given names are 29 functions and 11 consts; the functions were hoisted over the whole closure and are consts from the alias line on, so a read at load above the unit would throw. None is read at load outside the unit: the check's case (d) now treats the alias line's names as consts declared at that line (with a fixture), every callback that runs at load was read by hand (the enclosing functions of all 82 outside sites and the top-level statements of parts 01 to 17), and the per-frame and socket callers are guarded by `HOST.collab`, set after the alias line. The tool: `units.json` marks talk `"wrapped": "TALK"`; a new case (w) holds the table's keys, the alias line's names and the gives as one set, and (c) refuses a `let` handed out; `test-units.mjs` 14 of 14; the check about 0.25 s. Proofs: the unit's lines equal `dev`'s byte for byte once the wrapper and two spaces are removed (the reviewer's own script agrees); the TypeScript gate agrees on 1,492 names and 15,575 uses, and of 59,464 identifiers in `shared.js` 59,382 bind to the same declaration and the other 82 (the outside sites) to the alias line; in a headless page, old against new, `HOST.collab`'s 296 members and `HOST.room`'s 47 are the same, the 40 aliases are the very objects `TALK` holds, `TALK` is frozen and its state objects are not; the contract test all kept; the smoke blocks *talk*, *studio live* and *studio puppet*, `relay/test.mjs --talk` (49) and the room rounds for talk, hush and menus good. `shared.js` grows by 2,769 bytes. `tools/shell/README.md` holds the recipe, "Wrapping a unit", for the trackers' builder. Untested: frame time on q3x until released; Talk heard on another device (unheard).
- **Row 12, step 1a, the studio's records described once: built, reviewed and fixed; waits for its release** (19 December 2026, branch `studio-records`, four commits, the last `40763ed`). `tools/studio/engine/records.js` holds `makeRECS({ nets })`: the 13 kinds in layout.json's order, each with its letter, list, limit, place in the save's order and whether it is always written, and the traits of the fields that are not plain (a screen's `play` never in a file and kept by Undo, a data network's `card` kept by Undo, its `card.h` never in a file). Pasted before `e4_files.js` as `const RECS`. Derived from it under their old names: `LIMITS`, `LAYOUT_LISTS` and `LAYOUT_NAME`, layoutOut's order (one loop over `RECS.SAVE_ORDER`), what a file leaves out (`RECS.scrub`), Undo's two kept fields (`RECS.undoBack`), `ITEM_KEY`, collabApply's pattern and counter. **The proof**: `node tools/studio/test-records.mjs` (915 checks after the review; in the own tests): each table equals the literal it replaced; readLayout, layoutOut, keyOf, roomState, collabApply and Undo taken out of the build before (found by git, checked as an ancestor) and the build now and run over 14 scenes (the 13 committed layouts and the all-kinds scene): 117,171 bytes of saved text and 113,645 bytes of room state the same, Undo the same on 248 steps; a mutation in the save order and one in Undo each fail it. `test-prefab.mjs` keeps its 777 checks; nine studio smoke blocks, the room rounds for the studio and data networks, the contract test and the panels' comparison good. `FORMAT` networks-80 and no `COLLAB_V` in the studio, before and after. `stories/studio.js` grows by 1,459 bytes; only the `LIMITS` constant is read on a pane path, nothing is made per frame. One Sonnet review: no wrong behaviour, three low gaps in the proof, all closed. **Kept as they are and for the owner to decide** (no change without their word): keyOf leaves out a screen's `play` but keeps a held data network card's `h`, so a held card can make a scene look unsaved; and Undo puts a deleted screen back with its play state but a deleted data network back without its card. **Found beside it**: `xrsame --exact --keys studio` reports 46 differing values (the main panel's signature in the grip moments) even with the base against itself, so the tool shows them by itself; noted against the tool, not built.
- **Cost.** `wf_4f864ce2-873`: 5 agents (two Opus builds, two Sonnet reviews, one Opus fix round), 0.79M tokens against 3 to 5M said, 30 minutes.
- **v387 measured on q3x: frame time holds; the night's creep in the whole-story runs** (19 December, 03:15 to 04:38 UTC; `wf_4e400484-b61`, 0.15M tokens; written up as headset runs part 108 with v388). The developer plan twice: 8.408 and 8.407 ms, 1.08 and 1.09 missed a second, script 1.60 and 1.64 ms (v385: 8.399 and 8.406, 0.99 and 1.07, 1.60 and 1.62; v384: 8.400 and 8.398, 1.00 and 0.96, 1.53 and 1.61). Airports whole 8.406 ms, 0.98 a second, script 1.40 ms, and again 28 minutes later on the same page 8.402, 0.94, 1.41; ppicell whole 8.428, 1.57, 2.46. The studio's rows: the scene 8.52 and 8.72 ms with 34 and 52 missed in 10 s (v385: 24 and 32; v384: 17 and 29), edit idle 8.77 and 8.92, edit move 9.37 and 9.43 (v385: 9.28 and 9.42). **The creep**: airports' script time read 1.156 and 1.135 ms at 23:08 and 23:13 UTC (v384), 1.277 and 1.271 at 00:56 and 01:01 (v385, a fresh page), 1.347 at 02:37 (v385, the same page 1 h 44 min old), 1.306 at 02:50 (v386, a fresh page), 1.398 and 1.410 at 04:06 and 04:34 (v387, its page 55 and 83 minutes old); missed frames 0.75, 0.77, 0.81, 0.84, 0.93, 0.87, 0.98, 0.94 a second. It follows the clock and the page's age, not what a release changed (it rose inside v385 and across v386, which moved one const), and the CPU and GPU levels and the heat show no trend. Read as a drift of the session; **not proved**: a restart of the headset's browser, or old code on the aged session, would show it, and neither can be done from the cloud. Two things follow: from v388 on the first job on a release's fresh page is the whole airports run, and a diagnosis was started (`wf_ef6230b6-9fd`: a headless experiment over many story opens in one page, the night's records, the per-frame code and the bench's own sampler, then a check of each finding).
- **Row 13, step 2, released as v388** (19 December 2026, merge `70f9ce0`, release commit `bdb26da`, pushed at 04:40:42 UTC; `FORMAT` networks-80 unchanged). The studio declares its own `info` (v 1) and `openStories`; the shell's seam `legacyInfo` serves only the twelve older stories (`INFO_TODO`); `contract.mjs` checks each opened story's `info.v`; `HOST.page`'s block sits between two named marks the page check cuts by. On the merged tree: the contract test all kept, the page check 56 of 56, the smoke blocks *studio* 23 of 23 and *studio examples* 6 of 6. With it row 13 is whole. Measured on q3x: headset runs part 108.
- **Row 11, step 1, released as v389** (merge `37ff5a9`, release commit `ec74f54`): talk and live sound as an inner closure, as built (above); on the merged tree the units check, its 14 tests, the indent proof, the page check, the contract test, the smoke block *talk* and the room rounds for talk and hush good.
- **Row 11, step 2, the trackers as an inner closure: built and reviewed (nothing to fix); waits for its release** (19 December 2026, branch `trackers-unit` on top of `talk-unit`, commits `9b9799c` and `14e13ac`). Part 11's lines 483 to 969 are the body of `const TRACKERS = (() => { ... return Object.freeze({ 25 names }); })();` with one alias line (`TRK` is the unit's own state object, so the closure took another name); the table alone is frozen. The 25 gives are 20 functions and 5 consts; none is read at load outside the unit (the sites above the alias line sit in `onFx`, a settings default run later, `pump()`, `panelSig()` and `drawPanel()`). Of its 53 takes, 15 consts are declared below the unit (parts 12, 13 and 17), all read only inside functions called later. Proofs as talk's: the part equal to its base byte for byte once the wrapper and two spaces are gone (the reviewer's own comparison agrees); of 59,547 identifiers 59,496 bind to the same declaration and 51 (the outside sites) to the alias line; the TypeScript gate agrees on 1,463 names and 15,332 uses; a headless page old against new the same in `HOST.collab`'s 296 and `HOST.room`'s 47 members; the contract test all kept; the smoke blocks *trackers* and *studio trackers*, `relay/test.mjs --trackers` (53) and the room rounds for the trackers and menus good; `test-units.mjs` 15 of 15 (a wrapped unit in the middle of its part). `shared.js` grows by 1,859 bytes. The recipe in `tools/shell/README.md` learnt a unit in the middle of its part and takes declared below it. Untested: frame time on q3x until released (the trackers are pumped and drawn every frame); trackers from a PC in a real room.
- **Row 12, step 1b, the studio's other tables from the records: built, reviewed and fixed; waits for its release** (19 December 2026, branch `studio-tables` on top of `studio-records`, four commits, the last `816f5b4`). `records.js` now describes every field `norm` keeps, each kind's name and plural, the 18 records found inside a record (`SUBS`) and 29 capability lists (`CAN`, each a string of letters in the order the code reads them). Derived from it under their old names: `KIND_NAME` and `KIND_PLURAL`, twenty-three lists of kinds across the engine (`GRAB_KINDS`, `GROUP_KINDS`, `GH_KINDS` still the string `'opes'`, the sequence, press and network checks' short lists among them), the groups' need table, and prefab.js's tables through `makePREF(RECS)`; the pane orders stay by hand, held as fixtures. One change of form (`REFS`, `FILES` and `FOLDERS` keyed in layout order; nothing reads them but by a kind's letter) and one narrow difference (a prefab's clean drops `pf` only from a group, the only kind `norm` lets keep it). `test-records.mjs` has 2,059 checks: every field `norm` keeps against the description, each derived table against its literal, a prefab's capture and file and the groups' copy check byte for byte against the build before (48,511 bytes, 338 cases), step 1a's byte proof unchanged; mutations fail it. `studio.md`'s layout.json section is a table written by `test-records.mjs --doc` (a cheap check, `records-doc`). Nine studio smoke blocks, the room rounds for the studio and data networks, the panels' and the headset code's comparisons (0 differences; the 46 of step 1a's note did not show again) good. `stories/studio.js` grows by 5,666 bytes; nothing new runs on a frame, and the sequences' send check no longer makes a list a call. One Sonnet review: no wrong behaviour, three low findings, all fixed. The row can stop here as planned: the records are described once and the risk of a field lost on Save is gone; the registry of kinds (steps 3a and 3b) is left.
- **Cost.** `wf_1aafd6d0-580`: 5 agents (two Opus builds, two Sonnet reviews, one Opus fix round), 0.90M tokens against 3 to 5M said, 44 minutes.

- **v388 measured on q3x: it holds; the script time rises with the page's age on unchanged code** (19 December, 04:44 to 05:52 UTC; headset runs part 108; `wf_fd887a11-1c4`, 0.14M tokens). The run was ordered to tell the releases from the session: airports whole first on the fresh page (8.393 ms, 0.90 missed a second, script 1.332 ms at 2 min 37 s), again (8.405, 0.99, 1.313 at 8 min 50 s) and last, an hour later on the same page (8.405, 0.96, 1.425): +0.09 to +0.11 ms of script within the hour, higher in all ten chapters, with no release between. The developer plan once: 8.412 ms, 1.12 a second, script 1.61 ms (v387: 8.408 and 8.407, 1.08 and 1.09). The `studio-edit` plan twice as the figures before the studio's records release: 244 and 171 missed over its twelve measured steps, the second run 0.00 to 0.15 ms lower a step. Consequence for every later release: its first job is the whole airports run on its fresh page, and a fresh page is compared only with a fresh page.
- **Row 11, step 1, talk as an inner closure: released as v389 and measured, it holds** (19 December, pushed 05:53:48 UTC, commit `ec74f54`; measured 05:57 to 06:45 UTC, `wf_b767a1b4-dcd`, 0.12M tokens; headset runs part 109). Airports whole on the fresh page 8.404 ms, 0.97 a second, script 1.302 ms, and at 25 minutes 8.391, 0.78, 1.302; ppicell whole 8.424, 1.37, 2.298 at 7 minutes and 8.434, 1.62, 2.491 at 31 minutes; the short run 8.365 ms, 0.46 a second, script 1.430. The fresh pages' step-up through the night did not go on (1.277, 1.306, 1.332, 1.302); ppicell's second run on one page reads higher than its first at every release measured (script +0.05 at v384 and v385, +0.19 at v389), which the diagnosis of the creep (`wf_ef6230b6-9fd`) is to explain. Talk heard on another device is unheard until two people try it.
- **Row 12, step 1a, the studio's records described once: released as v390** (19 December, pushed at 06:48:47 UTC, commit `d3478a4`, merge `37742b5`; shell 389 unchanged, only `stories/studio.js` among the app's files). On the merged tree: the build in step, `test-records.mjs` 915, `test-prefab.mjs` 777, `test-top.mjs` 20, the contract all kept, smoke *studio* 23 of 23. Being measured on q3x: airports whole first on the fresh page, the `studio-edit` plan twice against v388's two runs, the short run's studio step.
- **Being built** (`wf_6a5f38b5-999`, two Opus builders with a Sonnet review and an Opus fix round each; about 1M tokens expected by the last two waves): row 11, step 3, camera mode with the preview camera and phone AR as two inner closures, two commits for two releases (branch `camera-units` on `trackers-unit`); row 12, step 3a, the registry of kinds for the screen-like kinds (branch `studio-kinds-a` on `studio-tables`).

- **Row 11, step 3, camera mode and phone AR as two inner closures: built, reviewed and fixed; waits for its two releases** (19 December 2026, branch `camera-units` on top of `trackers-unit`; commits `3d7dc30` the camera, `292b39a` phone AR with the docs, `f046426` the fix round). All of part 16 is the body of `const CAMERA = (() => { ... return Object.freeze({ 29 names }); })();` with one alias line (25 functions and 4 consts); part 17 from its first line to the end of `PH_CSS` is `const PHONE` with 8 names, the Shared dialog below it left outside. **`CAM`, `PC` and `PCP` stay in part 01**: the units check's case (d) refused the move at once, since `storePlaces` (13:125) reads `CAM.on` and `placesLoad` (13:142) calls it while the closure loads; so no setter was added, and the writes from outside the unit stay as they are (three, not the plan's two: 15:614 `PCP.on = false`, 18:1139 `PC.link` or `CAM.link`, none inside `TALK`). 447 of the camera's 737 take sites are those three objects; its takes stay at 57. Lines that start inside a multi-line string keep their bytes (102 in the camera, 23 in phone AR); the indent proof compares every literal. Proofs: of 59,600 and 59,661 identifiers all but the outside sites (42 and 16, now through the alias lines) bind as before; the TypeScript gate agrees with the units table; a headless page old against new the same in `HOST.collab`'s 296 and `HOST.room`'s 47 members, each alias the table's very object; the contract all kept, 56 page checks, smoke *phone ar*, *bodies* and *headset settings*, the room rounds for the preview camera and the output good; pictures of the preview camera's start page, camera mode's page and the running panel (its state set by hand) byte-equal before and after. `shared.js` grows by 3,356 and 875 bytes. The room test's camera round has one red check (the headset's menu listing a filming phone among the people), the same on the branch's base before any camera change: traced and repaired on its own (`wf_dcf3a029-a02`). Untested: camera mode on a real phone, a phone's AR, frame time on q3x until released. Step 4 (alignment and the menu) waits for their takes to fall, as planned.
- **Row 12, step 3a, the registry of kinds for the screen-like kinds: built, reviewed and fixed; waits for its release** (19 December 2026, branch `studio-kinds-a` on top of `studio-tables`, four commits, the last `2e7b3fc`). `tools/studio/engine/kinds.js` holds `KIND` and `kindOn(letter, hooks)`, pasted after the records and before every kind's file; an entry has nine hooks, each named after what the chains asked (`make`, `drop`, `rec`, `box`, `wmax`, `hit`, `sub`, `tile`, `blocks`), all `null` until filled, so a read costs the same for every kind. Screens, link cards and data networks fill all nine at the end of their own files (`e6q_screens.js`, `e6zp_link.js`, `e6zp_dnet.js`); the other ten kinds have entries without hooks until step 3b. `it.K` is set in `makeItem` alone. Sixteen chains moved (`e6_items`, `e6c_groups`, `e7_explore`, `e8_xr`); on a frame, hover or grip path two to six letter tests became one field read, nothing allocated. The tests of a kind's letter went from 807 to 754, those of the three screen-like letters from 121 to 68; the chains left are listed with their reasons in `studio.md`. `tools/studio/test-kinds.mjs` (383 checks, a cheap check): every entry and hook, `kindOn` only at a kind's file's top level, `it.K` never written, nine frame-path functions making nothing of the registry, `makeItem` and `itemSub` against the build before over the all-kinds scene, a shrink-only count of the letter tests left; mutations fail it. `test-records.mjs` (2,059) and `test-prefab.mjs` (777) unchanged, nine studio smoke blocks and the room rounds for the studio and the data networks good, the panels' comparison 0 differences, the headset code's comparison the base's own 46 noisy values and nothing else. One difference on a path no screen reaches (`visitPick` takes `look.hit` for screens too; a check holds that no screen passes its gate). `stories/studio.js` grows by 12 bytes. Untested: the grip's size limits and carrying by hand in a worn headset; frame time on q3x until released (the plans `studio-edit` and `datanet`, three runs each).
- **The night's creep diagnosed: no fault in the app's frame code; mostly the state of the page** (19 December 2026, `wf_ef6230b6-9fd`: a headless experiment over many story opens in one page, the night's job records read again, the per-frame code and the bench's sampler read, then one adversarial check of all 26 findings; 0.97M tokens, 2 h 21 min, no cost said beforehand). What held after the check: (1) about **0.1 ms** of script time comes with a page that has opened eight or more distinct stories, against one that has opened only airports; v384's baseline (1.156 and 1.135 ms) was such a page, taken before any other story had been opened, while every later run came after the headset's own short run had opened 8 to 24. (2) about **0.07 ms** comes with a page's first visit of the tutorial and the studio: in v387's short run the stories 12 to 22, played after the developer plan had visited both, read +0.058 ± 0.013 ms against the other releases, the twelve before −0.004 ± 0.010; v388 carries the same code and shows none; whole airports 1.271 to 1.347 (v385) and 1.313 to 1.425 (v388). (3) a reload takes the level down (1.410 on v387's aged page, 1.332 on v388's fresh one) and it climbs back within the hour (1.425). (4) about **0.016 ms an hour** is left that survives reloads; the browser or device cannot be told from a release in these runs (a fit of 4 terms on 11 points: a sketch). (5) the rise is a level shift of every chapter (+0.17 to +0.33 ms from 23:08 to 05:44), not a tail; the mean's rise is the missed frames alone (0.75 to 0.96 a second). Not found: anything a frame walks that grows with opens (72 swaps of four stories and up to 25 opens of many: listeners, timers, the session's callbacks, the scene, the rig and three.js's programs flat; the heap and the counts of objects rise with each *new* story opened, then level); v384 to v388 changed nothing on a frame path but one cached `Map` lookup; the headset's heat and CPU and GPU levels show no trend. Not shown: which module carries the step after the tutorial and the studio (the bodies module loaded alone costs nothing headless, where the noise of about 0.03 ms on 0.2 ms hides steps of this size). **Nothing to repair in the app.** For the measuring: a release is compared only in the same page state, with the jobs in a fixed order on a page. Noted, not built, to put to the owner: the whole run's script time as a frame-weighted mean with each slice's kept (today a chapter's figure is its largest slice mean, `tools/bench/whole-step.js:60`), the page's state in every job report (stories opened, which of the tutorial, the studio and the body modules, the page's age), and a fixed busy loop timed before and after a whole run to tell the device from the app.
- **Cost.** `wf_6a5f38b5-999`: 6 agents (two Opus builds, two Sonnet reviews, two Opus fix rounds), 0.99M tokens against about 1M expected, 67 minutes. The measurements of v388 and v389 0.14M and 0.12M; the write-ups of parts 108 and 109 0.19M and 0.13M.

- **Row 12, step 1a, v390 measured on q3x: it holds** (19 December, 06:51 to 07:20 UTC; `wf_c7a70a83-7f3`, 0.13M tokens; headset runs part 110). The `studio-edit` plan three times against v388's two: frame-weighted mean over the twelve measured steps 8.960, 8.950 and 8.987 ms against 9.091 and 8.995; script 4.078, 4.100 and 4.139 ms against 4.317 and 4.204; missed 226, 186 and 202 against 244 and 171. Step by step the three runs' mean is below both of v388's runs in ten of twelve (every single run in six) and above both in none, and script time is below in all twelve; the spread inside v390 is 0.01 to 0.16 ms a step. One step stands out in missed frames only: *edit select* 26, 32 and 24 against 8 and 3 (its mean 9.24 to 9.32 against 9.17 and 9.32, its script time lower); no cause is known in what step 1a changed (on a frame only a constant is read), and the two baselines differ in page state (v388's runs came after a developer plan on a page 41 and 47 minutes old): **watched at the next studio release**, whose baseline is v390's three runs in the same state. Airports whole first on the fresh page: 8.411 ms, 1.11 missed a second, script 1.330 ms (v389 8.404, 0.97, 1.302; v388 8.393, 0.90, 1.332). No short run was posted: the shell did not change.
- **The studio's first visit on a page is what lifts the other stories' script time** (read from v390's and v389's runs, 19 December). v390: airports whole 1.330 ms on the fresh page, then three `studio-edit` runs, then airports again on the same page 23 minutes old: **1.406** (+0.076). v389: airports 1.302 at 1 minute and 1.302 at 25 minutes, with ppicell and the short run's first five parts between (every story but three, the tutorial among them) and the short run's studio step not yet played, so the tutorial alone did not lift it; ppicell 2.298 before that step and 2.491 after it (+0.19, about the same share of its script time). This narrows the diagnosis's "tutorial and studio" to the studio, and fits its other finding (a page that has opened more kinds of story is slower): both look like the browser's own optimiser having seen more kinds of object in the shared drawing code, which a reload forgets. **A reading, not proved**; nothing countable grows, and nothing in the app is known to be at fault. For the measuring it settles the routine: a first airports run on the fresh page (compared with the fresh runs before: 1.277, 1.306, 1.332, 1.302, 1.330), and a last one after the release's own runs (compared with the runs on pages that had visited the studio: 1.347, 1.398, 1.410, 1.425, 1.406).
- **Row 11, step 2, the trackers as an inner closure: released as v391** (19 December, pushed at about 07:24 UTC, commit `d9c6605`; shell 391). On the merged tree: the paste in step, the units check with no crossing, `test-units.mjs` 15 of 15, 56 page checks, the contract all kept, smoke *trackers* good, the cheap checks 33 of 33. Being measured on q3x: airports whole on the fresh page, then ppicell and airports whole after the short run has ended.

- **The camera room round's red check traced and repaired: a fault since v371, the people squeezed off the menu's Circles tab** (19 December 2026, `wf_dcf3a029-a02`: a Sonnet bisect, an Opus repair, a Sonnet review, an Opus fix round; 0.47M tokens, 35 minutes; not one of group C's rows, found by row 11's step 3). The bisect over eleven trees: green at v370 (`37e2c49`) and at the merge `45d4211`, red at v371 (`c9f17ca`) and at every release after it (v372, v374, v378, v382, v384, v390), twice each at the boundary; on three unreleased merge states between, the round throws before the check (not examined; released trees do not). **The cause is the app's**: `87f7710`, *Lock every story for the whole room* (plan row RL, first released in v371), added a label line and a row of four buttons, 102 px, to the Circles tab of the headset's menu, a fixed 720 by 1920 canvas on which the People list takes what is left above *You*; in the round's room of three the list had room for one row and drew "and 3 more" with no names; an older slip counted the list's 36 px label twice. So since 17 December a person in a headset saw fewer names on that tab, or only a count, and a filming phone was not named as a camera. **The repair** (branch `camera-round-red` from dev, commits `9315351`, `2e80d64`, `4f3439c`; `tools/shell/shared/09-headset-menu-pages.js`): *Narration for everyone* loses its own label line (its two buttons in the left half, the words beside them as a two-line note, "Narration for everyone; each headset can change its own", measured to fit), and the label is counted once. The people rows themselves are unchanged; the menu is canvas only, the page's Shared dialog has its own list. Proofs: the camera round green three times, the menus, preview and narration rounds, the smoke block *update the room*, paste, units (the menu unit's lines refitted), the contract, 56 page checks; the test not weakened. Pictures of the tab before and after: `wf_9f91f6a9-cb0`, posted to the owner. **Left for the owner** (the review's one medium finding): in a room of three the list has about 4 px to spare, and it is still shorter than before v371; a fourth person or one more row above it brings "and N more" back. The ways out are design choices: fold the lock row's label into its row (30 px; the row's words are checked by two tests), a taller canvas (the panel's shape in the headset), cameras and headsets listed first, or leave it. Untested: the tab in a real headset, camera mode on a real phone. Goes out in v392. When `camera-units` is merged, its known-red row for this check in `testing.md` (`f046426`) is dropped.
- **Row 12, step 3b, the registry of kinds for the other ten kinds and the item card: built, reviewed and fixed; waits for its release. With it every build of group C is done** (19 December 2026, branch `studio-kinds-b` on top of `studio-kinds-a`, four commits, the last `4e5c21a`). All thirteen kinds fill the registry: cut-outs, groups, shapes, paintings, sequences and networks from their own files (`e6b_cuts.js`, `e6c_groups.js`, `e6d_shapes.js`, `e6r_paint.js`, `e6s_seq.js`, `e6zn_net.js`), the three screen-like kinds as in step 3a, and objects, trigger cubes, sounds and empties, which have no file of their own, at the end of `e6_items.js`. Step 3a's nine hooks, with `sub`, `tile` and `blocks` now carrying the whole item card (`itemSub`, `itemCard` and `itemBlocks` are one call each; each kind's card blocks are named functions beside the card), and three new ones for questions asked in several places or on a frame path: `noplace` (groups, sequences, networks), `fade` (how a kind fades while editing) and `both` (how a second hand sizes it). `turnAbout`, a group's copy and its solid box use the records' lists. The target was set before the first chain moved, about 645 tests of a kind's letter left from 754, and landed at 645 (`e6_items` 184 to 130, `e7_explore` 106 to 77, `e8_xr` 51 to 38, `e6c_groups` 50 to 37); those left are listed with their reasons in `studio.md` (a kind's own files, `norm`'s checks on plain records, one-place or object-first frame and grip chains, one kind in one place, the two kept oddities), and `test-kinds.mjs` (674 checks) holds the count by file, shrink-only. Proofs: the item card and its blocks, `makeItem` and `itemSub` of the builds before against this one over the 23 items of the all-kinds scene, the same; `test-records` (2,059) and `test-prefab` (777) unchanged; three mutations fail the test; the panels' comparison 0 of 26,502 values; the headset code's comparison the known 46 noisy values and 24 more that are a logged item's entry written out, not behaviour; the contract all kept; 25 studio smoke blocks and the room rounds for the studio, the data networks and the studio's scenes good (two red once under load, good alone). On a frame: `itemsStep` reads one field where it compared up to nine letters; the object's own first tests stay; nothing is allocated. `stories/studio.js` shrinks by 731 bytes. `studio.md`'s recipes for a new kind are one checklist. Untested: carrying and sizing each kind with two hands and each kind's fade while editing, in a worn headset; frame time on q3x until released (`studio-edit` and `datanet`, three runs each).
- **Cost.** `wf_f04308e6-73d`: 3 agents (an Opus build, a Sonnet review, an Opus fix round), 0.61M tokens against 0.5 to 1M said, 49 minutes. `wf_dcf3a029-a02` 0.47M and the pictures 0.09M (neither said beforehand); the measurement of v390 0.13M, the write-up of part 110 0.15M.

- **Row 11, step 2, v391 measured on q3x in two page states: it holds** (19 December, 07:37 to 08:29 UTC; `wf_f87fc62d-c7e`, 0.14M tokens; headset runs part 111). Fresh: airports whole 8.394 ms, 0.853 missed a second, script 1.263 ms, against the five fresh runs before (v385 to v390: mean 8.400, 0.934, 1.309). After the studio: ppicell whole 8.420, 1.380, 2.313 and 8.416, 1.305, 2.285 against the three before in that state (mean 8.430, 1.573, 2.466), airports whole 8.401, 0.974, 1.325 against the five before (mean 8.403, 0.960, 1.397). The step inside the page, fresh to after the studio, is +0.062 ms of airports' script time, as at v390 (+0.076); the page as a whole reads about 0.05 ms lower than the pages before it, so the drift from page to page is not a steady rise. The short run after it: 8.365 ms, 0.483 missed a second, script 1.461; its studio step 8.48 ms, 16 missed, script 3.28.
- **Row 12, step 1b, the studio's other tables from the records: released as v392** (19 December, pushed at about 08:33 UTC, commit `8cac9d9`; shell 391 unchanged). Released alone, not with the menu's repair as first meant, so that no short run is posted and the `studio-edit` plan runs in the same page state as v390's three runs (after one airports run, the studio's first visit). On the merged tree: the build in step, `test-records.mjs` 2,059, `test-prefab.mjs` 777, `test-top.mjs` 20, the records' table current, the contract all kept, smoke *studio* 23 of 23, the cheap checks 34 of 34. Being measured on q3x: airports whole on the fresh page, `studio-edit` three times against v390's three (the step *edit select* watched), airports whole after them.
- **The order of the releases left** (19 December): one shell release with the menu's people list repaired and camera mode and phone AR as inner closures (row 11, step 3: together, not two releases as the plan had it, since in a headset neither unit runs on a frame, so the bench could not tell them apart; the builder's two commits stay two commits), then the registry of kinds in its two steps, each a studio release alone (row 12, steps 3a and 3b), each measured with `studio-edit` and `datanet` in the same page state.

- **Row 12, step 1b, v392 measured on q3x in v390's order and page state: it holds; the step watched since v390 is back down** (19 December, 08:36 to 09:04 UTC; `wf_6db7d1d9-3b8`, 0.13M tokens; headset runs part 112). The `studio-edit` plan three times against v390's three: frame-weighted mean over the twelve measured steps 8.875, 9.004 and 8.945 ms against 8.960, 8.950 and 8.987 (the means of three: 8.941 against 8.966); script 3.990, 4.209 and 4.149 ms against 4.078, 4.100 and 4.139 (4.116 against 4.105); missed 185, 168 and 163 against 226, 186 and 202. No step's three runs lie above all of v390's. **Edit select: 9, 10 and 1 missed frames** against v390's 26, 32 and 24 and v388's 8 and 3; v392 carries v390's change with its own, so v390's excess was that page's and not step 1a's. v392's three runs spread wider than v390's (0.13 ms in the mean, 0.22 ms in script time: the first run, the studio's first visit on the page, is the lowest). Airports whole: fresh 8.390 ms, 0.789 missed a second, script 1.325 ms (v390 8.411, 1.111, 1.330; v391 8.394, 0.853, 1.263); after the three studio runs 8.408, 1.058, 1.378 (v390 8.406, 0.989, 1.406); the step inside the page +0.053 ms. No short run was posted and no long run began, so the page's state was exactly v390's.
- **Row 11, step 3, and the menu's repair: released together as v393** (19 December, pushed at about 09:07 UTC, commit `632c23d`; shell 393). The headset menu's Circles tab lists the people again (the camera room round's check, red since v371, is green; its row in `testing.md` says repaired, with the narrow margin); camera mode with the preview camera and a phone's AR are inner closures (`const CAMERA`, `const PHONE`). Tested together on a scratch worktree before the merge: paste and units in step (the units table refitted), `test-units.mjs` 15 of 15, 56 page checks, the contract all kept, the room rounds `--camera`, `--preview` and `--output` good, smoke *phone ar* and *update the room* good; after the release the cheap checks 34 of 34. Being measured on q3x in two page states (airports whole fresh; ppicell and airports whole after the short run). Untested: the Circles tab in a real headset, camera mode on a real phone, a phone's AR. Left of group C: the registry of kinds in its two steps, each a studio release.

- **Row 11, step 3, and the menu's repair, v393 measured on q3x in two page states: it holds** (19 December, 09:10 to 09:48 UTC; `wf_dccf0760-28c`, 0.13M tokens; headset runs part 113). Fresh: airports whole 8.400 ms, 0.853 missed a second, script 1.302 ms (the seven fresh runs before, v385 to v392: mean 8.397, 0.902, 1.305). After the studio: ppicell whole 8.420, 1.350, 2.383 (the five before in that state: mean 8.425, 1.481, 2.399); airports whole 8.406, 1.053, 1.290 (the seven before: mean 8.404, 0.976, 1.384). The short run after it: 8.366 ms, 0.633 missed a second, script 1.453; its studio step 8.57 ms, 20 missed. **With it row 11 is released as far as it was planned** (steps 0 to 3; alignment and the menu wait for their takes to fall).
- **The studio's visit as the lift of the other stories' script time: three pages of four** (19 December). v393's page did not show it: airports 1.302 ms fresh and 1.290 after the short run's studio step and a ppicell run, where v390, v391 and v392 had +0.076, +0.062 and +0.053. So it is not a rule, and the diagnosis's wider statement stands as the safer one: a page's level depends on what it has opened and wanders by about 0.05 ms from page to page; releases are compared in like states and by more than one run.
- **The data network plan's figures before the registry** (19 December, q3x at v393, `wf_5920a0db-6c5`): The `datanet` plan three times at v393 as the figures before the registry (`wf_5920a0db-6c5`, 0.11M tokens; the page 40 to 52 minutes old, the studio visited): its eight measured steps read 8.33 to 8.36 ms in the mean of three (spread 0.00 to 0.04), script 1.35 to 1.62 ms (spread 0.03 to 0.14), 0 to 8 missed a step; one try was refused because the checkout already held v394's studio build (the tool expects the tree's build: sent again with `--any-fp`).
- **Row 12, step 3a, the registry of kinds for the screen-like kinds: released as v394** (19 December, pushed at about 10:07 UTC, commit `6aee235`; shell 393 unchanged, a studio release alone). On the merged tree: the build in step, `test-kinds.mjs` 383, `test-records.mjs` 2,059, `test-prefab.mjs` 777, the records' table current, the contract all kept, smoke *studio screens*, *studio links* and *studio datanet* good, the cheap checks 35 of 35. Being measured on q3x in v392's order: airports whole fresh, `studio-edit` three times against v392's three, the `datanet` plan three times against v393's three, airports whole after them.

- **Row 12, step 3a, v394's first measurement broken off by the headset; no fault found in the release** (19 December, 10:10 to 11:57 UTC). After one whole airports run (8.409 ms, 1.037 missed a second, script 1.412 ms on the fresh page), the first `studio-edit` run passed its eleven first steps and stopped in *edit select*: "timed out after 60 s", no frame counted, no press. The records (read by a Sonnet agent): the headset's own VrApi lines end at 10:19:33, 3 s into the step, and do not come back; the page's script went on (it posted the failure and took the next job 17.8 s late, as a page in the background does); that job's report says visibility *hidden*, the session still *ar*, "no session frame", and its open drew no frame; the page counted no error, no rejection and no throw in its frame loop; the headset cooled from 42 to 27 C; a third job was lost to a reload, the page reported v393 for a moment and from about 10:52 not at all. The reproduction (an Opus agent, the bench's own code driven headless against a local relay, the real plan with its 10 s steps): v394 and v393 do the same in AR and in VR, with controllers and with two tracked hands, with airports opened first, and with each of the 49 items in reach selected in turn; no error on either. The read of the release's diff: `bliss-xp` holds only objects, trigger cubes, sounds, groups and sequences; for those kinds every hook is empty, so each of the sixteen chains falls to its old branch, and every item is made by `makeItem`, so `it.K` is never missing. **Verdict: not the release, as far as headless and the records can show; what stopped the frames on the device is not known** (the browser's or the compositor's own failure fits; the Quest's logs for 10:19 to 10:23 UTC could say). The owner looked at the headset (normal, covered, full); the cable helper's second reopen at 11:55:50 brought it back in bench mode on v394, and the measurement began again (`wf_422c4ffe-ad3`), with the rule that a second stop of the same kind ends it at once as evidence against the release. One thing to keep for step 3b: the timing view's pretend sequence item (`e7i_timing.js:192`) is made without `K` and must never reach a chain that reads it. Cost: `wf_195f796c-da8` 0.34M tokens, 44 minutes; the broken-off measurement 0.12M.

- **Row 12, step 3a, v394 measured on q3x at the second try: it holds** (19 December, 11:57 to 12:42 UTC; `wf_422c4ffe-ad3`, 0.14M tokens; headset runs part 114 with the first try). All eight jobs ran and none failed, the three `studio-edit` runs with every Undo step and *edit select* among them (7, 7 and 5 missed frames): the stop at 10:19 does not come again, so it was the headset's. `studio-edit` against v392's three: frame-weighted mean over the twelve measured steps 8.747, 8.844 and 8.906 ms against 8.875, 9.004 and 8.945 (the means of three 8.832 against 8.941); script 3.780, 3.937 and 3.985 ms against 3.990, 4.209 and 4.149 (3.901 against 4.116); missed 150, 158 and 179 against 185, 168 and 163. `datanet` against v393's three: the eight measured steps' means of three within 0.010 ms and their script time within 0.040 ms, missed 0 to 7 a step against 0 to 8; the picks tried 33 and 52 as before, the card carried and Back as before, the budget the same. Airports whole: fresh 8.388 ms, 0.768 missed a second, script 1.174 ms; after the six studio runs 8.395, 0.900, 1.342.
- **Two kinds of fresh page** (read from v394's second try, 19 December). The page of the second try had been reopened by the cable helper, where every other release's page of the night had reloaded itself for the update. Its first airports run read 1.174 ms of script, against 1.26 to 1.33 on the seven pages that reloaded and 1.412 on v394's own first page; the only other page of these two days opened by the helper is v384's baseline of the evening before: 1.156 and 1.135 ms. So a page the helper opens reads about 0.13 ms lower than one that reloads for an update, and the night's first "step", from v384 to v385, was this difference and not eight stories opened, as the diagnosis had it (its two readings could not be told apart on its eleven points). The studio's figures on that page are lower by about as much in script time (-0.2 ms over a plan whose script time is 4 ms), so v394 is read as *no rise*, not as faster. For the measuring: a release measured on a reopened page is compared only with another reopened page.
- **Row 12, step 3b, the registry of kinds for all thirteen kinds: released as v395, the last release of group C** (19 December, pushed at about 12:45 UTC, commit `5d5cad6`; shell 393 unchanged, a studio release alone). On the merged tree: the build in step, `test-kinds.mjs` 674, the contract all kept, the cheap checks 35 of 35 (its other proofs on the branch as merged with step 3a: `test-records` 2,059, `test-prefab` 777). Being measured on q3x in v392's order: airports whole fresh, `studio-edit` three times, `datanet` three times, airports whole after them; its page reloads for the update, so the like runs are v392's (and v394's as the lower bound).

- **A correction from the records' boot stamps: a studio-only release does not reload the page** (19 December, found by the writer of headset runs part 114). Every job record holds the time its page booted. By it the pages of v390's and v392's first airports runs were v389's and v391's pages, 56 and 60 minutes old, and v394's first try ran on a page that had reloaded at 09:19:39 during v393's short run, 52 minutes old with the studio played; v393's third run was on that reloaded page too. So three entries above are wrong where they call those runs fresh: the "fresh" series holds only the six pages that reloaded for an update (v385 1.277, v386 1.306, v388 1.332, v389 1.302, v391 1.263, v393 1.302 ms of airports' script time; mean 1.297), the fresh-to-after-the-studio steps of v390 (+0.076) and v392 (+0.053) were steps between two states of an old page, and v394's first 1.412 is an after-the-studio figure. What stands: pages the cable helper opens read lowest (v384 1.156 and 1.135, v394's second try 1.174), pages reloaded for an update about 0.12 ms above them, pages about an hour old that have played the studio 1.29 to 1.43; v391 is the one page with a clean pair (1.263 fresh, 1.325 after the studio). The studio comparisons are not touched by this in their verdicts (v390 against v388, v392 against v390 and v394 against v392 are each "no rise"), but v392 against v390 was like for like for another reason than written: both ran on a page about an hour old. **For the measuring**: a page's age and state are read from the record's boot stamp and the jobs before it, not from when the release was first seen; v395, studio-only, runs on v394's reopened page and is compared with v394's second try.

- **Row 12, step 3b, v395 measured on q3x: no rise against v392 at a like page age; the editing steps lean about 0.1 ms up; one like-for-like round to come** (19 December, 12:49 to 13:32 UTC; `wf_bf0e9a53-23d`, 0.16M tokens; headset runs part 115, written from the saved records since the agent's own report came back empty). All eight jobs done. The page was v394's reopened page (boot 11:55:51), 53 to 92 minutes old (the studio runs at 60 to 71 minutes, v392's at 66 to 77). `studio-edit` three times: frame-weighted mean over the twelve measured steps 8.985, 9.055 and 9.009 ms, script 4.078, 4.221 and 4.134 ms, missed 174, 189 and 186. Beside v392's three on a page 66 to 77 minutes old (8.875, 9.004, 8.945; 3.990, 4.209, 4.149; 185, 168, 163): the means of three +0.075 ms and +0.028 ms of script, inside the band stated before the run (0.1 ms, 0.2 ms); the viewing steps level (8.420 against 8.460 ms and script 3.387 against 3.387; *viewing again* 8.467 against 8.417 and 3.357 against 3.377). The eight editing steps each read higher in the mean, +0.09 to +0.17 ms (idle +0.10, point +0.09, select +0.11, cycle +0.09, cubes +0.12, move +0.17, size +0.17, panel +0.09), three of them above all three of v392's runs, with script time +0.03 to +0.10 ms: each inside the noise of a step, all of one sign. *Edit select* missed 8, 10 and 27. Beside v394's three on the same page at 8 to 21 minutes (8.747, 8.844, 8.906; 3.780, 3.937, 3.985) everything is higher, the viewing steps (script +0.17) and airports with it: the page had aged. `datanet` three times: means within 0.02 ms of v393's and v394's in every step, script time +0.01 to +0.09 ms (the selected steps highest), missed 12, 12 and 12 over the eight steps (v393: 13, 10, 4; v394: 7, 10, 6). Airports whole: 8.400 ms, 0.937 missed a second, script 1.351 ms at 54 minutes; 8.399, 0.847, 1.406 at 92 minutes. **Reading**: the release holds by the measure set for it; a cost of the order of 0.1 ms in the studio's editing mode from the registry's two steps is possible and not shown; the like-for-like round (a restarted headset, `studio-edit` three times at 8 to 20 minutes beside v394's three) settles it. If it shows, the first place to look is what runs for every item on every frame while editing (`itemsStep`'s read of `it.K.fade` and `it.K.noplace`, `itemTopInto` for the tags).
- **The page's age is what to match, more than how the page came up** (19 December, from v395's runs; it corrects the entry "Two kinds of fresh page" above in one point). The page the cable helper opened at 11:55 read 1.174 ms of airports' script time at 2 minutes, 1.342 at 40, 1.351 at 54 and 1.406 at 92; the pages that reloaded for an update read 1.26 to 1.33 in their first minutes and 1.35 to 1.43 after an hour. So a young page reads low, the helper's lowest, and within about an hour every page arrives at the same level; the studio's editing plan follows the same curve (script 3.78 at 8 minutes, 3.99 at 20, 4.08 to 4.22 at 60 to 71). A release is compared with runs at a like page age; a studio-only release, which does not reload the page, is measured on whatever page stands, and its age is read from the record's boot stamp.

- **The owner's answers once group C was done: the review is paused** (19 December 2026, about 14:10 UTC, by dialog, four questions). *What should come next?* **Pause the review here** (the other choices: try it worn first; go on to the twelve older stories). *One like-for-like round for v395's editing steps?* **Leave it**: the round is not run, and the lean of about 0.1 ms stays noted in headset runs part 115. *How should the Circles tab's people list get real room?* **Leave it as it is**: rooms of up to three name everyone, larger rooms the first names and a count. *Which smaller points now?* only **Clear the 33 worktrees**: done the same hour (`git worktree remove`, `git branch -d`, no force; 20 branches). Not chosen, so noted and not built: the two studio oddities (a held data network card's `h` in `keyOf`; Undo bringing a deleted data network back without its card), the three bench improvements (the page's state in every job record, script time per slice, a fixed busy loop), the relay's families answering errors alike. With this the review stands: groups A, B and C built and released (v374 to v395), 16 of its 21 rows; row 7's remainder (the twelve older stories), row 11's step 4, groups D and E wait for the owner's word.

- **The three maps and the seams' table on the architecture page** (19 December 2026, 15:05 UTC; the owner by dialog: *Maps into architecture.html*; `wf_08846bef-676`, 0.44M tokens; no release). `architecture.html`, the public page, now shows the three maps of `docs/maps/` inline and a table of the ten seams (seam, what crosses it, what refuses a breach), all written by `node tools/docs/arch.mjs` from `docs/maps/<name>.svg`, `kit.css`, the captions in `docs/maps/README.md` and the new `docs/maps/seams.json`; `arch.mjs --check` goes stale with any of them, and `node tools/docs/maps.mjs --measure --page architecture.html` measures the maps on the page in light and dark. The review's 21 rows stay here, in this plan, as the owner chose: they are project status. The overview page made for the owner outside the repository (a Claude artifact) stays as it was and is not kept current.

### Row 15: The room test as rounds with a runner

**The design.** We do for the room test what row 4 did for the smoke test. `tools/collab.mjs` (14,498 lines,
1.41 MB, `wc -l`) becomes a short runner of about 150 lines. Its rounds become plain modules in a new folder,
`tools/collab/`, loaded in name order, as `tools/smoke.mjs:44-48` loads the smoke blocks. Each round file registers
itself once, with its flag, its line for `--list` and whether the main run and `--stories` take it. That one
registration replaces the five places kept in step by hand today: the header paragraph (lines 30-182), the FLAGS
row (198-255), a `_ONLY` constant (507-551, 11313, 11411), the dispatch line (11921-11965) and the main-run line
(14413-14478), plus the two negation lines 14481-14482. What every round shares goes into three files: `head.mjs`
(the run's state, `check`, `round`, the browser, the relays, the pages), `kit.mjs` (the pose maths and the pretend
headset with its seat counter) and `stories.mjs` (the STORIES table). This is tools only: no VERSION, no release,
no FORMAT or COLLAB_V move, no headset run, no story touched.

**The interface.**
- `tools/collab.mjs`: the runner. It imports `head.mjs`, then every `NN-words.mjs` in `tools/collab/`, sorted.
  The round files are imported after `configure(opt)` has run, so nothing reads OPT while a module loads.
  FLAGS come from the runner's own rows (`--shots`, `--quick`, `--stories`, `--port`, `--three`, `--list`,
  `--help`, hidden `--design`, and the new `--round`, `--keys`) plus each round's registration. They go to
  `tools/lib/args.mjs` as today, so an unknown flag still exits 2. `--port` reaches `startRelay(relayPort)` as
  today (lines 554, 11920).
- `def(id, { flag, flagId?, value?, about, main, stories, options? }, run)` in `head.mjs`. The id is today's round
  name in the main run; `flagId` is the name a round had when run by its flag alone, where the two differ
  (`circlesOnly` against `headsetRound`, `followOnly` against `personFollow (main room)`), so the end table reads as
  before in both cases.
- `kit.mjs` keeps `spotN` and `spotChecked` private, so the seat order across one run stays as it is
  (`collab.mjs:674, 683`). `ROOM` and `port` stay live bindings with `setRoom` and `setPort`: 9 assignment lines
  change (ROOM at 10550, 10837, 10863, 11242, 13223, 14291, 14297; port at 6523, 6703).
- `stories.mjs`: STORIES (282-495), `applyKeys(OPT)` for `--quick` and `--keys`. The p2p round takes its story
  (`P2P_T`, line 506) at load, before `applyKeys`, so `--quick` and `--keys` never empty it.
- Paths: `head.mjs` holds the repository root as `../..` from its own folder. The ten lines that build a path from
  the file's folder move with care: 191-195 (imports), 490 and 498 (the root), 3723 (`./nets/netk.mjs`), 3957 and
  4274 (`trackers/fake.mjs`), 4273 (`../relay/osc.mjs`), 4327 (`lib/fingerprint.mjs`), 10309-10310 (`../relay/...`).
- 47 round files numbered in today's main-run order (00-main, 01-headset ... 35-output, 36-p2p, 37-near, 38-names,
  then 40-follow to 46-calib, which are flag-only), and `tools/collab/README.md` on how to add a round.
- Rejected: one ctx object for every round (rewrites 77 reads of ROOM alone); one file with a registry only (keeps
  the merge cost: 25 commits since 18 November); a file per family of rounds (a flag no longer names its file);
  pasting the rounds into one built file (row 4 dropped that); folding the pretend headset into
  `tools/lib/fakexr.mjs` now (a different fake, a behaviour risk).

**The facts it rests on.** 864 check names in 52 groups, none twice: `node tools/collab.mjs --list --checks | grep
'^  check' | sort | cksum` gives 3171930681 (checked twice). The main part is one round of about 2,440 lines with
180 checks, 10 to 14 minutes with every story (testing.md, "Shared rooms"). `tools/spec/scan.mjs:266` lists
`tools/collab.mjs` and must list the folder, or the contract scans lose about 423 peeks. The room test reads
`HOST.cur.info` nowhere (grep count 0). `--standby` is marked "(main)" in FLAGS and testing.md but the main run
never calls `standbyRound` (only line 11951): the registry ends that drift.

**The steps.**
1. Baseline on dev before any change: save `--list`, `--list --checks`, `--help`. Run the whole suite once in the
   background (`timeout -k 20 3600`, an until-loop that ends after two quiet checks), then each flag-only round and
   the special paths (`--p2p`, `--near`, `--names`, `--stories --quick`, `--reload --cases 1,2`) alone in the
   foreground under `timeout -k 20 580`. Nothing else runs on the machine meanwhile.
2. The split, by one Opus builder in a worktree, with a conversion script (TypeScript parser, kept in the scratchpad)
   that moves bodies by declaration and writes each file's imports. Proofs: (a) line identity: the old body lines
   against the joined new bodies, the only differences being import, export and `def` lines, the 9 setter lines,
   the ten path lines and the removed dispatch lines; (b) `node --check` on each file; (c) the 864-name cksum;
   (d) `--list` holds the 54 old rows, `node tools/test-args.mjs` passes, an unknown flag exits 2; (e) a grep that
   no file under `tools/collab/` reads OPT at column 0 or keeps a relative path outside `head.mjs`;
   (f) `node tools/checks.mjs` and `node tools/spec/contract.mjs`; (g) before the long run, the rounds with
   dynamic imports alone: `--trackers`, `--output`, `--studio-scenes`, then `--stories --quick` and `--hush`.
3. The small additions: `--round <id,...>` (chosen rounds in file order); `--keys <a,b>` (the per-story loop limited
   to those stories); combined round flags run each in file order, not only the first (a change, said in the docs);
   the runner makes the `--shots` folder once (proof: `--menus --shots <dir>`). An optional cheap check
   `collab-flags` in `tools/lib/manifest.mjs`: every registered flag has a row in testing.md's table.
4. One Sonnet review, one Opus fix round given every finding, then the after-run as in step 1. Compared by round:
   names and order (with the `flagId` mapping), counts of ok and FAIL, the set of passed check names. A red check
   green before is rerun alone once; it is a finding only if red again and not a known timing red.

**The first release.** None: steps 2 and 3 are two pushes of tools to dev. The first push is the split proved by
line identity and the before-and-after run.

**The older stories.** No story moves and nothing under `packages/` is touched; legacyInfo is not on this path.
The room test's own contact with the stories' insides is the STORIES table, which becomes one file. What the
stories' later batch will find: a change string that names a function a moved story no longer has fails in that
file alone, and `node tools/collab.mjs --keys <key>` reruns one story's room checks. Note: `--keys` cuts only the
per-story loop; the main part's tail (three pages, the pretend headset, the follow checks) runs in every part, so a
whole main part still runs in the background, not under 590 s.

**The risks.** A missed path breaks only the round that runs it (the reason for step 2 (e) and (g)). A copied seat
counter would move the pretend headsets (kept private, seen by the full run). A missing `def` drops a round unseen
(the end table's count and the cksum guard it). Timing reds under load: both runs alone on the machine. Nothing
here needs a worn headset or two devices.

**The size.** L. One Opus builder 0.8 to 1.5M, one Sonnet review 0.2 to 0.3M, one Opus fix round 0.3 to 0.6M,
the runs 0.3 to 0.5M: about 1.6 to 2.9M said, plan for up to 4M. About 130 minutes of machine time, sequential.

**The rules that change.** AGENTS.md line 85: `collab.mjs, the runner of the rounds in tools/collab/`. CLAUDE.md
line 141: the large files list names `tools/collab/` (the main part is still read by line range). CLAUDE.md line 30
(`timeout -k 20`) stays. testing.md "Shared rooms": a round is a file with `def`, rows for `--round` and `--keys`,
the `--standby` row corrected. layout.md lines 228 and 425 and a folder entry; keep.md row 19's two line citations;
README.txt line 1205; comments in `tools/lib/shell.mjs:6`, `tools/lib/seats.mjs:19-21` and `tools/lib/browser.mjs`.

### Row 14: The relay by family

**The design.** `relay/server.mjs` (4,603 lines, `wc -l`) is cut into one file per family of endpoints without
changing what goes over the wire. Each family is `relay/api/<family>.mjs`, exporting one factory
`make<Family>Api(ctx)` that returns `{ prefix, handle(req, res, url), start?(), stop?() }`. That is the shape
`makeTrackers` (trackers.mjs:99), `makeOsc` (osc.mjs:138) and `makeOverlay` (overlay.mjs:29) already have: state
handed in, nothing run on import. **The first part is a pure move**: each family keeps its own if-chain and its own
guard lines, so its 404, 405 and 413 answers stay byte for byte. `api()` becomes a list of prefixes. Only after
that, as its own step with tests written first, do the hand-copied guards (28 "method not allowed" answers, the
hand list in api()'s last 405 line at 1420, 27 `answerEarly` calls) become one route table and one router. The pure
helpers (`bench.mjs`, `notes.mjs`, `nets.mjs`, `scenes.mjs`) stay as they are, because laptop tools import them.
`server.mjs` keeps the options, the rooms core (members, writes, takeover, crowd, sound, Talk, the trackers' route)
and the wiring, and the SIGTERM order as one function that calls each family's `stop()` in today's order. No app
file changes: no release, no FORMAT or COLLAB_V move, no headset measurement.

**The interface.**
- `relay/http.mjs`: `reply`, `json`, `plain`, `noStore`, `answerEarly`, `smallBody`, `binBody`, `sendBytes`, `cors`
  (moved from 1366-1371, 2460-2487, 3553, 4190). In step 4 also `makeRouter`.
- `relay/api/`: `bench.mjs` (3504-4189 with overlayApi), `notes.mjs` (notes 3266-3343 and run logs 3406-3503),
  `nets.mjs` (3344-3405), `logs.mjs` (1810-1860), `rooms.mjs` (health, ping, near, rooms list, create, get, reload),
  `scenes.mjs` (2285-2856, 3060-3265, 4190-4485, with the `/scenes/` file route from `request()`), `video.mjs`
  (2857-3059), `files.mjs` (1861-2031, the upload page, the three stamped lists, `fingerprint`).
- `relay/watch.mjs` (2032-2284), `relay/ws.mjs` (432-577), `relay/keep.mjs` (969-1114, file format unchanged),
  `relay/peer.mjs` (1115-1227 with `peerHttp` 1717-1736).
- ctx, built once in server.mjs: `{ OPT, TOKEN, LIM, log, tally, clientOf, originAllowed, authOk, rooms, store,
  fingerprint, TYPES, ROOT, REAL, RELAY_DIR, REPO_DIR }`. Rule: no family file builds a path from its own
  `import.meta.url` (server.mjs 244 and 297 build `.lan` and the app root that way today), and no family file
  calls `console.log` on a request path, so the password still reaches no log line (row 6's scrubbing `log`).
- Rejected: handlers inside the helper files (laptop tools would load server code); one ctx with all 217 consts;
  rewriting the error words to one style; a route package; splitting `relay/test.mjs` now (unchanged, it is the
  judge); the pure rooms module (the tangle of crowd, sound and Talk, where broadcast order is the risk; later).

**The facts.** The families' line ranges come from the `// ----` banners (checked). Laptop tools import the
helpers: `relay/bench.mjs` by `tools/bench/bench.mjs`, `adb/adb.mjs`, `cmd/group.mjs`, `cmd/lib.mjs`;
`relay/notes.mjs` by `tools/notes/notes.mjs`; `relay/scenes.mjs` by about 12 studio tools. The image needs no list
edit: `relay/Dockerfile` copies the root and `.dockerignore` leaves `relay/` in; the start command stays
`node relay/server.mjs`. No story, engine part or shell file depends on the relay's layout: the client is shared.js,
unchanged.

**The sites outside the relay.** The stamps in `tools/lib/app-files.mjs` 66-71 (three `file:` fields, one constant),
`tools/lib/fingerprint.mjs:26`, `tools/release.mjs` 22, 25, 141, 142, 145, 215, 228, `tools/bench/test-tool.mjs:155`,
`tools/docs/arch.mjs` 53, 282, 668 (then `architecture.html` rewritten, cache: false, no VERSION), `tools/lib/
manifest.mjs` 58 and 60, the comments in `tools/app-files.mjs` 3-4, `relay/test.mjs:3974` (the list of files never
served gains `relay/api/`), and about 25 doc lines (tools/bench/SPEC.md 10, relay/README.md, relay/docs, docs/agents,
AGENTS.md 76). The last step ends with a grep for `server.mjs` over `tools/`, `relay/`, `docs/agents/` and AGENTS.md.

**The steps.** Before each move the builder lists the moved range's free names against ctx (a missing one is a
ReferenceError on that route only, which `node --check` cannot see).
1. `http.mjs` and the bench family, as a pure move. Proofs: `node tools/checks.mjs`; `node relay/test.mjs --bench`
   and `--rooms`; `tools/bench/test.mjs`, `test-tool.mjs`, `test-overview.mjs` each under `timeout 590`; the grep
   for `console.log`; the whole `relay/test.mjs` once by the main conversation in the background.
2. Notes, run logs, nets, the headsets' logs and the rooms' HTTP side. Proofs: `relay/test.mjs --notes --nets --logs
   --rooms`; `node tools/notes/test.mjs`. Pushed with step 1 as the first push.
3. The app's files with the stamps, and `--watch`; then scenes and video. Proofs: `node tools/release.mjs --check`
   (the lists in their new file; a stamp whose text is not found must fail it); `node tools/docs/arch.mjs --check`;
   `relay/test.mjs` whole; `relay/test-r2.mjs`; `node tools/live.mjs`; smoke `takes`, `studio prefabs`, `studio
   recorder`, `studio paint`, `studio dnetconv`, `studio examples`, one block a command. The second push.
4. The seams: `ws.mjs`, `keep.mjs`, `peer.mjs`; then the route table: tests first in `relay/test.mjs` for Allow,
   HEAD and the order of 401, 404, 405 and 413, written against today's answers and green before the change; then
   `makeRouter` with routes `{ method, path, open?, body?, run }` replacing the hand-copied guards. Where today's
   answers differ (scenes' 405 through `json()` with no Allow; `'GET'` at 3394 while HEAD is allowed) the tests
   pin today's behaviour, and a change is listed in the review. Proofs: the whole `relay/test.mjs` (frames, the
   `--keep` restarts 1062-1140, PeerJS); `node tools/peer.mjs`; the collab main run once in the background. The
   third push.

After each push, when no measuring job runs: `bench.mjs status` shows q3x and q3u asking again, one short script
job round trip on q3x (not a measurement), and an open room still answers `GET /api/rooms/<code>`.

**The first release.** None (no app file). The first push holds the frame and the bench, notes, nets, logs and
rooms families as a pure move: the relay answers exactly as before, proved by the unchanged `relay/test.mjs`.

**The older stories.** Nothing here reaches a story; the wire, the client and legacyInfo are untouched. The
stories' later batch finds the relay as before. The studio's rows (12, 13) find its scenes family in one file.

**The risks.** Hidden shared state (the free-name lists). Start-up order: the `relay listening on http://` line is
awaited by `relay/test.mjs`, the bench tests, collab and six smoke blocks, and must keep its words and its moment.
Shutdown order must keep the last `--keep` write. Each push restarts the test place's relay: pushes wait for our
measuring jobs. Only a deployed relay shows the proxy headers, R2 links and CORS from a real page and large uploads
over Wi-Fi; only the owner's devices show a worn room rejoining after a restart (untested until tried).

**The size.** L. Three pushes, four builder rounds (steps 1-2, 3, 4's seams, 4's table), each one Opus builder,
one Sonnet review, one Opus fix: about 3 to 5M for the move, 1.5 to 3M for the table; plan for up to 10M.

**The rules that change.** AGENTS.md Layout: `relay/`: `server.mjs` (options, rooms, the wiring), a file a family
of endpoints in `relay/api/`, the pure helpers beside it; no packages. shared-rooms.md's relay section: a new
endpoint is a row in its family's table; the router answers 404, 405, the password and the body limit.
`relay/docs/protocol.md:56`, releases.md 91 and manifest.mjs: the stamped lists are in `relay/api/files.mjs`.

### Row 16: The session code by concern (HOST.xr)

**The design.** HOST.xr is about 1,300 lines: one closure in part 05 (777 lines) and two additions in 06 (sticks)
and 07 (sharp text) (`wc -l`). We cut part 05 along the lines its own state draws, into three parts in the same
pasted `index.html`: `05-headset-session.js` makes HOST.xr (the ladders, request, ask, features, line, endOwn, the
layers and AR members, watch); `05a-look-and-narration.js` adds the labels, cards, free moving, subtitles, sound
effects, narration, fps and body; `05b-frame-rate-and-quality.js` adds the refresh rate, the field of view and
scale, automatic quality and frameTimes. Each new part is a whole `Object.assign(HOST.xr, (function () {...})())`,
as 06 and 07 already are, because each part of index.html must parse alone (`tools/checks.mjs:56-57`). Bodies move
byte for byte, with two exceptions: 05b wraps `HOST.xr.watch` the way 06:302, 11:406 and 13:220 already do, running
`layerWatch` first for a new session (today it runs inside watch at 05:75); and `setHz` (05:707) guards with
`HOST.session === HZ.s` instead of the ladder's `cur` (hzAsk sets `HZ.s` at 197). 05b declares its own
`const S = HOST.settings` (today at 156, in the look's range). HOST.xr keeps every member name and type.

**The interface.** No new HOST name or member; HOST.xr stays in group story (`tools/spec/surface.json`). The
members by part: 05 returns features, request, watch, reqErr, endOwn, line, layersDropped, layersAgain, arLess,
arAgain; 05a the look and narration members (labels to ownDefaults, 27); 05b watch (the wrapper), hz, setHz, hzState,
the fov and scale members, layerStep, auto, setAuto, setRateStep, aqTest, aq, frameTimes, aqFrame, aqView, aqStory,
aqDress, rate3S. The names 05a and 05b follow `tools/paste.mjs:10` (a part between two is `04a-words.ext`) and keep
06 to 26 and every reference to them. Rejected: a bare byte cut (breaks the parse-alone rule); six parts (HZ, AQ, FV
and SC read each other at every turn, e.g. hzAsk reads AQ at 203: one concern, frame pacing); the frame dispatcher
out of 06 (needs the sticks' state); an `onSession` hook list (a new member for no gain).

**The facts.** Counting comment-free lines by range in 05: X only in the ladder, request and return; AQ, HZ, FV
and SC only in the quality range and the return; own and ovr only in the look. The one call from the session into
quality is `layerWatch` at 05:75; the one read the other way is `setHz`'s `cur` at 707 (the critic's find). The
settings' `S.def` order (158-168, 175, 180, 190, 228, 230, 327, 329) is kept by keeping 05, 05a, 05b in that order.
No code enumerates HOST.xr. All 32 packages are engine 1 and reach HOST.xr through the engine part `e5_xr`
(145-173, 1011), plus tutorial's three guarded lines and the studio's built copy: 12 forms in all, against 77 forms
the tools use (`tools/spec/host.json`). No part named with a letter exists yet, so its sort order is proved, not
assumed.

**The steps.**
0. Baselines on q3x at the release before, taken while the builder works: airports and ppicell played whole twice
   each, `bench.mjs run dev` twice, and one airports whole run with automatic quality on at 90 Hz
   (`--with auto=true,hz=90`), noting the level and steps it ends at. If the bench result does not record the
   quality level (Grep `extras/bench` for `aq(` first), compare the "auto quality" log lines pulled with
   `node tools/notes/notes.mjs pull`.
1. The cut. `node tools/paste.mjs`. Proofs: `node --check` on each new part; `node tools/paste.mjs --check` and the
   pasted order of the three parts diffed against the old part, with frames and returns stripped (only those lines
   and the two named edits differ); `node tools/spec/contract.mjs` (all 89 forms kept); a headless check that
   `HOST.settings.list()` keys keep their order and every HOST.xr member keeps its type; a headless check with a
   fake session that `layerWatch` runs once, before the ladder writes its open mark, and not again for the same
   session, and that `setHz` asks for the rate once with a session and not at all without one.
2. The release: VERSION in sw.js, `node tools/release.mjs`, whatsnew.json, the docs. Proofs: `node tools/checks.mjs`;
   smoke one block a command: `auto quality`, `sharp text`, `frame rate`, `headset`, `start page headset`, `stick
   moving`, `eye lock`, `occlusion`, `phone ar`, `bench`, `away idle` and the headset settings blocks; collab
   `--narration`, `--circles`, `--walk`. On q3x at once: the step 0 set again (means within 0.02 ms, missed frames
   within the spread of part 91), the auto-on run ending at the same level and steps, and the headset's own short
   run against the one before.

**The first release.** The only one: part 05 in three, nothing else. FORMAT unchanged, no COLLAB_V moves.

**The older stories.** Nothing to move to. Every story reaches HOST.xr by name through `e5_xr`, and those names
keep their arguments and results, so no seam is needed and legacyInfo is untouched. For the later batch: automatic
quality reads a story's clock and chapters through `HOST.cur.collab.APP` and `info.chapters` (05:377-400).

**The risks.** The watch order and the once-per-session guard (step 1's check). A member left out of a return is
undefined and most callers are guarded, so automatic quality would stop silently (the contract test and the member
list). Only a worn headset shows the ladders' early-close counting (keep rows 7 and 9), the refresh rate a device
grants and Sharp text's layers after a drop; only two headsets show the room's look and narration override
(05a, room scope); collab covers them with pretend devices.

**The size.** M, not the review's L: the cut needs no shared state object. One Opus builder 0.5 to 1M, one Sonnet
review 0.2M, one Opus fix 0.3 to 0.6M, a Sonnet measuring agent 0.2 to 0.3M: about 1.2 to 2.1M, plan for up to 4M.
One shell release.

**The rules that change.** `tools/shell/index/README.md` line 12 and the parts table (28 parts): HOST.xr is made in
05; 05a, 05b, 06 and 07 each add one concern, and 05b wraps watch. shell.md "How modular things are", "Automatic
quality" (1263) and "Moving with the sticks" (1544) name their parts. keep.md rows 7, 9, 10 and 11 name a part and a
function instead of an `index.html` line. No AGENTS.md or CLAUDE.md rule changes.

### Row 13: The studio as a page with a contract

**The design.** The studio becomes the first user of a written contract for pages that are not stories, and the
room's records stay exactly as they are. The contract has two halves, because the shell needs some of a page's facts
while the page is not loaded (the Add list, a circle's title, the room lock, the presenter list). (1) A static
declaration: the studio's entry in `STORY_EXTRA` (`stories/list.js:18-23`) gains a field `room`, read the way
`life: true` already is (index 10:30, shared 15:697). (2) The runtime hooks the shell already reads generically
(`busy`, `lobby`, `sticks`, `out`) are written down and checked. The shell reads a page only through
`HOST.page(key)` and `HOST.pages()`. The constant `STUDIO` and every studio test in code leave
`tools/shell/shared/` and `tools/shell/index/`. The room's bytes do not change (`st.<id> = { story: 'studio', sc:
true, ... }` and the seed `st.<id>.x = { scene }`), so FORMAT stays networks-80 and no COLLAB_V moves.

**The interface.**
- In `stories/list.js`, data only: `room: { lock: 'own', hide: true, pick: true, many: true, scenes: true, title:
  'Studio: ', present: 'Studio, Tracker guide' }`. `lock` replaces roomLockAt's test (shared 06:262); `hide` the
  hidden circles (07:913); `pick` the card at an All stories circle (04:851, 861); `many` the several circles and
  the `sc` mark (04:647, 06:103, 04:713, 08:605); `scenes` and `title` the scene circles (06:376-443, 01:216);
  `present` the presenter list (05:189). The menu's button words (PAGE_ROW, 08:570-573) stay in the menu code, keyed
  by page, until a second page needs a button. One page has a scenes list, so `scenes: true` is a flag, not a
  general mechanism.
- `HOST.page(key)` in `tools/shell/index/14-starting-and-swapping-stories.js`, beside HOST.meta: the entry's `room`,
  checked once and frozen, defaults filled; null for a story. A Map built on first call, since `hidingOthers` runs
  every frame. A page whose `room` is missing (an older live-updated `list.js`) gets the defaults, so a version mix
  shows no studio circle rather than throwing. `HOST.pages()`: page keys in STORY_EXTRA order. Group shell.
- HOST.collab's `studio`, `scenes`, `addScene`, `sceneOf` keep their names and signatures (`tools/collab.mjs` calls
  them 14 times).
- `tools/shell/test-pages.mjs` (Node, no browser), a row in `tools/lib/manifest.mjs`: (1) `room` has only known
  fields of the right types; (2) the shell's code holds no `STUDIO` identifier and no studio comparison
  (`=== 'studio'`, `pageOne(STUDIO)`), with a shrink-only allow list counted per file for what stays: the facade
  member `studio:` (18:843), the button id (09:325), the link cards' data (index 16:19-22), the relay layout
  `studio: 1` (index 24:82, 110), the Add list's words in `02-body.html:152-153`, user-facing strings (shared 11:712,
  17:404); (3) `HOST.page` gives the same frozen object twice and null for a story; (4) if the studio ever has a
  COLLAB_V, its seed must carry that version (a failing check, so row 12 or a later row cannot ship the mismatch).
- Rejected: a studio package now (2 MB of built files, the relay's scenes API; no gain today); runtime hooks only
  (the facts are needed while another story shows); a separate pages.json (a second list); renaming `sc` (FORMAT);
  functions in the declaration; moving the relay's studio words here (row 14 puts them in one file).

**The facts.** Studio mentions in the shared parts: 120 lines, 34 not comments; `STUDIO` declared at 06:476 and
used 18 times in 7 parts (grep counts, checked). The studio's return object (`tools/studio/engine/e10_app.js:485-516`)
has `out`, `lobby`, `busy`, `sticks` but no `info` and no `openStories`, so it goes through legacyInfo today (index
14:139-142); on q3x its info reads as version 0. The studio has no COLLAB_V (grep empty).

**The sites.** About 26 code lines: shared 01 (1), 03 (2: `studioBusy` becomes `pageBusy`), 04 (4), 05 (1),
06 (10), 07 (1), 08 (2), 09 (1), 18 (2), 17:205 (the dialog's scenes fetch); index 14 (+HOST.page), 11:548, 26:189;
`stories/list.js`; `tools/spec/surface.json` (2); the new check and its row; `tools/spec/contract.mjs` (the studio's
`busy`, then `info`). The `sc` mark at 04:647 and 06:103 moves together.

**The steps.**
1. The contract and the shell read through it, no change in behaviour, docs in the same commit. Builds: `node
   tools/paste.mjs`, `node tools/release.mjs`, `node tools/docs/toc.mjs`. Proofs: `node tools/checks.mjs` (with
   test-pages); `node tools/spec/contract.mjs`; smoke `studio guide`, `studio links`, `away idle`, `studio`, one
   block a command; collab `--studio-scenes`, `--studio`, `--menus` (it reads the menu with the studio), `--circles`,
   `--reload`, `--behave`, each alone. On q3x: the short run after the release and the developer plan twice, against
   v383's; the studio's three rows (viewing bliss-xp, edit idle, edit move) within their v374 and v380 range
   (plan.md:1546). The room cases (lock, hidden circles) are covered only by the pretend-headset rounds.
2. The studio declares `info` (v 1) and `openStories` itself, written by hand in `e10_app.js`, checked against what
   legacyInfo reads; no engine part changes. The seam's comment says it serves only the twelve INFO_TODO stories.
   Builds: `node tools/studio/build.mjs`, paste, release. Proofs: `build.mjs --check`; `contract.mjs` (the studio's
   info v 1); smoke `studio`, `studio examples`; collab `--studio`; on q3x the developer plan's studio rows twice
   against step 1's (equal or a little lower) and airports whole once.

**The first release.** Step 1: the declaration in `list.js`, `HOST.page`, the 26 shell sites and the check. One
shell release, measured on q3x. Step 2 is a second, small shell release.

**The older stories.** No story moves. The page contract adds nothing a story carries: `room` lives only in
STORY_EXTRA, and stories never read `HOST.page`. After step 2 legacyInfo serves exactly the twelve INFO_TODO stories
(`tools/packages/check.mjs:111`) and no page. What the later batch finds: "moved" means the INFO_TODO list is empty
and legacyInfo, its call at 14:142 and its comment go together; the studio's hand-written info block is folded into
the engine's part then.

**The risks.** `hidingOthers` per frame (a Map lookup). Merge contact with row 11 (parts 08, 09, 18): built before
it, one release at a time. Only a worn headset or two devices show Studio here from a headset, the lock holding the
other circles but not the studio's, and the hidden circles at a studio station; the owner's "together" plan on q3x
and q3u if wanted.

**The size.** S to M. One Opus builder for both steps (0.6 to 1M), one Sonnet review (0.2 to 0.3M), one Opus fix
(0.3 to 0.5M), a Sonnet measuring agent a release (0.1 to 0.2M each): about 1.3 to 2.2M, plan for up to 3M. Two
shell releases.

**The rules that change.** AGENTS.md Layout, the `stories/` line: STORY_EXTRA entries declare a page's `room`.
AGENTS.md "The shell and stories": the shell and shared.js name no page by key; a page declares itself in
STORY_EXTRA and is read through HOST.page (`tools/shell/test-pages.mjs`). The rule on a new STORY_EXTRA page's icon
gains "and its `room` when it can stand in a room". shell.md: a section "Pages that are not stories: the contract";
shared-rooms.md "The studio in a room"; docs/spec/README.md the factory line; testing.md a row.

### Row 11: The shared-room code as units with written surfaces

**The design.** shared.js stays one file pasted byte for byte from its 18 parts and stays one closure. We first
write down its units and make a check enforce them, with no change to shared.js at all. Only then, unit by unit,
do we wrap a unit in an inner closure where the language boundary is worth a release. The units: talk and live sound
(18:1-793), the trackers (11:483-970), camera mode with the preview camera (all of 16), phone AR (17:1-188),
alignment (13 to 15, with HOST.room) and the menu (08 and 09). Each unit's surface (what it gives, which outer
names it takes, which fields of the room's state object C it reads and writes) is data in `tools/shell/units.json`;
`takes` may only shrink. A wrapped unit is `const TALK = (() => { ... return Object.freeze({ ... }); })();` then
one alias line `const { talkIn, ... } = TALK;`, so code outside keeps the same names. `Object.freeze` applies to
the returned table only, never to a state object such as CAM. HOST.collab and HOST.room keep every member and
shape: they are the one seam the stories see.

**The interface.**
- `tools/shell/units.json` (outside the parts folder, since `tools/paste.mjs:55` refuses stray files there):
  `{ "<unit>": { "gives", "parts", "lines", "takes": [...], "cReads": [...], "cWrites": [...], "why" } }`.
- `tools/shell/units.mjs` with `--check`, `--table`, `--write-doc`; zero dependencies, so it runs in
  `node tools/checks.mjs`. It joins the parts as paste does and lexes them (strings, nested `${}`, comments, regex
  literals). **Masking is per scope** (function and block), not per file, so a local named like an outer name hides
  it only where it is declared. Red when: (a) code outside a unit names something declared inside it; (b) a unit
  names an outer name or a `C.<field>` not in its `takes`; (c) a unit's gives holds a `let`; (d) code that runs
  while the closure loads reads a const declared further down.
- A second gate on every unit step, not in the cheap checks: the TypeScript checker (present under `/opt/node22`,
  run from outside the tree) resolves each identifier, and its matrix must equal `--table`'s for the units. Any
  difference is a finding.
- Rejected: several pasted files (more SHELL entries and load order); loading units on demand (unmeasured);
  renaming about 1,240 outside sites instead of an alias line; ES modules or a bundler; comment headers in the parts
  (bytes in every cache); grouping HOST.collab now (its names are the seam: the stories' batch).

**The facts.** 18 parts, 16,833 lines (`wc -l`, checked). 1,552 top-level bindings; C has 140 fields with 2,163
uses (scratchpad TypeScript scan). Only 5 writes to another part's binding exist. Talk takes 14 outer names, reads 8
C fields, writes none; 41 of its names are used outside at 83 sites. The trackers take 53 names, write no C field.
Camera with phone AR takes 77 names at 786 sites, 441 of them CAM, PC and PCP, declared in part 01 (01:358, 366,
369) but written only by 16 (and once each by 18). Alignment gives 99 names used at 728 sites outside; the menu takes
261 names at 1,393 sites. Only 2 top-level `let`s exist in parts 11 to 18. 16 packages' own main.js and 14
engine.js members reach HOST.collab or HOST.room (grep), none of which changes.

**The steps.**
0. The check and the surfaces, no release. `units.mjs`, `test-units.mjs` (fixtures, one crossing of each kind,
   including a masked name in a sibling function), every unit declared in `units.json` by part and line range with
   its takes and gives as measured, and the TypeScript comparison in the report. A table "The units of shared.js" in
   shared-rooms.md. Proofs: `node tools/shell/test-units.mjs`; `units.mjs --check` green; `node tools/checks.mjs`;
   `node tools/paste.mjs --check` with shared.js unchanged (cksum the same); `node tools/docs/rules.mjs`. Tools and
   docs, pushed to dev. From here on a new crossing is refused.
1. Talk as an inner closure (the review's cleanest unit). Proofs: units, paste and release `--check`;
   `node tools/spec/contract.mjs`; `node tools/spec/surface.mjs --check`; the TypeScript comparison; smoke `talk`,
   `studio live`, `studio puppet`; `node relay/test.mjs --talk`; collab `--talk`, `--hush`, `--menus`. Checks that
   read shared.js as text (`tools/smoke/24-stick-moving.mjs:538-542`, `tools/test-paste.mjs`, the docs' pasted rule)
   still pass with the indented lines. On q3x: airports and ppicell whole twice against the release before, and the
   short run (frame time the same).
2. The trackers, the same way and the same proofs (smoke `trackers`, `studio trackers`; relay `--trackers`; collab
   `--trackers`). Talk is heard only on a real device (unheard).
3. Camera mode and phone AR as two units. CAM, PC and PCP move into the camera unit only if case (d) proves no
   code before part 16 reads them at load; the two writes from part 18 become calls to a setter the unit gives
   (inventory: 2 sites). Proofs: collab `--camera`, `--preview`, `--output`; smoke `phone ar`, `bodies`, `headset
   settings`; a before-and-after picture of the preview camera's panel in software graphics. Camera mode on a real
   Quest and an Android phone's AR are untested until worn.
4. Alignment and the menu: their surfaces stay as recorded in step 0, with the shrink-only rule. They are wrapped
   only when their takes have fallen far enough to make a real boundary (a target set in the plan when the time
   comes: alignment gives 99 names, the menu takes 261 today, so a wrap now would only draw a box round the tangle).

Each wrap is its own shell release (VERSION, `node tools/release.mjs`, whatsnew.json), measured on q3x at once. The
diff a release is the unit's own lines indented, tens to low hundreds of kilobytes, not 1.3 MB; every device still
fetches shared.js again.

**The first release.** Step 0 is not a release: it is the check and every unit's written surface, tools only. The
first shell release is step 1: talk alone as an inner closure.

**The older stories.** No story moves. HOST.collab (18:794 on) and HOST.room (15:668) keep every member through the
alias lines, so the 16 packages and engine.js run unchanged at every release, and legacyInfo (in index.html) is not
touched. The later batch finds HOST.collab and HOST.room unchanged, plus a table of which unit stands behind each
member. "Moved" means nothing more here than the info hook of row 7.

**The risks.** A crossing the lexer misses throws only on the path that runs it: hence per-scope masking and the
TypeScript gate on every unit step. A temporal dead zone when a const moves later: case (d). Per-frame calls (12:450
on) keep the same function objects through the aliases; q3x confirms. Only a worn headset shows calibration by
hand, anchors across a restart, camera mode and an Android phone's AR; only two devices show alignment between
headsets, Talk heard on another device and the trackers from a PC (`run together` and `run room-faults` on q3x and
q3u where a step touches them).

**The size.** XL in all if every unit is wrapped. Step 0: L, 1 to 1.5M. Each wrap: one Opus builder, one Sonnet
review, one Opus fix, a Sonnet measuring agent: talk and the trackers about 1.5 to 2.5M each, camera and phone AR
2 to 3M. Steps 0 to 3: about 6 to 9M said, plan for up to 15M; alignment and the menu, later, 5M or more. The row
can stop after any step; the check holds what is built.

**The rules that change.** AGENTS.md Layout, the shared.js line: its units have written surfaces
(`tools/shell/units.json`), and `node tools/shell/units.mjs --check` refuses a crossing. A new rule: a unit of
shared.js reaches another only through what that unit gives and what its takes name; the takes only shrink.
shared-rooms.md: the generated units table; `tools/shell/shared/README.md`, testing.md, layout.md. "Every pane
exists twice" stays. The menu's pages as data (the review's last step here) is left for later (see "dropped").

### Row 12: The studio's records described once, then its kinds registered

**The design.** Two layers inside the one closure the studio already is. (1) The record's description is data, in
a pure factory beside `prefab.js`: `tools/studio/engine/records.js`, `makeRECS(lim)`. It lists the 13 kinds in
layout order with each kind's letter, name, plural, list, limit, place in the save order, whether the list is always
written, its capability flags, and the traits of the fields that are not plain: `ref` ('id', 'file', 'folder'),
never in layout.json, kept by Undo, not a prefab's content. Every table copied by hand today is derived from it
under its old name, with the same values in the same order. `norm` stays code (its 157 lines of cross-field rules
are the behaviour) and a Node test refuses any field norm keeps that the description lacks. (2) Later, a registry of
kinds (`KIND`, filled by each kind's own file with `kindOn(letter, hooks)`), so the if-chains become one call. The
studio is not a story and takes 172 engine parts at build time (`tools/studio/build.mjs:36, 321`): no
`tools/engine/` file, engine.js, package or shell part changes, and records and room keys keep their shape, so
FORMAT and COLLAB_V do not move and every saved scene opens as before.

**The interface.**
- `tools/studio/top.mjs` (Node): `statements(src)`, `declared(stmt)`, `topClash(src)`, moved out of
  `tools/studio/test-prefab.mjs:54-110` (it knows template literals, so it skips the `let M` inside the worker
  sources at `ktx2.js:276, 530` and `netconv.js:775`).
- `records.js`: `makeRECS({ nets })` returns `KINDS`, `K`, and derived `LIMITS`, `LAYOUT_LISTS`, `LAYOUT_NAME`,
  `SAVE_ORDER`, `ITEM_RE`, `zero()`, `REFS`, `FILES`, `FOLDERS`, `NAME`, `PLURAL`, `kindsWith(flag)`,
  `scrub(kind, rec, 'file'|'undo'|'prefab')`. Pasted before `e4_files` as `const RECS = makeRECS(...)` (the builder
  first confirms NETK is defined there in the built file) and loaded in Node as test-prefab loads prefab.js.
- Names the tests peek stay: `norm`, `collabApply`, `readLayout`, `layoutOut`, `LIMITS`, `LAYOUT_LISTS`,
  `GROUP_KINDS`, `PREF.REFS`.
- Rejected: norm generated from a schema; a schema file the relay reads too (it keeps layout.json opaque); a new
  list order in layout.json (changes the bytes); names instead of letters (FORMAT); ES modules.

**The facts.** 779 tests of a kind's letter with `===` or `!==` across 41 engine files (grep, checked; e6_items 195,
e7_explore 117, e8_xr 60, e6c_groups 58, e6zq_prefab 39). All 13 letters are written by hand in about 16 places
(e4_files.js:374, 446, 465-471; e6_items.js:251-252, 2259, 2272, 2277; e6c_groups.js:247; prefab.js:51, 61-71,
76-79, 230) and 19 capability lists name subsets. layoutOut writes its own order (e4_files.js:459-473), not
LAYOUT_LISTS'. keyOf strips a screen's play but not a held data network's `card.h` (476 against 402 and 471): kept
byte for byte and reported, not changed without the owner's word. The build guards only names clashing with taken
parts; test-prefab already refuses any name declared twice.

**The steps.**
0. The build refuses a top-level name declared twice in the built studio, using `top.mjs` (timed on the 2 MB
   file). Built bytes unchanged (cksum). Proofs: `build.mjs --check`, `test-prefab.mjs`, a scratch duplicate must
   fail. Tools only.
1a. `records.js` and the load, save and room tables derived from it: LIMITS, LAYOUT_LISTS, SAVE_ORDER with its 7
   always-written lists, the file and undo scrubs, ITEM_KEY and collabApply's regex and counter. New
   `tools/studio/test-records.mjs`: (a) each derived table deep-equals the literal it replaced, the old literals
   kept as fixtures; (b) the round trip, old build against new: readLayout, layoutOut, keyOf and roomState taken from
   `git show <base>:stories/studio.js` and the new build, with time, `HOST.collab` and STU stubbed and named in the
   test, over the 12 committed layouts (5 examples, 7 test scenes, 109,213 bytes) and test-prefab's all-kinds scene:
   the text byte-identical, and `collabApply(roomState())` giving `roomState()` back. If extraction proves
   impractical, the fallback named now is the smoke blocks `studio examples` and `studio` saving and reloading each
   scene. Proofs also: `build.mjs --check`, `test-prefab.mjs`, `node tools/checks.mjs`, `contract.mjs`, smoke
   `studio`, `studio groups`, `studio network`, `studio sends`, `studio screens`, `studio links`, `studio datanet`,
   `studio prefabs`, `studio examples` one block a command, collab `--studio` and `--datanet`, `xrsame.mjs --exact
   --keys studio` and `panelsame.mjs --keys studio` (nothing differs). On q3x: the short run's studio step against
   the one after v383, and `bench/plans/studio-edit.json` before and after.
1b. prefab's nine tables through `makePREF(RECS)`, the groups' need table, KIND_NAME and KIND_PLURAL, and the 14
   capability lists, each fixture with its exact order and form (GH_KINDS is the string 'opes'), plus the pane
   orders (e7_explore.js:255, 269, 287) as fixtures. The "every field norm keeps is described" check says plainly
   which fields it sees: those set in norm and in the helper norms it follows (normTex, normTrk, normPuppet,
   normMotion, normPath, normBehaviour ...); a field reached only through an unfollowed helper stays hand-kept and is
   listed. Same proofs as 1a. studio.md's layout.json section becomes a generated table (`test-records.mjs --doc`).
3a. The registry for the screen-like kinds (screens, link cards, data networks): about 20 chains (e6_items, e7_explore,
   e8_xr, e6c_groups). `it.K` set at putItem; the per-frame paths read a field and allocate nothing (a Node check:
   every kind has `it.K`, no hook made per frame). On q3x: studio-edit and datanet plans, three runs each, the noise
   band stated before the run.
3b. The other ten kinds and the item card, with a target set for the letter tests left (from 779) and a list of
   which stay as real kind-specific behaviour. Missed sites added: e10_app.js (6), e2_scene.js and e5_models.js (1
   each), e4_files.js's other 25.

**The first release.** Step 0 is tools only. The first studio release is step 1a: the description and the load,
save and room tables, proved byte for byte. Each of 1a, 1b, 3a and 3b is a release (stories/studio.js is an app file,
so VERSION moves), measured on q3x.

**The older stories.** Nothing here reaches them or the seam. If a change seems to need a shared engine part, the
builder stops and reports. The later batch finds nothing new to move to; the pattern (a pure factory, hooks filled
by each unit's file) is a model for others.

**The risks.** Order is behaviour (readLayout's deduplication, roomState's key order, the saved bytes): the fixtures
and the byte proof. Per-frame paths in 3a and 3b: q3x, where studio-edit already rose once without a found cause
(v366, headset-runs.md:2918-2924). Peeked names renamed by mistake fail late: names kept. Only a worn headset shows the
grip's size limits for screens, link cards and data networks (e8_xr.js:634-635) and carrying by hand; two real
headsets at a studio circle are untested until the owner tries them. Row 20 (r128's removal) touches the same files:
not built at the same time.

**The size.** L. Step 0 S (0.6 to 1M); 1a and 1b about 1.5 to 2.5M each; 3a 1.5 to 2M; 3b 2 to 2.5M. Said 7 to
10M, plan for 10 to 15M. It can stop after 1b: the records are described once and the lost-on-Save risk is gone.

**The rules that change.** studio.md: the layout.json section becomes a generated table; the five "A new kind"
recipes (747, 833, 1566, 1644, 1803) become one checklist (records.js, `kindOn`, its norm, a smoke block).
testing.md: test-prefab's row and a test-records row; the build refuses a name declared twice. layout.md: the new
files. AGENTS.md "The studio" rules stay word for word; "never in layout.json or Undo" gains a pointer to the traits
in records.js.

### What the integration cut or changed in group C's plans because of the critiques

- Row 11: the first deliverable is now the written surfaces and the check alone (no release), not a release per wrap
  from the start; wraps come after it, unit by unit.
- Row 11: the check's masking is per scope and the TypeScript comparison runs on every unit step, not once; the critic
  showed per-file masking could miss a stale name.
- Row 11: the menu's pages as data (step 5) is cut from this row and left for later: it changes drawing and hit
  testing and needs its own worn check and frame-time job, which does not exist yet.
- Row 11: alignment and the menu are not wrapped now; their takes (99 and 261 names) make a wrap a box round the
  tangle. Their surfaces are still recorded and shrink-only.
- Row 11: the '1.3 MB diff a release' claim corrected to tens to low hundreds of kilobytes; Object.freeze applies to
  the returned table, never to CAM; part 18's two writes to CAM and PC added to the inventory; checks that read
  shared.js as text (smoke 24, test-paste, the pasted rule) added to the proofs.
- Row 11: the owner question on joining releases dropped (the three-release join mixed unrelated units); the question
  on the dialog and other core code dropped as not yet a decision.
- Row 12: step 1 split into 1a (load, save and room tables with the byte proof) and 1b (prefab, groups, capability
  lists); a named fallback if the byte-proof harness cannot be built; fixtures for all 14 capability lists and the
  pane orders with exact order and form.
- Row 12: counts corrected (779 letter tests with === and !==; the per-file split); the 'every field described' check
  now states which helper norms it follows; missed sites added (e10_app, e2_scene, e5_models, e4_files' other
  tests); a target for the letter tests left after step 3b; size raised to 10 to 15M.
- Row 12: the owner question about r128 going first dropped; row 20 is not in group C and the plan simply forbids
  building them at once.
- Row 13: the info step fixed as step 2 everywhere (the plan's inventory said step 3); the docs travel with each
  release, no docs-only step.
- Row 13: the studio's info and openStories written by hand in e10_app.js; the engine-part nesting idea cut (unproven,
  and it would reach the stories).
- Row 13: 'words' (the menu button's copy) kept in the menu code until a second page needs it; 'circles.api/field'
  replaced by a plain 'scenes' flag; the allow list completed (09:325, 02-body.html, 18:843, user strings) and
  counted per file; checks added for HOST.page and for the seed version; defaults for a page without 'room' so a
  version mix does not throw.
- Row 13: the owner questions on timing and on the studio's info dropped: the order section answers the first, and
  declaring the studio's own hook moves no story.
- Row 14: the first part is a pure move keeping each family's guard lines; the route table and one-place 405 and body
  limit become a later step with tests written first (the critic found it a behaviour rewrite, not a move).
- Row 14: path anchors (server.mjs 244, 297) handled through RELAY_DIR and REPO_DIR in ctx; the routes outside /api
  (the scenes file route, peerHttp, trackersApi) placed; missed tool sites added (arch.mjs 53 and 282, manifest.mjs
  58 and 60, release.mjs 22 and 25, app-files.mjs 3-4, relay/test.mjs 3974); free-name lists required before each
  move; shutdown order kept in one function.
- Row 14: the owner question on how to push dropped; three pushes each waiting for measuring jobs follow from
  CLAUDE.md.
- Row 15: the ten paths relative to the file's folder added to the inventory, the allowed diffs and a grep proof, with
  the dynamic-import rounds run before the long run.
- Row 15: P2P_T taken at load before --quick and --keys; flagId added so --circles and --follow keep their round
  names; OPT never read at module load (round files imported after configure); the claim that --keys fits the main
  part under 590 s withdrawn; seats.mjs and browser.mjs comments added.
- Row 15: the owner questions dropped: its place first is in the order, and a parallel runner is not built now (4
  cores, known timing reds).
- Row 16: setHz's guard changed to HZ.s (the critic found it reads the ladder's cur); S declared again in 05b; a
  headless check of the watch order and the setHz guard added; the paste order of a lettered part proved; the owner
  question on how far to cut dropped (part 05 in three, the dispatcher left for later).
- Order: row 13 moved before row 11 (it shrinks row 11's units) rather than with the studio's rows at the end; row 16
  released first of the shell rows.

## The second modularity review (MR2): read on 20 December 2026; seven rows ranked, rows 1 to 5 building

The owner, 20 December 2026: "modularity review: dont change anything for now, review this for modularity, stories and
shell should be as independent as possible. how good a template and guidelines is it for creating new stories? what can be
improved? code quality? test coverage?" And, in the same session: "i want to see these example stories in the end, also feel
free to use the test headsets, q3u and q3x should be reachable and feel free to put them in bench mode". The review only
read; nothing in the code was changed. The one change to the repository is the two example stories, which the owner asked
to see (below). The first run, on the session's checkout of `main` (networks-v362, 644 commits behind `dev`), was stopped
when the main conversation saw where it stood; the owner answered "oh good spot, please do the review for dev", and it was
read again on `dev`.

**How it was read.** On `dev` at networks-v395 (shell 393, commit `c8e98db`, before the examples), read only.

- `wf_674be6e6-d9c`: 61 minutes, 27 agents, 4,790,763 agent tokens. Twelve areas, each read by one agent, each finding checked
  by a second agent who opened the cited places again. Two agents each built an example story following only
  `tools/packages/AUTHORING.md` (the hands-on parts). One agent ran the checks and quick tests in a copy of `dev` and
  timed them.
- `wf_43371714-0ce`: 10 minutes, 5 Sonnet agents, 551,487 agent tokens. The claims still unsettled were run or counted
  again, so that none was left unsettled.
- Result: **108 findings; 70 confirmed, 38 confirmed in part (corrected by the checker, whose word stands).** Severity and
  effort (S hours, M a day or two, L several days) are the reviewers'.
- Cost: about 5.3M agent tokens in the two finished runs, plus the stopped first run and the main conversation; under the 8
  to 12M said beforehand.
- The print-out, a part a file, with every finding's file and line and both checks' verdicts:
  `docs/history/review-2026-12-20/` (its `README.md` lists the files; Grep it, the ids such as `story-contract-6` are its
  headings). Counts are as read that day and drift.

**The reviewers' scores, out of 10** (the owner's questions on the left):

| Question | Score | The twelve areas |
|---|---:|---|
| Stories and shell as independent as possible | 6 to 7 | the shell knows stories 7, independent delivery 7, the contract 6, shared rooms 6, the engine as a module system 6, story to story 6 |
| How good a template | 7 | the templates and `new.mjs` 7 |
| How good the guidelines | 5 | the guides 5 |
| The older stories against the standard a new story gets | 5 | older stories 5 |
| Code quality | 6 | the shell and relay 6, the engine, tools and stories 6 |
| Test coverage | 6 | tests 6 |

### What holds and stays the model

- No shell code compares a story key, and `story.json` drives the cards. A new story needs nothing outside its folder but
  the generated `packages/index.json`; a change to one package ships without a release.
- All 498 story-side source files stay inside the story group of `HOST`. Template code calls no `HOST` name at all.
- The shell's parts are real modules (no `eval`, no `var`, almost no TODO), settings are one table, and the build's messages
  name the file and the fix.
- The template is good: one command (`new.mjs --build`) gave a story that built and passed `check.mjs --load` in one to three
  minutes, a shared slider is one `XDEF` line and one `{ field }` row, a missing translation gets an exact error, and
  `publish.mjs --dry` lists exactly what it would commit. The Node tests are strong and a real headset runs after every release.
- On a copy of `dev` the cheap checks took 25 s and were green (35 ok, 1 warning); the quick tests passed 66 of 69 in 253 s
  (one failed only because the copy had no git history, two need a browser).

### What still couples stories and shell

- **A story that throws while starting locks the shell on its loading card until reload.** Run and confirmed on a package whose
  factory throws: `HOST.busy` stays true and `HOST.cur` null (`tools/shell/index/14-starting-and-swapping-stories.js:165`,
  no `try`). A throw inside a frame (a set's `update`) was run too and **refuted**: the shell stays usable, at the cost of a
  page error every frame.
- **Faults in a story's hooks are swallowed**: about 20 empty catches around `state()`, `view()`, `place()` and `panels()`
  (22 by the reviewer, 18 by the first check's own count); about 420 empty or comment-only catches in all across the shell,
  the extras and the relay.
- **Stories depend on each other.** 14 of 32 builds paste files from 9 other stories; removing `lbi` breaks 7 builds;
  `zoom`'s `main.js` is 85 % other stories' bytes (1,836,270 of 2,168,681), and a comment fix in `lbi`'s `body.js` makes
  devices fetch six stories again (5.48 MB).
- **Two generations of story.** None of the 15 main-screen stories is on the full standard; 23 of 32 use none of it; only the
  six starters do. `airports`, the pilot, names its parts by hand, not through the groups; twelve stories are still read
  through the old string seam (`INFO_TODO`, `tools/packages/check.mjs:111`).
- **The contract is a list of names.** 74 of 79 story-group names have no description; `HOST.xr` (88 members) and `HOST.room`
  are open whole; the play, seek and mode object is written down nowhere; no `HOST` name has a version.
- **Per-story tables sit outside the folders** (backgrounds in `sfx.js`, the bench plans, the room-test entries,
  pronunciations), and **adding a story turned four cheap-check rows red** (seen today: `stories`, `takenby`, `arch`, `maps`).

### The template, the checks and the guide

The checks are the problem; each was reproduced by running it on the example `exring` or `exhubs`:

- `check.mjs --load` plays only about 0.5 to 3.5 s and then sits paused at half the story's length, so a set that throws in
  a later chapter passes (a `wobble is not defined` thrown from the second half fired 223 times in 4 s once the story played,
  and the check said ok). It passes on an old `main.js` after a failed build. A negative node count, an unknown network
  option and a layout number past the list pass silently.
- `build.mjs --chek` writes instead of checking; `check.mjs --lood` is accepted and loads nothing. By reading only, not run:
  `publish.mjs --dyr` would publish for real.
- The guide (`tools/packages/AUTHORING.md`) is 2,268 lines; an author reads about 24,000 words before a first publish (the
  reviewer's count across three files). Its running example `hello` is built the old way (no groups, no `text.json`, its own
  112-line `e7_app.js`, `needs` 321). It says it describes networks-v352, three.js r128 and 401 parts; today that is v395,
  r187 and 652 `//#part` lines. `docs/working-on-a-story.md` never mentions `new.mjs`. No glossary, no list of build messages,
  no picture. AUTHORING's smoke line and the smoke test disagree (below, row 5).

### Code quality

Good: real modules, one settings table, messages that name the file and the fix. Weak: about 420 empty catches; only 42 % of
`shared.js` sits in recorded units, and the code stories talk to is in none; `drawPanel` is 758 lines; the parts'
dependencies are hand tables, so a misspelt name passes the build; `tools/engine/kit.js:239` says the engine calls a set's
`dispose` and nothing does; half the story source bytes are data lines.

### Test coverage

No gate on a push: no CI and no hook, and 33 releases since `main` moved (`docs/agents/testing.md:32`). New stories fall
outside the long suites. Eleven stories have no test of their own (`cellstress`, `endo`, `flock`, `hello`, `lbi`, `micro`,
`nmd`, `ovary`, `pet`, `robots`, `zoom`; six on the main screen). The list of known red results is prose, so runners cannot tell
old red from new.

### The ranked list

Sizes: S hours, M a day or two, L several days, XL a project of its own. Each cited file and line was checked in the
repository on 20 December 2026 (a line that had moved is given as found: `check.mjs` 548 and 552 for the findings' 560 and
566, `story.mjs` 764 for 763, `collab/stories.mjs` 16 and 228 for 15 and 223).

| # | What | Why, with the evidence | Where | Done when |
|---|---|---|---|---|
| 1 | **Make the load check honest** (hours to a day). Play every chapter, open every explore scene, refuse a stale build, refuse unknown flags and nonsense values. | A load check that lets broken stories through is the author's only safety net. `--load` plays about 0.5 to 3.5 s then sits paused at half-time; it passes on an old `main.js` after a failed build; `build.mjs --chek` writes; `check.mjs --lood` is accepted; `publish.mjs --dyr` would publish (read, not run); `n: -5`, an unknown network option and `net_lb: 7` of three layouts pass build and check. | `tools/packages/check.mjs:548` and `:552` (the play, then the pause at half), `:389` (`--check` of the build only under `--build`, warns only), `:41` and `:98` (flags skipped); `tools/engine/story.mjs:1312` and `:1424` (flags read by `includes`); `tools/packages/publish.mjs:35` to `:38`; `tools/engine/e3_story.js:969` (`num` rounds, the guide does not say) | A set broken in a late chapter of an example fails `--load`; a failed build leaves `--load` red; `--chek`, `--lood` and `--dyr` exit 2; the three silent values are refused by the build; a test for each in `tools/packages/test-check.mjs` |
| 2 | **Let the shell survive a story that fails to start, and report hook faults once** (hours). | A new author's first mistake leaves a headset on the loading card until reload. Hook faults vanish: the author learns of a broken `state()` only from a room that quietly does not follow. | `tools/shell/index/14-starting-and-swapping-stories.js:165` (the factory call), `:171` (the only `busy = false`), `:85` (`if (this.busy) return`); the hook catches at `tools/shell/shared/04-nearby-rooms-and-stations.js:697`, `tools/shell/shared/08-headset-menu.js:151`, `tools/shell/index/14-starting-and-swapping-stories.js:240` | A package whose factory throws shows an error, opens the picker and lets the next story start (a smoke case); a throwing hook writes one console line per hook and story, not a flood and not nothing |
| 3 | **Run the story rules on every push** (hours). `check.mjs` without loading over all packages, plus a tier of about five minutes. | Nothing runs on a push: `main` is at v362, `dev` at v395, 33 releases apart, and the long suites (1.5 h smoke, 50 min rooms) would have to be bisected at the next move. The cheap checks take 25 s; `test-own.mjs --no-browser` 253 s. | `docs/agents/testing.md:32` (dev gets only `checks.mjs`); no `.github`, `.git/hooks` holds only samples; `tools/checks.mjs`, `tools/test-own.mjs` | One push script (or hook) runs `checks.mjs`, `check.mjs` over every package, `test-own.mjs --no-browser`, `contract.mjs`; a story broken on purpose is stopped before the push |
| 4 | **Rebuild `hello` on the template and cut the guide to a short current path with a glossary** (a day or two). | The guide teaches the old shape (sections 1 to 12 take their examples from `hello`, 41 mentions) and no short path exists. Its facts are stale and no tool watches the guides: `rules.mjs` reads only `CLAUDE.md`, `AGENTS.md` and `docs/agents`. | `tools/packages/AUTHORING.md:80`, `:85`, `:145`, `:385`; `docs/working-on-a-story.md:147` (no `new.mjs` in the file); `packages/hello/story.json:17` (`needs` 321), `packages/hello/src/engine/e7_app.js` (112 lines, own `APP`), `packages/hello/src/engine/e3_story.js:6` (parts by hand) | `hello` is made by `new.mjs` and passes the same checks the starters do; the guide opens with about 20 terms and a first change in five commands; `rules.mjs` reads `tools/packages/*.md` and a count such as 652 parts is generated or dropped |
| 5 | **Take new stories into smoke, room rounds and bench plans automatically** (a day or two). | A story made by `new.mjs` starts without an `order`, so the smoke test's per-story steps skip it and `smoke-all.mjs --blocks exring` answers `no such block`; room rounds need a hand-written entry (a missing one is a note); eleven stories have no test; six per-story lists live outside the folders. | `tools/shell/index/10-story-packages.js:34` (`app` only when `order` lists the key); `tools/smoke/head.mjs:136`; `tools/smoke-all.mjs:56`; `tools/packages/AUTHORING.md:1283` against `:1409`; `tools/collab/stories.mjs:16` (19 entries) and `:228`; `tools/voice/say.json` (9 stories); `tools/spec/contract.mjs:41`; `tools/packages/check.mjs:107`; `docs/maps/facts.json:25` (the package count pinned) | A story without `order` gets smoke's story steps; a room round for any listed story is made from its `src/shape.json` and a missing entry fails; a seek test (`set` drawn at t1, t2, t1) over every package; adding a story turns no cheap-check row red |
| 6 | **Move the older stories** (L to XL, a design step first; rows 17 and 18 of the review of 17 December, plan row MR). First the takers of `lbi/body` and `micro/organs`, where the engine's parts are proven equal bit for bit, then `airports` onto the groups. | Every story-layer rule must hold twice. The engine's body, cell and crowd parts exist and are proven equal (`BODYK`, `ORGANK`, `CELLK`, `PROTK`) yet no older story takes them; the 16 giver edges remain (`lbi/body` x5, `micro/organs` x4, `ppicell` x7); 14 of 32 builds paste from other stories and `zoom` is 85 % pasted. | `tools/engine/test-body.mjs:5` (bodyCloud equals `lbi`'s scan to the last bit); `tools/engine/e1_head.js:2237` (`ORGANK`); `tools/packages/AUTHORING.md:1937`; `packages/airports/src/engine/e3_story.js:15` and `e4_explore.js:363` (parts listed by hand); `tools/engine/groups.mjs:139` (`@explore-std`, only the six starters take it); `packages/zoom/src/build.mjs:32` (`REUSE` pastes `ppicell`); `tools/packages/check.mjs:111`; `tools/shell/index/14-starting-and-swapping-stories.js:170` | `pet`, `ovary` and `topo` take `bodyCloud` and `ORGANK` with `progdiff`, `same`, `panelsame` and `xrsame` showing nothing, and a whole run on q3x; then `lbi`, `micro`; then `airports` on `@story-std` and `@explore-std`; `INFO_TODO` shrinks |
| 7 | **Give the contract meaning** (M). One line per name, the members listed, a state-shape check for every story, a version on effects. | A shell rewrite has no written behaviour to keep. 74 of 79 names have no description; `HOST.xr` and `HOST.room` are open whole; `HOST.x = ...` from a story is invisible to the groups check; the state's shape is checked for 9 stories (23 are unwatched); an effect carries no version (all four stories that use effects are at version 0); `storyApi` has been 1 since packages began. | `tools/packages/SPEC.md:264` (the generated table, from this line); `tools/spec/surface.json:35` and `:142`; `tools/spec/scan.mjs:453` and `:536`; `tools/engine/e5_xr.js:1018`; `tools/spec/contract.mjs:41` (4 stories); `tools/engine/story.mjs:764`; `tools/packages/AUTHORING.md:1125`; `tools/shell/shared/04-nearby-rooms-and-stations.js:624` and `:635`; `tools/shell/index/10-story-packages.js:13` | `surface.mjs --check` fails an empty description; member forms for `xr`, `room` and `anchor`; a contract pass opens every package and checks its return's keys; a shape fingerprint for every story under the same `COLLAB_V`; an effect's envelope carries the version and an old copy drops a new effect once, logged |

Order and links between them: 1 to 3 are small, need no headset and protect every later row (1 first: the others are proved
with the load check). 4 and 5 are what an outside author meets. 6 is the old open work; 7 is the written contract the shell
and the older stories both lean on.

### How the earlier review's rows stand now, and how the seven relate to them

Of the rows of the review of 17 December built since (above, "The modularity and code review (MR)"), **eight hold fully**
(rows 1, 3, 4, 5, 9, 14, 15 and 16) and **six only in part**: the test kit (row 2), the declared hook (row 7: twelve stories
still go through the old seam), `HOST` in groups (row 8: names only, 74 of 79 with no meaning), the extras (row 10), the
units of `shared.js` (row 11: 42 % in recorded units) and the studio as a page (row 13). **Rows 17 to 21 stay open as they
were.** Rows 6 and 12 of that list are in neither count: the summary the owner was given did not sort them, and the findings' own
check lists call row 6 (the small faults) "partly" because `check.mjs` is not one of `checks.mjs`'s rows, and use the number
12 for the extras.

The seven rows here relate to those as: **row 6 here is rows 17 and 18 there** (the older stories and the sets three or more
stories take), put in the order the evidence gives (the takers first, `airports` last); row 7 here sharpens rows 7 and 8
there; rows 1 to 5 are new (the authors' road and the gates), apart from the checks' flags (row 3 there, "arguments that
refuse", reached the smoke test and `smoke-all.mjs`, not the story tools). Rows 19 to 21 there (data out of code, r128's
removal, history out of comments) were not ranked again; `zoom`'s 85 % is row 19's number today.

### The two example stories, and what building them showed

Both are on the test site as Experiments cards, **packages only, no shell release** (the release stays networks-v395): *A ring
of neighbours* (`packages/exring/`, from the plain template: a made-up town of 1,500 dots, then 60 people in a ring each
knowing 4 neighbours and six long-distance shortcuts; the average number of steps falls from 7.9 to 4.4, the longest from 15
to 10; a shared Shortcuts slider) and *Hubs* (`packages/exhubs/`, from the network template: a made-up scale-free network of
320 nodes and 637 links, a hub of 48 links, a shared Links switch). English and German, a synthetic voice in both (unheard),
a test of their own (15 and 19 checks, all passing). Commits `c462386` (08:34 UTC) and `bc82240` (08:39 UTC). Played whole on
q3x and q3u they hold the frame rate (headset runs part 116: a mean of 8.36 to 8.38 ms at 120 Hz, 0.46 to 0.79 missed frames
a second). Details of the stories: `docs/agents/stories.md`, "The review's two examples".

What building them showed (the hands-on parts of the print-out; each agent's friction list):

- **What went well**: a first green check in about a minute (4 commands); the timeline as JSON; a shared control for one line
  and one row; exact errors for a missing language; `shot.mjs` for a set alone in a second; the voice rendered in minutes.
  The scaffold's time: one command gave a story that built and passed in one to three minutes; each example took its agent
  about 25 to 40 minutes with the voice.
- **The load check passed a broken set** (`exring`, row 1), and **passed on a stale `main.js`**, and **`netGen` took `n: -5`
  and `net_lb: 7`** (`exhubs`, row 1).
- **The guide**: two rules for which scene explore opens on conflict (AUTHORING lines 30 and 247); about 1,230 of its 2,268
  lines read to add one chapter, much of it history and plan codes; its example `hello` is the agent's own story built the
  old way; the title has no second language in section 15; `num()` rounds to whole numbers and the guide does not say so;
  the set contract and the kit's arguments are sent to another story's folder.
- **Small things**: `--set ring` named the template's ball after the set; `shot.mjs` reports the generated file's line;
  `narrate.mjs` prints maintainer steps to an author and its voice tools use mismatched ports; a bad `start` in the timeline
  does not name the parameter; `publish --dry` printed two contradictory GitHub lines.
- **What the builds did not catch**: in `exhubs`' last chapter two pairs of sentences were drawn on top of each other from
  55 s (the first two line events of a `turns(...)` cell had no `dur`). The build, `check.mjs --load` and the building agent
  all passed it; the main conversation saw it in a contact sheet and fixed it (`bc82240`: `dur: 9` and `dur: 4.5` in
  `packages/exhubs/src/timeline.json`). That is row 1's case in a drawing.
- `node tools/checks.mjs` with the examples in: 31 ok, 4 failed (`stories` and `takenby`: the table in `tools/engine/SPEC.md`;
  `arch`; `maps`), 1 warning (`now`). The four red rows are what the owner's choice *Keep, tables updated* repairs
  (`tools/engine/SPEC.md`, `architecture.html` and `docs/maps/` regenerated, so the public architecture page counts the two
  examples as stories).

### The owner's choices so far (20 December 2026, multiple choice)

- **How to see the two example stories**: *Test site, Experiments* (commit the two example packages to `dev`, packages only, no
  shell release; "They stay until you say remove them").
- **Where the result goes** (about 08:50 UTC): *Plan and logbook* (the ranked list as a new row in `docs/plan.md`, a step line
  in `docs/now.md`, the four headset runs in `docs/headset-runs.md`, a post in the developer logbook; docs only, no code
  changes).
- **What happens with the two examples**: *Keep, tables updated* (the table in `tools/engine/SPEC.md`, `architecture.html`
  with its figures and the numbers in `docs/maps` regenerated).
- **Which rows of the second modularity review to build first** (about 11:26 UTC; the options of question 1 below): *Nothing
  yet* (the review stays in the plan as it is; nothing is built until the owner says). Asked again at the start of the next
  session (about 11:55 UTC, the same options): **_Rows 1 to 5_** (rows 1 to 3, then the short guide with `hello` rebuilt,
  then new stories taken into the long suites; the cost said: about 8 to 12M agent tokens).
- **Whether the two example stories stay** (about 11:55 UTC, the same dialog): **_Keep them for good_**, as the template's
  worked examples (row 4's guide points at them; they stay on the Experiments set).
- **The architecture page's "NaN lines without comments"** (the same dialog; an old fault found while the tables were
  written again: the stories figure's hover titles asked each build's record for a line count it does not hold). Offered
  *Repair it now* or *Leave it*; the owner wrote: "drop showing it". Done the same hour: `tools/docs/arch.mjs` no longer
  writes the clause, and `architecture.html` and `docs/architecture/stories.svg` were written again.

### Building rows 1 to 5 (from 20 December 2026, about 12:00 UTC)

Two phases, each builder an Opus agent in a worktree of its own under `.claude/worktrees/`, each followed by one Sonnet
review and one Opus fix round with every finding; a row is pushed to `dev` once its review and fix are in.

- **Phase 1, two builders at once, then the third** (the machine has 4 CPUs, so at most two agents run browsers at once; row 3
  starts once row 1 is merged, so that its push gate runs the honest check): row 1, *the honest load check* (`tools/packages/`,
  `tools/engine/story.mjs`, tools only, no release); row 2, *the shell surviving a story that fails to start* (the shell's
  parts, a smoke case, release networks-v396, the only builder to touch `sw.js`, `version.json`, `whatsnew.json` and
  `index.html`); row 3, *the story rules on every push* (a push script of about five minutes and `docs/agents/testing.md`;
  the one line in `AGENTS.md` is the main conversation's, since `AGENTS.md` and `CLAUDE.md` sit 11 bytes under the rules
  check's warning).
- **Phase 2, after phase 1 is merged**: row 4, *`hello` rebuilt on the template and the short guide* (owns
  `tools/packages/AUTHORING.md` and `docs/working-on-a-story.md`; points at `exring` and `exhubs`), and row 5, *new stories
  taken into smoke, room rounds and bench plans* (said to need a shell change and a release of its own; as built it needed
  neither: tools, docs and one change inside `extras/bench/`); row 5's lines for the guide go to row 4's fix round.
- Row 2's release is measured on q3x only to see it arrive and the short run hold: it changes no frame. A failed story on a
  real headset is untested until tried there.

**Built so far.**

- **Row 7, the contract given meaning** (release **networks-v398**, pushed 20 December, 20:41 UTC, `5a37bccc`; `FORMAT`
  networks-80 unchanged; `wf_157e5f40-ec2`, seven agents, 1.31M tokens): every story-group name, form and collab member in
  `tools/spec/surface.json` says what it does (112, written from the shell's code; `surface.mjs --check` refuses an empty or
  too short one, and writes them into `tools/packages/SPEC.md`); `HOST.xr`, `HOST.room` and `HOST.anchor` list the 33 members
  stories use (`rest: shell`: any other member is the shell's, refused by the groups check and `check.mjs`); a bare write to
  `HOST` needs `w: true` (`session`, `mode`, `landingVR`); one table of what a story returns (36 rows, `surface.json`
  `returns`, in SPEC.md); `node tools/spec/contract.mjs` opens all 34 packages and holds each return to the table (about
  90 s, in the push tier); every story's shared state has a shape record (`packages/<key>/src/state-shape.json`, keys and
  kinds under its `COLLAB_V`; a changed shape under the same version fails); an effect carries its story's state version
  (`sv`) and a copy plays only its own version, logging a drop once (a story at `COLLAB_V` 1 or above that sends effects needs
  398, `check.mjs`). Review: 19 findings (five descriptions untrue to the code, write detection's holes, null kinds, drafts,
  effects when `state()` throws), 15 fixed (one in part), two rightly declined. Left: story-contract-4 (markup ids, events,
  `APP`), -7 (timers and GPU objects), -8 (`since`/`until`); shapes read only default states; effects between a v398 and a
  v397 headset at one circle untested on headsets (every effect today is version 0, so the bytes are as before).
- **Row 5, new stories taken into smoke, the room rounds and the bench plans** (tools, docs, each story's pronunciations
  moved into its own `src/say.json`, and one change inside `extras/bench/`; no release; merged 20 December, about 18:30
  UTC, merge `7025c9ae`): every story on a set of cards gets a smoke block of its own by itself (the list follows the
  page's own `HOST.stories()`, `tools/stories.mjs` `listedKeys`; setup fails on a listed story without a block); a smoke
  step, *seeking*, draws a story at 45% of its time, then there again after a jump from later and from earlier, and
  compares every set's buffers (interleaved ones and instance colours too), its array uniforms and what is on show
  (`SEEK_SAME`; the exceptions `LIVE` and `SEEK_MOVING` in `tools/packages/lint.mjs`; the tutorial's guide added to
  `AGENTS.md`'s rule); a story without a hand-written room entry gets one made from its shared state, which must come back
  exactly (`autoEntry`); the bench's after-an-update and dev plans open every story they do not name (`others`, added on
  the page once its packages are read; the relay drops them from an old page's plan); the who-takes-what tables record the
  stories they cover (`takenby.mjs`). All 34 listed stories pass the seeking step. The fix round also mended the room
  round's own cue mapping, which counted one of hello's cues twice. Builder, review (23 findings, four medium, none
  refuted) and fix round: about 1.34M tokens. Left: **the protein template's crowd after a jump** (found by the seeking
  step: `starter-protein` once kept the levels of the time it jumped from, 262 instances against 263, since `protSet` in
  `tools/engine/e2_scene.js` settles the crowd with the camera of the frame before; its smoke block can go red now and
  then; the fix is the engine's, so the protein stories are rebuilt); a deleted icon key in a `story.json` still passes the
  room round's icon check; the whole main room run's time is an estimate (about 70 minutes, not measured).
- **Row 4, `hello` rebuilt on the template and the short guide** (packages, tools and docs, no release; pushed 20 December,
  16:57 UTC, `78e31d1`): hello (*Six handshakes*, 2.0.0) on the plain template's shape with its own test; the guide opens
  with *Start here* (a glossary of 23 terms, a first story in five commands, a first change; about 1,100 words before a
  first publish, against about 20,000), its history in `docs/history/authoring-guide-2026-12.md`; `rules.mjs` checks the
  package docs and the templates' READMEs for stale facts and dead pointers. Left: the reference sections are still long;
  hello's *Four friends* label is written in `text.json` (held to the data by hello's test) because the engine's labels take
  no values; hello's `&a=&b=` address switch is gone (explore opens with people 1 and 31). Builder, review and fix round:
  about 0.79M tokens. Played whole on q3x and q3u (headset runs part 118): explore 8.34 and 8.33 ms, 0 missed; the whole
  story 8.40 and 8.41 ms with about one missed frame a second, twice the two examples, and about 0.4 ms more script a
  frame. Noted: if a story made from the same template shows the same, the template's per-frame work is worth a look.
- **Row 3, the story rules on every push** (tools and docs, no release; merged 20 December, about 16:30 UTC, merge
  `3651e25`; **enforced**, the owner's *Enforce now*): `node tools/prepush.mjs`, the push tier (the cheap checks, every
  package's story rules, the contract, the own tests without a browser; 231 s idle, 281 s under load; an overall deadline of
  540 s; run in the background), stamps the tree it passed in `.git/prepush.json`; the pre-push hook
  `tools/githooks/pre-push` refuses a push whose tree has not passed, unless it brings only commits on the remote's `dev`
  or `main` or changes only docs since such a base (then `checks.mjs --docs`, a few seconds); `core.hooksPath` set by the
  session-start hook; `git push --no-verify` the owner's alone. Builder, review (ten findings, none letting code through)
  and fix round: about 0.77M tokens. Not tried: macOS, Git for Windows, a fresh cloud session starting up.
- **Row 1, the honest load check** (tools only, no release; merged 20 December, about 14:05 UTC, merge `4655308`):
  `node tools/packages/check.mjs <pkg> --load` plays every chapter of `CH` (steps of `T_END/150`, 0.5 to 2 s, two frames and a
  pause each) and opens every explore scene; every page error, console error or failed file fails it, one line a message with
  the moment it first came in; a `main.js` the sources would not build fails before a page opens (the package's
  `src/build.mjs --check`, 180 s at most); a story that throws as it starts fails in about 2 s. An unknown flag exits 2 in
  `check.mjs`, the build (`story.mjs` `buildFlags`; the `pass`, `zoom` and `dive` builds), `publish.mjs` and `new.mjs`
  (`tools/lib/args.mjs`). The build refuses a network recipe `netGen` would change and a layout number past its list
  (`netFaults`, `recipeFaults`). Tests in `tools/packages/test-check.mjs` (172). Every package passed the builder's sweep
  (11 to 97 s a package); a second sweep after the fix round's change to the walk, on `dev`: all 34 pass, 11 to 103 s a package, none leaves story mode early. Builder, review (seven
  low findings) and fix round: about 0.57M tokens.
- **Row 2, networks-v396** (pushed 20 December, 13:25 UTC, merge `998538a`; holds on q3x and q3u, headset runs part 117): a story whose factory throws, whose own
  file throws while it is built, or whose scene step fails no longer leaves the loading card up: the shell takes it down as
  a story change does, marks its package `failed`, writes `story failed to start` to the room's log, opens the Stories
  screen with the reason (the home in a headset) and the next story starts (`tools/shell/index/14-starting-and-swapping-stories.js`:
  `factoryRun`, `startFailed`, the late watch). A story hook's fault is said once per story and hook (`HOST.storyFault`, 44
  catches; silent while the story builds and for a hook it lacks). The smoke block *story fails to start* (6 steps).
  Builder, review (no high or medium finding) and one fix round: about 0.6M tokens. Left: a harmless error from a story's
  own file followed by a load step slower than 1.5 s would end that story (none today, headless); the late path also leans
  on the engine's `loadStep` showing `#nogl`. Untested worn.

### What waits for the owner

Questions 1 and 2 are answered (above): rows 1 to 5, and the examples kept for good. After row 5 the owner answered four more
by dialog (20 December, about 18:55 UTC):

- The protein template's crowd after a jump (row 5, "Left"): **_Fix it now_** (Recommended). **Released as networks-v397**
  (merge `afb458e1`, pushed 19:58 UTC; `wf_b1732ce7-5f3`, three agents, 0.59M tokens). The cause was MOLC's thresholds, not
  the camera: a level exactly full rose every sweep and fell back later, and frame speed decided where it stopped; now a full
  level's threshold rises only when a molecule was turned away, and the near level falls back only while its own triangles
  leave room (the fix round's find: where the near copies alone filled the triangle budget, the middle's threshold could
  climb without end). Twenty jumps from five start times now give one result; new checks in `tools/engine/test-draw.mjs`
  (124) and `test-protein.mjs` (67) fail on the old code. Reaches drawlab, starter-protein and starter-zoom; played whole on
  q3x, it holds (headset runs part 119). Left: a molecule fading down a level takes its slot without checking the triangle
  budget (about 3 % over for a fade's length, as before).
- Rows 6 and 7: **_Row 7 only_** (Recommended), the contract given meaning: **released as networks-v398** (20:41 UTC;
  "Built so far" above). Row 6 (the older stories) stays open.
- The push check on GitHub: **_Add it, required_** (not the recommended *Not now*): `.github/workflows/push-tier.yml` runs
  the push tier on every push to `dev` and `main` and on pull requests (the repository is public, so the runners cost
  nothing), one check named `push tier`; once it has passed on `dev`, a branch rule on `main` requires it. Built, reviewed
  (five low findings) and fixed (`wf_c9012a2a-50c`, three agents, 0.56M tokens; merge `db47ec73`): Ubuntu 24.04, Node
  22.23.5, both actions pinned by commit, Playwright 1.63.0 from `tools/vendor/playwright-lock.json`, the whole history (the
  studio's records test reads it), `--deadline 900`, a push never cancels a run; proved in a clean clone (242 s). On the
  way the builder found `test-uses.mjs`'s known red: a build's whole program cut at a full pipe under load (`writeOut` in
  `tools/engine/story.mjs`). **Its first runs** (the owner, about 21:25 UTC, asked whether it ran here or on GitHub, then
  chose **_Both_** (Recommended): the hook here and the check on GitHub, then the rule on `main`): the first red (the
  contract could not open a page, *Target.createTarget: Not supported*, then ran out its 300 s), the second green but the
  contract 250.7 s against 69 s here. The cause: this machine's headless shell is a wrapper of the machine image that drops
  `--use-gl=angle` and `--use-angle=swiftshader`, so every test here ran without them, and GitHub's plain shell obeys them
  (GitHub's browser here: 218.6 s with them, 93.9 s without). Fixed (`wf_519f3f60-6b2`, three agents, 0.55M tokens; ff
  `06b18cf8`): `TEST_GL=plain` in the test kit and the workflow, the contract launched through the kit, a browser fault
  ends it at once with its step and the browser's last lines, a probe step before the tier. Green on GitHub at 22:31 UTC
  (the contract 86.6 s, the job 318 s). **The branch rule on `main` waits for the owner**: the session's proxy refuses
  every write to GitHub's branch settings (403), so the owner sets it in Settings, Branches.
- What is left on the machine (the merged worktrees and branches, a detached test copy, two test clones in `/tmp`, the
  scratch folders): **_Leave them_** (Recommended). The older question about pid 26813 and the `node_modules` link goes with it.

## Noted for later: what the owner looks at, and what the film stories left (26 December 2026)

The owner: "note this and other things down for later". A point that is done goes out of the list, its result into `docs/now.md`.

**For the owner, in a headset** (Experiments; the small films under the earlier ones)

| Story | When | What to look at |
| --- | --- | --- |
| *The living neuron* (`cdk5live`) | 4:12 | something comes to 0.21 m of the eyes (our limit is 0.35 m): does it bother? Then it is moved back |
| *The living tissue* (`topo3d`) | 5:02 | the same, 0.22 m |
| *The coldest map* (`qubits3d`) | 4:28 | the same, 0.24 m |
| *The future, remade* (`future`) | 0:58, in passthrough before a pale wall | are the network's threads bright enough? Light alone does not show there |
| *Faster than the shark* (`pass3d`) | in VR, the start and near the end | you stand inside the school, later in the snow among the people: size, the ground at your feet, comfort |
| *The stowaway* (`infection`) | the whole flight, 1:32 to 1:35 through the fog | is the unbroken zoom comfortable? The fog sheets are meant and stay |
| *Four seats for oxygen* (`starter-film`) | 0:35 to 1:05 | from v409: does the picture stay steady, does the text panel stay free; the fall through the skin |
| *Why a leaf is green* (`greenleaf`) | the whole film | the fall through the skin; does it explain why? |

**For the owner, elsewhere**

- A real phone held sideways, *The stowaway* and *The one that got away*: is the haze gone from the picture (v408)?
- The voices of *Why a leaf is green* and *Four seats for oxygen*: nobody has listened to them (the new line in *The living muscle* is heard and stays).
- What becomes of *Why a leaf is green*: no scientist has read it, and for five seconds after "Now let the light in" nothing happens. The owner wanted to see it as it is first.

**Left to do, none of it urgent**

- *The one that got away* (0:22 to 0:50, 4:47 to 5:05) and *The stowaway* (3:33 to 4:01, 5:18 to 5:44) take 10.3 to 11.3 ms at the full picture size, the GPU full: find the part that costs, one drawing hidden at a time (headset runs part 159 has the way), and whether `FX.seen` helps.
- *Why a leaf is green* at 0:31, 10.95 ms: the skins and the dust not tried yet.
- *The stowaway* on a phone held upright shows one plain colour at 1:36.
- The families of materials the older 3D stories still carry themselves (`LK`), first *The living neuron*, *The living city*, *One wrong letter* and *The living body*; one reader for the two binary formats `FUT1` and `CEL1`.
- The bench's own long run opens *Why a leaf is green*; the starters are left out of it, the leaf is not.
- `tools/bench/test.mjs --only ghost` is red on every version (`docs/agents/testing.md`, "Known red results"): do a real headset's controllers come back after a bench job?
- The protein file 1RWT of *Why a leaf is green* stands in no list of sources.

## Left for later

One line each (`tools/docs/arch.mjs` lists these bullets on the architecture page, "What is left").

- Moving the existing stories onto the standards: the cell, proteins, the body, a zoom across scales, data and sources (rows S1 to S5, *Framework only*, done in v351 to v360) begin the shared library left for later on 23 November (the shared sets out of their stories); no existing story takes them yet.
- The framework for every other story (only airports and the starters are on it), and translations for the other stories (row T1 did the framework and airports).
- A studio scene becoming a story.
- Step 14 of `docs/plan-2026-12-06.md` (the owner's real take).
- The positions feature (headsets placed in a circle; the owner's first reading of 7 December was answered by *Everyone into one story* instead).
- Mixed Free moving (a note only; `docs/plan-2026-12-07.md`, "A note on mixed Free moving").
- An automatic line-up check without a person (no input for it but `R.cmp`, which L1 shows).
- The headset camera's picture in the app (9 December 2026, `docs/headset-runs-2026-12-08.md` part 58): not built. WebXR's `camera-access` is refused on Quest Browser 158, but the webcam route gives both cameras after the wearer allows it. Settled first: what it is for; the cost of uploading a video frame as a texture, measured on q3x with nobody wearing it (part 58 only decoded the video); how to place it without a pose (a calibration of our own); a switch per device, and the picture never sent to a room, a log or a note; the permission question raised once per headset; and whether the question takes a wearer out of AR.
- Left by the modularity and code review's group A (plan row MR): one seat table for the pretend headsets, the test pages' settings made the same in every tool, the other tools that launch Chromium themselves, `release.mjs` as functions with a test of its own, and the comments marking the stamped text in `sw.js` and the page.
- What is still not modular (read from the code on 17 December 2026, `docs/agents/shell.md`, "How modular things are"): unchecked engine names the shell reads, stories without `COLLAB_V`, `.peek(` sites, the three other loaders (flight, bodies/ik, output). Ranked with the rest in the modularity and code review's section (plan row MR), rows 7, 8 and 10; its read of the same day corrects two of these counts (the names read by `.peek(` are checked in four stories; a story without `COLLAB_V` is at version 0 by design).
- The clean-up of the shell after the three.js move (row TJ: the `shared.js` split, the skew guards, the empty `MIGRATE`), a row of its own after the flip. Now rows 11, 13 and 20 of the modularity and code review's section (plan row MR); the review found the empty `MIGRATE` a seam that is reached, to keep.
- Mol* baked models in a story (row MB, done in v372 as a tool only): ppicell's shipped models made by `tools/mol/molstar.mjs` instead of `build.py` once they match its budgets and look right worn (`compare.mjs`; `--into-package`), and a protein's residue contacts from Mol*'s interactions drawn as its own network (`tools/mol/README.md`, "Residue contacts, a next step"); the owner has chosen neither yet.

No worktree is left (17 December 2026).
