# The headset bench: measuring on the headsets from the cloud

<!-- toc (tools/docs/toc.mjs) -->
- 24: The headset first (2.6 KB)
- 54: Which headsets (1.3 KB)
- 69: What the bench cannot show (1.6 KB)
- 88: The plans run by hand: rooms, crowd, together, presenter, room faults (3.5 KB)
- 121: The shorter loop (0.5 KB)
- 129: After a push (6.3 KB)
- 184: Reading a measurement (19 December 2026) (5.6 KB)
- 239: Pushes and measurements (1.3 KB)
- 253: A headset picture hunt (0.5 KB)
- 260: Charts for the logbook (0.3 KB)
<!-- /toc -->

Read on demand; the rules every session keeps are in `CLAUDE.md` ("The headsets"). This file says how: which headset,
when to measure, how to wait for a release, the shorter loop, the plans run by hand and what the bench cannot show. The
bench's contract is `tools/bench/SPEC.md`; how to send, read and delete jobs, the whole-story run, comparing releases
and the bench's own tests are in `docs/agents/testing.md`, "The headset bench: testing on the real Quest from the cloud
(v232)"; the shell's side is `docs/agents/shell.md`, "The headset bench". The owner's words behind each rule are in
`docs/history.md`, "The headset bench (moved out of CLAUDE.md, 14 December 2026)". Which headsets are free now:
`docs/now.md`.

## The headset first

