# CLAUDE.md

@AGENTS.md

`AGENTS.md` (imported above) is the core: structure, rules, conventions, testing. This file adds only what is
particular to Claude Code: the never-lists every session, agent and brief keeps, and how to work with agents and the
headsets. Keep it short: the how-to is in `docs/agents/bench.md` and `docs/agents/releases.md`, the owner's words and the
incidents behind each rule in `docs/history.md` ("House rules and the owner's working words", "The headset bench",
"Releases and the md files"), the state of things in `docs/now.md`.

## Notes for Claude Code

**Warning: Claude Code runs without asking here.** This repository's `.claude/settings.json` allows every command, file
edit, web fetch and agent without a permission prompt (the owner, 14 November 2026, for a cloud machine used only by
Claude). Anyone who runs Claude Code on their own computer with this repository gets the same. If you do not want that,
delete or edit `.claude/settings.json` (or override it in your own `.claude/settings.local.json`) before you start.

At the start of a session on a machine that is not the owner's cloud machine, tell the person about this warning once,
so they can decide.

**No approval prompts** (the owner, 18 November 2026). In a cloud session the owner keeps *Auto* mode; even so, Auto
still asks before deletions, force pushes and similar risky commands, whatever `.claude/settings.json` allows. So this
session and every agent and workflow it starts avoid them, and every agent prompt says so:

- No `rm`, `rm -rf`, `unlink`, `git clean`, `git reset --hard`, `git push --force` or `--no-verify`, `git branch -D`, `git worktree
  remove --force` or `git checkout -- <file>` that throws work away. Leave clean-up for the person, or say what is left.
- Temporary files go in the scratchpad (or another git-ignored place), never in the tree, so nothing has to be deleted
  before a commit. `node_modules` (folder or symlink) and `.claude/worktrees/` are git-ignored for this: a worktree's
  `ln -s /opt/node22/lib/node_modules node_modules` may stay.
- A background server or test is stopped by letting it end (`timeout <s> ...`, for `tools/collab.mjs` `timeout -k 20 <s> ...`: timeout's own SIGKILL after 20 s, not a manual kill, since it survives SIGTERM), not by killing it afterwards.
- Waiting for bench jobs is a background command with an until-loop (a foreground `sleep` is refused here); the loop
  must not end on one failed fetch: it ends only after two quiet checks in a row.
- Every agent brief also forbids `git stash`, `kill` and `pkill`, any `git push` by the agent (the main conversation
  pushes), and a bare `sleep` (a wait is `node -e "setTimeout(()=>{},N)"`); long commands run under `timeout` with at
  most 590 s, since a foreground command is cut there; an agent runs smoke only as `node tools/smoke-all.mjs --blocks
  "<id,id>" -j 1 --logs <dir>` (one block at a time, the logs outside the tree) and never with a bare `--blocks` (it once
  started the whole suite; the tool refuses it now); commits go by explicit paths; and no
  builder runs a bench command while another agent is measuring (5 and 6 December 2026).
- If a prompt still comes, find which command caused it and add a line here so the next session avoids it too.
- Never `node tools/bench/bench.mjs cancel <id>` for the headset's own automatic jobs (`from auto`): Auto mode refused it;
  queue `send reload` and let the plan fail or run out (its stories do not start on an old shell).
- Only `dev` is pushed unless the owner names the branch: a backup push of a building branch (`git push origin
  <commit>:refs/heads/wip/<branch>`) was refused by Auto mode; ask first (multiple choice) and say the worktrees live
  only on this machine.
- Leave the session's scratch folders alone (the container is reclaimed with them): an `rm -rf` of them was refused by
  Auto mode even with the owner's leave. `git worktree remove` of a clean, merged worktree and `git branch -d` of a
  merged branch went through, as did `git rm` of a tracked file the owner named.
- `node tools/notes/notes.mjs done <id>` (marking a developer note done): the session marks a note done once its
  change is pushed to `dev`, and says which ones it marked. A note that is only discussed, or whose fix is not pushed,
  stays new. Sub-agents still leave notes alone: the main conversation marks them.

**The guard hook**: `.claude/hooks/guard.mjs` (a `PreToolUse` hook on Bash) judges each shell command against these
lists and logs its verdict to the git-ignored `.claude/guard-log.jsonl`; `.claude/hooks/guard-mode` says `log` (it
blocks nothing) or `enforce` (it refuses), and only the owner's word turns it to `enforce` (its trial and mode:
`docs/now.md`). In `enforce` it refuses every `bench.mjs cancel`, the short run's parts too: the owner cancels those,
or the rule is narrowed. A net, not a wall: a script file, `curl ... | sh` or `python -c` runs unread. Test:
`node .claude/hooks/test-guard.mjs`.

