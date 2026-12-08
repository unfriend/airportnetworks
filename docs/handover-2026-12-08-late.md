# Handover, 8 December 2026, late evening: `dev` at networks-v337, wave 2c building

Written at about 21:35 UTC on 8 December 2026, when the owner warned that the five-hour usage limit might come soon ("we
might run into a five hour token limit soon, so safe anything that needs it just in case"). The running order is still
`docs/plan-2026-12-08.md`; this page says where each row stands and how to pick up what was in flight. The earlier pages
are `docs/handover-2026-12-08.md` (v326), `docs/handover-2026-12-07.md`, `docs/handover-2026-12-06.md` and
`docs/handover-2026-12-03.md`.

## Where things stand

- `dev` is **networks-v337** (`FORMAT` `networks-74`); `main` stays at **v331** for the event on 14 December until the
  owner says. Everything committed on `dev` is pushed, but for what the last section names.
- This evening's releases: v335 (the data network's look, several headsets over adb, `//#extend`), v336 (prefab pictures,
  prefabs between relays, the morning's small faults M1, the Logbook link M3), v337 (the shared network viewer's first
  step V1: `NETVS` and `NETV`, groups `@netview-data` and `@netview`, floor 337, the studio its only user; linked prefab
  copies P5, FORMAT 74). Their logbook posts are in, up to the Quest 2 captures at 21:12.
- Headset runs written up: `docs/headset-runs-2026-12-08.md` parts 1 to 27 (26: the viewer's baseline on q3x at v336; 27:
  the two Quest 2 with automatic quality on and off). Parts 28 and 29 are being written (below).
- The bench's headsets since 8 December evening: **q3x** (Quest 3, page `zxtw6v8v`), **q2s** (`f0xb79lm`) and **q2c**
  (`1zilbetj`), the two Quest 2; **q3u** (`qt3r5nuh`) is the owner's. The Quest 2 is not officially supported: its results
  are noted, never fixed (AGENTS.md, CLAUDE.md).

## The owner's answers this evening (all in the plan)

- *Move them too*: *Move the scene to this circle* takes screens, link cards and data networks (row SM).
- Translations as data: "only do the framework parts and move airport, the others can follow later maybe, it should just
  be there for new stories" (row T1).
- Standards for new stories: the cell, proteins, the body and organs, a zoom across scales, data and sources, all
  *Framework only*: shared parts and a starter, no existing story moved (rows S1 to S5).
- *Yes, one run on q3x* at the users' defaults (row M4).
- The black rectangle on the Quest 2 Stories screen (19:31 on v335): not there on v337 (logbook post of 21:12); cause
  never found.

## In flight at 21:35

1. **Wave 2c, a workflow of this session** (run `wf_696d7da2-aef`; its script, with every brief, is in the session's
   folder, `/root/.claude/projects/-home-user-airportnetworks/<session>/workflows/scripts/framework-plumbing-and-viewer-outside-editing-wf_696d7da2-aef.js`,
   as long as this machine lives). Each build is one Opus builder, one Sonnet review, one Opus fix round given every
   finding.
   - **F3, the plumbing out of the author's files** (branch `fw-std`, worktree `.claude/worktrees/fw-std`): built, commit
     `51b492ee` (the standard story and explore mode as parts, one list of sets, airports onto them; `PART_FLOOR` 338 for
     its new parts). Under review at 21:35.
   - **V2, the viewer used outside editing** (branch `nv-v2`, worktree `.claude/worktrees/nv-v2`): the builder was still
     writing at 21:35 (no commit yet; 8 files changed: `engine.js`, `shared.js`, `stories/studio.js`, `tools/collab.mjs`,
     `tools/engine/e1_head.js`, `e2_scene.js`, `story.mjs`, `tools/nets/test.mjs`). It takes **FORMAT networks-75** (P5
     took 74): the record's grab and view gates and the card's pose. The design is the plan's V2 row and "One network
     viewer for stories and the studio (V1 to V3)".
   - Neither branch is on GitHub: pushing them as backups (`wip/fw-std`, `wip/nv-v2`) was refused by Auto mode without
     the owner's explicit word. They live in this machine's worktrees only.
   - **If the session stopped mid-wave**: a workflow cannot be resumed from another session. Look at each worktree
     (`git -C .claude/worktrees/<b> log dev..` and `status`). A finished builder's commit is reviewed (one Sonnet agent)
     and fixed (one Opus agent, every finding) as before; an unfinished one is finished by one Opus agent given the plan
     row and the brief from the script above. Then merge into `dev`: a conflict in a `docs/agents/*.md` contents table
     takes either side by script, then `node tools/docs/toc.mjs`; `stories/studio.js` is rebuilt from the merged sources
     (`node tools/studio/build.mjs`); `engine.js` packed (`node tools/engine/pack.mjs`); then release **v338** (`sw.js`
     `VERSION`, `node tools/release.mjs`, `whatsnew.json` by hand, `node tools/docs/arch.mjs`, `docs/history.md`, the
     plan rows, `AGENTS.md`'s lines for F3 and V2, logbook posts).
2. **Bench jobs on q3x**: the every-story run at the users' defaults (row M4: `20261208-211903-k0vd`, `-211905-gr5n`,
   `-211906-aoax`; automatic quality on, 90 Hz, the plan file a copy of `bench/plans/dev.json` with `with` {occl off,
   auto true, hz 90, fps false, fov auto}), then the meme plan again (`20261208-212235-yt5b`; the first try `-211901-waro`
   was lost when a docs push restarted the relay). A Sonnet agent waits for them and writes **part 28** (the viewer V1 on
   q3x against part 26: every normal row within 0.08 ms, the one row over is *everything at the top*, 13.57 ms against
   10.74, GPU 98 % in both; the rerun says whether that was a one-off) and **part 29** (q3x at the users' defaults: does a
   Quest 3 step stories down to 72 Hz as the Quest 2 did in part 27). It commits them on `dev` without pushing; a
   background command of the main conversation pushes `dev` once the jobs are over. If neither is there: read the jobs
   with `node tools/bench/bench.mjs show <id>` and write the parts; the first V1 comparison's raw reports were in the
   scratchpad (`v1after/`), and the plan's row V1b holds its findings.
3. **V1b, small, after wave 2c's merge**: the studio's sweep warns *a move no mover touched: Group (w Memes)* at the meme
   plan's hubs-off glide (step 36), new in v337: a mover in the shared viewer lost its touch
   (`tools/studio/engine/e2_scene.js`, the sweep around line 316). Also the meme pack's load at 2.5 s against 1.5 s.

## Next, in order

After wave 2c's merge and v338: measure V2 on q3x (datanet and memes plans against parts 26 and 28); V1b; wave 2d (F4,
each control described once in `XDEF`, beside F6, narration as data in both templates, and SM); wave 2e (V3, the starter
for network stories with real spheres); wave 2f (F8, the trial again); then T1 and S1 to S5 (framework only), M2b (the
hitches, one A/B round each) and L4 (several real headsets in one bench room). Before each release: the cheap checks
(`node --check`, the builds' `--check`, `scan.mjs --check`, `release.mjs --check`); the full suites only before `main`
moves.
