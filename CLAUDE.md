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
- A background server or test is stopped by letting it end (`timeout <s> ...`, for `tools/collab.mjs` `timeout -k 20 <s> ...`: timeout's own SIGKILL after 20 s, not a manual kill, since it survives SIGTERM), not by killing it afterwards.
- Waiting for bench jobs is a background command with an until-loop (a foreground `sleep` is refused here); the loop
  must not end on one failed fetch: it ends only after two quiet checks in a row.
- Every agent brief also forbids `git stash`, `kill` and `pkill`, any `git push` by the agent (the main conversation
  pushes), and a bare `sleep` (a wait is `node -e "setTimeout(()=>{},N)"`); long commands run under `timeout` with at
  most 590 s, since a foreground command is cut there; an agent runs smoke only as `node tools/smoke-all.mjs --blocks
  "<id,id>" -j 1 --logs <dir>` (one block at a time, the logs outside the tree); commits go by explicit paths; and no
  builder runs a bench command while another agent is measuring (5 and 6 December 2026).
- If a prompt still comes, find which command caused it and add a line here so the next session avoids it too.
- `node tools/bench/bench.mjs cancel <id>` for the headset's own automatic jobs (`from auto`) was refused by Auto mode
  (7 December 2026, a stale v305 page running an *after an update* plan for stories that needed shell 308): do not
  cancel them; queue `send reload` and let the plan fail or run out (its stories do not start on an old shell).
- A push of a building branch to GitHub as a backup (`git push origin <commit>:refs/heads/wip/<branch>`) was refused by
  Auto mode on 8 December 2026 even with the owner's "safe anything that needs it just in case": only `dev` is pushed
  unless the owner names the branch; ask first (multiple choice) and say the worktrees live only on this machine.
- `rm -rf` of the session's own scratch folders (finished builds' copies, old caches) was refused by Auto mode on 7
  December 2026 even with the owner's "sure delete whatever is not needed anymore": leave the scratch alone (the
  container is reclaimed with it); `git worktree remove` of a clean, merged worktree and `git branch -d` of a merged
  branch went through, as did `git rm` of a tracked file the owner named.
- `node tools/notes/notes.mjs done <id>` (marking a developer note done): the session marks a note done once its
  change is pushed to `dev`, and says which ones it marked (the owner, 25 November 2026). A note that is only
  discussed, or whose fix is not pushed, stays new. Sub-agents still leave notes alone: the main conversation marks
  them.

**The guard hook** (plan row RP, 10 December 2026): `.claude/hooks/guard.mjs` (a `PreToolUse` hook on Bash) judges each
shell command against these lists and logs its verdict and the command's first words to the git-ignored
`.claude/guard-log.jsonl`; it blocks nothing (`guard-mode`: `log`) until the trial shows it sees sub-agents' commands,
then `enforce` on the owner's word, which refuses every `bench.mjs cancel`, the short run's parts too (the owner cancels
those, or the rule is narrowed). A net, not a wall: a script file, `curl ... | sh` or `python -c` runs unread (its header
lists the gaps). Claude Code reloads a changed `settings.json` in a running session (an older one at the next session's
start); the hook runs on the owner's laptop too. Test: `node .claude/hooks/test-guard.mjs`.

