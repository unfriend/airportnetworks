# CLAUDE.md

@AGENTS.md

`AGENTS.md` (imported above) is the core: structure, rules, conventions, testing. This file adds only what is
particular to Claude Code. Keep it short.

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

- No `rm`, `rm -rf`, `unlink`, `git clean`, `git reset --hard`, `git push --force`, `git branch -D`, `git worktree
  remove --force` or `git checkout -- <file>` that throws work away. Leave clean-up for the person, or say what is left.
- Temporary files go in the scratchpad (or another git-ignored place), never in the tree, so nothing has to be deleted
  before a commit. `node_modules` (folder or symlink) and `.claude/worktrees/` are git-ignored for this: a worktree's
  `ln -s /opt/node22/lib/node_modules node_modules` may stay.
- A background server or test is stopped by letting it end (`timeout <s> ...`), not by killing it afterwards.
- Waiting for bench jobs is a background command with an until-loop (a foreground `sleep` is refused here); the loop
  must not end on one failed fetch: it ends only after two quiet checks in a row.
- If a prompt still comes, find which command caused it and add a line here so the next session avoids it too.
- `node tools/notes/notes.mjs done <id>` (marking a developer note done): the session marks a note done once its
  change is pushed to `dev`, and says which ones it marked (the owner, 25 November 2026). A note that is only
  discussed, or whose fix is not pushed, stays new. Sub-agents still leave notes alone: the main conversation marks
  them.

**Working with agents**

- Builders started with the Agent tool cannot start agents of their own: the main conversation starts the review
  itself when the builder reports, then one fix round.
- Sub-agents may not write report files with the Write tool: they return their findings as text (working notes
  appended with a shell redirect in the scratchpad survive a cut-off).
- While a builder is still running, its uncommitted files are its own work in progress: do not commit them because the
  stop hook asks (say that they are a running builder's). Two agents in one checkout: each commits its own files by
  explicit path, and only one of them touches `sw.js`, `version.json`, `whatsnew.json` and `index.html`.
- A release under review is pushed once its review and fix round are in, not before, so the test site does not take a
  version that changes again under the same number.
- A brief never tells an agent which `Co-Authored-By` line to write: an agent's commit with a line other than its own
  session's was refused twice by the permission check (2 December 2026, the dive's last round), and its work stayed
  uncommitted. The brief says "end the commit as your session's attribution says"; the main conversation reads the
  diff and commits what an agent could not.
