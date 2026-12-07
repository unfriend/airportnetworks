# One folder per story in git, and a relay's own stories: the plan

4 December 2026, the second plan. The owner the same day: "we can dirsregard all legacy things for now, all stories can
easily be rebuild to match whatever the new standard is ... goal would be to have most of the stories that we have still
in git but everyone hosting their own relay could just have their own stories and studio scenes on their relay ... its ok
it there is code since everyone hosts their own and has to trust their own, and adding a new story in git should also
basically just be adding one folder so there are never conflicts". The first plan (old builds kept alive: a museum,
generations, shims) is set aside; it is in git at 5ab8b0c6. This one was corrected after two critiques
(`docs/history/plans/independence-plan-review.md`); the maps of the code it stands on are `docs/history/plans/independence-plan-maps.md`.
**Decided so far:** the direction (the owner's words above), and the owner's answers to section 7 the same day:
1, "can we not make this list dynamic, since we need that anyway if files on the relay change?" (the relay makes the
list itself, at start and when a folder changes; open: the main site, since GitHub Pages cannot look into a folder: it
moves to the main relay, or GitHub writes the list at each push to `main`); 2, "like studio scenes they need a password,
if we want them to be public we put them into git" (a relay's own stories are behind the relay's password: this
overrides "public" wherever the text below says it, and makes S1 a two-step slice, the second with a small shell change);
3, by hand; 4, yes (only on the relay's own address); 5, yes (no same-build check in rooms).
On the main site, later the same day: "i would like to keep the github pages since that gives every user the option to
easily host their own on pages without any extra steps, for now it is fine if i only have the stories on the relay things
runnning on stories.lab.lbi-netmed.com since this is where internal testing would happen anyway". So the built story
files and the package list stay in git (Pages from a branch must work with no build step, for forks too): **S3b is
dropped, and S3a changes**: on a relay the list is dynamic; in git the list is written by one hand only (the release
step), never by a story's branch, so two story branches still never meet in it. Its design is still to be drawn.
A relay's own stories run on the test relay only for now (it needs a folder that survives a deploy).

**Later still, 4 December 2026: a relay's own stories are set aside.** The owner: "forget about the relays own stories
for now, i feel this adds a lot of extra burden for not a lot of convenience, lets just make it so that each story is an
independent folder that can easily be merged into git without changing the shell itself aside from that one list file".
So of this plan only **S2** is built now (a story's place in the order moves into its own `story.json`;
`packages/order.json` and `version.json`'s `packages` block go), with one rule beside it: a story's branch touches its
folder and the list file, nothing else; the shared tables (AGENTS.md, README.txt, the docs) are brought up to date at a
release, never in a story's branch. The list file is `packages/index.json`, written by `node tools/packages/scan.mjs`: a
conflict in it is settled by running scan again, never by hand. Parked, nothing of it merged: section 3, S1 (built and
verified on the branch `relay-stories`, pushed to GitHub on 4 December 2026 at the owner's word: 0a7959df, ba445345,
64cbd949, parked in aaa8251a; public as built), its password design (on the same branch: `docs/relay-stories/PARKED.md`,
`password-design.md` and its two critiques), S3a, S3b, S4, S7, S8. S0 is left out too: looked at again, a story's engine files weave
their own code between nine or more `//#use` lines each, so one `//#use *` cannot give the same bytes; a change to the
headset layer still rebuilds every story, as today (`node tools/engine/all.mjs`, whose `--check` finds a story that a
merge left stale).

**The same day: the headset layer offered by the shell, an experiment (networks-v275).** The owner: "can we make this
independent like a layer that we offer stories and that they can use without copying that into themselves so stories
can really be more or less independent from the shell in the long term?", and then: "keep everything as open as possible
so future stories can easily add things for now but design for a stable interface in the longerm". Built for the example
story only: `layer.js` (`HOST.layer`, built by `tools/layer/` from the same e5 parts the story pastes), and hello
carries its pasted twin and a layered body behind a switch (`docs/agents/shell.md`, "The layer (tried and superseded, v275 to v277)"). On a
page the two gave the same recorded values (915 and 865, none differing). On the Quest 3, in one A B B A job, the same
frame time, GPU load and picture; about 0.05 ms more script a frame in the layered body, not proven; nobody wore the
headset (`docs/headset-runs-2026-12-03.md`, part 12). The border is a list, not a wall: a story may replace, wrap or
add any name (`put`, `get`, `extra`; nothing is refused), every crossing is written down in `tools/layer/border.mjs` as
core, open or temp, and `api` rises only when a core item changes, so the stable interface is chosen later from what
every layered story takes unchanged. Not decided (the owner's): whether more stories move. The next proof would be a
story that replaces names of the layer (`node tools/layer/build.mjs --use`: airports replaces four, the dive and the
muscle story eight each, the pass story eleven), then the panels (e6), whose ten hand-ins are marked temp. To undo the
experiment: `shell.md` says what to take out. Superseded the same day (the next paragraph): the layer and
`tools/layer/` were taken out in v277, so the commands named here are gone.

**Later the same day: the route changed to the engine in the shell (networks-v276, v277).** Going over the design
again, the owner: "i would like to put everything in the shell that is shared so that all improvements to the shell go
directly into stories without rebuilding", "no second copy", "lets do airports as a pilot and once we are happy we do
the rest", and on the studio: "studio should be part of the shell i think, but should be possible to split it off
easily and of course it should also reuse panels and the other things that the stories reuse where possible". The goal
in the owner's words: "a story can easily run inside the shell and if i for example make text rendering better on
panels every story gets this without any changes on the stories side". So the layer (a separate running module with a
border) is superseded; it was taken out in v277. Instead the shell keeps every shared part (`engine.js`,
`HOST.engine`, packed from `tools/engine/`: all seven part files and the kit, the panels among them) and puts a story
together each time it opens; a story's file holds only its own code and the names of the parts it uses
(`docs/agents/shell.md`, "Stories put together when they open"). A story differs from the shared code by what it
states (numbers, flags), by what it hears (events: `xrOn`) and by its content. Replacing a shared part stays possible
during the transition, but each case is a to-do that goes to the owner as a multiple choice ("a lot of them are not
needed in practice"). The pilot is airports. v276: put together by the shell; on the Quest the same frame time and an
opening no slower (`docs/headset-runs-2026-12-03.md`, part 13). v277: the owner's four answers for airports, whose
lines were the same in network medicine and the spatial interactome: the nearest and farthest view as two stated
numbers (`XR_NEAREST`, `XR_FARTHEST`), the shared Zoom buttons, the globe drag as the flag `XR_DRAG_LAT`, the thicker
routes through `xrOn('enter')` and `xrOn('end')`; the three stories now replace no part of the headset code (part 14).
Shown once in a scratch copy: a shared part changed (a panel's text size), the app released, airports' own file not
changed by one byte, and airports ran with the change. Trade-offs said to the owner: no hard wall (a story's own code
can still reach the shell's internals); a shell change can break a story without the story changing, so every story is
loaded once as a test before a release; one interface number (`HOST.engine.api`), frozen as stable only when stories
from outside exist. The plan from here: the nine stories that replace nothing in the headset code (hello, cellstress,
crowds, micro, mutation, ovary, qubits, soil, topo) take the new form first; the other stories' replaced parts go to
the owner as multiple choice, grouped by kind; the studio becomes its own folder that takes the shared parts from the
shell as a story does.

**The pilot judged good, and the first batch (4 December 2026).** The owner tried airports worn the same day: "airport
pilot looks good". So the first batch followed. Five stories took the form, each proved byte for byte (the program put
together by `late.mjs` and by `engine.js` is the `main.js` its build wrote before): hello, cellstress, crowds, and
proteins and spatial (which replace no part of the headset code since v277). The six others of the nine (micro,
mutation, ovary, qubits, soil, topo) stay whole for now: four engine files each end in a `//#use` line with no newline,
so a part runs straight into the next file in the whole program, which the form cannot give byte for byte; ending the
files with a newline adds four newlines to each program, before comment lines only (the owner's decision). Every story
in the form says `needs` 280: the shell release whose `engine.js` its text was built against (airports' 277 was wrong
since v280). What every build shares is now one module, `tools/engine/story.mjs`: the form follows `story.json`'s
`engine`, and the template's README asks for it (`docs/agents/shell.md`, "Stories put together when they open"). No
shell file changed. Outside the headset code every story still declares some names a shared part declares too (its own
`renderScenes`, `audioInit`, `frameLow`, `API` ...): they stay in its own text, so the proof holds; they are the next
round's multiple choice with the rest. Then the six and zoom: the main conversation decided to end the
four files with a newline, so the six took the form too, each program v281's with exactly four newlines more, each just
before a line that begins with `//` (no token and no line break between tokens changed; taken out every newline, the
same text). Zoom, which replaces no part of the headset code since v280 and whose engine files ended with newlines,
took it byte for byte. So thirteen stories are in the form, airports with them: hello, cellstress, crowds, proteins,
spatial, micro, mutation, ovary, qubits, soil, topo and zoom.

**The second batch: slice 0 (networks-v282's text, 4 December 2026).** The thirteen left (the stories that replace a
part of the headset code) took the form the same way, each proved against its v282 `main.js` (2de4129c): its build ends
with `tools/engine/story.mjs`, its `story.json` says `"engine": 1` and `"needs": 282`, and the program put together is
that `main.js` byte for byte (dive, the exposome, landing, ppicell, tutorial) or with only newlines more, each at the end
of an engine file that ended in a `//#use` line and each before a line that begins with `//` (endo and pet four, nmd
three, cdk5 two, flock, robots and pass one). What each story replaces stays in its own text, so the proof holds; the
replacing is the slices' work below. Twelve took it. Lbi stays whole: its build pastes the kit under a head comment of
its own (`// Shared helpers for the 3D sets: makeKit(THREE) returns K.`), and the shell pastes the shared kit's (*(the
tour's kit)*), so its program would differ by that one comment line, which is the owner's to decide. No shell file
changed. Every opening goes through `HOST.load` (`start`, `swap`, `rerun`, `HOST.go`, a room's joiner, the bench, the
performance run); the landing is in the form but refused by `HOST.start` since v270, never opened. Since slice S1 lbi
takes the form too, its kit's head comment of its own replaced by the shared one (its program differs from its old
`main.js` by that line and two blank lines): no built story is built whole any more.

What follows now: the headset code and the panel code fully shared, in six slices. S1 the contract and the proof tools
(what a story may state and hear, and the checks that show a replaced part gone changes nothing); S2 picking and the
nearest view; S3 scene moments by kind; S4 the live rooms' pointing; S5 the panels; S6 the placing of cdk5 and the
exposome. Then the studio. The rule for all six (the owner, 4 December 2026: "i do not want visual changes"): every story
keeps exactly what it does, written down as a number, a switch or a function the shared code reads (with `typeof` on the
line: shell.md, "What a story states and what it hears"), or a moment it hears; a piece that cannot be shown exact stays
the story's own and is listed. `tools/engine/hooks.mjs`'s `TODO` list is the manifest of what is left: each slice takes
its pairs out of it (or moves one to `OWN` with its reason), and `--check` fails while a listed pair is gone but still
listed. After S1 it holds 48 pairs (e5 and e6), after S2 35.

- **S1, the contract and the proof tools** (done, no shell file changed, `needs` 282): lbi in the form; `hooks.mjs`
  (what a story fills, states and hears, and the typeof check), `progdiff.mjs` (a story's whole program against a base,
  comments aside), `xrsame.mjs` and `panelsame.mjs` made steady and wide (every openable story, `--exact`, the seated
  head, a fixed clock, presses, sticks, Zoom, reset, the click-through, German, `--b-texts`). The moves that need no new
  shared code: seven stories hear `'enter'` and two `'end'` through `xrOn`; flock, robots and the tutorial fill
  `xrPlaceLife`; cdk5's `_xX`, lbi's `KROWS` and mutation's `stats` taken as parts. Proof: progdiff shows only the moved
  lines, xrsame `--exact` and panelsame 0 values differ over all 25 openable stories.
- **S2, picking, the nearest view, stars and reset** (done, v283, a shell release; the seven `needs` 283, the rest 282):
  `xrMinD` reads `xrMinNear()`, then `XR_NEAREST`, then the closest view of `XR_MIN_SET`'s set (else `X.scene`'s) without
  `XR_MIN_SKIP`; `xrTip` and `xrBallHit` read `XR_PICK_SET`; new variants `xrTip~3` and `xrSceneHit~2` (index pickers,
  needing `pickRay`, `xrPickAt`, `xrTipText`: hooks.mjs `VARIANT_NEEDS`), `xrStars~3` (the tutorial's) and `xrStars~4`
  (robots'); `xrOnReset(ev)` sets `XR.needRecenter`, then calls `xrOn('reset')`'s listeners (robots). Moved: cdk5
  (`XR_PICK_SET`, `XR_MIN_SET` `'net'`, `XR_MIN_SKIP` `'inside'`), endo, nmd and pet (`xrMinNear`: 5 cm life size), lbi
  and nmd (the index variants), robots (the reset and `xrStars~4`), the tutorial (`xrStars~3`). One change from the plan:
  `XR_MIN_SET`, a name of its own, since lbi's and nmd's nearest view reads `X.scene`'s set, not the pick's. Nothing went
  to `OWN`; lbi's and nmd's `xrReleaseScene` stay in `TODO` for S3. Also in v283: the start page loaded `engine.js` once
  while idle (`HOST.engineIdle`); taken out again in v284, the Quest showing no gain (shell.md, "Stories put together when they open").
  Proof: xrsame extended first (the tip across its 100 ms rule, `xrMinD` for every scene, Zoom from every view, the
  stars from a dirty state in VR and AR, the reset from a dirty state with four events; base against base 0, deliberate
  changes reported); progdiff (cdk5, endo, pet 17 lines, nmd 23, lbi 21, robots 7, tutorial 2; the others 16, flock 2:
  the shared parts' lines); xrsame `--exact` base to new and `--b-texts` 0 differ in all 25 openable stories (46,476
  values); panelsame 0 differ; hooks `--check`; the stories' smoke blocks, engine, stated, free head ('stick moving'
  fails as on the base: it looks for the `xrWalking` line in each `main.js`, which since the form comes from
  `engine.js`). On the Quest: nothing needed (no per-frame change); the first story's opening time is measured after
  the push.
- **S3, scene moments by kind** (done, v284, a shell release; the seven `needs` 284): `xrPressScene` asks
  `xrPressOwn(c, h)` first, `xrDrag` calls `xrDragOwn(c)` for a press that is not a globe's, `xrReleaseScene` asks
  `xrReleaseOwn(c, p)` first and then, unmoved, `xrClick(c, p)` in place of the pick's click; each with its `typeof` on
  the line, true meaning the story took the press. Moved: dive's ladder and pass's sea into the three Own functions
  (their lines verbatim, `return` made `return true`), lbi's and nmd's index click into `xrClick`, the press of flock
  (the falcon), robots (the crumbs) and the tutorial (a node's signal) into `xrPressOwn`, which says true to every press
  as their own never turned a globe. Stayed: flock, robots and the tutorial keep `xrReleaseScene~2` (empty) and their own
  `xrPoint` (S4). One change from the plan: the story's `xrReleaseOwn` is asked before the globe lines, where dive's and
  pass's own lines stood. Nothing went to `OWN`; TODO 35 → 24. Proof: xrsame's press table extended first (the real
  ladder and sea hovers, every story's middle and panel presses still and dragged, the sets' answers and the effects
  sent, direct presses for the Stories cards open, a kind not the story's, a pile off the floor, a node out of range,
  four falcons up; base against base 0, each deliberate change reported); progdiff (only the moved lines and the shared
  parts' guarded lines); xrsame `--exact` base to new and `--b-texts` 0 differ in all 25 openable stories; panelsame 0;
  the smoke blocks. On the Quest: untested until worn (the ladder, the shark and fish, falcons, crumbs, the guide's
  nodes).
- **S4, the live rooms point with the shared `xrPoint`** (flock, robots, tutorial; v285, a shell release). Done: the
  shared `xrPoint` reads a scene hit's `dist` and `hk` and draws the dot through a stated `xrDot` (each read on its line).
  Moved: flock's sky into its `xrSceneHit` (`dist` 6); robots' floor into its `xrSceneHit` (its guard on the world being
  shown first) and its flat dot into `xrDot`, which says false for any other hit; the tutorial's node, target or floor
  into its `xrSceneHit` (a node's tick key `'n'` and its id as `hk`, the floor's `dist` measured in its set's frame), its
  scratch vector renamed `_xgo`. Each states `xrSticks()` false and takes `xrDrag`, which find nothing to do for them.
  Stayed: nothing; `OWN` is still empty; TODO 24 → 20. Proof: xrsame's point table first (every branch of `xrPoint` a
  frame at a time, also from under the floor, between two nodes and at the tutorial's target in story mode; base against
  base 0, a deliberate change on each side reported, where a change is truly equivalent said so); progdiff (only the
  moved lines and the shared lines the three now take); xrsame `--exact` base to new and `--b-texts` 0 differ in all 25
  openable stories; panelsame 0; the smoke blocks. On the Quest, after the push: `bench.mjs whole` for flock, robots,
  tutorial and airports (per-frame pointing for every story), an A/B only past 1 ms; pointing untested until worn.
- **S5, the panels** (airports, proteins, spatial, cdk5, lbi, pass, tutorial, dive, robots; a shell release):
  `XR_CARRY`, `sigFootS`/`sigFootX`, `xrWhole`, `drawMainFoot`, `xrTitle`, `XR_TABS`, `storyElDrawn`, `drawStoryEnd`.
  Proof: panelsame 0 differ (signature, regions, pixels, the click-through; pass in German; the keyboard), progdiff,
  smoke with 'sharp text'. On the Quest: nothing needed.
  Done (v286, `needs` 286 in the nine): the shared `xrHint`, `sigFoot`, `drawFootX`, `drawMain`, `drawExplorePane` and
  `drawStoryPane` read the names above with `typeof` on the line. Airports, proteins and spatial state the grip's noun
  and their view's settings in the footer's signature; cdk5 its turn and inside, and a Whole scene that steps out of the
  map; lbi a Whole scene that clears its side view and its larger tabs (with its own `pickTab`, which closes the
  keyboard); pass its language in the footer's signature, its title, its tab labels, its hint and language switch under
  the panel; the tutorial its practice in the footer's signature; dive its surface buttons beside the hint; robots its
  live rows and room setup in the story pane. pass's scratch vector renamed `_xfs`. Each signature stays the string it
  was, so every panel redraws exactly when it did; the draw bodies make the same canvas calls in the same order. Stayed:
  nothing; `OWN` is still empty; TODO 20 → 3 (S6's). Proof: panelsame extended first (each panel's redraws over a moment,
  a quiet stretch and after each press; the hint free, anchored and in a stand-in room; the header in a room at an All
  stories circle and with no home; each tab pointed at and pressed; cdk5 inside and out; the tutorial's practice; dive's
  switch; robots' room setup and a pane too long for it; base against base 0, a deliberate change on each side reported,
  where a change is truly equivalent said so); progdiff (only the moved lines and the shared guarded lines); panelsame
  and xrsame `--exact` base to new and `--b-texts` 0 differ in all 25 openable stories (xrsame now also presses lbi's and
  pass's tabs); the smoke blocks.
- **S6, placing that grows or stands you inside** (cdk5, the exposome; a shell release; high risk): on v282's `xrPlace`,
  `xrClock`, `XR_DC`, `xrScale`, a sixth argument to `xrCap` and `xrPlaceMore`, all with `typeof`; a value that differs
  keeps that story's `xrPlace`, listed in `OWN`. Proof: xrsame `--exact` 0 differ (seated and moved head, the clock, the
  story samples, cdk5 inside, the cloud chapter) and pretend-headset pictures pixel-equal. On the Quest: `bench.mjs
  whole cdk5` and `whole exposome`; standing inside both untested until worn.
  **Done (networks-v287, 5 December 2026), the slices complete.** The owner: "if possible just bring these stories to
  the common standard, are the special moves even needed? if not just integrate them as is and say so, also ok", and
  of cdk5 "make it 1.2m, remove the keeping it 0.35 from head". Two steps, proved apart. Step K, the asked changes in the
  stories' own `xrPlace`: cdk5's map 1.2 m in front (`XR_DC` 1.3 gone, 10 cm nearer) and its own size limit gone (it
  never bound in the story; in explore a close zoom now grows to about 4 to 5.5 m across, where it was held at about
  2 m); the exposome takes the frame's dt (the shared `frame` passes it; its clock `XR.inT` gone) and cdk5's ray-ball line
  while the weight is over 0.5; xrsame against v286 shows only those groups, the 23 other stories 0. Step M, the move:
  the shared `xrPlace` reads the stated `xrSize(d)` and `xrHitR(d)` (cdk5's map's law and reach, which stayed: the
  standard would have resized nearly every chapter) and ends with `xrStand(dt)`, whose inside view the new part
  `xrStandIn` blends the pose to (the blend both stories had line for line, `XR_IN` m a unit); none of the plan's
  `xrClock`, `XR_DC`, `xrScale`, sixth `xrCap` argument or `xrPlaceMore` was needed. Proof against step K: xrsame
  `--exact` 0 differ over the 25 openable stories (its placing block: story and explore frames of each story's own
  frame, cdk5 and the cloud before, during and after standing inside, at another size, moved, turned and free), also
  with `--b-texts` (step K's texts and v286's), panelsame 0, progdiff only the moved and guarded lines, a deliberate
  change on each side of each new branch; the left-eye pictures the same. `TODO` 3 → 0, `OWN` empty. The Quest runs
  (`whole cdk5`, `whole exposome`) and standing inside stay untested until worn.

Facts checked for this plan:
- A story gets engine parts only by name. parts.mjs:28-33 pastes the names listed in a story's `//#use` lines (hello's e5_xr.js has 9 such lines). Commit 899b720 (v270) had to edit 90 files to add one list line to every story.
- tools/engine/all.mjs:31-33 also builds home.js, the studio and lowpoly.js. It never runs scan.
- release.mjs:64 fails when order.json names no package. :111-118 builds `version.json`'s `packages` block from order.json. :175 runs `scan --check`.
- The page never reads that `packages` block.
- In HOST.cards, the card branch for `app` packages leaves title, kick and desc unescaped (index.html:5359-5360). The branch for other packages escapes them (:5358).
- The overlay's `deployed()` reads `packages/index.json` from disk (relay/overlay.mjs:37).
- The Dockerfile has `COPY . .` and then `USER node`, and builds nothing. `.dockerignore` leaves out all of `tools`.
- check.mjs imports Playwright only for `--load` (:288), so its static rules run without a browser.
- tools/lowpoly/build.mjs already takes `--only <keys>` (packages only, not lowpoly.js) and `--root`.
- The template has `COLLAB_V`.

## 1. The end state

- In git a story is one folder, `packages/<key>/`. It holds story.json (which also gives its place in the order), `src/`, its files, and a README.md with what it shows, its data, its authors and its permissions. Adding, changing or removing a story edits nothing outside the folder. The one exception is below.
- These are no longer committed: each story's `main.js` and `minis.js`, and `packages/index.json`. Whoever serves the app builds them with one command, `node tools/engine/all.mjs --stories`. It builds the stories, their miniatures and the index. It never builds home.js, the studio or lowpoly.js, which stay committed shell files. A GitHub Action runs it for the main site, the Docker build runs it for a relay, and a person runs it on a laptop.
- A story takes every engine part by default (S0). So a change to the headset layer reaches every story, in git or on a relay, at the next build. That is the "one standard".
- When a git story fails to build, the deploy stops. When a relay's story fails to build, it is left out and logged.
- A relay started with a stories folder builds those stories into a cache of its own. It lists them in the same index as the git stories and serves them at the same addresses (`/packages/<key>/`).
- Rooms stay as today. `FORMAT` is still bumped when a git story's state changes shape. That is the one story change that still touches a shared file. A relay story cannot bump `FORMAT`; its own `v` (the template's `COLLAB_V`) is its only guard.

What "independent" still does not mean:
- Stories still carry the shared headset layer, pasted in at build time, and may paste other git stories' sets.
- A release (VERSION, whatsnew) is still one shared step.
- A relay's own story is seen only on that relay's own address, not on stories.lbi-netmed.com.
- Its code has the page's full rights.
- It is not in the cloud bench or the voice tools.

## 2. What each kind of change touches

**Adding a story:** `packages/<key>/**` only. Two branches that each add a story merge without a conflict once S2, S3a and S6a are done.

**Changing one story:** its folder only. A change to a set that other stories paste shows up in them only at the next deploy build. Today you can see it in their `main.js` diffs; after S3b that view goes. This is accepted.

**Changing the headset layer:** `tools/engine/*.js` only, once S0 and S3b are done. There are two exceptions:
- A part named in `tools/home/e5.js` or `e6.js` also goes into home.js. That is rebuilt, committed and released with a VERSION bump, as today.
- A story that overrides a part (`//#skip`, `name~2`) is checked by hand.

**Making a release:** unchanged.
- By hand: VERSION in sw.js, and whatsnew.json.
- Written by release.mjs: version.json (without its `packages` block), `whatsnew/`, the stamp in index.html, and the state lines in the docs.
- Two people releasing at once still conflict. That is accepted, because only the owner releases.

## 3. A relay's own stories, for the person who hosts

1. **The folder.** A relay that keeps its scenes in a folder uses `<scenes>/.stories` (the precedent is `.notes` and `.nets`, server.mjs:2871, :2949). Any relay can be given `--stories <dir>`. Relays with scenes in R2, like the owner's, have no scenes folder; they need the flag and a volume (decision 3). The relay refuses a stories folder in these places:
   - inside the app's own folder;
   - inside or containing a `packages/` folder;
   - the scenes folder itself.
2. **Getting a story there.** Copy its folder in.
   - For a new story: copy `tools/packages/template` to `<dir>/<key>/src`, rename `yourkey` in `src/minis.js`, and write story.json (fields in tools/packages/SPEC.md).
   - Until S4, only stories built with the template's build.mjs work. 15 git stories hard-code `../../..` and cannot be copied.
3. **The build.** The relay builds before it starts listening, for at most 8 s. Stories not done by then are added later, and the page picks them up through `HOST.live`. For each story the relay:
   - copies the folder into a cache under the system's temp folder, so the story folder is only read (the image runs as `node`, Dockerfile:19);
   - runs the folder's `src/build.mjs --root <app>` with an environment of `PATH` only;
   - runs the lowpoly build for that folder;
   - runs check.mjs's static rules and logs failures as warnings;
   - indexes the folder.

   A key that a git story, the studio or the address already uses is refused. A story that fails is left out. `/api/ping` reports `stories: {built, left}`. A password-protected `GET /api/stories` gives each story's key, status, first error line and warnings. `--stories-check` builds, prints and exits.
4. **What you see.** Open the app from the relay's own address. Your stories come after the git ones, sorted by key, on the Stories screen or on Experiments, on the page and in the headset.
   - A relay story is never in the index's `order`, so it never takes the unescaped `app` card branch.
   - It works offline after the first visit (sw.js:272-300).
   - It is in that page's performance run (perfrun.js:359).
   - It is not in the cloud bench (bench.mjs:311-315 reads the checkout's index), and not in the voice or narration tools.
   - A device that opened the app elsewhere shows your station as *Not on this device* (index.html:5331-5342).
5. **After the app is updated.** A restart rebuilds everything against the new layer, and new parts come with it (S0). A story whose build fails, for example because a part it overrides was renamed, is left out; its log line says why.
6. **Testing a story alone.** In a checkout of the same release, run `node tools/packages/check.mjs <dir>/<key> --build --load`. That needs Playwright, and the story must be built first (check.mjs:210). With only the image, use `--stories-check`.
7. **Privacy.** Every file a story's index entry lists is public: `serve()` asks for no password. `src/` is never served. Never put unpublished data in a story.

## 4. The slices

| # | What changes | What the owner can try | Proof | Size |
|---|---|---|---|---|
| S0 | `//#use *` in parts.mjs: every part of that file, in file order, minus the names on a `//#skip` line; a listed `name~2` replaces `name`. The template and the 26 stories move to it once. The studio keeps its explicit lists. | nothing visible | all.mjs builds; `check.mjs <pkg> --load` for each story (about 26 × 9 s); smoke once before `main` moves; the automatic bench plan after the `dev` deploy | small-medium |
| S1 | The relay's own stories (below) | a copy of hello as `mine` on a laptop relay, played and changed | below | medium-large |
| S2 | `order` moves into story.json (whole numbers in steps of 10, ties broken by key, `intro` always last). `app` comes to mean "has `order`". order.json goes, and so does version.json's `packages` block. | the Stories screens look the same | the index is byte-identical to today's; `release.mjs --check`; smoke blocks for two ids, plus the tutorial-last check (smoke.mjs:15534) | small |
| S6a | Shared docs lists leave git (with S2). docs/narration.md is git-ignored and made on demand. Each story's section of docs/agents/stories.md moves to its README.md. README.txt's per-story lines and docs/narration-timings.txt go. The AGENTS.md table becomes a pointer to a new `tools/stories.mjs --table`. say.json entries move to `src/say.json`. | none | `--table` prints 26 rows; `voice/check.mjs` for one story | medium |
| S3a | `packages/index.json` is built at deploy: by a Pages Action, in the Docker build, and by `tools/lib/ensure-built.mjs` for the tools | two story branches merge cleanly | live.mjs, update.mjs, smoke once before `main` | medium |
| S3b | The same for `main.js` and `minis.js` | an engine edit is a one-file diff | before anything is removed: the deploy build is byte-identical to the committed files (`all.mjs --check`) | medium |
| S4 (optional) | One builder, `tools/packages/build.mjs`, driven by `src/build.json` (sets, overrides, imports with cut and wrap). The 26 build.mjs files go. The relay then runs no code from a folder at build time. | nothing visible | each main.js is byte-identical | large |
| S6b (optional) | Per-story test tables move into each story's `src/test.json`: collab `STORIES`, `SFX_PICK`, `MANY`, `LIVE` | none | `--list` on the suites | medium |
| S7, S8 (optional) | S7: the shell's per-story cases become fields. S8: a password-protected upload to a relay. | | | |

Order: S0 and S1 can start now. Do S0 before taking a colleague's story. Then S2 with S6a, then S3a, then S3b.

**S2 in detail.** Add `order` to `FIELDS` in scan.mjs (:64-69) and check.mjs. Readers of order.json to change:
- release.mjs:61-70 (drop the fail at :64) and :111-118;
- all.mjs:25;
- stories.mjs:29;
- scan.mjs:112-120;
- smoke.mjs:75, :15536 and :20773;
- move.mjs:55 and :79 (the script was deleted on 7 December 2026);
- update.mjs:213, keeping order.json as a fallback for an old tree, and :118-122 (it reads `v.packages`).

Put `order` on a line of its own, because narrate.mjs writes `len` into the same file.

**S3a and S3b in detail.**
- `all.mjs --stories` runs the package builds, then `lowpoly/build.mjs --only <keys>`, then scan.
- `.gitignore` gets `packages/index.json`, then (S3b) `packages/*/main.js` and `packages/*/minis.js`.
- The Dockerfile gets `RUN node tools/engine/all.mjs --stories` before `USER node`.
- The Action builds, then publishes the tree with `CNAME` in it. The owner switches Pages to "GitHub Actions" once.
- `tools/lib/ensure-built.mjs` runs that command when the index or a `main.js` is missing or out of date. It is called first by smoke, smoke-all, live, update, collab, audio, relay/test, bench.mjs, bench/test.mjs, overlay `put` (bench/cmd/overlay.mjs:127) and check.mjs.
- `.claude/hooks/session-start.sh` runs the build too, so fresh checkouts and worktrees work.
- `release.mjs --check` drops its `scan --check` (:175).
- update.mjs builds both trees (:43-44).
- publish.mjs commits only the folder: rewrite its GEN list (:80) and the steps at :161-175.

### S1 in detail (a builder can start tomorrow)

**Files:**
- relay/server.mjs:
  - `--stories` in `OPT` (:53) and `HELP` (:100-179);
  - the default `<scenes>/.stories` and the refusals, next to the `--scenes` checks (:270-300);
  - the build before `listen`;
  - in `serve()`, after the `s/<n>/` cut (:1708-1712), next to the overlay hook (:1717): `packages/index.json` answered as the git index plus the relay entries; `packages/<key>/<file>` for a relay key answered from the cache, only for `main.js` or a path in that entry's `files` (so never `src/`), with the dot-file and realpath rules of :1703-1727;
  - `stories` in `/api/ping` (:1206);
  - `GET /api/stories` behind `authOk()`;
  - `--stories-check`;
  - `makeOverlay` is given the merged index instead of `deployed()` (overlay.mjs:37). Relay keys stay refused by the overlay.
- relay/stories.mjs (new, about 150 lines): find the subfolders, refuse taken keys, copy each folder to the cache, run its children with `execFile(node, ..., {env: {PATH}, cwd})`, keep the entries and statuses in memory, and log one line per story.
- tools/packages/scan.mjs: `--dir <folder> --print` (JSON on stdout, never writes the file). The taken keys also include the git index's keys.
- tools/lowpoly/build.mjs: `--dir <folder>`.
- `.dockerignore`: `!tools/engine`, `!tools/packages` and `!tools/lowpoly` after `tools`.
- Docs:
  - relay/README.md: "Your own stories", which is section 3 above;
  - relay/docs/operations.md: the volume;
  - docs/agents/packages.md: a new section, then `node tools/docs/toc.mjs`;
  - AGENTS.md: one line for the feature and the folder rule from section 5.

**Steps:** 1, the scan and lowpoly options, with `--check` unchanged. 2, relay/stories.mjs. 3, hook it into the relay and the overlay. 4, tests. 5, docs.

**Checks (relay/test.mjs, new):**
- `mine`, a copy of hello, is listed and served;
- `packages/mine/src/...` and dot files give 404;
- a folder named `airports` is refused;
- `s/1/packages/mine/main.js` is served;
- a broken copy is left out, `/api/stories` gives its reason, and the others are still served;
- a test build that writes `process.env`'s keys to a file shows no `COLLAB_TOKEN`;
- with `--bench-overlay`, a page with the cookie still sees `mine`;
- without `--stories`, the index is byte-identical to the file.

Also: one headless page opens `#mine` and plays for 3 s; `node --check` on the changed files; `scan --check`; `release --check`; `docker build` where Docker exists (not checked whether it does).

**Leaves alone:**
- index.html, sw.js and shared.js, so no VERSION bump;
- `--watch`;
- cross-origin pages;
- a password on relay stories;
- the 15 old-style builds;
- relay stories pasting from git stories;
- setting up Coolify (the dev-relay try waits for decision 3).

## 5. AGENTS.md rules that change

- **New (with S1, so it is written down early):** "Adding, changing or removing a story touches only `packages/<key>/`: its order (`order` in story.json, from S2), its README.md (data, authors, permissions), its test hints. Never edit a shared list or table for one story. The one exception is a git story's state changing shape (`FORMAT`)."
- **New (S0):** "A story takes every engine part (`//#use *`). `//#skip` and `name~2` only where it must differ, with a comment saying why."
- **New (S1):** "A relay's stories folder holds story folders laid out as in git. The relay builds them into a cache with the app it serves, with no environment, and lists them only on its own address. The rules every change must keep hold for them too. The relay only warns."
- **Built files table (S3a, S3b):** "`main.js`, `minis.js` and `packages/index.json` are built at deploy by `node tools/engine/all.mjs --stories`, never committed. Run it before serving a checkout." "Deployed by copying the folder" becomes "after that one Node command". "Commit both" stays for home.js, the studio, lowpoly.js and the examples.
- **Testing, push to `dev`:** "`node tools/engine/all.mjs --stories` must succeed (a failed git story stops the deploy)". This replaces `scan --check`.
- **"Rebuild the dependants":** "The deploy rebuilds every story."
- **`FORMAT`:** unchanged, plus "a relay story keeps its own `v`".
- **`needs`:** stays a hand-set floor in story.json.
- **README.txt and narration-timings:** the per-story halves go. The story table becomes a pointer to `node tools/stories.mjs --table`.

## 6. Risks, and the sign to change course

- **S0 breaks a story through the paste order** (const before use). Sign: an error at load in check.mjs `--load`. Course: `//#skip`, or an order line in the parts file.
- **The Pages Action fails, or Pages is not switched to it.** Sign: stories.lbi-netmed.com lags `main`. Course: decision 1(b).
- **One broken git story blocks every deploy.** Sign: a red Action, or a failed Coolify build. Course: fix the story or revert it. Never change the deploy to "leave it out" for git stories.
- **The relay's start build is slow.** Sign: stories more than 30 s late, or a failed health check (10 s, Dockerfile:17). Course: rebuild only folders whose source fingerprint changed.
- **A checkout is served without a build.** Sign: 404 for main.js. Course: ensure-built, and the session hook.
- **Until S4, a folder's build.mjs runs on the server** (with no environment). Sign: someone other than the host can write the folder. Course: bring S4 forward.
- **Coolify's builder ignores the `!` lines** (not checked). Sign: the relay logs "no build tools". Course: a first Docker stage.

## 7. The owner's decisions

1. **How the main site is built.** (a) A GitHub Action; you switch Pages to it once. (b) A release step that commits the built files on `main` only. (c) The main relay serves the main site. Recommended: (a).
2. **Relay stories: public or behind the password.** Recommended: public. Never put unpublished data in a story.
3. **How a story reaches a hosted relay, and whether your relays get a volume** (`--stories /data/stories`). (a) By hand. (b) An upload button (S8). Recommended: (a).
4. **Pages on one origin with a relay elsewhere.** Out of scope: it needs CORS on code, it gets no offline use, and the code would run beside every saved relay password (shared.js:323). Confirm.
5. **The room-level check that both devices run the same build** (the earlier S5). Dropped as unasked: dev and main rarely build the same commit, so rooms across them would refuse. Confirm.

## 8. Dropped from the earlier plans, and kept

Dropped:
- the museum, generations and frozen engines;
- linking the engine at load time (`--linked`);
- refusal cards for old builds;
- a hand-set `needs` stamp written by the build;
- S5.

Kept:
- the trust statement: the host trusts the code it serves;
- `check.mjs --load` as the test a story outside git can run;
- the things only a person can judge: science and wording, data and permissions, sound, comfort, keepClear, frame time.

Not checked:
- whether Coolify honours the `.dockerignore` exceptions;
- how docs/props.md is generated;
- whether the tutorial works without airports;
- whether a device that ignores an apply with another `v` publishes its own state back.

## 9. What changed after the critiques
- New S0 (`//#use *`): engine changes were not "tools/engine only", and relay stories silently missed new parts (C1 f1; parts.mjs:28-33 and 899b720 checked).
- S1: builds into a cache (story folder read-only), builds before listen (8 s cap), serves only listed files (never `src/`), runs children with `PATH` only, gives the overlay the merged index, adds `/api/stories` and `--stories-check`, runs check.mjs static rules as warnings, defaults to `<scenes>/.stories`, refuses a folder inside the app, and has no Coolify step.
- Relay stories are never in `order`, so they are not `app` (whose card branch is unescaped, index.html:5359-5360) and sort after the git stories by key. Section 3.4 corrected.
- The bench claim corrected: page performance run yes, cloud bench no (bench.mjs:311-315).
- S2: steps of 10, ties by key, `intro` last, `app` = has `order`, the full list of order.json readers, release.mjs:64 fixed.
- S3 split into S3a (index) and S3b (main.js, minis.js). `all.mjs --stories` never rebuilds home.js, the studio or lowpoly.js. Added `ensure-built.mjs` with its callers, the session hook, the Dockerfile order, `CNAME`, the publish.mjs rewrite, the `release --check` and cheap-check rewrite, and "a failed git story stops the deploy".
- S6a (the docs lists, narration.md out of git, the `--table` tool marked new) moved forward with S2. The folder rule goes into AGENTS.md in S1.
- `needs` stays a hand-set floor. The build-stamp idea dropped.
- S5 dropped, and the `FORMAT` rule kept as today. S4, S6b, S7 and S8 marked optional.
- Accepted and named: pasted-set changes are no longer visible in other stories' diffs.

## 10. Not taken from the critiques
- C2 f7 (S4's stamp breaks overlay.mjs:109): moot, because the build no longer stamps `needs`. Kept as a note for S4 only if a stamp comes back.
- C2 f7 (`--watch` buildMap and all.mjs `uses()` need build.json): true, but S4 is optional now. It goes into S4's own brief, not this plan's text.
- C2 f11 (S5 must gate publish per station, four record sites): moot, S5 dropped.
- C1 6a ("chown 1000" for the bind mount): not needed. The folder is only read, and the cache lives in temp.
- C1 "hold the index up to 20 s": replaced by building before listen with an 8 s cap. Holding the response past the page's 1.5 s and 4 s waits (index.html:6410-6416) would not help.
- C2 f13 (guard that the Docker build does not change home.js or the studio): `all.mjs --stories` never runs those builds, so no guard is needed.