**Questions to the owner are multiple choice** (the owner, 8 December 2026: "in case you have questions offer multiple
choice where possible and make that multiple choice a general default in the md files"). Ask with the AskUserQuestion
tool: two to four options, the recommended one first and marked *(Recommended)*, each question standing on its own (the
owner may see only the dialog); free text only where no options fit. A plan page's questions are written the same way
(options, the recommended first), and a plan's reply to the owner ends with the dialog, not with open questions in prose.

**The logbook after every release** (the owner, 7 December 2026: "yes keep adding to the logbook after each release and
also make sure future sessions try and keep up the md files at the same time"; 8 December 2026, night: "make sure to write the
plan and each completed step into the md files and the dev logbook just in case we run out of tokens here": each step
that finishes, not only a release, goes into the plan, the day's handover page and the logbook as it is done). After each release pushed to `dev`, and
after each headset run written up in `docs/headset-runs-*.md`, the main conversation adds that day's posts to the
developer logbook (`tools/logbook/README.md`, "Adding a day": `node tools/logbook/pull.mjs` brings the folder down from the
relay into the scratchpad, the posts go at the top with the release in `tags`, the pictures as one sheet about 1,200 px
wide, `check.mjs`, then `tools/studio/push.mjs <folder> https://stories.lab.lbi-netmed.com --as logbook --replace`; the password only as
`COLLAB_TOKEN="$NOTES_TOKEN"` with `NODE_USE_ENV_PROXY=1`). A measurement post that compares frame times gets a chart from
`node tools/logbook/chart.mjs steps|gpu|whole <job ids> --out <scratch>/charts/<name>.png` (one command, no tokens: the
owner, 8 December 2026; README "Charts"), its PNG copied into the folder's `img/`. In the same step the md files are brought up to date:
`whatsnew.json`, the headset-runs page, `docs/plan-*.md`, the `docs/agents/` detail files, `AGENTS.md`'s line for a
feature and the public architecture page (`node tools/docs/arch.mjs`; it never names the logbook, which is internal only:
the owner, 8 December 2026, "logbook is internal only, so leave as is, add architecture to the regular page"). The logbook is the diary; the md files stay the reference and are never replaced by a post. A release whose
posts are not in yet is said in the reply to the owner.

**Working with agents**

- Plan codes (M1, P3, V1 ...) are references, not names (the owner, 8 December 2026: "m1 and p34 are not the best
  descriptions, while they are fine for references also add what things are when you use these in starting background
  tasks etc"). Every place the owner reads one says what it is in words with the code after it: an agent's or workflow's
  description, label and meta name (*Build the small faults and prefab pictures*, labels such as `build:small-faults-M1`),
  a reply, a commit subject; never a bare code alone.
- Builders started with the Agent tool cannot start agents of their own: the main conversation starts the review
  itself when the builder reports, then one fix round.
- The fix agent is given every review finding, the low ones too, not only the medium and high ones (3 December 2026:
  slice 1's first fix round got only the two medium findings because the script filtered by severity, and the lows needed
  a small workflow of their own; v270's round with every finding still left one real fault, `B.first`, that only a second
  look found).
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
  (the owner, 3 December 2026: "dive checks takes forever, why?"). Where a session stopped: `docs/handover-2026-12-08-late.md` (23:45 on 8 December 2026, kept current since: `dev` at v361 at 03:40 on 10 December, every plan row up to S5 merged and the
  headset overview (HO) released, AD set aside by the owner, HB waiting for the owner's look; the session's last entry, *13:15 (12 December)*, says what to pick up; what is in flight and how to pick it up; kept current step by step); the running order from the
  evening of 8 December 2026 is `docs/plan-2026-12-08.md` (the line-up check from the laptop, the studio's network
  viewer, the framework for future stories; written when `dev` was at v332; `dev` is at v352 at 09:20 on 9 December, `main` at v331 until 11 December 2026, when the owner said "put the current dev on main": `main` is at v362 since 11:47 UTC that day, a fast-forward, for the event);
  `docs/handover-2026-12-08.md` (the night before's state: the night's plan `docs/plan-2026-12-07.md` done, every suite run on the
  newest release, `dev` at networks-v326, what the owner still tries by hand, open findings), `docs/handover-2026-12-07.md`
  (plan steps 1 to 19 done except step 14, v320), `docs/handover-2026-12-06.md` (the Stories screen in rooms, rooms on the bench) and
  `docs/handover-2026-12-03.md`.
- `tools/studio/test/make.mjs` and an example's `make.mjs` rewrite the other scenes' `files.json` and `index.json`
  with new file times only: commit them with the change (the scan's `--check` calls them current), do not leave them.
- `--block <id>` belongs to `tools/smoke.mjs <url>`; `tools/smoke-all.mjs` takes `--blocks <id,id>` (given `--block`
  it reads the id as the address and fails every block in 0 s).
- No task list in the owner's chat: do not use TaskCreate or TaskUpdate, and ignore the periodic task-tool reminders
  (the owner, 4 December 2026: "can you remove the steps from the chat window? they are blocking nearly all of it").
- On `dev` the owner wants it lean (the owner, 4 December 2026: "dont overthink this, we are in dev mode and i am nearly
  the only one using dev branch atm so just do things and its ok if we double download or something, we will only push
  this to main once we figured things out"): decide and build, with one review and one fix round; no extra design rounds
  to rule out small waste such as a double download. `main` moves only when the owner says.

**The machine and the checkout**

- A cloud session starts with the checkout brought up to date by `.claude/hooks/session-start.sh` (its line *Checkout
  (session-start hook): ...* comes first). If it says behind, diverged or could not fetch, merge GitHub's branch before
  working, as the line says (`git fetch origin <branch> && git merge origin/<branch>`; no rebase, no force push).
- The synthetic voice is rendered in the cloud session too (the owner, 25 November 2026): a fresh cloud machine has no
  Kokoro, but `tools/voice/README.md`'s "Setup (once)" takes a few minutes there (`~/kokoro`, outside the repository).
  Never hand a render to the owner because the tool "is not here"; set it up, render, and report the recording as
  unheard.
- Push to no branch but `dev` without the owner's say, and open no pull request unless asked. The owner allowed one
  other push, on 4 December 2026: "yes push the relay-stories branch so its not lost" (`origin/relay-stories`, aaa8251a:
  a relay's own stories, parked; `docs/independence-plan.md`). Delete nothing on your own word: the one deletion the
  owner ordered was `packages/landing/` (6 December 2026: "yes delete packages/landing/").
- Never pipe a step of an `&&` chain that must stop it (`git merge --ff-only x | tail -1 && ...`): the pipe's status is `tail`'s, so a failed merge went on to a release and a push (7 December 2026: v316 went out as a number only, the change came in v317). Run such a step bare, or with `set -o pipefail`.
- `git rev-parse --short A B` fails here ("Needed a single revision") and breaks an `&&` chain in front of a push: one
  `rev-parse` a revision.
- The shell's working directory drifts into a worktree (`.claude/worktrees/<name>`) after a command that ended there,
  and the harness moves the primary directory between the main checkout and a worktree during a session (3 to 6
  December 2026): start every command with `cd /home/user/airportnetworks &&`, or use `git -C <dir>` and absolute paths.
- While a workflow builds on a worktree branch (`rest`), a commit on `dev` in the main checkout makes the two diverge.
  Bring `dev` forward with `git -C /home/user/airportnetworks merge --ff-only <a commit on rest>` (a named commit works
  while the workflow goes on), then push. If `dev` did get a commit of its own (docs written beside a running build, 6
  December 2026), merge it into the branch once the workflow is done (`git -C .claude/worktrees/rest merge dev`; no
  rebase), then fast-forward `dev` to the branch.
- The cloud machine's proxy carries no WebSocket upgrades (`/root/.ccr/README.md`, "Not supported through the proxy"),
  so a shared room's relay socket cannot be driven from the cloud session; a room can be reached only by a page that runs
  on the headset itself, which is why room tests on the bench need a member inside the headset's page
  (`docs/handover-2026-12-06.md`, R1).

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

**Which headsets** (the owner, 8 December 2026: "use this one and the 2 quest2 for benches from now on and if possible
keep q3u free for me but you can also use it if needed"). Four headsets serve the bench over Wi-Fi adb by name
(`tools/bench/adb/README.md`, "Several headsets over Wi-Fi"; `bench.mjs status` has a *name* column): **q3x** (Quest 3)
and **q2s**, **q2c** (Quest 2) are the bench's; **q3u** (Quest 3, page `qt3r5nuh`, the bench headset until then) is the
owner's, used only when a job truly needs it (say so); since the owner's word of 9 December morning ("use it for now, i will
let you know if i need it", `docs/plan-2026-12-08.md`, "The owner's answers") the bench may use it until the owner asks for it back, and since the afternoon of 9 December it is a second bench Quest 3 ("feel free to use it and also run things in parallel on both since that gives us more details and insights"): a measurement runs the same plan on q3x and q3u at once, one agent a headset, and says which numbers come from which device (each compared only with its own baseline). After the event (14 December 2026) the owner gave all four back: "you can use all 4 headsets for benchs from now, will let you know when i need one". Every job names its headset (`--hs q3x`); a job without `--hs` is
refused once several listen. Quest 3 numbers measured on q3u before 8 December evening (NA's, the datanet baseline, every
earlier headset-runs page) are another device's: a comparison on q3x takes its own baseline first. A Quest 2 has no depth
sensing and its captures show no passthrough (black where the room is); its frame times are not a Quest 3's.
The Quest 2 is not officially supported (the owner, 8 December 2026: "the quest 2 are not officially supported by our app
and ... we do not expect them to be perfect all the time, we will optimise for 3, maybe 3s"): a slow or odd Quest 2 result
is noted, not a finding to fix, and never a reason to cut a story back; budgets, verdicts and A/B rounds are read on q3x.

**What the bench cannot show** (4 December 2026, v279). Bench mode holds back every join a headset makes by itself
(the rejoin of its last room, a place's: `benchBars` in `shared.js`; since v293 only a rooms job's own bench room gets
through), and nobody wears the headset there. So a fault
of a worn headset outside bench mode is never seen on the bench: v277's "every story falls back to the Stories cards"
was a room joined by its kept place every 10 s, hidden for weeks. For such a report, pull the owner's automatic log
first (`node tools/notes/notes.mjs list`, `pull <id> --out <dir>`): its `putback` and `room` events name the path.
The bench's page also comes back from every reload on the tutorial, inside a headset session with `engine.js` loaded, so
it can show neither the idle load of a start page nor the first story of a page: *open tutorial* reads *already open*,
and a "first opening" is the first opening of a story after the tutorial (5 December 2026, v283: 19 of 20 opening jobs).

**The rooms plan** (v293, `tools/bench/SPEC.md` 32): `node tools/bench/bench.mjs run rooms` takes the headset into a bench room of
its own; run it only when asked, it is not in the automatic plan. A push to `dev` while it runs loses the job as any job
(the room is dropped by itself). It cannot show: one headset that nobody wears, no second real device (the peer is the
page's own WebSocket), no sound; a kept place or a worn headset's rejoin stays unseen. A lone Quest does not align in a
fresh room by itself (it stays in *calibrate*); since v295 the plan's `room calibrate` step lines it up through the pretend
hand, in memory only, and the circle steps run (6 December 2026: 68 of 70 steps, the two left are a plan step's fault,
`docs/headset-runs-2026-12-06.md` part 3). `run rooms` reads the working tree's `bench/plans/rooms.json`, and the relay
checks it against the pushed release: while a builder has that file open, run the pushed copy (`git show
<commit>:bench/plans/rooms.json > <scratch>/rooms.json`, then `bench.mjs run <scratch>/rooms.json`).
`node tools/bench/bench.mjs run crowd` (v296, `tools/bench/SPEC.md` 33): the relay plays 0, 20, 40 and 60 people into the
headset's bench room (about 8 minutes, by hand only); `relay/load.mjs` measures the relay alone with 10 to 80 sockets.
`node tools/bench/bench.mjs run together --hs q3x,q3u[,q2s,q2c]` (L4, `tools/bench/SPEC.md` 37): two to four named bench
headsets in one bench room the relay makes for them, the first acting, compared at sync points (`show <gid>`, `cancel
<gid>`); like `run rooms`, only when asked or in a plan, and q3u while the owner allows it (9 December: allowed until the owner asks for it back).
`node tools/bench/bench.mjs run presenter --hs q3x,q3u[,q2s,q2c]` (12 December 2026, `tools/bench/SPEC.md` 43): v363's presenter mode (PR) and stories
switched off at the circles (AC) checked in one bench room, the first headset acting; by hand only, about 8 minutes.

**The shorter loop** (v250, `tools/bench/SPEC.md` 21 to 31). Try a package change on the headset before a push with
`bench.mjs overlay put <key> --build` (then `overlay clear`; a shell change still goes by a push); decide between two ways
in one `ab` job on a `HOST.bench.ab` switch; after a change to sets, `budget <key>` and `budget --read --against
tools/bench/budgets/<device>.json` (an *OVER* row is a finding); reproduce a note with `replay <note>`; read `checks`.
A job sent while a push to `dev` deploys is lost when the relay restarts; since v298 (step 1c, `tools/bench/SPEC.md` 34.3)
the relay fails it as *lost* (`show` and `jobs` say *lost*, at the step it had reached) once the headset asks again: at
once when the same page asks, up to about 30 s after its last progress when a reloaded page asks (a result that still
comes takes the loss back). After a push, wait until `bench.mjs status` shows the headset asking again, then send it again
if it is still wanted.
Bench mode switches itself off twelve hours after it was put on (`status` then shows phase *off*, and a running job fails
with *twelve hours passed*): `bench.mjs send open --to adb --hs <id>` puts it on again (the helper opens the bench
address; the owner need not touch the headset), so look at the phase before queueing behind a long plan (1 December
2026: the v252 measurement waited behind the automatic plan and never ran). A reload onto a new release posts the short
run first (v298, step 1c, SPEC 34: `bench/plans/after.json`, *after a release: every story opened, explore measured 5 s*,
six jobs of four stories, about 8 minutes, why *update: shell N*). The long plan (*dev: every story ...*, seven jobs, about
25 minutes) follows by itself only after 15 quiet minutes counted from the short run's end (so at the earliest about 23
minutes after the release), with nothing queued or running for the headset and no hold such as the performance run
meanwhile, one part at a time (why *idle: the long run after shell N*), at most once a release; `status` says where it
stands (*The long run ...*). A push of packages only posts a short *after an update: <keys>* plan (3 jobs); a push of
tools or docs only posts none; `bench.mjs run dev` from the cloud queues 3 jobs. A measuring job of ours goes before the
long run's next part by itself (it waits at most for the one part running, about 4 minutes) and needs no cancelling;
cancel the short run's queued parts (`bench.mjs cancel <id>` for each) only when a measurement cannot wait about 8
minutes. Cancelling a part of the long run ends the long run for that release, as does a change to its plan file between
parts. The headset posts no automatic plan while a cloud job is already queued, so a job queued as soon as the headset
asks again after a push keeps even the short run away; the gate after a push opens then.
Waiting for a release to reach the headset: grep the status row as `| networks-vN |`, not `networks-vN`, because a page
that has not reloaded reads *(the site serves networks-vN: not reloaded yet)* and a plain grep takes that for the new
release (v275); after the first match check three times in a row before measuring or telling the owner (v278: the first
match came while another fetch still showed v277, a rollover moment). If the headset page stays on the old shell (*stale
shell: runs networks-v280, the site serves networks-v282*, stories in the new form *did not start within 90 s*):
`node tools/bench/bench.mjs send reload --hs <id> --need any --wait 90`; the short run then queues (about 8 minutes; cancel
its parts only if a measuring job cannot wait). If `status` says *No headset seen in the last ten minutes* while the adb helper is alive,
`send open --to adb --hs <id>` once; the headset came back within about a minute (v286). Never `bench.mjs send open --to adb` for a headset whose status says *held* while a page opened from the laptop may be on show: the event tools' laptop hold (`fleet open`, the console) reads there as *switched off from the overview* until the relay tells the two apart (plan row EV, finding hold-8, `tools/bench/SPEC.md` 42.2). `status` has no JSON mode: with
nothing listening it exits 3, so test the exit code before parsing anything (4 and 5 December 2026).
**The headset never holds back a push** (the owner, 6 December 2026: "dont let the headset limit you with pushing,
running a 45 minute test after each dev release is too much anyway, shorten that test run and only run long versions of it
when the headset is idle and do not block releases when it runs"). Push to `dev` when a step is ready, also while a
headset's own routine job runs or waits: a push restarts the test relay and a running job is lost; run it again afterwards if it is
still wanted. But a measurement we need holds pushes back while it runs (the owner, 14 December 2026: "the routine
checks should never stop a push or block a check we need, the checks for the three move have priority for now", then
"pushes should be held back if we wait for measurements, routine measurements should not hold back pushes"): a push
restarts the relay and loses the running job, so commits wait until our measuring job ends; the headsets' own routine
runs (the short run after a release, the long run, an *after an update* plan) never hold a push. The relay already hands a
cloud job before any queued automatic part (`benchOrder` in `relay/server.mjs`), so a needed check waits at most for the
one routine part running; during the three.js move (plan row TJ) its checks go first, and story changes made meanwhile
are measured with the move's own runs. Since v298 (step 1c, SPEC 34) the automatic run after a release is the short one (about 8 minutes), and
the long one waits for 15 quiet minutes and lets the cloud's jobs go first: neither needs cancelling for a measuring job
of ours. A push that changes only tools or docs restarts
the relay too but shows no sign of it (no release, no `packages/index.json` change): before sending a job after one, wait
until `status` shows the headset asking again.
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
- Merging a branch that regenerated a `docs/agents/*.md` file conflicts in its generated contents table (3 December
  2026, `stories.md`): take either side of the table by script, then run `node tools/docs/toc.mjs`; never merge the
  table by hand. A conflict in `packages/index.json` is `git show <branch>:packages/index.json > packages/index.json`
  and `node tools/packages/scan.mjs`.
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