**Questions to the owner are multiple choice.** Ask with the AskUserQuestion tool: two to four options, the
recommended one first and marked *(Recommended)*, each question standing on its own (the owner may see only the
dialog); free text only where no options fit. A plan page's questions are written the same way (options, the
recommended first), and a plan's reply to the owner ends with the dialog, not with open questions in prose.

**The logbook after every release.** Each step that finishes, not only a release, goes into `docs/plan.md`,
`docs/now.md` and the logbook as it is done; after each release pushed to `dev`, and after each headset run written up,
the main conversation adds that day's posts to the developer logbook and brings the md files up to date in the same
step (how: `docs/agents/releases.md`, "The logbook and the md files"). A release whose posts are not in yet is said in
the reply to the owner. A step line in `docs/now.md` older than 24 hours is moved by `node tools/docs/now.mjs`.

**Working with agents**

- Plan codes (M1, P3, V1 ...) are references, not names: every place the owner reads one says what it is in words with
  the code after it: an agent's or workflow's description, label and meta name (*Build the small faults and prefab
  pictures*, labels such as `build:small-faults-M1`), a reply, a commit subject; never a bare code alone.
- Builders started with the Agent tool cannot start agents of their own: the main conversation starts the review
  itself when the builder reports, then one fix round.
- The fix agent is given every review finding, the low ones too, not only the medium and high ones.
- Sub-agents may not write report files with the Write tool: they return their findings as text (working notes
  appended with a shell redirect in the scratchpad survive a cut-off).