When `node tools/bench/bench.mjs status` shows a headset idle in bench mode, a change that is about frame
time, fill, draws or how something looks in a headset is pushed to `dev` as soon as the push tier passed (`node
tools/prepush.mjs`, in the background; the hook refuses the push otherwise, since 20 December 2026) and measured there at
once (a checkpoint commit of a running builder's package files is fine for this); before a push, try a package with
`bench.mjs overlay` ("The shorter loop"). The review runs alongside and takes the headset's numbers. Headless counts in software graphics are slow (ten minutes for one count of
a million points) and proved wrong once (crowds, v237: 88 draws an eye counted here, 736 on the Quest): use them only
when no headset is listening. A builder's brief says so, and asks for bench plan steps, not for headless tables.
The automatic every-story runs (the performance run, the bench's `dev` plan) measure one stretch a chapter, and missed
three slow stories that playing each story whole found on 30 November 2026 (the exposome's chapter 5 at 10.32 ms, the
muscle story's chapters 6 and 7, topology's chapter 4). So after a change to a story's sets or timeline, run the whole
story on the headset (`node tools/bench/bench.mjs whole <key>`), and read the job's GPU-busy rows (adb `vrapi`) before
blaming script.

How warm an idle headset runs: the owner, asked whether idle headsets should run cooler than the empty session makes
them: *Leave it as it is* (18 December 2026).

One A/B round on the headset where an effect over 1 ms is expected, more only where one leaves the verdict open.

An idle headset in bench mode is an empty one (the owner, 18 December 2026: no scene left running hot): 2 min after its
last job the page closes the story or studio the job left open and stays in its session with nothing drawn, the room
alone in AR; `status` says *emptied after 2 min without a job* in its *why* column and shows no story
(`tools/bench/SPEC.md` 48). So every job begins with its own `open`: a `measure`, `seek` or `explore` sent alone minutes
after an `open` finds the page emptied and fails saying so. Not in a session, held, in a room or during a job, it never
empties. Only what a job left open is closed (the owner's choice, 18 December 2026): a story the wearer opened by hand
(a card, `HOST.go`, one story into the next) while no job ran stays until the next job has run and ended, so the
headsets can be worn for stories without switching bench mode off; the page's line says *idle: a story opened by hand
stays until the next job*, `status` shows no why and the story as *<key> (by hand)*.

## Which headsets

Four headsets serve the bench over Wi-Fi adb by name (`tools/bench/adb/README.md`, "Several headsets over Wi-Fi";
`bench.mjs status` has a *name* column): **q3x** (Quest 3) and **q2s**, **q2c** (Quest 2) are the bench's; **q3u**
(Quest 3, page `qt3r5nuh`, the bench headset until then) is the owner's, used only when a job truly needs it (say so).
Since the afternoon of 9 December 2026 q3u has served as a second bench Quest 3: a measurement runs the same plan on q3x
and q3u at once, one agent a headset, and says which numbers come from which device (each compared only with its own
baseline). Since 14 December 2026 the bench may use all four until the owner asks for one back (`docs/now.md` says
which). Every job names its headset (`--hs q3x`); a job without `--hs` is refused once several listen. Quest 3 numbers
measured on q3u before 8 December evening (NA's, the datanet baseline, every earlier headset-runs page) are another
device's: a comparison on q3x takes its own baseline first. A Quest 2 has no depth sensing and its captures show no
passthrough (black where the room is); its frame times are not a Quest 3's. The Quest 2 is not officially supported: a
slow or odd Quest 2 result is noted, not a finding to fix, and never a reason to cut a story back; budgets, verdicts
and A/B rounds are read on q3x.

## What the bench cannot show

**What the bench cannot show** (4 December 2026, v279). Bench mode holds back every join a headset makes by itself
(the rejoin of its last room, a place's: `benchBars` in `shared.js`; since v293 only a rooms job's own bench room gets
through), and nobody wears the headset there. So a fault
of a worn headset outside bench mode is never seen on the bench: v277's "every story falls back to the Stories cards"
was a room joined by its kept place every 10 s, hidden for weeks. For such a report, pull the owner's automatic log
first (`node tools/notes/notes.mjs list`, `pull <id> --out <dir>`): its `putback` and `room` events name the path.
The bench's reload keeps the place: `HOST.live.reload('bench')` brings the page back on the story it showed (`HOST.live.restoring()` in
`tools/shell/index/22-live-updates.js`; headset runs part 74, 14 December 2026, corrected the older line that the page
came back on the tutorial), inside a headset session with `engine.js` loaded, so it cannot show the idle load of a start
page, and a true first opening of a story needs `open tutorial` before `reload`; a "first opening" is the first opening
of a story after the tutorial (5 December 2026, v283: 19 of 20 opening jobs).

The cloud machine's proxy carries no WebSocket upgrades (`/root/.ccr/README.md`, "Not supported through the proxy"),
so a shared room's relay socket cannot be driven from the cloud session; a room can be reached only by a page that runs
on the headset itself, which is why room tests on the bench need a member inside the headset's page
(`docs/handover-2026-12-06.md`, R1).

## The plans run by hand: rooms, crowd, together, presenter, room faults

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
<gid>`); like `run rooms`, only when asked or in a plan.
`node tools/bench/bench.mjs run presenter --hs q3x,q3u[,q2s,q2c]` (12 December 2026, `tools/bench/SPEC.md` 43): v363's presenter mode (PR) and stories
switched off at the circles (AC) checked in one bench room, the first headset acting; by hand only, about 8 minutes.
`node tools/bench/bench.mjs run room-faults --hs q3x,q3u[,q2s,q2c]` (18 December 2026, `tools/bench/SPEC.md` 47): the two
untested changes of v374 (the modularity and code review's small faults, plan row MR, row 6) in one bench room, the first
headset acting: a seer's studio (the example `bliss-xp`, nothing of the relay's) kept busy by a wrap while the actor presses
*Update the room*, every headset's test hook set first so none really reloads (case 1: busy ends 6 s after the order, its
reload follows within 1 s; case 2: busy for good, its reload 28 to 36 s after its wait began), and on every headset one
*extra hook failed* line for a spaceships hook and for the room's call into the extras that throw on every call; by hand
only, about 4 to 5 minutes; `show <gid>` reads each check on its step's line. Each guard logs once a page: a second run on
a page that stayed says *not judged* for what it already logged (send `reload` first to judge it all again).
`node tools/bench/bench.mjs run occl-sleep --hs q3x --sleep 60` (plan row OL, 16 December 2026, `tools/bench/SPEC.md` 45):
real-world occlusion before and 1, 10 and 60 s after a sleep the adb helper causes (the proximity hold let go for 60 s,
then the headset woken; the step fails within about 25 s, *the headset did not sleep*, when neither broadcast nor the
sleep key lets it); needs the relay and then the helper on the owner's laptop updated to a release that knows the `sleep`
step (the relay first: an older relay refuses the step, an older helper fails it as *not a helper command: sleep*); by hand only, about 3
minutes; `show <id>` gives the probe's readings and its `verdict`, the sleep job's `out` which way it slept.

## The shorter loop

**The shorter loop** (v250, `tools/bench/SPEC.md` 21 to 31). Try a package change on the headset before a push with
`bench.mjs overlay put <key> --build` (then `overlay clear`; a shell change still goes by a push; a story the test place
does not have yet: `--new`); decide between two ways
in one `ab` job on a `HOST.bench.ab` switch; after a change to sets, `budget <key>` and `budget --read --against
tools/bench/budgets/<device>.json` (an *OVER* row is a finding); reproduce a note with `replay <note>`; read `checks`.

## After a push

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
tools or docs only posts none; a release that changes only the studio (`stories/studio.js`) keeps the shell's id: the page does not reload and posts no short run, so wait for no reload (`docs/headset-runs.md`, part 114); `bench.mjs run dev` from the cloud queues 3 jobs. A measuring job of ours goes before the
long run's next part by itself (it waits at most for the one part running, about 4 minutes) and needs no cancelling;
the short run's queued parts are not cancelled either (a measuring job of ours goes before them too; `CLAUDE.md`: Auto
mode refused a cancel of the headset's own jobs, and the guard hook in `enforce` refuses every `bench.mjs cancel`): if a
measurement truly cannot wait about 8 minutes, ask the owner to cancel them. Cancelling a part of the long run ends the long run for that release, as does a change to its plan file between
parts. The headset posts no automatic plan while a cloud job is already queued, so a job queued as soon as the headset
asks again after a push keeps even the short run away; the gate after a push opens then.
A plan's `others` (`tools/bench/SPEC.md` 49: the steps `after.json` and `dev.json` give every story on a set of cards they
do not name) expand from the site's own stories on a headset's page (once its package index is read whole: else the short
run goes without them, saying so in `status`'s automatic plan line, and the long run waits) and from the local checkout's
in the cloud (`bench.mjs run` and `three-ab`, which say how many stories they added): run a plan from the cloud only
from a checkout at the site's commit, or the steps differ.
Waiting for a release to reach the headset: grep the status row as `| networks-vN |`, not `networks-vN`, because a page
that has not reloaded reads *(the site serves networks-vN: not reloaded yet)* and a plain grep takes that for the new
release (v275); after the first match check three times in a row before measuring or telling the owner (v278: the first
match came while another fetch still showed v277, a rollover moment). A change inside `extras/bench/` alone (the bench is
a developer tool there since the developer tools as folders, plan row MR, row 10, step 6) is no release: no new
`VERSION`, so the release column stays; the headset reloads at idle on the extras' new index and posts its short run as
after a new shell (why *update: shell N*). The page reads `extras/index.json` itself once a minute (until 18 December 2026
only the relay's `--watch` told it, which the test site never does after a push: `tools/bench/SPEC.md` 46.3), so a folder
change reaches an idle headset within about a minute, a minute and a half with the long poll; not during a job or its
result's post, and not within ten minutes of the page's last reload (the guard), when it may take up to ten minutes more.
Meanwhile the `bench` column reads *82f19f40 (the site serves bench 64c74221: not reloaded yet)*; the page reloads at most
once for one served index (*reloaded once for them, not again* says it has, and only `bench.mjs send reload` moves it then).
It has reached the headset when status's last column, `bench`, shows the first 8 characters of `extras/index.json`'s `fp`
for `bench` alone (`shell` for a page from before the move), again three times in a row.
A headset whose page cannot load the bench stays in bench mode and asks again by itself, saying why in a bar on the page
(it sends no hello meanwhile, so status loses it after ten minutes; `tools/bench/SPEC.md` 46). If the headset page stays on the old shell (*stale
shell: runs networks-v280, the site serves networks-v282*, stories in the new form *did not start within 90 s*):
`node tools/bench/bench.mjs send reload --hs <id> --need any --wait 90`; the short run then queues (about 8 minutes; a measuring job
of ours goes before its queued parts, which are not cancelled). If `status` says *No headset seen in the last ten minutes* while the adb helper is alive,
`send open --to adb --hs <id>` once; the headset came back within about a minute (v286). Never `bench.mjs send open --to adb` for a headset whose status says *held* while a page opened from the laptop may be on show: the event tools' laptop hold (`fleet open`, the console) reads there as *switched off from the overview* until the relay tells the two apart (plan row EV, finding hold-8, `tools/bench/SPEC.md` 42.2). `status` has no JSON mode: with
nothing listening it exits 3, so test the exit code before parsing anything (4 and 5 December 2026).

Waiting for a long job: queue it with `--no-wait` and wait with a background until-loop on `status` that ends only after
two quiet checks in a row (`CLAUDE.md`; `docs/agents/testing.md` says why a foreground `whole` or `run dev` outruns a
command's 590 s).

## Reading a measurement (19 December 2026)

- A release that changes only the studio does not reload the headset's page (the shell's id is unchanged) and the
  headset posts no short run: do not wait for either. v390, v392 and v394 were read on pages that had not reloaded
  (`docs/headset-runs.md`, parts 112 and 114).
- Read a page's age and state from the job record's `boot` stamp and the jobs before it (`tools/bench/SPEC.md`), never
  from when the release was first seen. A page about an hour old that had played the studio read airports' script time
  1.29 to 1.43 ms, a page that reloaded for an update 1.26 to 1.33: a "step" read on the old page was the page's
  (parts 111, 113, 114).
- A page the cable helper opened (`send open --to adb`) reads about 0.12 ms lower in a whole airports run than a page
  that reloaded for an update (1.135 to 1.174 against 1.263 to 1.332 ms); pages differ by about 0.05 ms among
  themselves. Compare like with like and say which kind each page was (part 114).
- **Compare only runs drawn at one eye size** (`eyeW` and `eyeH` in a job's report). After a long heavy stretch the app's automatic
  quality draws the next headset session at 0.9 (1512 x 1584 for 1680 x 1760), and a reload after a release may bring the full
  size back: v407 read 6 to 10 % slower so, where the GPU was full, and was not (part 158). `whole --read --against` says when
  two runs differ. Sure is old and new on one page in turn: `overlay put <key> --root <a folder with the old package>`.
- Compare releases by more than one run: the studio-edit plan and the datanet plan three times each, the means
  compared with the spreads (one release's three runs spread 0.13 to 0.16 ms in the mean, 0.2 ms in script time; the
  first run on a page is the lowest), and a whole airports run before and after (parts 112 to 114).
- No local commit of a studio release while a studio plan is being measured: the tool expects the studio build the
  checkout holds, so the next plan job fails (*the site serves the studio's build ..., the job expects ...*). Send it
  again with `--any-fp` (it runs on what the site serves; `tools/bench/SPEC.md`, the `--any-fp` section) (part 113).
- When a headset stops giving frames (the step times out, the next job draws no frame, the page leaves the bench): read
  the job records and the headset's own frame lines (do they end at one time while the page's script goes on?), send
  `devshot n=1 --to adb` to see what it shows, and reopen once with `send open --to adb` (a first *adb: device offline*
  may need a second try). One stop is a hiccup, not a finding (q3x, 19 December, v394: the bench's own code ran the real
  plan headless on both releases alike); a second stop of the same kind ends the measuring and the release is taken back
  (part 114).
- **A headset that is listed but draws nothing** (q3u, 1 January 2027, from 11:45 UTC: every job ends with *no frame was drawn*,
  `devshot` with *the headset sent no picture*, and after `open` the press of *Enter AR* *did not reach the page*): a short
  sleep and wake brings it back, `bench.mjs send sleep sec=40 how=key --to adb --hs <id> --wait 200`. Within a minute it stood in
  its session again and took the next job. Send it only when no job runs, and from the main conversation.
- A headset whose own system hangs (q3x, 27 December 2026, 02:08 UTC): `status` loses its page, the fleet line says *NOT in
  front: only the system shell*, and `devshot` shows the headset's home with the dialog *Oculus Core Mobile Services isn't
  responding* (before it, a black browser window). Three `send open --to adb` came back *done* and changed nothing, a `sleep`
  of 20 s (it slept and woke) neither: only a hand on it helps (*Close app*, or a restart). Before it: some thirty fresh openings
  of a story of 38 MB in two hours, the last one but one throwing in every frame.
  The cause, found the next morning: memory. Each opening of that story left 70 to 90 MB behind in the page.
- **Read the free memory with every run** (`show <id> --json`, `adb.vrapi.all.freeMB`): about 1,200 MB with a large story up is
  healthy; under about 330 MB the headset's system works at its memory, the processor stands over 85 % (`cpuPct`), our own frame
  code (`js`) stays at 3 to 5 ms and any place misses frames; under 200 MB the system may hang. Then `send reload --hs <id>
  --need any` before measuring on (35 s; the helper presses Enter AR). It is not heat: heat lowers `gpuLvl`.
- Builders' timed headless tests take the lock files in the scratchpad's `locks` folder: read one before writing it (it
  was overwritten three times on 19 December by agents that did not), and measure headless timing only while you hold it.
- Three improvements to the bench, noted on 19 December 2026 and not built; the owner decides:
  - The page's state in every job record: the stories opened, which of the tutorial, the studio and the body modules ran,
    and the page's age from its boot stamp. It would show at once whether two runs are on like pages (today it is
    pieced together from the jobs before).
  - Script time kept for each 5 s slice of a whole run, and a chapter's figure as the frame-weighted mean. Today
    `tools/bench/whole-step.js` keeps a chapter's frame mean weighted by frames (`sum / n`), but its script time `js` is the
    largest slice mean in that chapter (`Math.max(c.js, s.js)`), so one busy slice sets the chapter's figure and chapters
    of different length are not alike.
  - A fixed busy loop timed before and after a whole run. It would tell a slower device (heat, battery, load) from a
    slower app, as the same loop would read the same either side of a release.

## Pushes and measurements

Push to `dev` when a step is ready, also while a headset's own routine job runs or waits: a push restarts the test relay
and a running job is lost; run it again afterwards if it is still wanted. But a measurement we need holds pushes back
while it runs: a push restarts the relay and loses the running job, so commits wait until our measuring job ends; the
headsets' own routine runs (the short run after a release, the long run, an *after an update* plan) never hold a push. The relay already hands a
cloud job before any queued automatic part (`benchOrder` in `relay/api/bench.mjs`, `order` of `relay/bench.mjs`), so a needed check waits at most for the
one routine part running; during the three.js move (plan row TJ) its checks go first, and story changes made meanwhile
are measured with the move's own runs. Since v298 (step 1c, SPEC 34) the automatic run after a release is the short one (about 8 minutes), and
the long one waits for 15 quiet minutes and lets the cloud's jobs go first: neither needs cancelling for a measuring job
of ours. A push that changes only tools or docs restarts
the relay too but shows no sign of it (no release, no `packages/index.json` change): before sending a job after one, wait
until `status` shows the headset asking again.

## A headset picture hunt

A headset picture hunt (2 December 2026, the dive's glitches): the bench's pictures are the left eye looking where the
headset lies, at most 20 a job, so looking up, sideways and behind is checked headless only and said so. A glitch the
owner reports without a place is found by a sweep of the whole story on the headset (a picture every few seconds, denser
at the hand-overs) beside a headless one in six looks; unclear ones go to the owner as pictures with the story time.

## Charts for the logbook

A measurement post that compares frame times gets a chart from
`node tools/logbook/chart.mjs steps|gpu|whole <job ids> --out <scratch>/charts/<name>.png` (one command, no tokens: the
owner, 8 December 2026; README "Charts"), its PNG copied into the folder's `img/` (`docs/agents/releases.md`, "The
logbook and the md files").