- A brief says: never end your turn while a command of yours still runs in the background; checks run in the
  foreground, one smoke block a command (3 December 2026: a fix agent's checks went unread, its work uncommitted).
- One A/B round on the headset where an effect over 1 ms is expected, more only where one leaves the verdict open
  (the owner, 3 December 2026: "dive checks takes forever, why?"). Where a session stopped: `docs/handover-2026-12-03.md`.
- `tools/studio/test/make.mjs` and an example's `make.mjs` rewrite the other scenes' `files.json` and `index.json`
  with new file times only: commit them with the change (the scan's `--check` calls them current), do not leave them.
- `--block <id>` belongs to `tools/smoke.mjs <url>`; `tools/smoke-all.mjs` takes `--blocks <id,id>` (given `--block`
  it reads the id as the address and fails every block in 0 s).

**The machine and the checkout**

- A cloud session starts with the checkout brought up to date by `.claude/hooks/session-start.sh` (its line *Checkout
  (session-start hook): ...* comes first). If it says behind, diverged or could not fetch, merge GitHub's branch before
  working, as the line says (`git fetch origin <branch> && git merge origin/<branch>`; no rebase, no force push).
- The synthetic voice is rendered in the cloud session too (the owner, 25 November 2026): a fresh cloud machine has no
  Kokoro, but `tools/voice/README.md`'s "Setup (once)" takes a few minutes there (`~/kokoro`, outside the repository).
  Never hand a render to the owner because the tool "is not here"; set it up, render, and report the recording as
  unheard.

**The headset first** (the owner, 29 November 2026: "if a headset is available we should prefer that for testing
faster"). When `node tools/bench/bench.mjs status` shows a headset idle in bench mode, a change that is about frame
time, fill, draws or how something looks in a headset is pushed to `dev` as soon as it builds and passes `node --check`
(a checkpoint commit of a running builder's package files is fine for this) and measured there at once; the review runs
alongside and takes the headset's numbers. Headless counts in software graphics are slow (ten minutes for one count of
a million points) and proved wrong once (crowds, v237: 88 draws an eye counted here, 736 on the Quest): use them only
when no headset is listening. A builder's brief says so, and asks for bench plan steps, not for headless tables.
The automatic every-story runs (the performance run, the bench's `dev` plan) measure one stretch a chapter, and missed
three slow stories that playing each story whole found on 30 November 2026 (the exposome's chapter 5 at 10.32 ms, the
muscle story's chapters 6 and 7, topology's chapter 4). So after a change to a story's sets or timeline, run the whole
story on the headset (`node tools/bench/bench.mjs whole <key>`), and read the job's GPU-busy rows (adb `vrapi`) before
blaming script.

**What the bench cannot show** (4 December 2026, v279). Bench mode holds back every join a headset makes by itself
(the rejoin of its last room, a place's: `benchBars` in `shared.js`), and nobody wears the headset there. So a fault
of a worn headset outside bench mode is never seen on the bench: v277's "every story falls back to the Stories cards"
was a room joined by its kept place every 10 s, hidden for weeks. For such a report, pull the owner's automatic log
first (`node tools/notes/notes.mjs list`, `pull <id> --out <dir>`): its `putback` and `room` events name the path.

**The rooms plan** (v293, `tools/bench/SPEC.md` 32): `node tools/bench/bench.mjs run rooms` takes the headset into a bench room of
its own; run it only when asked, it is not in the automatic plan. A push to `dev` while it runs loses the job as any job
(the room is dropped by itself). It cannot show: one headset that nobody wears, no second real device (the peer is the
page's own WebSocket), no sound; a kept place or a worn headset's rejoin stays unseen.

**The shorter loop** (v250, `tools/bench/SPEC.md` 21 to 31). Try a package change on the headset before a push with
`bench.mjs overlay put <key> --build` (then `overlay clear`; a shell change still goes by a push); decide between two ways
in one `ab` job on a `HOST.bench.ab` switch; after a change to sets, `budget <key>` and `budget --read --against
tools/bench/budgets/<device>.json` (an *OVER* row is a finding); reproduce a note with `replay <note>`; read `checks`.
A job sent while a push to `dev` deploys is lost when the relay restarts (it stays *running*, the headset idle: the ab
job of 30 November 2026): after a push, wait until `bench.mjs status` shows the headset asking again, and cancel a job
that stays running with the headset idle.
Bench mode switches itself off twelve hours after it was put on (`status` then shows phase *off*, and a running job fails
with *twelve hours passed*): `bench.mjs send open --to adb --hs <id>` puts it on again (the helper opens the bench
address; the owner need not touch the headset), so look at the phase before queueing behind a long plan (1 December
2026: the v252 measurement waited behind the automatic plan and never ran). A reload onto a new release starts the
automatic plan first (about 25 minutes, up to six jobs labelled *dev: every story ...*, why *update: shell N*). When a
measuring job is waiting, cancel it (`bench.mjs cancel <id>` for each of its parts) and run it later when the headset is
free (`node tools/bench/bench.mjs run dev`); with nothing waiting, let it run (the owner, 3 December 2026: "yes do
that", after a day of dive jobs queued behind it). The headset posts none while a cloud job is already queued, so a job
queued as soon as the headset asks again after a push keeps it away; the gate after a push opens then, not after the plan.
A headset picture hunt (2 December 2026, the dive's glitches): the bench's pictures are the left eye looking where the
headset lies, at most 20 a job, so looking up, sideways and behind is checked headless only and said so. A glitch the
owner reports without a place is found by a sweep of the whole story on the headset (a picture every few seconds, denser
at the hand-overs) beside a headless one in six looks; unclear ones go to the owner as pictures with the story time.
`node tools/smoke-all.mjs --blocks` with no value starts the whole suite (two agents did so by mistake on 1 December
2026): a brief that names smoke blocks gives the ids, or says `--blocks <id,id>` and never the bare switch.

**Reading and checking**

- The story files and `shared.js`, `index.html`, `tools/smoke.mjs`, `tools/collab.mjs` and the `docs/agents/` files are
  large (up to 2 MB; some lines are hundreds of kilobytes of data). Search with Grep and read line ranges; never read
  them whole. `docs/narration.md` and `docs/props.md` are print-outs: Grep them, do not open them.
- The `docs/agents/` files open with a generated table of contents: read it, then one line range; run
  `node tools/docs/toc.mjs` after editing one. `docs/history/` is the old, longer text: Grep it, never read it whole.
- Prefer small, exact edits.
- Verify visual changes by serving the folder and taking headless Chromium screenshots (hashes such as
  `#spatial&t=60` jump straight to a moment). Report anything that can only be checked on a real headset as untested.

## Models and token use

Follow "Working economically" in `AGENTS.md`, and:

- Ask for (or read) a token budget before large work. Ultracode or other "exhaustive" modes are for showpiece work,
  not routine changes.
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
- In the main conversation, view screenshots as small contact sheets and delegate broad searches.