- While a builder is still running, its uncommitted files are its own work in progress: do not commit them because the
  stop hook asks (say that they are a running builder's). Two agents in one checkout: each commits its own files by
  explicit path, and only one of them touches `sw.js`, `version.json`, `whatsnew.json` and `index.html`.
- A release under review is pushed once its review and fix round are in, not before, so the test site does not take a
  version that changes again under the same number.
- A brief never tells an agent which `Co-Authored-By` line to write. The brief says "end the commit as your session's
  attribution says"; the main conversation reads the diff and commits what an agent could not.
- A brief says: never end your turn while a command of yours still runs in the background; checks run in the
  foreground, one smoke block a command.
- Where a session stopped, what is in flight and what waits for the owner: `docs/now.md`; the plan: `docs/plan.md`; the
  measurements: `docs/headset-runs.md`. The dated handover, plan and headset-runs pages of 3 to 14 December 2026 are
  frozen where they are (`docs/agents/layout.md` says what each holds).
- No task list in the owner's chat: do not use TaskCreate or TaskUpdate, and ignore the periodic task-tool reminders.
- On `dev`: decide and build, with one review and one fix round; no extra design rounds to rule out small waste such as
  a double download. `main` moves only when the owner says.

**The machine and the checkout**

- A cloud session starts with the checkout brought up to date by `.claude/hooks/session-start.sh` (its line *Checkout
  (session-start hook): ...* comes first). If it says behind, diverged or could not fetch, merge GitHub's branch before
  working, as the line says (`git fetch origin <branch> && git merge origin/<branch>`; no rebase, no force push).
- The synthetic voice is rendered in the cloud session too: a fresh cloud machine has no Kokoro, but
  `tools/voice/README.md`'s "Setup (once)" takes a few minutes there (`~/kokoro`, outside the repository). Never hand a
  render to the owner because the tool "is not here"; set it up, render, and report the recording as unheard.
- Push to no branch but `dev` without the owner's say, and open no pull request unless asked. Delete nothing on your own
  word.
- Never pipe a step of an `&&` chain that must stop it (`git merge --ff-only x | tail -1 && ...`): the pipe's status
  is `tail`'s. Run such a step bare, or with `set -o pipefail`.
- The shell's working directory drifts into a worktree (`.claude/worktrees/<name>`) after a command that ended there,
  and the harness moves the primary directory between the main checkout and a worktree during a session: start every
  command with `cd /home/user/airportnetworks &&`, or use `git -C <dir>` and absolute paths.
- The git steps that have tripped sessions up (`rev-parse`, bringing `dev` forward from a worktree branch, a conflict
  in a generated table or `packages/index.json`, files a `make.mjs` rewrites): `docs/agents/releases.md`.

**The headsets** (how: `docs/agents/bench.md`)

- The headset first: when `node tools/bench/bench.mjs status` shows a headset idle in bench mode, a change about frame
  time, fill, draws or how something looks in a headset is pushed to `dev` as soon as it builds and passes `node
  --check` and measured there at once; headless counts in software graphics only when no headset listens. A builder's
  brief says so. After a change to a story's sets or timeline, run the whole story on the headset (`bench.mjs whole
  <key>`). One A/B round where an effect over 1 ms is expected.
- Every job names its headset (`--hs <name>`); which headsets the bench may use now is in `docs/now.md`. Numbers are
  compared only with the same device's baseline; budgets, verdicts and A/B rounds are read on q3x. The Quest 2 is not
  officially supported: a slow or odd Quest 2 result is noted, not a finding to fix, and never a reason to cut a story
  back.
- The headsets' own routine runs (the short run after a release, the long run, an *after an update* plan) never hold a
  push; a measurement we need does: commits wait until our measuring job ends. After a push, tools or docs only too,
  wait until `status` shows the headset asking again before sending a job. A measuring job of ours goes before the
  routine parts by itself: do not cancel them for it.
- A release has reached the headset when its status row matches `| networks-vN |`, then three more times in a row (a studio-only one does not reload the page); a
  change inside `extras/bench/` (no release) when the `bench` column shows its fingerprint. `status` has no JSON mode
  and exits 3 with nothing listening: test the exit code before parsing anything.
- No commit of a studio release while a studio plan is measured.
- Never `bench.mjs send open --to adb` for a headset whose status says *held* while a page opened from the laptop may
  be on show.
- The plans that take headsets into a bench room (`run rooms`, `crowd`, `together`, `presenter`, `room-faults`) run only when
  asked or in a plan (no room is driven from the cloud: `bench.md`).
- For a fault of a worn headset outside bench mode, pull the owner's automatic log first (`node tools/notes/notes.mjs
  list`, `pull <id> --out <dir>`): the bench cannot show it.

**Reading and checking**

- The story files and `shared.js`, `index.html`, `tools/smoke/`, `tools/collab/` and the `docs/agents/` files are
  large (up to 2 MB, some lines hundreds of KB). Search with Grep and read line ranges; never read
  them whole. `docs/narration.md` and `docs/props.md` are print-outs: Grep them, do not open them. `shared.js` and
  `index.html` are built from parts (`tools/shell/shared/`, `tools/shell/index/`): edit the parts, never the built
  file, then `node tools/paste.mjs`; `--where <file>:<line>` finds a line's part.
- The `docs/agents/` files open with a generated table of contents: read it, then one line range; run
  `node tools/docs/toc.mjs` after editing one. `docs/history/` is the old, longer text: Grep it, never read it whole.
- A recursive search over the whole repository (`grep -rn ... .`) does not end in two minutes here (the git-ignored
  worktrees under `.claude/worktrees/` and files with lines of hundreds of kilobytes): name the folders or files, and
  say so in every agent brief (6 December 2026).
- Prefer small, exact edits.
- Verify visual changes by serving the folder and taking headless Chromium screenshots (hashes such as
  `#spatial&t=60` jump straight to a moment). Report anything that can only be checked on a real headset as untested.

## Models and token use

Follow "Working economically" in `AGENTS.md`, and:

- Ask for (or read) a token budget before large work. Ultracode or other "exhaustive" modes are for showpiece work,
  not routine changes.
- Models: the main conversation runs on Fable (`"model": "fable"` in
  `.claude/settings.json`). It writes and rewrites narration (a story's spoken script) itself, talks with the owner and
  hands everything else over unless the owner says otherwise: planning, building, integrating and fixing code go to
  sub-agents and workflow agents with `model: 'opus'` (a larger job to one Opus agent that integrates and reports back,
  so the main conversation reads reports, not code); reviewing, verifying, running tests, sweeping screenshots,
  measuring, extracting data and writing docs go to `model: 'sonnet'` (or `'haiku'` for mechanical checks), at low or
  medium effort. No agent but the main conversation runs on Fable unless the owner asks for it; many Fable agents at
  once reach the five-hour limit within minutes.
- In the main conversation, view screenshots as small contact sheets and delegate broad searches.
