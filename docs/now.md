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

Written at 18:06 UTC on 14 December 2026, from the end of `docs/handover-2026-12-08-late.md` and the plan's rows.

- **`dev`** is **networks-v363** (shell 363, `FORMAT` `networks-78`; presenter mode and stories switched off at the
  circles, plan rows PR and AC, since 12:10 UTC on 12 December). Since then only packages, tools and docs: the brain kinase
  story's near-eye fix and nothing vanishing near the eye in eight more stories (packages only), the three.js plan and
  the guard hook's wording. Everything committed on `dev` is pushed (`5776c24f`, 17:51 UTC).
- **`main`** is **networks-v362** since 11:47 UTC on 11 December (the owner: "i meant put the current dev on main"), the
  release the event ran on. It stays there until the owner says (14 December: "Leave main at v362 for now").
- **The event** (14 December, the main site, room FJV) is over. Two of about 22 event headsets sent a run log (headset runs
  part 70); the owner on its findings and on the near-eye measurement: they "are not important and can be thrown away,
  will run a session soon where we actually can do logs".
- **The headsets**: all four are the bench's since 14 December (the owner: "you can use all 4 headsets for benchs from
  now, will let you know when i need one"): **q3x** and **q3u** (Quest 3, q3u's page `qt3r5nuh`), **q2s** and **q2c**
  (Quest 2, not officially supported: noted, never fixed). All four were back in bench mode on v363 at 14:35, idle in AR.
  Every job names its headset (`--hs`).
- **The guard hook** (`.claude/hooks/guard.mjs`, plan row RP step 1) is in **log** mode (`.claude/hooks/guard-mode`); its
  log `.claude/guard-log.jsonl` shows the main conversation's and workflow agents' commands. Enforce waits for the owner's
  word, after the log is read in the discussion about the docs.
- **The logbook** has the day's four posts of 14 December (near-eye eight, WebGPU, the r187 trial, the three.js choices).

**In flight**

- The rules files split (plan row RP): steps 2 to 6 done (the paperwork, `AGENTS.md`'s map, `CLAUDE.md`'s core with
  `docs/agents/bench.md`, `AGENTS.md`'s rules with `docs/agents/releases.md`, `tools/docs/rules.mjs`); review and merge
  next. Branch `docs-split`, worktree `.claude/worktrees/docs-split`, not merged.
- The aging ovary's cold-open stall traced on q3x and q3u with the browser's trace beside (plan row M5), picked up at the
  owner's word of 14 December.
- The WebGPU test page (`wf_9a099b46-b8b`, branch `webgpu-test` at 457bb4fd, worktree `.claude/worktrees/wgpu`: the
  1 December page `bench/exp/multiview/` brought back with `r=webgpu` and GPU timestamps): not merged yet; once merged and
  pushed (tools only), measured on q3x and q3u at once from `/tmp/claude-0/s/752934113924/scratchpad/wgpu/plan.md`, a
  headset-runs part, the answer to the owner. The page stays until the owner says.

**Waiting for the owner**

- The three.js move (plan row TJ): paused at 20:15 on 14 December (handover time; 17:51 UTC), "i need some time to rethink
  the whole three js move plan". Nothing is built. The eight stories' near-eye change stays unmeasured on a headset until
  the move's own runs.
- The Draw lab's hidden balls (plan row HB): the owner's look and verdict in the scene (cuts a, b1, a+b1, b2, c);
  whether the seven new Experiments cards go into *Take all stories*, the performance run and `bench.mjs whole all`.
- The guard hook's enforce mode (`enforce` refuses every `bench.mjs cancel`, the short run's parts too: the owner
  decides whether to narrow that rule); whether about 45 KB for `CLAUDE.md` and `AGENTS.md` together is fine, against the
  about 30 KB first said (`node tools/docs/rules.mjs` warns over 35 KB until the owner says; `--size-kb` moves the line);
  row RP's checks 4 to 8 and `proofs.mjs` (later).
- `main` (stays at v362).

**Left to clean up** (nothing is deleted without the owner's word): the worktree `.claude/worktrees/wgpu` until its branch
is merged; the r187 trial's throwaway copy in the scratchpad (`git worktree prune` clears its entry when the machine goes).

## Steps

One line a step, newest first, times in UTC (the commit that wrote each step down; the late handover's own clock on
14 December ran up to 2.5 hours ahead after 15:00). Older than 24 hours: `docs/history/steps-<YYYY-MM>.md`; before
14 December, 14:45: `docs/handover-2026-12-08-late.md`, "Done since 21:35, as it happened".

- **2026-12-14 18:25 UTC** The rules split, step 6 (plan row RP): `tools/docs/rules.mjs`, a warning for each break of
  the rules a script can check (size, tables of contents, the detail table, dated pages, stale steps, missing files, the
  never-list against the guard hook, undated quotes), its test `tools/docs/test-rules.mjs` (47 of 47); on the tree one
  warning, the size (44.3 KB against 35), for the owner to decide; branch `docs-split`.
- **2026-12-14 18:20 UTC** The rules split, step 5 (plan row RP): `AGENTS.md`'s rule sections to the rules (31.2 KB;
  with `CLAUDE.md` 45.2 KB), the release how-to and the built-files table in `docs/agents/releases.md`, the test how-to in
  `docs/agents/testing.md`, the old paragraphs word for word in `docs/history.md`; branch `docs-split`.
- **2026-12-14 18:15 UTC** The rules split, steps 3 and 4 (plan row RP): `AGENTS.md`'s map a line a part (the old map in
  `docs/history/agents-map-2026-12.md`), `CLAUDE.md` to its core, the bench's how-to in `docs/agents/bench.md`, the git and
  logbook steps in `docs/agents/releases.md`, the owner's words in `docs/history.md`; branch `docs-split`.
- **2026-12-14 18:06 UTC** The paperwork split (plan row RP, step 2): one running record (this page), one plan
  (`docs/plan.md`), one headset-runs page (`docs/headset-runs.md`, next part 74), `tools/docs/now.mjs` and its test, the
  dated pages frozen with a line under their titles; branch `docs-split`.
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
