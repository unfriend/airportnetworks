# Testing: when to run what, one row a block, the known red results

<!-- toc (tools/docs/toc.mjs) -->
- 26: When the suites run (1.7 KB)
- 43: Which suite after which change (9.4 KB)
- 86: Listing the tests and the docs' tools (3.9 KB)
- 131: Every own test in one run (`tools/test-own.mjs`) (4.4 KB)
- 176: The smoke test (`tools/smoke.mjs`) (56.9 KB)
  - 223: Smoke blocks (35.2 KB)
  - 305: `--only <words>` and `--block <id>` (1.7 KB)
  - 324: Playwright, SwiftShader and what only a headset shows (0.5 KB)
  - 334: The headset bench: testing on the real Quest from the cloud (v232) (14.6 KB)
- 477: Shared rooms: `relay/test.mjs` and `tools/collab.mjs` (12.1 KB)
- 555: Other tools (38.5 KB)
- 615: `tools/sfx-cues.mjs` and `tools/sfx-render.mjs` (0.8 KB)
- 624: Known red results on this machine (12.5 KB)
- 666: Traps for a test writer (9.3 KB)
- 758: Useful URL hashes and the console (4.8 KB)
<!-- /toc -->

Read on demand; the rules every agent needs are in AGENTS.md. This file says when each suite runs, what each smoke
block and shared-room round protects, how to run one of them and what is red on this machine. It does not retell the
checks: `--list` prints them (below). Why a check exists and what bug it caught is in `docs/history/testing.md` (a
heading per block, the full old retelling).

## When the suites run

There is no unit-test suite. When the suites run (the owner's rule, 7 November 2026: the full suites only before `main` moves): every suite below that a change touches runs before `main` moves, the smoke test always; a push to
`dev` gets only `node --check` on the changed files, the builds' `--check` (`node tools/engine/all.mjs --check` covers every package with a `src/build.mjs`, the ones without an `order` included, and ends with the scan's `--check`), `node tools/packages/scan.mjs --check` (the story packages' index is current and no folder in `packages/` is left out: `docs/agents/packages.md`) and `node tools/release.mjs --check`, and a
red result there is not chased. The table under "Which suite after which change" says what goes into that release run.

Every test page sets `collabAutoAll`, `collabAutoWelcome`, `tutorialHold` and (v237) `runAuto` to `off`,
`collabAskDefault` to `walk` and (v214) `collabMenus` to `full` (the headsets' full menu in a shared room, which the rounds
use) before the page loads, unless its round asks otherwise; keep that when adding a round. (`runAuto` off: a page in
developer mode served by a relay that keeps logs would otherwise record a run by itself and post it there.)

Every test and tool finds a story through `tools/stories.mjs` (v185: its file, sources, build and narrations, moved into
a story package or not) or, in a page, `HOST.list` and `HOST.meta(k)` (`m.pkg ? m.base + 'main.js' : 'stories/<k>.js'`):
smoke's `STORY_KEYS` are `HOST.list`'s stories (the app's own packages included, others' left out), collab's `STORIES`
are checked against `tools/stories.mjs`, so a story that moves stays in every check. `tools/engine/all.mjs --check`
covers the app's packages too.

## Which suite after which change

The same table as `AGENTS.md`, "Testing". Serve the folder first (`python3 -m http.server 8123`); a test takes its URL
as its first argument (`http://127.0.0.1:8123/`), except `relay/test.mjs`, `tools/collab.mjs` and `tools/live.mjs`,
which start their own relay or server (`tools/smoke-all.mjs` too when given no url).

| Touched | Run before `main` moves |
| --- | --- |
| anything | `node tools/smoke.mjs <url>`, or block by block `node tools/smoke-all.mjs <url>` (row K) |
| sound | `node tools/audio.mjs <url>` |
| a story's cues or a sound | `node tools/sfx-cues.mjs <url> <key\|all>`, then `tools/sfx-render.mjs` (report how it sounds as unheard) |
| `HOST.live`, `HOST.swap`, `HOST.load`, `tools/release.mjs`, the relay's `--watch` | `node tools/live.mjs` |
| `tools/engine/late.mjs`, `pack.mjs`, `story.mjs`, `HOST.loadLate` (a story put together when it opens, v276) | the smoke block `engine`, each story's `node packages/<key>/src/build.mjs --check` (`tools/engine/all.mjs --check` runs them all), `node tools/engine/xrsame.mjs <old> . --keys airports` |
| `tools/engine/groups.mjs` (a group, `-name`, the duplicate-name check), `tools/engine/defaults/` (slice P1-3), the part-reach record in `story.mjs` or `all.mjs` | `node tools/engine/test-groups.mjs`, then `node tools/engine/all.mjs --check` (every `main.js` that names a group or takes a default) |
| the shared drawing parts (`MATHS`, `SLICE` in `tools/engine/e1_head.js`; `molCoarse`, `BALLD`, `MOLC`, `LABELD` in `e2_scene.js`; step 10) | `node tools/engine/test-draw.mjs`, then `node tools/engine/all.mjs --check` and `node tools/engine/pack.mjs` (drawlab takes them; `engine.js` holds them); a change of how they draw: drawlab's `node tools/engine/shot.mjs drawlab <set> --no-info` against the commit before, and its A/B plans on the headset, by hand (`bench/plans/drawlab-ab.json`; `MOLC`'s middle level after job `20261207-053757-7fas`: `bench/plans/molc-ab.json`) |
| the globe parts (`@globe-look`, `@globe`, `@globecam`, `@globe-orbit`, `globeXR`, `legendHTML`, the timeline's `globe` kind; 7 December 2026) | `node tools/engine/test-globe.mjs`, then `node tools/engine/all.mjs --check`, `node packages/airports/src/test-globe.mjs`, `node packages/pass/src/test-sets.mjs`; a change to the look: pictures of airports, pass (story time 150 to 200 s) and the exposome (410 to 470 s) against the last commit |
| the panes and state described once (`PANES` and `XDEF`'s parts in `tools/engine/e4_explore.js` and `e6_panels.js`, the `v` rule in `tools/engine/story.mjs`; step 13) | `node tools/engine/test-panes.mjs`, then `node tools/engine/all.mjs --check` and `node tools/engine/pack.mjs` (hello, soil and the template take them; `engine.js` holds them); a moved story or a changed part: `panelsame` for hello and soil against the state before, and their `collab.state()` JSON, panes' HTML and signature at many states against the state before (step 13's builder's way: states set through the story's own functions in two copies); the smoke blocks `soil`, `start page headset` (hello in a room) and `engine` in a copy with the release stamped |
| a build's list of sets or a `use()` (another story's set, step 15), `tools/engine/uses.mjs` | `node tools/engine/test-uses.mjs`, then `node tools/engine/all.mjs --check` (every paster's `main.js` byte for byte; it runs `uses.mjs --check`: no build names another story's file by hand) |
| the search parts (`searchBox`, `attachSuggest` in `e4_explore.js`, `drawKeyboard` in `e6_panels.js`, `xrPickSuggestion` in `e5_xr.js`, a `PANES` search row; step 15) | `node tools/engine/test-panes.mjs`, then `node tools/engine/all.mjs --check` and `node tools/engine/pack.mjs`; a changed part or a moved story: `panelsame --keys endo,nmd,lbi,hello,soil` against the state before (its `KQ` keyboard moments press every key and suggestion), the page's search typed, picked and cleared in both copies (`node tools/engine/pagesearch.mjs <before> <after>`), and the smoke blocks `endo`, `nmd`, `lbi` in a copy with the release stamped |
| the timeline as data (`TL_KINDS`, `tlNorm` ... `tlApply` in `tools/engine/e3_story.js`, `tools/engine/timeline.mjs`, `bake.mjs`, a story's `src/timeline.json`, `arrApply`'s `tlApply` in `e7_app.js`; step 16), the narration as data (`checkNarration`, `narrationWrite`, the part `tlNarration`, `narrate.mjs` and `pace.mjs` writing a timeline's `narration`; airports, 7 December 2026), the studio's timing (`tools/studio/engine/e7i_timing.js`, the lane view's timing mode and its voice lane in `e7h_seqview.js`) | `node tools/engine/test-timeline.mjs`, then `node tools/engine/all.mjs --check` and `node tools/engine/pack.mjs`; a change of how a timeline builds or of the studio's side: `node tools/engine/test-bake.mjs --app <a copy with the release hello and airports need>` (end to end); a story's narration moved into its file: its runtime `NARRATION_SYNC` and `NARRATION_ENDS` compared entry for entry against the base, and `node tools/voice/check.mjs <key>` the same before and after; a moved story: `same` and `panelsame` for it (0 at every paused moment) and its timed parts compared exactly against the base (`TR`, waypoints, cues, labels, panel lines; `docs/agents/stories.md`); the smoke blocks `engine` and `studio sequences`, and the collab round `--arr` for `arrApply` |
| a story moved onto shared parts (a block or a helper taken by `//#use`, slice P1-5) | `node tools/engine/progdiff.mjs <base dir> <key ...>` at 0 lines, each moved story's `build.mjs --sets <file>` the same as the base's, its `needs` at least the part's release (`PART_FLOOR` in `story.mjs`, refused by the build's `--check`), then `node tools/engine/all.mjs --check` and the smoke block `engine` in a copy with the release stamped (`tools/engine/SPEC.md`, "Blocks and helpers as parts") |
| `sw.js` or how files load | `git worktree add /tmp/old <commit> && node tools/update.mjs /tmp/old .` |
| `shared.js`, the relay, a story's hooks or `state()` | `node relay/test.mjs` and `node tools/collab.mjs` (about 50 min, 27 rounds; one round with its flag) |
| `output.js` | `node tools/output/test-page.mjs` |
| a story's maths, data or sets | its `packages/<key>/src/test-*.mjs` (`node tools/test-own.mjs --only packages/<key>/`; every story's and the engine's own tests at once: `node tools/test-own.mjs`, "Every own test in one run"); a changed set: `node tools/engine/shot.mjs <key> <set>` (or the story's own `src/shot.mjs`: dive, flock, pass, tutorial and zoom keep one), then `sweep.mjs` |
| a package or the template | `node tools/packages/check.mjs packages/<key> --load` |
| `tools/packages/check.mjs` or `lint.mjs` (the story rules' warnings) | `node tools/packages/test-check.mjs` (under a second, a case that warns and one that does not for each kind; `node tools/test-own.mjs` runs it too), then `check.mjs` over every package (`for d in packages/*/; do node tools/packages/check.mjs $d; done`, about 30 s) and `node tools/packages/check.mjs --engine` (the engine's parts, under a second): each still `ok`, and a new or vanished `warn` line explained |
| `ik.js`, `bodies.js`'s mannequin | `node tools/studio/test-ik.mjs` |
| the studio's images or converter | `node tools/studio/test-images.mjs`, `tools/studio/convert.mjs <model>` |
| a studio record's fields (`norm` and the files it calls: a field that names an item or a file), `tools/studio/engine/prefab.js` | `node tools/studio/test-prefab.mjs` (after `node tools/studio/build.mjs`) |
| the studio's prefabs (`engine/e6zq_prefab.js`), *Duplicate* | `node tools/smoke-all.mjs --blocks "studio prefabs"`, and the blocks `studio`, `studio groups` and `studio cuts` |
| an example's generator | that folder's `make.mjs --check` |
| the room and depth test page (`room-test/`) | `node tools/room-test.mjs` |
| `packages/spatial/src/sets/model.js`'s lists, cell or `solveLayout()` | `node packages/spatial/src/layout.mjs --check` (headless Chromium; no other check runs it, and `layoutSig()` does not see `solveLayout()`'s own code or constants), then spatial's build and the pass build; `node packages/spatial/src/test-cell.mjs` |
| the shared text parts (`vfont`, `wrapLines`, `textBlock`, `fitText`, `fitTitle`, `vButton`, `labelPaint`'s text, the fonts' late clear; v289) | `node tools/engine/textsame.mjs` and `node tools/engine/fontsame.mjs` ("Other tools", below), then `panelsame` and `xrsame --exact` against the state before |
| the panel-update parts (`panelTick`, `panelHover`, `panelFade`, `panelSend`, `panelPatch`, `sigFoot`, `drawFoot`; v291) | `panelsame` and `xrsame --exact` against the state before for all 25 keys, the studio's two proofs, `fontsame`, the smoke block `home`; with the switch on, `panelsame --sweep --ab engine.hover=1` (no pane may be stale) |
| the shared engine, meant to change nothing | `tools/engine/same.mjs`, `xrsame.mjs`, `panelsame.mjs` (below; not in the release run) |
| a part the studio takes (`grep -n '^//#use' tools/studio/engine/*.js`; 5 December 2026) | also the studio's smoke blocks: `node tools/smoke-all.mjs --blocks "studio"`, then `--blocks "studio examples"` and, for a change meant to change nothing, the two studio proofs against the state before ("Other tools", below); `tools/engine/all.mjs --check` proves the text the same |

After any change to an app file, bump `VERSION` in `sw.js` (AGENTS.md, "Releases and files"). Real-headset behaviour
(controllers, session hand-over between stories, placement, comfort, sound) can only be confirmed on a device: report
it as untested, and how sounds sound as unheard.

## Listing the tests and the docs' tools

The three big tests say what they hold without running (nothing starts: no server, relay or browser):

- `node tools/smoke.mjs --list` - every block (`block <name>`) and step (`step <name>`, indented inside a block),
  read from the file's text as written (`${key}` left unfilled). `--only <words>` takes these names.
- `node tools/smoke.mjs --blocks` - every block's id, one a line: the `runs('...')` and `inGroup('...')` blocks and each
  of the app's stories (the index's order: each `story.json`'s `order`) by its key; `--block <id>` takes them. `--help` - the flags.
- `node tools/smoke-all.mjs --list` - the same ids with each one's timeout; `--help` its flags.
- `node tools/live.mjs --help`, `node tools/update.mjs --help` - their usage (nothing runs).
- `node tools/collab.mjs --list` - every flag with the round it runs and whether that round is in the main run
  (`(main)`) or not; `--list --checks` - every `check(...)` name under the round (function) that holds it, as written,
  and the count; `--help` - the flags, as `--list`. A flag the code reads but `FLAGS` does not name is printed as a
  `note:`.
- `node tools/audio.mjs --list` - every step; `--list --checks` - under each step the `ok   ...` lines it prints when
  its checks pass; `--help` - its usage (exit 0, runs nothing).

The docs' tools (`tools/docs/`, Node, no packages):

- `node tools/docs/toc.mjs [--check] [file.md ...]` - writes a table of contents between `<!-- toc
  (tools/docs/toc.mjs) -->` and `<!-- /toc -->` at the top of each file (after its `#` title): a line per `##` and
  deeper heading with its line number and the section's size in KB (subsections counted in). Default files:
  `docs/agents/shared-rooms.md`, `shell.md`, `studio.md`, `stories.md`, `packages.md`, `testing.md`. The line numbers
  are those of the file with its table. Run it after editing one of them; `--check` exits 1 when a table is missing or
  not current. Headings inside ``` fences are skipped.
- `node tools/docs/kept.mjs <old file | git rev:path> <new file>... [--allow <file>]` - the loss check for a
  restructured doc: the old text cut into headings, bullets, paragraphs and table cells, then sentences (after `.`,
  `!`, `?` or `;`), each normalised (markdown marks, links, HTML comments and the generated tables out, whitespace
  collapsed, a final `.`, `;`, `:` or `,` dropped) and looked for in the new files run together. Every piece found
  nowhere is printed with its old line number; exit 1 if any. `--allow` names a file of pieces that may go (one a
  line, as printed; `#` a comment), so what was dropped on purpose is written down. Example: `node tools/docs/kept.mjs
  HEAD:docs/agents/shell.md docs/agents/shell.md docs/history.md`.
- `node tools/release.mjs` also writes the state line (release, shell, room format, `whatsnew.json`'s date) between
  `<!-- state (tools/release.mjs) -->` and `<!-- /state -->` in `HANDOVER.md` and `docs/setup-and-release.md`;
  `--check` fails while it is not current or a file has lost its markers.
- `node tools/engine/takenby.mjs [--check] [file.md ...]` (7 December 2026) - writes the tables of
  `tools/engine/SPEC.md` that say who takes a group, a part, a default or another story's file, between `<!-- takenby:
  <kind> [args] (tools/engine/takenby.mjs) -->` and `<!-- /takenby -->`, from the builds' own sources (each story's and
  template's engine files as its build reads them, every build's `--uses`); `--check` exits 1 when one is out of date
  or a marker is wrong, naming the line. `node tools/engine/all.mjs --check` runs it (about two seconds), so a change to
  who takes what (a group, a default, a story's `//#use` lines, a build's `use()`) fails the cheap checks until it is run
  and `SPEC.md` committed with the change; a plain `node tools/engine/all.mjs` (with or without files) writes the tables
  after the builds. The kinds and the words: `tools/engine/SPEC.md`, "Who takes what, written
  from the builds".

## Every own test in one run (`tools/test-own.mjs`)

`node tools/test-own.mjs` (7 December 2026) runs every story's and tool's own cheap tests, each under its own timeout:
a line each as it ends (`ok` or `FAIL` or `TIME`, its seconds, its last line, and for a failure its first error lines),
then one table (test, result, seconds, last line) and the failures again; exit 1 when any failed or timed out. Flags:
`--no-browser` (no Playwright: test-draw's, nets' `test.mjs` and `test-convert.mjs`'s browser parts skipped by their own
`--no-browser`, test-bake and spatial's `layout.mjs --check` left out, said in the table), `--only a,b` (tests whose
path holds a word: `--only packages/hello/`), `-j k` (k at a time, default 1), `--timeout s` (in place of each test's
own: 300 s, 590 for the long ones), `--logs <dir>` (each test's whole output there), `--app <dir>` (test-bake's app:
this checkout by default; hello needs release 312), `--list` (what runs and what is left out, and why; nothing runs),
`--help`.

- What runs, found afresh each time (a new `test-*.mjs` in these folders is in without a word): `packages/<key>/src/test-*.mjs`
  and `packages/<key>/src/data/test-*.mjs` (ppicell's five), `tools/engine/test-*.mjs`, `tools/studio/test-*.mjs`,
  `tools/packages/test-*.mjs` (`test-check.mjs`, the story rules' warnings, since 8 December 2026), and by name
  `relay/test-r2.mjs`, `tools/nets/test.mjs`, `tools/nets/test-convert.mjs`, `tools/nets/memes/test.mjs` (it passes as
  *skipped* without its sample folder) and `node packages/spatial/src/layout.mjs --check`. Known by name
  (`KNOWN` in the file): test-bake given `--app` (a relay of its own for its minute, on a free port), the browser parts,
  the longer timeouts, and pass's `test-sets.mjs`, which reads the cut-out originals a plain build of pass writes into
  `packages/pass/src/gen/` (git-ignored): when they are missing the runner builds pass first, only after the build's
  `--check` passes, so no committed file changes, and says so in a line; the two within the test's own timeout (a build
  past it is stopped and the test reads `TIME`, since 8 December 2026); a run may leave that folder behind.
- Temporary files and processes: not every test removes its own temporary files (`tools/nets/test-convert.mjs` keeps
  its dataset and sets; a test cut off leaves its folder), so each test runs with a folder of its own as `TMPDIR`, `TMP`
  and `TEMP`: with `--logs` under `<logs>/tmp/<test>`, all kept; else in one folder of the system's for the run, where a
  passed test's folder is removed and a failed one's kept and named in its line. Each test runs in a process group of
  its own (not on Windows): a timeout, or Ctrl-C of the run, stops the test and what it started (test-bake's relay)
  together, and a process a test leaves running after it ends is named and stopped (*it left a process of its own
  running*). A process that puts itself in a group of its own is out of reach (Playwright's browser does, and Playwright
  closes it when its test is stopped).
- Left out, and why (`--list` prints it): `relay/test.mjs`, `tools/collab.mjs`, `tools/smoke.mjs` and `smoke-all.mjs`,
  `tools/audio.mjs`, `live.mjs`, `update.mjs`, `tools/room-test.mjs`, `tools/output/test-page.mjs`, `tools/notes/test.mjs`
  and the bench's tests (relays or pages of their own, minutes to hours: the table above says when each runs);
  `tools/voice/check.mjs`, `tools/logbook/check.mjs` and `tools/packages/check.mjs --load` (each needs an argument this
  run cannot give); the builds' `--check` (`node tools/engine/all.mjs --check`, the cheap checks of a push to `dev`, run
  by themselves).
- Its first run (7 December 2026, `dev` at networks-v320, `-j 2`): 35 tests, about 230 s of test time (two and a half
  minutes with `-j 2`; the nets' browser tests 61 and 84 s, everything else under 15 s); 33 passed. pass's `test-sets.mjs`
  failed for want of `src/gen/` (*ENOENT ... gen/airports.js*), which the runner now builds first (it then passes; the
  second run: 34 passed, 210 s); spatial's `test-cell.mjs` failed one check, *e7_app.js defines its own sfxPos (not the
  shared one by //#use)*: its pattern took `//#use @audio -sfxPos`, the drop, for taking the part. The story does define
  its own; the test now reads a `//#use` line word by word (a `-name` is a drop) and checks that `main.js` holds the
  story's `sfxPos` as its only one (the fix round, the same day; its run with `-j 2`: 35 of 35 passed, 211 s of test
  time, no temporary file left).

## The smoke test (`tools/smoke.mjs`)

`node tools/smoke.mjs <url>` is the one test every change runs before `main` moves. It needs Playwright with
Chromium and a plain file server for the folder (not the relay's `--static`, which serves no `tools/`). Since v218: a
step that throws fails with its message and the run goes on; `--only` that matches no block or step fails (since the
audit's row K it also prints the block ids); `--list` prints every block and step name and exits; what this machine lacks
(`ffmpeg` for the studio's screens, a shell without `HOST.collab.trkIn`) fails unless `--skip-missing` is given.
`SHOTS=<dir>` saves pictures in the blocks that take them; `SMOKE_SHOW=1` prints a failure's text under its line. The
whole run fails on any console error (a 404 for a missing narration MP3 is expected).

**The whole run by block** (row K, 27 November 2026): one process takes about 1.5 h. `node tools/smoke-all.mjs [url]`
runs every block as `node tools/smoke.mjs <url> --block <id>`, `-j 2` at a time (the default; more on a machine with few
cores brings timing failures) against one server (its own on a free port, `tools/lib/serve.mjs`, unless a url is given),
each under its own timeout (900 s, a few long blocks more: `LONG` in the file), and prints one table (block, ok, FAILED or
TIMEOUT, seconds, steps); each block's output in `--logs <dir>` with `results.json`. `--shard i/n` takes every n-th block
(for several sessions), `--blocks a,b` some, `--from <id>` the rest of a run. `--timeout <s>` sets the default time-out (900); `--skip-missing` is passed on to each block. A block past its time is stopped with SIGTERM (Playwright then normally closes its browser) and SIGKILL 15 s later, which reaches only the node process: after a TIMEOUT, look for stray chrome/chromium processes before trusting later blocks' timings; stopping them is the person's step (no `kill` by an agent). A block that failed is run again alone
(`--block <id>`) before it is called real.

**The pretend headsets' seats** (the owner, 27 November 2026, after a headset fault the tests could not see: "put the
test headsets about 180 cm in each direction around origin so that we catch things like this in future runs"): every
browser context is one pretend headset at its own seat, `XR_SEATS` in `tools/smoke.mjs` ((1.8, 1.8) turned 37 degrees,
(-1.8, 1.8) -128, (1.8, -1.8) 143, (-1.8, -1.8) -52, in turn), its head 1.6 m up. `XR_SEAT` puts `window.__xrSeat` in
the page before anything else: the one place a fake's head, eyes and controllers come from (`m(mat, lift)`, `p`, `q`,
`pose`; the controllers in the head's frame, so they move with it). `FPS_FAKE`, `OCCL_FAKE`, `PHONE_FAKE`, `CTRL_FAKE`
and the pages' own pretend sessions take it; `tools/perf.mjs` reads `FPS_FAKE` and `OCCL_FAKE` without a seat (the
origin, as before). `browser.newContext({ xrSeat: 'origin' })` gives one check the origin (say why where it asks);
`SMOKE_SEAT=origin` puts every headset back there, to tell a red the seat brings out from one it does not. The
`trackers` block keeps its own pretend room (a head already off the origin and turned).

What the main run (no `--only`) holds besides the blocks: every story and the studio loaded, scrubbed, played as a
slideshow and explored, the panes' numbers checked against the data where a story looks them up; the load steps (no
task longer than `LOAD_LIMIT`, 4 s: SwiftShader compiles one shader at a time); the loading scene in VR and AR; anchored
placement; the headset's settings; the sound-effect cues; focus mode and the top bar on phones and tablets; (after
v226, 27 November 2026) every story's draw hooks (`onBeforeRender`) given a headset's eye camera and leaving it where
it is (an eye camera of the test's own, not locked: it checks the story, whatever the shell's lock).

`eye lock` (v228, own page, about 30 s): the shell's lock on a headset's eyes (`docs/agents/shell.md`, "The headset's
eyes are the shell's"). Under the occlusion block's pretend headset (`OCCL_FAKE`, two views) three.js r128's own
`WebXRManager` poses the cameras; three probes in the story's scene, drawn for each eye, note each eye's
`matrixWorld` and `matrixWorldInverse`, call `getWorldDirection`, `getWorldPosition`, `getWorldQuaternion`,
`getWorldScale`, `lookAt`, `position.set`, `updateMatrix`, `updateMatrixWorld` and `updateWorldMatrix` on it, and
compare, and the scene's own hook does the same to the `ArrayCamera`; `getWorldDirection` must also give the direction
three.js's pose has, and `HOST.xrEyes` must hold three cameras. In VR (airports), after `HOST.go('proteins')` in the same
session (`xrAdopt`) and in AR after that session ended. A last step leaves `xr.enabled` off and a render target set
and expects both put back after one frame (`settle`). With the lock taken out every check fails (the eyes and the
`ArrayCamera` moved, the direction wrong; `HOST.xrEyes` empty), and with `settle` taken out the last step fails.

### Smoke blocks

One row a block. Run one with `--block '<id>'` (exactly that block; `--only` below matches by prefix). Times are what a
block took on a quiet machine; "own page" means it opens a page (or two) of its own. Besides these rows, `--blocks`
names the groups of the main page's steps: `start page` (the landing page, no story fetched), each story by its key
(load, scrub, slideshow, cues, explore, draw hooks, its own steps, its load in steps and its anchored placement),
`switch while loading`, `parked` (the design room), `repeat` (Repeat one and Repeat all), `headset settings` (its own
page: labels, cards, free moving, subtitles, panels, the frame-rate read-out, the keypad), `focus mode` (with phones,
tablets, iPhone) and `old links`.

| Block (`--only ...`) | Page and time | What it protects; traps |
| --- | --- | --- |
| `start page` | a few seconds | the start page asks for no story's `main.js` and no narration; the worker's install has cached every listed `main.js` and miniature |
| `start page headset` | own page, about 30 s | Enter VR from the start page with a pretend Quest (v267, rewritten v268 for the shell's own Stories screen, `HOST.home`; the pretend controller is aimed at a card through `window.__aim(k, idx)`, a head-frame pose that three.js puts into the group's matrix, and it never calls `HOST.home.ray`): (a) the home opens bare (`!HOST.curKey`, no `cur`, `#stories`, `loading.built()` false), its cards (menu cards + 1) all drawn within 40 frames and at most two first draws a frame, the rig at the seat's head, the controllers known (3 listeners, 1 controller pair), `HOST.stage()` the home's scene with the menu's overlay hung there, and a trigger at nothing reaching `HOST.collab.press` and starting nothing; (b2) down on one card, up on another: nothing starts; (b) down and up on the first card starts airports in the same session with the rig within 1e-6 of the home's, `XR.globeOff` finite, the sources the same objects, and the home off with 0 listeners and 0 cards; (c) the session ended on the home gives the start page (`isStart`, home off, 0 listeners; `SHOTS`: `start-page-fresh`, `start-page-after-home`); (h) a card pressed, the session ended while its story loads and that load failing; (g2) a card whose `main.js` is aborted keeps the session and the header names the story; (d) `home.js` aborted: the first story opens, playing, with no Stories button; (d2) `home.js` answering `HOST.home = { ok: true, api: 0 }` (an old or foreign file): the same; (k) a usable `home.js` stand-in (api 1) whose `enterBare` sets mode `'bare'` and then returns false, then throws: the session ends, *Could not start VR: ...* is said, the end's `HOST.bare.leave` calls its `exit()` once, the start page; (e) `home.js` aborted: no story's `main.js` other than the first story's is requested on Enter VR (v292; before, with the landing aborted too); (f) `home.js` and every `main.js` aborted: *headset view ended*; (j) `home.js` aborted and the session ended while the first story loads (`HOST.bare.ends()`); (i) (rewritten v292, the landing package is gone) `#landing` is a key the app does not know: after `HOST.start('landing')` the start page stays, no story, not busy, the home off, no `[data-story=landing]` card in developer mode, `HOST.packages.get('landing')` null, and `HOST.live.question` empty (nothing is asked for). Runs alone, not with the main page. v270: (b) the first card hosts the screen (mode `hosted`, the cards on `GL.rig`, 2 listeners, cards = menu + 1); (d) home.js missing and (d2) api 0 or a stub of api 1: the first story plays with no Stories button and `putPlace` leaves `XR.stories` false; (j) with no usable home a session that ends while the first story loads gives the start page again (`HOST.bare.took`); (l) (v293, R1) a story key the app does not know, started by `HOST.start` and by the address while a headset session shows the bare home: the session and the home stay, no story, nothing loading (a bench job's room steps stand on that home); (m) (v294, R2) with `HOST.collab.joined` faked, Enter VR opens the bare home (no story, nothing loaded, 3 listeners, one pair, `HOST.stage()` the home's scene, the rig at the seat's head; a home that does not open is said, not thrown) and `HOST.go('hello')`, as the room's `goTo` asks, runs hello in the same session at the home's place, the home *hosted*; (m2) the session ended there gives the start page, still joined; (n) with the session request held back, `HOST.go('hello')` runs meanwhile, and once the request goes on hello runs again (`HOST.rerun`) and takes the session over (the same session, `XR.on`, its rig at the seat's head), never *the Stories screen did not open* (fails with the guard in `HOST.bare.enter` off) |
| `home` | own page, about 95 s, five steps | the shell's own Stories screen from the bare home (v268). Step 1: the menu and its five tabs open there, the Settings tab's Recenter row calls `HOST.home.recenter`, with `HOST.stage` stubbed to null the overlay leaves the scene and `panelOpen(true)` opens nothing (shared.js's `menuOpen` guard), the welcome shows, the log has no `frame failed` or `home ray failed`, probes meddling with the eye cameras in the home's scene move nothing (the eye lock), a stubbed `HOST.anchor.frame` is followed within 1e-6 and `create()` takes `HOST.home.xrPose()`, a pretend hand connected to group 1 only (`inputSources` empty, a test stand-in for `HOST.bench` `pre`) hovers card 2 and draws one ray, `disconnected` clears it, and the Update question (`HOST.live.state().ask` set, then `xrTick`) hangs in the home's scene with the home's camera; (v294, R2; until v293 `enterBare` refused a joined room) with `HOST.collab.joined` faked and `HOST.room.inRoom` and `away` stubbed true, `enterBare` opens the home (mode `bare`, 3 listeners, one pair, no story) with no card shown, `HOST.room.cards` stubbed true shows them and false hides them again, the stubs put back (the room left) show them again, and `exit()` gives mode `off`, 0 listeners. Step 2: a stubbed saved place reaches the story as `XR.globeOff` (0.1, 0, 0); a select on group 0 with a story up leaves the home alone; `toBare` from airports gives `!curKey`, no `cur`, the rig at the story's place and the story's sources, 1 controller pair and 3 listeners; each of the home's 17 card canvases has the same pixel hash as the landing's `XR.land[k]` in the same session (proves the stand-ins); a third entry from the landing keeps 1 pair; `HOST.live.reload('asked')` keeps `{ key: '', home: 1, xr }` and the reloaded start page offers *Enter VR to continue*, which opens the home again. v270 (slice 2) changed step 2 and added a third, *hosted*: there is no landing to compare with, so the start page's cards are compared by hash with the cards in a story (the header and that story's own card left out; the same objects, on the rig, Back on the header, the story's own card differing: Resume); the hosted step opens #airports with a pretend session, presses the real Stories button, runs `LAND_CHECK` (through `HOST.home.parts().land`) and `STORY_NO_CARDS` (no story builds its own cards or keeps its panel or world visible behind the screen), presses a card through the story's own ray (selectstart, a frame, selectend: the story switches exactly once and the same card objects move to the new rig), aims and triggers Back, checks the header stands in front of the head (0.5 to 2.5 m, within 0.6 rad of its forward, facing it), switches `HOST.menu` between the main and Experiments sets and sees the cards rebuilt from `HOST.menu.cards()`, hides them away from a room stub and shows them at a circle, and at the session's end finds mode `off`, 0 cards, 0 listeners. v271 added a fourth, *warm*: #airports with a pretend session the story began (no card ever drawn), its rays pointed away, the Stories screen never opened: within 1,500 frames every card is drawn and on the graphics chip (`state().warm.done` = `of`, every `cards()` hash set), at most one step (draw or upload) a frame and at least 6 frames between two, no card shown and `shown` never true; then 300 frames with no step; `HOST.menu.open('experiments')` with a pretend `HOST.room` away from every station (the story's `XR.inRoom` set false before its answers go back, or leaving the room would open its Stories screen) warms nothing in 150 frames and the rebuilt cards are warm again once back; `HOST.menu.open('main')` with the first controller's trigger held (`why` `hands`) warms nothing in 150 frames; (v272) `HOST.home.warmHold` reads 5000, and set to 200 ms with the same hold still on (older than that) the cards warm and `why` is `hands` at most once; released for 30 frames and pressed again at the default limit, nothing warms in 100 frames (`why` `hands`: a new hold's clock starts afresh); `HOST.menu.open('experiments')` with a `squeezestart` on controller group 1 (the event path, as a pinch) warms nothing in 100 frames and does once the limit is 200 ms; `HOST.menu.open('main')` with the story's `GL.jobPend` set (`why` `build`) warms nothing in 150 frames, and all are warm again after, none `bad`; then the real Stories button shows every card within 2 frames and draws none again (no card counted shown while warming unless its opacity is over 0: v273's unseen draw); a second page with `HOST.home.warm = false` draws nothing in 400 frames and its opening draws every card. Step *open frame* (v273, about 40 s; fails on v272): in a session in airports every card is drawn once by the renderer before the first opening (`warm.used` reaches `of` within 30 s, at most one card shown at a time and never at an opacity over 0, all put back); the real Stories button shows all within 2 frames and sends or draws no card; the address, the title and `history` stay untouched by the opening and by Back (`HOST.onStories` true then false, `HOST.urlLater` true then false); a ray on a card and away sends its outline's bands (`P.patched` up by 4 each, no texture version change), the light changing no pixel outside them and unlit the canvas exactly as before; `HOST.setUrl(true)` in the session leaves the address, a stand-in room address (`HOST.collab.hash` stubbed to `#s=OPNFRM`) is written at once going in and out, unchanged by an opening in it, and the session's end writes `#stories` and the set's title |
| `headset` (also `focus mode`, `phones`, `tablets`, `iPhone`) | mixed pages | the headset settings, focus mode, phone and tablet bars. The mixed block runs only without `--only`; the other four words run alone |
| `engine` | own page, about 10 s, one step | the engine in the shell (v276; `docs/agents/shell.md`, "Stories put together when they open"): the first story the index lists without `engine` (lbi from the second batch until slice S1; since lbi took the form, none is left: the start page, its wait on `typeof HOST`, since `self.HOST` is never set by the page's `const HOST` and timed out at 60 s the first time it was needed) opened first never loads or fetches `engine.js` (v283's idle load on the start page is out again since v284, so the start page fetches none); airports loads it, and the program the page ran (the loader's Blob, caught at `URL.createObjectURL`) has the fingerprint of the whole program `packages/airports/src/build.mjs --full -` writes in Node; so has `HOST.engine.assemble` of the fetched `main.js`; the own text's fingerprint is the index's and `HOST.fp`'s; the `sourceURL` line names the story's address; the Blob URL is revoked; with the index entry's `engine` set to 2 (the engine's `api` 1) the start says *The Airports story needs a newer version of the app*, `busy` is false, and airports opens again once it is 1; (the v276 review) with `HOST.live.behind` made true, a fresh load of the text already run gives false and one of another text the same sentence; in a second page whose `engine.js` is a 404 the start says *Could not load the airports story* (`HOST.mods.failed('engine')`), and airports opens at once once the file comes back. (The first and second batches) every other story whose index entry has `engine` (every built story but airports, taken from the index, not listed by hand) is fetched as the page fetches it and put together by the page's `HOST.engine.assemble`: its fingerprint is that of its build's `--full -` in Node, its own text's the index's, and its text has `//#from` lines; not opened (that is `check.mjs --load`'s). (7 December 2026) The globe's land, `globe-land.js`: the start page neither loads nor fetches it; airports fetches it once and its parts are joined to `HOST.engine.parts`; for every story `HOST.mods.away(its main.js)` is what Node's `awayFor` (`tools/engine/pack.mjs`) gives, and pass and the exposome are among those that take it; in a third page whose `globe-land.js` is a 404 the tutorial opens and fetches it not, airports then says *Could not load the airports story* (`HOST.mods.failed('globeLand')`), and opens at once once the file comes back |
| `stated` | own page, about 15 s, one step | what a story states and hears instead of replacing a part (v277; `docs/agents/shell.md`, "What a story states and what it hears"): at a seat off the origin, airports, proteins and spatial each in explore mode with a path chosen on the page (AMS to SYD, TP53 to BRCA1, EGF to SRF), driven in one call in a pretend session (the drive of the parked branch layer-airports, 0beba5a2): two listeners kept (`XR.ons`: enter 1, end 1); at the session's start the tubes' scale 1.4 (the path's tube rebuilt) and, airports and spatial, the Paths tab's ends the page's (proteins takes none); the right stick in stops at 1.9 and out at 6; the footer's Zoom from 3 (+), 2.5 (-), 2.2 (+) and 5.5 (-) gives 3 / 1.3, 2.5 * 1.3, 1.9 and 6 (the distance from the middle times the button's factor, within the limits); a view at 1.2 placed as at 1.9 (`XR.hitR`); the same sideways drag turns more than twice as far at latitude 70 as at 0; after `xrEnded` the scale is 1. Then the example story (states nothing): `xrMinD` is the scenes' own rule (0.9), `xrZoom` stops at it and at 40, `XR.ons` unset, `XR_NEAREST` and `XR_FARTHEST` undeclared. No page error, no console error but the narration's 404 |
| `free head` | own page, about 50 s, one step | a close view fitted to where the scene was placed and a head that changes nothing (v282; the owner, 4 December 2026; `docs/agents/stories.md`, "A free head"): endo, nmd, the exposome, dive, zoom and cdk5 each in explore mode in a pretend session placed at a seat off the origin, at its scene's closest view: (a) at the seat the scale is below nine tenths of what the view alone asks (the engine's `XR.baseR (3.6 / d)^0.85`): the fit is there (fails on v280 and v281); cdk5, which has no limit near the head since v287 (the owner, 5 December 2026), is exactly what its view asks (`XR_UNIT (d0 / d)^0.6`, within 1e-9; fails on v286, where its cap held it); (b) the head 0.3, 0.8 and 1.5 m towards the view's target and past it, 40 frames each a quarter second apart, leaves `GL.world`'s scale and place as at the seat within 1e-5 (fails on v279 for all but cdk5, whose cap never read the head); (c) `XR.size` 2 doubles the scale (fails on v279) |
| `packages order` | seconds | the index's order is each `story.json`'s `order` (by it, ties by key, the introduction last), and both Stories screens follow it (main set, Experiments set, link cards, tutorial last) |
| `take all` | own page, 1-2 min, about 100 MB | *Take all stories* fills the packages' cache; a story never opened answers offline |
| `away idle` | own page, 1-2 min | the away lines (`xrIdle`) in every story and page; what the airports, qubits and flock do at a station and away; since v270 the cards are read through `HOST.home.cards()` and `parts().land` (mode `hosted`), and the studio has its own expected lines 4, 6 and 8 (`OWN.studio`: `walkTop`, `LOOKS.unhide`, `pT`), the block having been red on them before |
| `uploads` | own page, 1-2 min | a paused story sends no buffer to the graphics card; the robots' floor goes as trail boxes |
| `stick moving` | own page, 1-2 min, 12 steps | moving with the sticks, smooth turning, the menu on a stick click, an anchor not moving with you; and since v270 the sticks while a grip carries (airports and flock, by numbers with the hands at the seat, never the origin: spin at two elevations with the pole check, tilt, size by 2^(1/3) a step and its clamps at 4 and 0.25, push by e^0.75, the trigger swap, `trigFree`, the other controller's explore stick untouched, a ship's claim reading nothing, no allocation inside `carry`, Free moving off as a pure yaw kept after release and no jump when switched mid-carry, the panel's push and spin and never a size, the flock's scene never carried; the dive's carry outside Around you; moving with the sticks on: only the carrying controller steers) and the hint fit: seven stories' `xrHint` at most 2 lines at 22 px, the pass story's `xr.hint*` in both languages at most 3 lines at 21 px, `gripHint`'s words in shared.js. Its last step reads every story's program as the shell puts it together (v283: `HOST.engine.assemble` of a main.js in the form), and a made-up program without the `xrWalking` line must be named |
| `spaceship` | own page, a few minutes | launch, steering, boost, shield and health, drones, pickups, relay time. Timing-sensitive: its steps wait past the first second (test fix at 8c59e50) |
| `goggles` | own page, 640 x 400, about 1 min | the studio's VR goggles: taken by the grip, on at the face, nothing written; `flight.js` loaded |
| `occlusion` | own page | real-world occlusion with a pretend AR depth layer: hidden where nearer, both eyes, smooth edges, sleep and wake, watchdog, context loss. Depth is never paused |
| `eye lock` | own page | (v228) the shell's lock on a headset's eye cameras: a draw hook calling `getWorldDirection` ... `updateWorldMatrix` on them leaves them where three.js put them (VR, after a change of story, AR), and a frame left drawing elsewhere is put back (see the paragraph above the table) |
| `frame rate` | own page, about 5 min | `FPS_FAKE` pretend Quest: refresh-rate ladder, foveation, the read-out and double B. Do not rename `FPS_FAKE` (perf reads it) |
| `auto quality` | own page; run on a quiet machine | automatic quality's steps (rate, foveation, viewport scale), `#aq=off` |
| `sharp text` | own page | the panels and the menu as WebXR quad layers on a pretend Quest (`SHARP_FAKE`) |
| `perf run` | three own pages, 640 x 400, about 4 min | the performance run (`perfrun.js`) much shortened: on a page three stories (proteins refused by a stubbed `HOST.load`), one chapter, a second or two a segment, the test example `tiny`; the result's shape, the failure passed over, automatic quality pinned off and put back, a reload in the middle picked up (flock recorded as cut by it); then in a pretend Quest (`FPS_FAKE`) the run in the session (its read-out, its results card's regions) and the hands-on part (one step done, one skipped, the AR step passed over in VR); v230: developer mode's two cards on the Experiments set (`perfrun-card`, `handson-card`; a third page): absent with it off, after the Tracker guide and before the card back with it on, their pictures, their lengths from `HOST.perfRun.minutes()`, `HOST.listRev` moving on as it is switched, a page press opening the start card (nothing started), `HOST.stories()` unchanged, and in a pretend Quest the arch's cards added and gone as it is switched, the card's region pressed starting the run-through at once. Like the rest of the block, the cards' lengths need `perfrun.js` to match `MODS_FP` (a released checkout, or a scratch copy stamped by `tools/release.mjs`). `notes.js` stays unloaded until `tools/release.mjs` stamps its fingerprint, so the run log's part is checked by hand (`docs/agents/shell.md`, "The performance run") |
| `takes` | a browser of its own (Chromium's fake microphone), its own relay with `--scenes` and ffmpeg, 640 x 400, under a minute | (v304) takes (`takes.js`): in hello in a pretend headset off the origin whose frames follow the page's clock, a take recorded with the voice (a real `MediaRecorder` file made an MP3 by the relay's ffmpeg), the live mirror 1.5 m ahead while recording (its left hand your right one reflected, out of the scene and panel) and gone after, a pause written as a second pair (a dozen pairs at most, in take time's order), kept into a new copy (the files on disk); played from 1.5 m away: the figure within 2 cm of the recorded head, its drawn visor (`visor(n)`, from the solved bones) within 0.12 m of it, the voice within 0.15 s of the take's clock (`vox[].off`), the listener at the viewer's head while it plays (its position within 1 cm of the session frame's head), the narration quiet for a take recorded with it off, paused with the story, planted again at a seek, nothing drawn or heard in explore mode; `tools/takes/make.mjs --copy`'s two takes read and drawn where their poses say, the one with a voice recorded with the narration on (the narration stays), a take switched off and on, *Delete* at its second press (the list on disk), a take's poses parsed on the main thread (`parseTest(blob, true)`, as where no worker starts) giving what the worker gives; recordings stopped by a seek, by explore mode, by the rig moved 0.3 m (`moved`) and by the pretend session's `visibilityState` hidden (`hidden`), one kept on through a nudge of 2 cm and a degree, one begun without the voice after 5 s when `getUserMedia` never answers; five takes given at once (`inject` with `count`) of which four play and are drawn; after the session's end the listener back at the origin. Not covered: the 30-a-copy and 10-minute limits, a take from an older version of the story, a worker that never answers (its 10 s), the document hidden, two headsets keeping at once, the voice's audio content against its pairs (only the element's clock is compared), and the menu's rows as drawn. Needs ffmpeg and ffprobe on the `PATH`. Traps: the story clock in `FPS_FAKE` runs faster than real time unless `F.time` follows `performance.now()` (the block's `__rt`); the take's `vox[].at` is the last tick's, up to 100 ms old: compare `off`; developer mode's What is new opens the menu (which stops a take) unless `HOST.dev.seen` is stubbed; a take stopped by anything but the menu opens the menu, which keeps the next take armed until it is closed (`panelOpen(false)` and `menu(false)`); the pairs may be more than two where the page's clocks part by over 0.15 s |
| `developer mode` | own page, a few minutes | the version card, What is new, Got it/Later, the release step. Its two *Older and Newer* steps need v142 to be served |
| `update the room` | own page in a room on this device, 1-2 min | the Shared dialog's Reload this device, armed by a first press; the order reaches the other tabs |
| `phone ar` | two own pages, 1-2 min | a pretend Android phone's AR through `dom-overlay`, the round button, screen taps as Chrome makes them |
| `controllers after standby` | own page, 1-2 min | `HOST.inputsGuard`: controllers back after a standby, before the story's frame |
| `trackers` | own page in a room on this device, 1-2 min | Vive trackers through `HOST.collab.trkIn`: smoothing, extrapolation, bad rows, the pose kept when not seen |
| `bodies` | own page, a room on this device | people's bodies with a pretend Quest (`FPS_FAKE`) in a room on this device; what a body costs a frame; (v299) bodies out of view neither solved nor drawn: behind and 3 m to the side not, ahead and one beside the view whose hand reaches into it drawn |
| `talk` | five own contexts, 1-2 min | Talk's functions, off by default; counts `getUserMedia` and `AudioContext` calls; (v299) the sound zone with the context suspended: no param keeps more than one automation event over 600 calls (`PARAM_EVENTS`, events counted as Chromium keeps them), a call no dearer after 6,000; in the pretend headset, the clock held 700 ms: Talk's voice and listener, a spatial drone and the effects' listener keep one each |
| `studio` | `#studio&scenes=tools/studio/test/scenes&scene=test&edit`, no relay | the studio's main block and its numbered pages: files and sizes, clips, cards, the layout, items and their features |
| `studio textures` | `&scene=textures` | the texture ladder (TIFF, PSD, DDS read in the page), refused pictures, the cards' lines |
| `studio follow` | `&scene=rig` | a sound following a bone of a skinned dancer, every frame and clip frame |
| `studio cuts` | `&scene=cuts` | cut-outs proved by pixels (one file, two objects) |
| `studio groups` | `&scene=rig` | Make a group: pick mode, one Undo step each |
| `studio faces` | `&scene=rig` | *As in the file*, *Inside out*, *Both sides*, by pixels |
| `studio tint` | `&scene=rig` | a tint and brightness by pixels, kept through a save |
| `studio colour` | about 1 min | the colour picker on a page and on the headset's card; one Undo step a drag |
| `studio viewer` | `&scene=test` | the model viewer's Look and Preview over the window; Fewer triangles' Look closer |
| `studio ktx2` | about 1 min, KTX2 default (`studioTex: null`) | KTX2 textures written, loaded and drawn against their pictures. Every other page starts with *JPEG/PNG, up to 2k* |
| `studio shapes` | `&scene=test` | the Add pane's shapes and empty |
| `studio behaviours` | `&scene=test`, held clock | look, follow, keep away: the formulas at set moments |
| `studio motions` | two own pages | each motion kind's pose at two moments against its formula |
| `studio paths` | `&scene=test` | recording by a pretend grip, thinning to keys, replay |
| `studio walks` | `&scene=walks&edit`, about 1 min | walk in place, idle, walk forward, `norm`'s rules for `anim: 'move'` |
| `studio recorder` | own relay, fake microphone, about 2 min | a ten-minute page recording and uploads read back from disk |
| `studio texture swaps` | about 2 min | switching a texture by meshes and names |
| `studio cube starts` | about 3 min | trigger cubes starting clips and what they start |
| `studio cube switches` | about 2 min | cubes holding cubes, switches, held clocks (`behNow`, `trgClock`) |
| `studio sequences` | about 2 min | the record's rules and every event kind. See the known red step below |
| `studio press` | a few minutes | `pr.<id>` presses, `who: 'own'`, hover sends |
| `studio network` | own page, 640 x 400, about 1 min, held clock (`behNow`, `trgClock`), pretend people in `BEH.fake`, this page the referee | networks (Small World, v259; `studio.md`, "Networks"): the record's checks and limits, two a scene, `readLayout`'s tidying, the layout round trip; people through the arch as nodes, the bench's opt-out, one never through the arch none, `fill` showing and hiding stand-ins; a thread after `hold` and not before, not beyond `near`; islands, the hub, the drawing's counts; a game by the stone played through every 100 ms (a press during it ignored, the weave counting from its start, the spark's reach, a shortcut refused 2 hops away and taken 3 away, one each, the far marks, the board's words at every step, the events in order); the outcome's fields, `apply(state())`, nothing in `layout.json`, the draft or Undo; Forget; a known web as the room's outcome on a device that is not the referee (writes nothing; ONE WORLD, the room's best). The scene's parts are put in by the block (`readLayout` of its own layout), not in the generated test scene |
| `studio streams`, `studio loops`, `studio trails` | 1-2 min each | stream entries, loops on the beat, trails |
| `studio sends` | a couple of minutes, its own page at `&scene=test&edit` with the studio's clocks held by the test | the send entries' rules (a cube's, a press's, a sequence's: `on`, note and cc, a hold on leaving, a bad address, at most 8), the state and `layout.json` carrying them, the cards on both twins (`tools/studio/SPEC.md`, "Sends to the output page (MIDI and OSC)"; `docs/history/testing.md`, "smoke: studio sends") |
| `studio edit speed` | about 1 min | edit mode costs nothing when idle (hover, selection) |
| `studio everyone` | two own pages, about 1 min | each-person cubes with another person's head |
| `studio walls` | about 1 min | shapes on pretend walls |
| `studio shows` | under 1 min | shown in AR only, VR only, or on a page |
| `studio screens` | a few minutes; needs `ffmpeg` | screens and audio players from WebM clips (Chromium has no H.264 or AAC); skipped with `--skip-missing` |
| `studio paint` | a few minutes | the four brushes, a real pointer drag, Eraser, the 4,000-point limit |
| `studio links` | about 40 s | link cards and `HOST.link` (v297): the address rule's two copies alike and one list's verdicts, refusals (an address, the bench, the performance run), a page's click opening the stories' site (answered by the test), a visitor pressing it with no editing offered, a card added, moved, sized, turned, saved and read back, locked, duplicated; both faces read the right way round, the limit of 20, a typed draft let go by Undo; a pretend headset off the origin pressing twice (the asking waited for its 8 s, a trigger held past its end opening nothing), the session ended with no step-down (also one younger than 1.5 s), the place kept (also across a reload) and Enter AR to continue, another story letting the keep go, the hello story paused by a link and playing on after Enter AR to continue, `linkend=keep` (the story plays on) |
| `studio datanet` | about 55 s; the test scene `datanet` | data networks (kind `w`, slice N2; `studio.md`, "Data networks"): the record, `layout.json`'s `datanets`, the limit of 4; the pack loaded with its pages (its stages' times kept), the page's pointer naming a node (tip, cursor) and letting it go (the mouse leaving, editing on and off, the view moved), a click selecting it (the room's `wr.`, the card, its picture by one 206 byte range), nothing in Undo, `layout.json` or the draft; the card's link through `HOST.link` (a popup with no opener, an address refused, the bench refused, the log holding ids only), the cross; Shift up to 12, a repeat clearing, another fingerprint ignored (*the network changed*), a bad `wr` filtered (14 nodes, two past the pack); another names column drawing the card again; Each person (`sync: 'own'`) out of the room, Undo of Selection for each way keeping what the device shows, a late `wr` while each person's own neither taken nor sent; a bundle answered 200 read up to the picture's end, a 500 failing, a 206 cut short or naming another range failing, a failed picture read again at the next selection, no bundle file none; `net.bin` refused (500) or cut short: failed; a layout's glide (no pick meanwhile), the looks and columns; tables packed in the page (300 nodes, discs, pictures from their own files) and Convert for no coordinates, 20,001 nodes and over 32 MB (never fetched); step 17 on the small tables with kinds and hints (version 2): the kinds as the hints start them, a layout's own kinds (and the selection's), a kind switched and Undo, a hub kind hidden and all of them (the glide to the layout made without them) and back, the extra layer moving nothing, the time layout's labels and Hidden, a locked item still switching, editing off refusing, the pane's rows on and off, this device's Names (no record, no room key), the record's round trip and odd values; the old record on a version-1 pack (`dnet01`) drawn as before (one kind, no hints, none of step 17's rows, no labels on the map); the Add pane, move, size, turn, locked, Duplicate, a group, Undo; a visitor pointing, selecting and opening the card's link, and every step-17 switch (a kind, the hubs, a layer, the labels, a layout, all kinds) pressed on a step-17 item placed for it refused (the record, what is shown and the layout unchanged); a pretend headset off the origin: each hand's ray naming a node (the pick held 100 ms), the trigger just after the ray moved on pressing the node it is on now, the trigger selecting, the link's first press asking and the second opening as the trigger comes up, the session ended |
| `studio dnetconv` | about 100 s; a relay of its own with `--scenes` (an empty scene in a temporary folder) and a generated dataset (`tools/nets/gen.mjs`, `makeDataset`: 300 nodes, no layout, 2 pictures missing, 1 file that is no picture, 3 links naming unknown ids) | a dataset in the Upload pane (slice N3; `studio.md`, "The upload page", *A dataset*): the folder chooser gives one Data network row, its counts and skips in words; Cancel stops it with its pack never sent; Convert and upload puts the tables into `originals/data/memes/` and the set into `data/memes/`, each replacing, the pack last; the pack and `nodes.tsv`'s seeded layout read back in Node; the unreadable picture counted and named; the Add list offers only `data/memes`; Place it places the network and a click on a node selects it; converted again it goes to the same folder, nothing numbered, its pack without pictures sent before any new page or bundle and the whole pack last; then a page without a relay that takes uploads given first a loose `nodes.tsv` beside another file (the other file a row of its own, not swallowed), then a ZIP of the dataset (written by `zipParts`): the same row, and `memes.zip` holds the same files at the same paths as the relay got, byte for byte; last, on the relay's page, a bundle's upload answered 503 once is sent again and the set made, no worker pool left open (`dnConv().open()`), and a page's upload answered 503 every time shows *page-00.bin again in N s* on the row and Cancel ends that wait within 3 s, the row saying the set holds its new tables and a pack without pictures |
| `studio prefabs` | about 35 s; a relay of its own over a temporary copy of the test scene and a second scene, `atelier` (the rig's dancer as its `box.glb`, the same `tone.wav` and figure, a prefab *Crate*); a pretend headset off the origin (`FPS_FAKE`) | prefabs (slices P1 and P2; `studio.md`, "Prefabs"): *Save as prefab...* on a locked group's card (the page's field, *Save it*), the file read back (`readLayout` drops nothing, nothing outside named, cut-outs still locked, nothing locked in place, its files, its frame), the left-out words, a taken name asked then replaced, one item's card; the shelf's cards; placed twice (fresh ids, every reference inside its own copy, one Undo step each, numbered names, selected), Undo, the room's state (`apply(state())`), the clones two a frame, the shelf's reads three at a time (the rest queued, a placing's first); a scene full of sequences (the card greyed and words, a press refused); *Manage prefabs...* Remove in two presses (into `.trash/`); another scene's prefab (no room for it: refused before a file is copied; its files brought in: the same used, its `box.glb` under `from-atelier/`, the progress words; a lapsed link, a failing address standing in for R2's, read again through the list); `&visit` and a read-only source (the committed test scene's `prefabs/door.json` placed); the headset: placed 1.5 m and half its depth in front of the head, facing it by quarter turns |
| `studio examples` | about 4 min | the test example opens read only; the headset's Scene pane |
| `studio trackers` | about 1 min | a pretend station's trackers (`HOST.collab.trackers` stubbed) |
| `studio puppet` | two pages, under 2 min | trackers on a rig's bones through `ik.js`, seeded offsets |
| `studio live` | about 1 min | live sound: 50 Opus frames through `HOST.collab.liveFx` and `liveIn`; skipped, said, without `AudioEncoder`; (v299) the emitters' `setPos` and `listen` 600 times with the clock held: one automation event a param at most |
| `studio xp` | about 2 min | the Bliss XP room: each model under 30,000 triangles, the room under 250,000 |
| `studio tour` | about 1 min | the studio tour: each model under 10,000 triangles, the scene under 60,000 |
| `studio guide` | about 1 min | the Experiments set's link cards; the tracker guide opens the studio visiting |

### `--only <words>` and `--block <id>`

`--block <id>` runs exactly one block (an id `--blocks` prints) and every step in it, whatever the steps' names; an id
that names nothing fails and prints the ids. `--only <words>` runs only the steps whose names start with the words and
the blocks whose ids start with them, or that the words start with (each block of steps is guarded by its id,
`runs(...)`, or a group of the main page's steps by `inGroup(...)`, which only `--block` reads; the headset settings,
a block of mixed names, runs without `--only`, with `--block` or with exactly `--only 'headset settings'`; focus mode and
phones and tablets run with `--only 'focus mode'`, `phones`, `tablets` or `iPhone`): `--only studio` every studio block
(about a quarter of the run: as one run it passed 900 s, so `--block studio` is the main studio block alone and
`smoke-all.mjs` runs the others one by one), `--only 'studio texture swaps'` one block, `--only tutorial` one story's
steps (its `load <key>` step always runs with its block, v179: before, it was filtered out by its own name and the
story's steps ran on the page's default story). A match of nothing fails and prints the ids. For a builder's own steps;
the release run is the whole test (`smoke-all.mjs`).

Not in any block: `hello`, `cellstress` and `crowds` are Experiments that are no app story (their `story.json` has no `order`, so the index's order does not name
them, so `STORY_KEYS` leaves them out): `node tools/packages/check.mjs packages/<key> --load` covers them (and their
builds' `--check`). The notebook (`notes.js`) has no block of its own: the `sharp text` block's step *a notebook picture
pauses the layers* is the only smoke check that reaches it; the rest is untested here.

### Playwright, SwiftShader and what only a headset shows

It needs Playwright with a Chromium build (`npm i --no-save playwright` and
`npx playwright install chromium` once, or a global install; see
`docs/setup-and-release.md`). A 404 for a missing narration MP3 is expected and ignored.
WebGL runs in software (SwiftShader) headlessly, so frame rates are low;
real-headset behaviour (controllers, session hand-over between stories,
placement and comfort) can only be confirmed on a device - say so when you
report results.

### The headset bench: testing on the real Quest from the cloud (v232)

When a change can only be judged on the owner's Quest 3 (a frame rate, a picking cost, a picture of what an eye draws,
a setting's effect in a real session) and the owner has left a headset in bench mode (`docs/agents/shell.md`, "The
headset bench"; `tools/bench/SPEC.md`), the cloud runs it there itself: `node tools/bench/bench.mjs status`, then
`send <cmd> ...` or `run <plan>` (`quick` a few minutes, `after` about 7.5 (the short run a new shell posts by itself,
`tools/bench/SPEC.md` 34), `dev` about 25, `picking`), `show`, `pic`; a probe not yet
committed with `script <file.js>` (only where the relay runs `--bench-scripts`; exit 2 otherwise: commit it as a probe). It needs the test
place's relay (started with `--bench`) and its password (`NOTES_TOKEN`); exit 3 means no headset listens: say so and
report the change as untested on a device. Use it after a push to `dev` has deployed (the headset runs what the test
place serves; a new shell needs a person, or the adb helper, to enter AR again), one job at a time, and post its
pictures to the chat. It cannot show: the room through passthrough, comfort, sound as heard, what a person's hands do,
the system's own menus or permission questions, and anything the shell draws on Sharp text layers the read-back misses;
its frame figures are the page's (`requestAnimationFrame` intervals, script ms), the headset's own (VrApi: GPU load,
stale frames, temperature) come only with the adb helper (`tools/bench/adb/`). A result from the bench is a device
result: say which headset (`hs`), release and settings it ran with. Jobs read and done with can go (`delete <id>` or
`delete --state done,failed,cancelled,expired`); the relay deletes ended jobs after 14 days anyway. Helper jobs go with
`send <cmd> --to adb` (`devshot`, `enter`, `open`, `vrapi from= to= job=`).

The whole-story run (30 November 2026; `tools/bench/SPEC.md` 20): `node tools/bench/bench.mjs whole <key ...|all>`
plays each story from its first second to explore mode on the headset and measures it in 5 s slices (a script job:
the relay needs `--bench-scripts`); `whole --read --label "whole story" [--against <older ids>]` prints one row a
story and each chapter before and after. `dev`'s one stretch a chapter missed three slow stories this run found
(exposome chapter 5, the muscle story's chapters 6 and 7, topology's chapter 4): after a change to a story's sets or
timeline, run the whole story. It skips about one second in six (between slices), and crowds only to its 12 s.

A foreground `bench.mjs whole exposome` (played about 590 s), `whole cdk5` (504 s) or `run dev` (about 1,200 s) outruns a
command's 590 s limit while the job goes on in the headset: queue it with `--no-wait`, wait with a background until-loop
on `status`, then read it with `show` and `whole --read`; no job was lost (5 December 2026, v286). Cancelling a running
job answers *cancelled as the headset next asks*: it ends when the headset next polls. Do not drive a long run with a
detached `nohup` loop (nothing here may kill it afterwards), and test a plan's whole step row, not step 1 alone: a script
that called a plan ok by its first step counted failed steps ok (the zoom and topology openings).

`bench.mjs show <id> --json` piped into another command was cut at 64 KB (4 and 5 December 2026: a pipe into `node` read
part of a record): write it to a file (`show <id> --json > file`) and read the file, or take the per-chapter figures from
`whole --read` or the job's `result.steps[..].result.chapters`.

Calling a release against the one before it on the Quest (5 and 6 December 2026): for whole stories (`whole <key>`) a
difference over 1 ms in mean frame time or script time is a finding; the every-story plan (`run dev`) counts a matched
step past a threshold at script +0.3 ms, mean frame +0.5 ms or GPU busy +8 points (v288 and v292: 43 steps,
none past). A weakest chapter that differs
between runs by a few missed frames in a 5 s slice is noise. `whole --read --against` compares only with earlier
whole-story records, and the previous release's every-story results are not kept: to compare a release with the last one,
run `whole <key>` and `run dev` for a baseline before the push and keep the job ids or the `show --json` files.

`node tools/bench/test.mjs [--shots dir]` (about 6 min) is the bench's own test in headless Chromium: its own relay
(`--bench`, a random password, a free port), the smoke test's pretend AR headset (`XR_SEAT`, `FPS_FAKE` read out of
`tools/smoke.mjs`, its frames on the page's clock), and only `tools/bench/bench.mjs` to drive it (script jobs on a second
relay with `--bench-scripts`, on a page without a session; the fixed view, v233, on a second pretend headset lying
pitched and rolled near the floor, `XR_LYING`, with offset spaces the smoke fake lacks, `XR_OFFSETS`); `node relay/test.mjs
--bench` is the relay's part (seconds). Run both after touching `bench.js`, `relay/bench.mjs`, the bench's routes or
`tools/bench/bench.mjs` (`--only whole`, about 30 s: the whole-story run's command, step and table; `--only studio`).
Its main section, after the probes, checks the ghost hands (7 December 2026, `tools/bench/SPEC.md` 35): a job hides both
real controller groups each frame (no dot, no hover) and three.js shows them again after it, two selects and a squeeze
dispatched on the session meanwhile come back as the result's `presses`, and the report names *0 hands, 2 controllers*
(`--only ghost` runs them alone, on a page of their own).
`node tools/bench/adb/test.mjs [--tmp dir]` (about 2 min) is the adb helper's, against a
stand-in adb, a stand-in relay and a local Chromium (a headset clock five minutes ahead, a pinch-zoomed page among its
checks); run it after touching `tools/bench/adb/` or `HOST.bench.state()`. Since v250 it also covers the phone, the
trace and the screen recording (`tools/bench/SPEC.md` 26, 27, 29) and takes about 6 to 7 minutes (a real minute for the
trace's 60 s give-up); with `ffmpeg` and `ffprobe` on the `PATH` it checks the recording's still, without them it says
the still was skipped.

The shorter loop (v250, `tools/bench/SPEC.md` 30.1) adds four tests; run them, one at a time, after touching their parts:

- `node relay/test.mjs --bench` gains steps for the new page and adb steps' fields (`ab`, `budget`, `replay`, `trace`,
  `record`, `kind`), `kind` routing between two helpers, the `/adb` body's `phone`, the notes' `snap` and `check`, and
  the overlay through the relay (start refusals, 401 and 403, fingerprints matching `scan.mjs`, commit refusals, serving
  with and without the token, `?v=`, a range, a HEAD, a 304, a 416, a left-out file, a new token after a commit, clear,
  expiry, a restart, the log), plus `relay/overlay.mjs` on its own (the commit's 413, a repeated upload counted once, the
  sweep of uploads and keys), and (v283) an overlay of a made-up story with an order and in the form, its entry from the real
  scan, committed: story.json's `order` is compared out, as the scan leaves it out of the entry (before, `overlay put`
  refused every story with an order). After touching `relay/overlay.mjs`, `relay/bench.mjs` or `relay/notes.mjs`.
- `node tools/bench/test-tool.mjs` (no browser, about a minute; run with `TMPDIR` pointing at a scratch folder) is the
  cloud tool's: `overlay put|status|clear` from a scratch copy, the main-site refusals, `--dry`, the `--hs` refusal with
  two pages, `ab --read`, `budget --read --against --write`, `budget --stale`, `replay --read`, `checks` and `show` of
  `trace`, `phone` and `record` records. After touching `tools/bench/bench.mjs` or `tools/bench/cmd/`.
- `node tools/bench/test.mjs --only overlay|ab|budget|replay|wake` are the page's five new rounds (the whole test runs
  them after the studio section, about 29 minutes in all); Chromium runs with a fake microphone
  (`--use-fake-ui-for-media-stream`, `--use-fake-device-for-media-stream`) for the replay round's note. After touching
  `bench.js`, `perfrun.js`'s counts or `HOST.xr.benchShift`.
- `node tools/bench/test.mjs --only rooms` (v293, about 4 minutes, a relay of its own with `--bench` and `--bench-expire
  20`; only with `--only`, the whole test does not run it): a bench room on a pretend Quest in AR, `bench/plans/rooms.json`
  as shipped through `bench.mjs run` (every step run, its soft failures listed; since v294, R2, job 2's steps 2 and 11
  passed with story `''` and home `bare`) and the guarantees of `tools/bench/SPEC.md`
  32.8 (nothing kept after a job, a failed and a cancelled job's end leaving the room by itself (`roomEnd`), a killed job
  swept by the next page with no bench mode, a kept room whose next job never comes dropped at its marker's end, codes
  refused, the page pretending the main site refused, a relay restart, an ordinary room untouched, the redactor, the
  password counted 0). The safety layers that each stand behind another (`localRooms()`'s filter behind the boot's sweep,
  `closed(4004)`'s branch and `revive()`'s guard behind each other, `roomDrop`'s marker removal behind `bench.forget`'s)
  are proved together, not one by one. Since v295 (SPEC 32.10) the pretend Quest has no faked shared space but pretends
  saved anchors (`XR_ANCHORS`) and the owner's places seeded to the cap of 8; the test asserts: the three hand
  calibrates ok, not lined up before, source `marks`, each spot within 10 mm, the spots 1.5 m apart, the peer hears a head,
  no anchor made; the spots steps `already`; both memory-only checks (saved `bench`, places 0, anchors 0); no `place`
  line in the page's log nor in any room step's `state.log`; the seeded places and anchors found unchanged after the
  jobs; `HOST.collab.bench.marks` refused outside a job and in an ordinary room; every pic step ok; a short plan whose
  hand calibrate is cut after spot A and falls back to the spots; and the second wall, `update`'s anchor guard (the test
  sets `wantAnchors` itself in a bench room and sees no anchor made: without the guard the run fails). A job's result
  reloads the page 300 ms later, so the test waits across that reload (`rejoined`). Since v296 job 2's arc is written over
  as a circle of hello (its own key, `all01`) and the check after it is asserted: story hello, at `all01`, the same
  session (until v296 it wrote a second circle on the arc's spot and stayed red, listed only). After touching
  `bench.js`'s room or peer steps, `shared.js`'s bench lines, the boot's sweep or `index.html`'s marker block.
- `node tools/bench/test.mjs --only crowd` (v296, about 3 minutes, a relay of its own with `--bench`; only with `--only`):
  `bench/plans/crowd.json` as shipped, its stretches cut to 2 s, on a pretend Quest in AR, then a second job with Bodies
  off and People: this circle, then all (`tools/bench/SPEC.md` 33.6): each crowd listed in full, each `room people`'s
  counts (heard, shown, signed with none unsigned, bodies or heads, *here* as rays, dots and signs), 60 bodies posed, 64
  heads and signs, the relay's figures for each stretch, `show`'s crowd table, no crowd left after either job, the
  settings given back; the plan's pictures go to `--shots`/crowd. Only counts are checked: a software GPU's frame figures
  say nothing of a Quest's. At 60 bodies the pretend page falls behind its socket and the relay passes presences by
  (counted, not refused). After touching `peer crowd` or `room people` in `bench.js`, `shared.js`'s people overlay
  (`PPL`, `drawPeople`, the signs' atlas), `bodies.js`'s `CAP` or `relay/crowd.mjs`.
- `node tools/bench/test.mjs --only short` (step 1c, about 4 minutes, a relay of its own; the whole test runs it too): the
  automatic plans after a release on a page with no session, the plans stand-ins and the waits shortened
  (`tools/bench/SPEC.md` 34.4): the real `after.json` cut into six jobs; a new shell posts the short run, not the long
  plan; the long run's page part after the quiet, its parts one at a time; a cloud job sent during a part goes before the
  next, which waits the quiet again; three parts in all, nothing more after another quiet or a reload; a newer shell
  cancels a queued part and arms its own long run; a job whose result post is aborted is failed as lost at the page's next
  ask, and `show` and `jobs` say lost; bench mode off and on during a result's post asks nothing until it is in; a hold
  (the performance run) restarts the quiet; a cancelled part ends the long run; a 503, a post with no answer and a reload
  never post a part twice; a changed plan ends the long run; `benchplan` none and after. After touching `bench.js`'s
  `autoPlan`, `longRun` or loop, or the relay's `next`.
- `node tools/bench/test.mjs --only datanet` (slice N2, about 75 s, a relay of its own with `--bench` and `--scenes`
  holding a copy of the studio's test scene `datanet`, read only; the whole test runs it too): `bench/plans/datanet.json`,
  its stretches cut to 2 s and one picture, on a pretend Quest: every step runs; the `datanet` probe (`bench/probes/`)
  says the network drawn with every picture page and its loading measured (its stages' times and the pages' memory said),
  a node the pretend hand points at named over
  it and selected by its trigger (its links lit, its card), the selection let go by pressing the node again, the same
  from the near view, nothing selected at the end; each measured stretch has an eye's draws; the budget step runs (the
  studio's one chapter, its intro, then the scene). After touching `e6zp_dnet.js`'s pointing or the probe.
- `node tools/bench/test.mjs --only auto` (about a minute, the main test's relay): the whole test's automatic-plan
  sections alone, v238's cut (tried on `after.json`) and v240's packages-only plans; two of its checks are the known red
  of `tools/bench/SPEC.md` 31.2 (a need-xr job on a page without a session, the deadbeef message).
- `node relay/load.mjs` (v296, the cloud only, about 90 s, no browser): the relay under 10 to 80 real sockets in one
  ordinary room, each a presence 15 times a second; prints the relay's CPU and memory, what each client got, presences
  missing and passed by, the delay (`tools/bench/SPEC.md` 33.8, its numbers of 6 December 2026). A measuring tool, not a
  test: no pass or fail but a client not welcomed. After touching the relay's presence path (`broadcast`, `Ws.later`,
  the cork, `PRES_BACKLOG`).
- `node tools/notes/test.mjs [--shots dir]` (Playwright, about 2.5 minutes, its own two relays: one with `--bench`, one
  without) is the notebook's: the replay snapshot's fields and every refusal, a note carrying it, `devReplay` off
  stripping it from the outbox, a relay without `--bench` dropping it; the test list's dialog, a pass, a fail's voice
  note tagged `check`, the menu page, Back, the Notes page's snapshot row and the Debug tab's height unchanged. After
  touching `notes.js`, `notes/index.html` or the menu's Debug tab in `shared.js`.

## Shared rooms: `relay/test.mjs` and `tools/collab.mjs`

Run both after touching `shared.js`, the relay, a story's `collab` hooks or `state()`. `node tools/collab.mjs --list`
prints every flag, `--list --checks` every check's name under its round (689 at row K, 27 November 2026).

**`node relay/test.mjs`** (starts its own relay): the protocol (rooms, writes and their order, the epoch
rule, `fx`, timeouts, bad frames, static serving, the password), rooms on this network (`/api/near`, `--proxy`), the
introduction server at `/peerjs`, `--watch`, the logs, the notebook, video conversion, OSC, live sound, Talk, trackers
and the shared networks. Its parts run alone with `--nets`, `--logs`, `--notes`, `--video`, `--rooms`, `--osc`, `--snd`,
`--talk` or `--trackers`.
Since v293 it also checks the bench rooms (`node relay/test.mjs --bench`, `tools/bench/SPEC.md` 32.8): `POST /api/bench/rooms` only on a relay with
`--bench`, with the password, POST only, its body checked, refused 403 through either of the main site's host names;
the room in no list (`/api/rooms`, `/api/near`, health) and at most four alive; `--bench-expire` and `--bench-life`; the
code remembered (410 `bench`, a socket 4004, never given to a new ordinary room); the `--keep` file through a restart and
its times; `&bench=1` the only way in; the plan's two parts taken by the relay and every step's fields checked; the
log and the keep file free of the password. (v295: refusals of `room calibrate`'s `by` and `sec`, a `guide` field, `by` on `room wait`, a `saved` want out of range, and a good job with `calibrate`.) (v296, SPEC 33.6, *bench crowd: ...*: `relay/crowd.mjs`'s people in their bands and the timer's schedule after a stall (`nextAt`), the crowd message only from a bench room's peer, its refusals (a long `cid` echoed cut, a `crowd-` id refused), 40 heard at 15 a second each over 4 s and spread over the period (the presences' `ts`), none by the peer, a change in place and its figures (the CPU within `GET /api/bench`'s), a member that stops reading passed by (each member's figure, the end line, its own *passed by* line), the peer back on a new socket keeping its crowd, every end (`n: 0`, the peer gone, its life, `--bench-life`), `GET /api/bench`'s `crowds` and `cpu`, `relay/load.mjs` for 2 s with 4 clients, the steps' fields and `bench/plans/crowd.json`.) The relay's files carry ETags made from their content since v295: its own step ("ETags from the content") checks the tag `"<size36>-<16 hex of SHA-256>"` with its `-br` and `-gz` forms, that a touch (only the time moves) leaves the tag, 304 and the packed copies as they were, that other bytes of the same size with the time put back give a new tag, `If-Range` against the old and the new tag, and the scenes step's `model.glb` the same. Not tested: the 4,096-entry bound and a file changing while it is hashed (scratch checks only). `node tools/bench/test-tool.mjs` covers the cloud side (the plan cut at its
reload, the hold, `--dry`, a main-site address refused). It checks every file `sw.js` `SHELL` names. After a relay change that delays replies (v220's
20 ms corking) a straggler after a reply can break a `q.length = 0` pattern: the test waits 60 ms. The full list of what
`relay/test.mjs` checks is `relay/docs/testing.md`; the old retelling is in `docs/history/testing.md`, section "relay/test.mjs".

**`node tools/collab.mjs`** (a full run reaches its end in about 50 minutes on this machine, 27 rounds; starts its own relay
with `--static .` on a free port, so no server is needed). The main
run is the per-story part (three pages in a room follow each story's station: play, pause, jumps, mode changes, Replay,
the relay's clock, the explore state, the story's effect, its sound cues), then the rounds marked *main* below, then
peer to peer, rooms on this network and room names. `--quick` runs only the last story of the per-story part; `--port
<n>` fixes the relay's port; `--shots <dir>` saves pictures. Every round uses its own room. Since 436195f the rounds wait
until the pretend headsets are lined up (the 5 s gate), not a fixed 300 ms: keep that when adding a round, with `alignedAll(headsets)`
(`tools/collab.mjs`; it steps the frames until `HOST.room.aligned`, 30 s at most). The reason: a headset takes a frame published for
its shared space only once its socket has been open 5 s (the room's members known: `shared.js` align's early), so a fixed wait
can fall before that and a headset whose frames stop between steps stays waiting.

Each round runs inside `round()` (row K): a throw is that round's FAIL with the error, and the next round runs; a dead
browser is launched again and a dead main relay restarted on its port; the run ends with a table of the rounds and the line
*N of M rounds failed: C checks failed, T rounds threw* (exit 1 on any failure). Relays take free ports (`relayOn`:
`--port 0`; the reload round: `freePort()`).

| Flag | Round (function) | What it protects |
| --- | --- | --- |
| (none) | main run, per story | station following, effects, cues across three pages; Arrange all, Remove asks first |
| `--p2p` | peer to peer (main) | a room hosted by a page, through the relay's own `/peerjs` only (never PeerJS's public server) |
| `--near` | rooms on this network (main) | `/api/near` and a room listed on its members' network, with a proxy per pretend network |
| `--names` | `namesRound` (main) | a room's name cleaned, kept and shown elsewhere |
| `--code` | `codeRound` (main) | Join with a code from a headset's menu: keypad, Join greyed until three letters |
| `--all` | `allRound` (main) | the All stories and Back to the lobby circles; a landing card starts a story for everyone |
| `--same` | `sameRound` (main), about a minute and a half | Everyone into one story (developer mode, the room's key `same`): a page in developer mode and two pretend headsets (one in a story's circle, one in none) pulled into the All stories circle made at the room's origin (turned on with the circles locked), the story from its start; the other circles not drawn; walking in, the Stories button, the lobby and another pick refused; a late page and its headset session pulled in; a relay restart (it restarts the run's relay); the circle's story written by another way put back; Release from the headset's Debug page; no control without developer mode; with `--shots <dir>` the Debug page, the Debug tab and the dialog's row as pictures |
| `--guide` | `guideRound` (main) | the room setup guide and Touch the spot |
| `--calib` | `calibRound` (not in the main run) | the owner's calibration alone in a fresh room in AR (limited menu, a new XRFrame each frame, the shell's frame before or after the story's): lined up, the crosses and their line on the spots |
| `--places` | `placesRound` (main) | a calibration kept per room. Known red once: budget and one-anchor, see below |
| `--areas` | `areasRound` (main) | more tape crosses in one room |
| `--autojoin` | `autoJoinRound` (main) | v279: a room joined by itself that never arrives (a place kept for a room the relay forgot, no copy here; a relay of its own with a password and `--unlisted`, its answers 0.7 s late): tried once, never room mode, the story plays on, offered; a room that is there still joined by itself. v280: a place whose code is another room's now (another `rid`) is joined and left at its welcome with no frame in a room, not even one run in the same task as the welcome (`__afterMsg`); with the relay away on that page (`__relayDown`: its socket and `/api` refused) a room joined by its place goes on this device, and the relay back moves it there with no frame out of the room. Its story is picked by the card's own function when the pretend ray meets the story's panel first (it says which) |
| `--reload` (`--cases a,b`) | `reloadRound` (main) | rooms across updates and Update the room: six cases on its own relay on a free port (8712 before row K), restarted as a deploy. (5) was red until v227 (the app's: a peer-to-peer host hosted again on reconnecting) |
| `--follow` | `personFollow` (main) | following a person; `--shots` saves the people list |
| `--circles` | `headsetRound` (main) | the ten-headset round: cards, icons and name tags by the Cards setting, circles |
| `--ask` | `askRound` (main) | circles asked first (the only devices without `collabAskDefault` = `walk`) |
| `--menus` | `menusRound` (main) | your menu shown to your circle (`MENUS_STORY=studio` for a studio circle) |
| `--smooth` | `smoothRound` (main) | others' moves drawn smoothly: 15 writes a second with `ts` and `h`, no jumps; v270 (T-13) adds 3 checks at its end: with Free moving on the sticks' spin and size reach the room's place and stay after the glide; off, the spin is a pure yaw (x and z exactly 0 locally and sent) kept after the room's own value glides in (`roomQ` takes it); a pure yaw written from another device arrives, a tilted `q` does not, and `FORMAT` is still networks-64. Not covered: a station reached later (it reloads a story in software) |
| `--standby` | `standbyRound` (main) | the pretend headset's standby with the shared space in use |
| `--narration` | `narrationRound` (main) | narration in headsets and the welcome (pointable since v182) |
| `--walk` | `walkRound` (main) | moving with the sticks for a VR headset elsewhere in a room. Its `headAt` crash is fixed (row K): it was the room-on-this-device block walking to an Experiment's station |
| `--ships` | `shipsRound` (main) | spaceships in a shared room: launch, pilots, pickups, drones |
| `--camera` | `cameraRound` (main) | camera mode with a pretend Quest and a pretend Android phone |
| `--preview` | `previewRound` (main), about 4 min | the desktop preview camera |
| `--studio` | `studioRound` (main), about 3 min | the studio in a room: Studio here, the scene's frame the room's |
| `--studio-scenes` | `scenesRound` (main) | the relay's scenes as circles (`--scenes-readonly`) |
| `--behave` | `behaveRound` (main) | the studio's behaviours shared: follow, look, keep away |
| `--smallworld` | `smallWorldRound` (main), under 1 min | the studio's networks (Small World, v259): two pretend headsets and a page at a studio circle name the same referee (the lower member id of the headsets; a page never) and nodes; a thread only the referee writes; the page's stone press gives game 1 everywhere, the same phase and board words at the same room moments, the thread again exactly a hold after the weave began; the referee leaves the room and the other headset takes over and writes; a late page sees the same outcome and words; Forget from the page clears the threads everywhere; the outcome only in the station's state (`nr.<id>`) |
| `--datanet` | `dnetRound` (main), under 1 min, a relay of its own with `--scenes` (the test scene `datanet`, read only) | the studio's data networks shared (slice N2): three pages at a studio circle, two with the same pack and the third with another (its `net.bin` routed to the small tables packed); A's selection reaches B (its lit nodes and card), C keeps it unselected and says *the network changed*; the room holds `wr.<id>` with `fp`, `n` and `at` only; B's Clear reaches A and takes C's card away; a fourth page joining after a selection sees it at once; Each person: B sees nothing of A's, A's own selection never in the room, B's own press stays on B, a selection A holds for the room meanwhile never in its state or the room; back to everyone, what A shows becomes the circle's |
| `--trackers` | `trackersRound` (main), 3-5 min | the PC's Vive trackers: bridge, shell and studio through a relay; relays on free ports |
| `--output` | `outputRound` (main), 4-5 min | the output page, MIDI and OSC, to a UDP listener |
| `--home` | `homeRound` (main), under 1 min | the relay the main site offers (the site's names resolved to this machine) |
| `--token` | `tokenRound` (not in the main run) | the relay's password: the dialog's field, a wrong one refused, nothing in a log |
| `--arr` | `arrRound` (not in the main run) | a story's copy on the relay (*Copy to relay*, the editor) |
| `--net` | `netRound` (not in the main run), a few minutes | the cell story's shared networks |
| `--talk` | `talkRound` (not in the main run), a minute | Talk end to end with the fake microphone |
| `--design` | gone since v217 | says so and exits |

`--help` prints the flags and exits (it no longer runs the suite).

## Other tools

One row a tool; each is a Node script run from the repository's root.

| Tool | Run after | What it checks; traps |
| --- | --- | --- |
| `node tools/audio.mjs [url]` (`--list`, `--list --checks`, `--help`) | sound | 43 steps, about 20 min; no url: it serves the folder itself on a free port. A strict autoplay rule (a locked `AudioContext`, a tap), the start page with nothing behind its cards (v219: a step opens a story by a card's click or a link, `#airports`; v227: the start page shows Sound off before a tap, Sound pressed there is kept for the story picked next, and with sound stored on it says Play sound), narration and sound-effect switches, the headset menu's rows (its pretend headset at smoke's first seat, off the origin), the stories' cues, the voice limit. How sound really sounds only by ear |
| `node tools/sfx-cues.mjs <url> <key\|all>` | cues | below |
| `node tools/smoke-all.mjs [url]` | the release run | the smoke test block by block, two at a time, one table (above, "The whole run by block"); a block that exits 0 with no step run and none skipped is EMPTY, not ok. `smoke.mjs --block` or `--only` with nothing after them prints the ids and exits 1 (it ran the whole test before) |
| `node tools/live.mjs [--port n] [--relay-port n]` | `HOST.live`, `HOST.swap`, `HOST.load`, `release.mjs`, the relay's `--watch` | a few minutes; a story added, changed and swapped live in a temporary copy of the app. Two free ports unless named (row K: two runs no longer collide on 8126 and 8127). The "within about 2 s" step allows 3 s and can still miss on a loaded machine. A story's `APP` is called only once it is built (`built()` first): before row K the step after *a shell file touched* could reach airports' `setClosedAttributes` on a reloading page (*TypeError reading 'aXrm'*), the test's, not the app's |
| `node tools/update.mjs <old> [new] [--port n]` | `sw.js`, file loading | an old checkout installed, this one served like GitHub Pages, both on one free port (the worker's origin; 8125 before row K): page and stories new on the first visit, the next and offline. It waits up to a minute for the packages' cache (about 17 MB) |
| `tools/lib/serve.mjs` | (the tests' kit) | Node built-ins only: `serve(dir, { port, pages })` (GitHub Pages' caching with `pages`, a plain no-cache server with a folder's listing without), `freePort()`, `portArg()`; `smoke-all.mjs`, `live.mjs` and `update.mjs` use it |
| `node tools/room-test.mjs [--port n]` | `room-test/` | about 1 min; its own relay on a free port (8131 before row K); a pretend headset with a real depth texture array; it still stands at the origin (no seat, not moved off it as smoke's and collab's were), so it cannot catch an origin-only fault |
| `node tools/output/test-page.mjs` | `output.js` | the output page's MIDI, OSC and clock |
| `node tools/bench/test.mjs [--shots dir]`, `node relay/test.mjs --bench` | `bench.js`, `relay/bench.mjs`, `tools/bench/bench.mjs` | the headset bench (above, "The headset bench"); the cloud's tool on the real headset is `tools/bench/bench.mjs` |
| `node tools/bench/test-tool.mjs`, `node tools/notes/test.mjs` | `tools/bench/bench.mjs` and `tools/bench/cmd/`; `notes.js`, `notes/index.html` | the cloud tool's commands; the replay snapshot and the test list (above, "The shorter loop") |
| `node tools/notes/notes.mjs perfrun <a> [<b>] [--md f]` | (reading, not a test) | the performance run's results as a Markdown table, or two compared segment by segment; each a run log's id on the relay (`NOTES_RELAY`, `NOTES_TOKEN`), its pulled `log.json` or a page's *Download JSON* file. Headless numbers are software drawing: they mean nothing for a headset |
| `node tools/perf.mjs` | (measuring, not a test) | exits 0 always; script ms and counts, never GPU time; reads `FPS_FAKE` and `OCCL_FAKE` out of `tools/smoke.mjs`: do not rename them; run groups of scenes (about 90 in a run exceeds a background limit); `--from` compares two runs |
| `node tools/engine/shot.mjs <key> <set>[,<set>] [--t s] [--cam view] [--params json] [--size WxH] [--out f.png] [--build finish\|slices\|none] [--sim s]`, `<key> --list` | any built story's set (slice P1-4) | a few seconds a picture: the story's build writes its set program (`--sets`), `tools/engine/harness.html` draws the set by itself in headless Chromium (software graphics, 640 x 400), the numbers printed, exit 1 on a page error; a wrong switch, number, set, view or param name is refused in words with no picture; `--list` reads the build alone (no browser). The time stands still unless `--anim`: one command, one picture. Matched soil's and 13 other stories' own harnesses (zoom's with the HTML labels hidden) and hello's story pixel for pixel; not the live simulations' own harnesses (wall-clock steps), the tutorial's guide (its clock adds up `dt`) or the dive (its chain); cannot draw airports', proteins' and spatial's sets (`AM`, `CM` are their engine's own) (`tools/engine/SPEC.md`, "The set harness") |
| `packages/<key>/src/sweep.mjs`, `test-*.mjs` (and `shot.mjs` for dive, flock, pass, tutorial and zoom; the other stories' were deleted on 7 December 2026: `tools/engine/shot.mjs`) | a story's maths, data or sets | a set harness first (cheap), then the story at a few seconds, then the smoke test; plain Node data tests of a second or two. Each story's own list: its `README.md` |
| `node tools/studio/scan.mjs <folder> [--check]` | the test scene | writes `index.json` and `files.json` as the relay's API answers them |
| `node tools/studio/convert.mjs <model>` | the converter | converts with the studio's own converter in a headless page, checks the GLB against the original, writes nothing on a mismatch (exit 1); `--ktx2`, `--textures`, `--texture`, `--shots` |
| `node tools/studio/test-images.mjs` | `engine/images.js`, `test/pictures.mjs` | no browser, seconds: picture kinds read back, refusals, gap fill (then `tools/studio/test/make.mjs`) |
| `node tools/studio/test-prefab.mjs` | `engine/prefab.js`; the studio's `norm` (`e6_items.js` and the files it calls) | no browser, about a second, 680 checks at slice P0 (7 December 2026), 685 at v322: refuses a `stories/studio.js` its sources would not build (`build.mjs --check` first), then takes `norm`, `pathTurned` and `motionDelta` out of it and runs them with three.js r128; the prefab tables against norm (every field norm reads given an id-shaped word and file-shaped paths; one it keeps must be in `REFS`, `FILES`, `FOLDERS` or the test's `NOT_IDS`, so a new id or file field fails it even when the fixture lacks it), remap, refsOut, the frame's quarter turns, files and refile (`docs/agents/studio.md`, "Prefabs") |
| `node tools/studio/test-ktx2.mjs` | `engine/ktx2.js`, `basis/`, `engine/netconv.js`'s page encoder | no browser, seconds: the KTX2 container, strips, mip chain; ETC1S from netconv's page worker (run in a vm) the same bytes as Node's, read back by the shipped transcoder, a page over `ENC_MAX` refused in words |
| `node tools/nets/test.mjs [--set <dir>] [--no-browser]`, `node tools/nets/test-convert.mjs [--keep <dir>] [--time] [--no-browser]` | `tools/nets/`, NETK, DRAW, NETD; `tools/studio/engine/netconv.js` | about two minutes, and about one (`--time` two more): the parts (`tools/nets/SPEC.md`, "Tests"); the conversion: the bundles, the ZIP reader and writer, the seeded layout, a 600-node dataset converted in Node and in headless Chromium by the studio's module from its folder and a ZIP, every file the same byte for byte, the thumbnails within a stated tolerance, Cancel; blank x, y, z taken as no layout (its columns replaced), a ZIP entry locked with a password refused, a picture's size read from its header (PNG, GIF, BMP, JPEG, WebP) |
| `node tools/studio/test-ik.mjs` | `ik.js`, `bodies.js`'s grips, the puppet scene | about a second, 79 checks at v299: the tracker solver against a rig's truth, and a headset alone; (v299) the bodies' bound: every vertex, glow and pool of light of a posed body inside `shared.js`'s capsule (`EYEC`) with 5 cm to spare over 200 random poses (heads 0.3 to 2.1 m over the floor), a glow's spread within the margin |
| `node tools/engine/same.mjs`, `xrsame.mjs`, `panelsame.mjs` `<before> <after>` | a change meant to change nothing in the shared engine (v270 is not one: the stick direction, the hosted screen and the hints differ by design, so `xrsame` and `panelsame` against v269 differ on purpose in a carry's reach and the panel's foot hint) | pictures, headset values and panel draws of two checkouts compared. `same.mjs` gives 0.00% at paused moments; explore mode moves by itself (0 to 3%, nmd up to 19%); a set still building: run again with `--wait 3000`. Since slice S1 `xrsame` and `panelsame` are steady (base against base: 0 differ for all 25 stories they open; `landing` is named as one they cannot; drawlab, not in their list but taken by `--keys`, is 0 in `xrsame` and differs base against base in `panelsame` at 11 moments, its pictures scene's line on how long the page file took to read, measured in real time: 7 December 2026) and are the proof every later slice of the independence plan rests on: both wait for the sets' build (`GL.jobPend`), stop the page's frame loop and run each block on a fixed clock (`performance.now` steps 1/60 s once a simulated frame) and a seeded `Math.random`; `X.t0` and `X.sway` are put on that clock. `xrsame` (v290) also records each label's look (words, style, canvas size and a hash of its pixels, texture and material flags; not where it sits) in the block `lbls`: every chapter at seven moments, explore, labels in 3D, a selection in nine stories that makes 'extra' labels, three drops of every made label, and the programs linked. `xrsame`: `--exact` (no rounding, tolerance 1e-9 x max(1, abs a); the default rounds to 4 places, 2e-3); the head seated at the smoke test's `XR_SEATS[0]` (`--origin`: as before), `place2` after the head moved 0.6 m toward the scene; the dot's turn; an aim at the first pick (a sweep; the tutorial at its second node); the sticks and the footer's Zoom (`orbit`, `xrMinD()`); the press table (the found pick still and dragged, dive's ladder, pass's sea with and without the shark, flock's sky, robots' and tutorial's floor) with a log of the story functions a press calls (wrapped by name through `peek`; one that cannot be rebound is printed); (S3) also `orbit.held` after the press, `buzz`, the globe's `startDrag` and `dragGlobe` and `renderAll` in the log, the sets' `steer`, `crumbs`, `scatter` and `signal` with what each answered, and every effect a press sent (`HOST.collab.effect`, not the quiet ones); every story's press at the scene's middle and on a panel button, each still and dragged; dive's globe and a ladder press in story mode; pass's sea through its real hover (the shark turned off mid-drag) and its globe; and presses made straight through `xrPress` on a made-up hover (`direct`), for branches pointing never reaches: the Stories cards open, a kind not the story's, robots' pile off the floor, the tutorial's node out of range (flock with four falcons up, a real state); (the S3 review) lbi's and nmd's index click on 0 and on -1, pass's sea press through its real hover with the Stories cards open, the sea held by a grip and in story mode, dive's ladder (its real hover) held while the aim turns off its plane (`awayAim`; `probe` records the loose hit there, null), still and after a move; pass's shark start height in `sea-send` is left out by name (the live school's height, moved by the real frames each page drew: base against base differed about one run in three), printed; cdk5's tip across a scene switch; (S2) the tip across its 100 ms rule on the fixed clock (`tipRun`: away, back on the first pick, a second pick at once, the first again, a frame each: the tip's id, time, words, set, point and its sprite and sign), `xrMinD` for every scene life size off and on (`minD`) and Zoom at half the distance from every view of every set (`zoomViews`); (S4) every controller's record also has the hover's every field a reader uses (x, y, z, menu, the panel, u, v), the dot's place, the tick key and the ticks since the last record, and the point table (`a.pt`): each branch of `xrPoint` a frame at a time (the scene at aims round the room, from 20 cm over and 10 cm under the floor, a key's own points (`PTAIM`: the tutorial's hub, two nodes after it, between two nodes, its target) with and without the panels and in story mode (`PTSTORY`: the tutorial's target, which shows only there), a panel button two frames running, the shell's things through a stand-in for `HOST.collab.ray`, away from the station, the Stories cards open, the world hidden, story mode, a controller gone or hidden while it carries, a carrying hand's trigger, a press and a slider held and moved, the sticks in each of their conditions, the second controller), each with the view, the rig, the world and a log of `buzz`, `xrPress`, `carry` and `xrLetGo`; PREs (nmd, endo, pet life size; lbi's path ends; cdk5 inside; the exposome's inside view); story mode at 0.1, 0.5, 0.9 of `T_END` and the exposome's cloud chapter; (S2) `xrStars` on and off from dirty stars (shown and hidden, size 0.77), in VR and AR (`XR.clear`), a story with no stars given a stand-in object for the call (`end.starsT`); `xrOnReset` first from its state made dirty (`XR.needRecenter` false, `XRR.reset` false, `XRR.move` a stand-in) with a transform, one whose getter throws, none and no event (`end.resetT`), then as before; END with `XRR`, `XRF`, robots' room and player. The state the stories' `enter` and `end` listeners put back (`XRF`, `XRR` and its seen list, `XR.lifeOff`, `lifeTo`, `lifeAt`, `XR.room`, `pf`, `pt`; robots in its box room before END) is made dirty before `xrEnterScene` and again before `xrEnded`, and recorded straight after (`enterOwn`, `end.own`): a first pretend session starts clean, so without the dirt a listener that forgot a line ran as a no-op and passed (the S1 review: robots' `XRR.seen.length = 0`, its `setRoom` line, an emptied tutorial or pass listener). Each dirty value no enter listener touched is put back, so the later blocks run as before. `panelsame --sweep` (v291; its own switch, it doubles a key's time; `--no-clicks` leaves the clicks out): at each moment it points at every region of the main panel and footer, pairs of them, then at nothing, ticking 5 times, and records the canvas hash, whether a fresh whole paint of the same state matches it (the stale check), the texture against the card (equal, `lag`, or a tear within 1 px of a sent rectangle), the signature and regions, and the counts of draws, whole uploads, band sends and hover patches; `--ab engine.hover=1` runs it with the patches on in the second copy (counts reported, stale still checked); `tools/studio/same.mjs` gained six frame-by-frame moments last in its block (`t3:idle`, `t3:soon`, `t3:bar`, `t3:fade`, `t3:clock`, `t3:picker`) and NOISE for the footer's signature string. `panelsame`: 4 frames by hand a moment (the scene not drawn) instead of 400 ms of real time (`--live`: the old way); the click-through (every `tab:` button and footer button at explore mode and each tab, the state after it); pass again in German; the keyboard open where a story has one (`KROWS`), on each tab that draws it (found in both copies by painting each tab with the keyboard shut and open: lbi `protein`, nmd and endo `genes`, airports and proteins `airport` and `path`, spatial `protein` and `path`; a list that differs, or a story with `KROWS` whose keyboard no tab draws, is reported; until the S1 review the moment stayed on the Scenes tab and painted no keyboard); pass's `orbit.to` after a click is left out by name (its camera follows the fish school, a live simulation), printed. (S5) Each frame by hand also ticks both panels as a
headset's `xrUpdate` does, and each moment records each panel's redraws (draws, whole uploads, band sends) over its
frames and over a quiet stretch of 24 frames after it, compared exactly; story moments enter story mode afresh; every
story also gets the hint's states (free, anchored, a later chapter, `curCh` unset, a stand-in shared room with the grip
unlocked and locked, one placing at an All stories circle, the shell's home unable to show the Stories screen), a tab
pointed at (the one on show and another) and its own moments (`EXTRA`: cdk5 inside and out and its Whole scene from its
views, the tutorial's practice paused, at each mark and running, dive's switch off, lbi's side view and its keyboard left
open on Scenes, robots' room setup offered in a stand-in virtual room so that its room line is drawn (the S5 review:
until then `XRR.kind` stayed empty and the line was blank), once still looking for the room and once in a real room, and
a pane too long for it); robots' live rows (`P.lb`) are compared; the
click-through also runs at the keyboard moments, at two story moments and at explore mode's header buttons, and after
each press records its redraws, each panel's signature and a fresh paint, and whether the panel as left was stale; what
each key reached is printed; `--only <regex>` picks moments (a deliberate change's run); the sound switch is not
pressed, pass's sharks are held and ppicell's build time is read as N, each by name. All 25 keys run in one command in
about 210 s. `xrsame` (S5) also presses lbi's and pass's tabs through the real press path with the keyboard open, and
logs `showTab`. `xrsame` (S6) also runs the placing block `place`: the story's own `frame(now)` in a pretend presenting session (the render a no-op), so the frame hands `xrPlace` its dt as a headset's does, each frame's `GL.world` position, quaternion and scale, `XR.R`, `XR.hitR`, `XR.target`, `XR.globeBase`, `XR.inW`, `XR.inV` (cdk5's; the exposome hands its inside view to `xrStandIn` and keeps none), the cap and explore's view recorded: every key in story mode (after a long gap, after `lastNow = 0`) and explore (the scene's authored default, a view nearer than any zoom and one far out, the pole, the hands' size, place and turn, moving freely); cdk5 at story times 5, 10.5, 20, 35, 45, 151, 264, 383, 401 s and in explore (default, nearest zoom, a page's views at the size law's bounds, a target off the map, the pole), Stand inside eased in and out and snapped, at XR.size 1.37 moved and turned by the hands and moving freely; the exposome at 0.0002, 0.005, 10, 51, 100, 300, 493, 510 s, the cell's and the globe's cap easing in explore, From inside eased in and out, the first frame after the cap is reset and a frame after a 5 s gap; last, both stories' story weight at 0.005, 0.0015 and 0.0005 as the first window opens and closes, and cdk5's explore ease out from 0.012 to the snap (standing inside's threshold, 0.001, from both sides: the S6 review's deliberate change of cdk5's to 0.01 passed unseen before); dive's press stamp `X.zts` (the wall clock's ms) is left out by name. Both: `--b-texts <dir>` serves the second copy's `packages/<key>/main.js` from `<dir>` (a base's texts on this checkout's shell); seconds per key and per run printed; batches of about 8 keys fit `timeout 590` (xrsame about 60 to 80 s a batch, panelsame 35 to 55 s; since S6 xrsame's 25 keys run in one command of about 230 s). `node tools/engine/progdiff.mjs <base dir> <key ...>` (`--quiet`, `--max n`): both checkouts' `build.mjs --full -`, comments, spacing and blank lines out (`hooks.mjs`'s `norm`), a line diff and its count. `node tools/engine/hooks.mjs [key ...] [--check]` (in `all.mjs --check`): each story's replacements of shared headset and panel parts as hook, todo, own or NEW, the stated names read with `typeof` (`tools/packages/SPEC.md`, "What a story fills, states and hears") |
| `node tools/engine/xrsame.mjs <base dir> <dir> --exact --keys studio`, `node tools/engine/panelsame.mjs <base dir> <dir> --keys studio` (`[--out <dir>]`; 5 December 2026) | a change of the studio's headset or panel text (`tools/studio/engine/e8_xr.js`, `e9_panels.js`) or of a part the studio takes, meant to change nothing | Both hand the studio key to `tools/studio/same.mjs`, which opens the generated test scene in two copies and drives the studio by hand on a fixed clock with seeded random and a pretend headset, recording state value by value (about 15 s for `xr`, 23 s for `panels`). Exit 0 means the two copies are the same, 1 that a moment differs. A count of calls that differs fails the run unless its table `CNT_OK` names it with a reason; a value in one copy only needs a `ONE_SIDE` entry. New moments go into the last block (or a new one after it), because the clock and the random numbers run on from block to block. The head comment of `tools/studio/same.mjs` lists what every block drives and what no moment reaches. Since v290 `same.mjs` also watches `compileLate` (it fails when anything but a label's sprite or sign, or `XR.warmed`, reaches it, or a texture passes the label's cap) and records `labelWords`, the texture flags and the card's texture count round a drop. |
| `node tools/engine/textsame.mjs [--from <harvest dir>]`, `node tools/engine/fontsame.mjs [dir]` (slice T1, 5 December 2026) | a change of the shared text parts (`vfont`, `wrapLines`, `textBlock`, `fitText`, `fitTitle`, `vButton` in `tools/engine/e6_panels.js`), of `labelPaint`'s text or of the fonts' late clear (`xrEnterScene`, the home's font check) | `textsame`: the helpers as they were at networks-v288, frozen inside the tool, against the checkout's, in headless Chromium with B612: the calls panelsame harvested (`node tools/engine/panelsame.mjs <base> <base> --harvest <dir>`), every string of the stories' sources at the panels' fonts and widths and where each answer turns (each line's true width, 0.01 px either side), edge cases (soft hyphens, combining marks, other scripts, NaN and undefined widths, numbers as text) and fitText at every cut form of each edge text; 0 differences, the cases counted (`--strings 1`: a quick run of about 8,000). `fontsame`: random font operations (setFont, direct sets, save, restore, reset, width and height sets, refused strings) on a story's main panel and two tagged canvases against plain ones, the memo's caps (TXW.n at most 20,000, TXW.wn at most 3,000), and fonts held back until after a first paint in a story (with and without `xrEnterScene`), the home and the studio, each against a page that had the fonts; about 45 s, 0 bad. Each fault of the review (restore, reset, a width or height set not forgetting; a late clear or the caps removed) fails one of its checks. `panelsame --count` (with `--harvest <dir>` and `--ab k=v`) prints `measureText` calls and real font sets per fresh paint and warm repaint, reporting only. |
| `panelsame`'s keyboard moments `kq:<name>` for endo, nmd and lbi (`KQ`, step 15, 7 December 2026) | a change of the search parts or of a story's search | the keyboard open with a query typed: nothing (lbi's tip), a name with suggestions, one with none, endo's digits (`SNAP2`) and cell part, nmd's process, lbi's route (`TP53 TO BRCA1`) and both ends while routing; at most of them every key, suggestion and the last key (Choose, Close, Find route) is pressed and the state after compared (`clicks: 'all'`); before them the keyboard was compared only with `ab` typed and no key pressed |
| `panelsame`'s pass moments `cell:prot:0` to `7` and `cell:move:0` to `6`, each also in German (slice T2, 6 December 2026) | a change of the pass story's cell pane | the cell tab with each quick protein picked (its partners named by place) and with each move played: the story's own measuring lines there, which no moment reached before (a fault on them passed every kept proof) |
| `node tools/engine/pack.mjs --check`, `node packages/<key>/src/build.mjs --check` | every push to `dev` (both in `tools/engine/all.mjs --check`; pack's also in `tools/release.mjs --check`) | v276: `engine.js` is what the parts and the kit pack into; a story in the form (`story.json` `engine`: every built story, lbi since slice S1) has a current `main.js`, the program put together from it (by `late.mjs` on the sources' parts and by `engine.js` as it is) is byte for byte the program the build pastes the old way (`--full <file>` writes it), and its `needs` is 276 or more (`tools/engine/story.mjs`, which every story's build ends with); `pack.mjs` (both ways) also fails when `late.mjs`'s split of a parts file differs from `parts.mjs`'s or a build that reads `kit.js` pastes it otherwise than `kitText` |
| `node tools/engine/test-groups.mjs [--keep]` | `tools/engine/groups.mjs`, a group, `tools/engine/defaults/`, the duplicate-name check in `story.mjs` (slice P1-3), the part-reach record (`src/program.json`, `programText`, `programCheck`, the lines `all.mjs` reads) | no browser, about 3 s, 87 checks at P1-3, 97 at P1-5, 91 since the six `e5_xr.js` copies were deleted on 7 December 2026, 114 with the record's 15, 116 at v323 (the record: the same text twice, LF, no path or time, a comment leaves it, code changes it, a made-up package's missing, current and changed record; `@chapters` and `@init` pinned; a story's own `cam` or `hp` beside the block part refused by the build's compile of the whole program, `-initKeys` and `-chapterItems` keeping the story's own): the groups well formed, each group's lines pinned (`PINNED`: a group changed on purpose gets its new hash written there), `-name`, every refusal with its file and line, a line ending in `\r`, defaults taken and kept, the files equal to a default (may go), each kind of duplicate refused with both places named, and every real story's build clean (`build.mjs --full -`, nothing written); its made-up stories go into the system's temporary folder and are removed when it ends (`--keep` leaves them). What it cannot see: a `main.js` out of step, which `tools/engine/all.mjs --check` proves |
| `node tools/engine/test-draw.mjs [--no-browser] [--pics <dir>]` | the shared drawing parts (step 10, slice P1-6) | about 4 s with the page, 119 checks since `MOLC`'s two copies (job `7fas`; 51 without the page): `MATHS` against known values and against the copies the sets keep (each read from its file and run), `SLICE` sliced against all at once, the `.mol` coarse list read and fitted as `tools/mol/build.py` fits it; in headless Chromium `BALLD` (draws, points, triangles, the budget, a ranged upload, a pick against a walk of every ball, the fade's halves), `LABELD` (300 labels sent a slice at a time, each its own rectangle, no whole page sent, a hidden page not drawn, a label painted again moved out of its page, its pixels against a sprite each: under 10 % differ by more than 16 far off, the page's mip levels against a sprite's own, under 1 % close) and `MOLC` (levels, draws and triangles within its budget, the margin and the cross-fade, a seek giving a crowd made there); the fix round's (a forced level, a kind with no surface, a threshold of 0, a fade turned round, `moved()` in slices, colour spans a window a frame, `LABELD`'s page in a slice of its own, labels hidden until the page's levels hold them, places let go and taken again, a large canvas scaled down, `sort`, `SLICE`'s late count); the second look's (3,000 molecules jumped into and out of with far bytes sent 4,096 balls a frame, the card's bytes followed from each update's range: no hole in any frame; `moved()` then `count()`; `BALLD.send` with spans every frame on both sides of where it stopped, and one longer than the window; no page made before a label needs it; a still eye sorting after a move; a reused place pixel for pixel against a place of its own; a context lost and restored through `WEBGL_lose_context`); `MOLC`'s render state (after job `7fas`: at rest every draw is `molInstanced`'s very WebGL program and state, no `discard`, the dithered copies empty and hidden; while hundreds fade the dithered copies hold exactly the surfaces whose byte is under 255 and draw after every whole copy; once nothing fades no dithered draw is left). What it cannot see: frame time, the mip levels' cost on a Quest, legibility |
| `node tools/engine/test-globe.mjs` | the globe parts (7 December 2026; `tools/engine/SPEC.md`, "The globe parts") | under a second, 48 checks at first, 77 with the globe template's floor (the merge with `dev`, 7 December 2026), 78 at v323, no browser: places, poses, the waypoints' unwrap (the date line both ways, east), the easing, `globeShows` and `labelFade` behind the globe, explore's zoom limits, the legend, the timeline's `globe` events |
| `node tools/engine/test-uses.mjs [--keep]` | `uses` (step 15, slice P1-8): a build's list of sets, `use()`, `--uses`, `tools/engine/uses.mjs` | no browser, about 10 s, 28 checks since the fix round (a file taken whole and cut recorded once each way; `all.mjs` and `uses.mjs --of` refuse a file that is not there): on a made-up app in the system's temporary folder (a copy of `tools/engine`, a giving package and a taking one from hello; removed at the end, `--keep` leaves it) the list builds the same whole program as the files pasted by hand, `{ use, upTo }` the same as the cut by hand, `--uses` prints what the build takes and writes nothing, `use()` in a build's own code recorded, and each refusal with its message (a set or story missing, the story's own set named with its key, a marker moved, a spec leaving the package, an own set missing, an entry of no form); `usesTable`, `reaches` and `handReads` there; on the real builds every `--uses` runs, lbi's `body.js` reaches lbi, micro, ovary, pet, topo and zoom, airports' `model.js` reaches airports, the exposome and pass, and no build reads another story's file by hand. What it cannot see: a `main.js` out of step (`all.mjs --check`) |
| `node tools/engine/test-timeline.mjs [--keep]` | the timeline as data (step 16, slice P1-9): `tools/engine/timeline.mjs`, `bake.mjs` | no browser, a few seconds, 83 checks (63 before the narration as data): `tlNorm` (sorting, fields in their kind's order, defaults, each fault's reason, at most 5000 events, a copy's label words cut down to text with `<b>`, `<i>`, `<br>` unless the story's own: an `<img onerror>` and a script as text), `check`'s faults, the narration as data (airports' file with no fault and in its one form byte for byte; each narration fault: a field, too few pairs, a pair, times that do not rise, an end of a chapter the file lacks; the paste (`about` left out; a file without one pastes as before) and the fingerprint unchanged; the part `tlNarration` run in a vm (copies of their own; no ends, `{}`); airports' `main.js` holding the file's; `narrationWrite` replacing the sync and ends and keeping the rest, a bad table and a file with none refused, the file left; a bake of an airports copy keeping the narration), `storyFaults` (hello none; a panel line the text lacks, a line twice, a set the story lacks; a line no event times a warning), the fingerprint (another key order, event order, about and notes the same; an event moved by a millisecond another), `format` writing hello's file byte for byte with its notes, `pasteText` and `extract`, hello's `main.js` holding its file's print, `read` failing on a fault; the bake on a made-up app (hello's file in the system's temporary folder): the differences printed (moved, added, removed, a longer ramp), `--dry`, `--check` before (1) and after the bake (0), a bake again writing nothing, the file written in its one form with the file's own notes over a copy's stale one, a copy's `layout.json`, arrangement and timeline read, from an in-process relay (the password a header only, never printed; 401 and 404 said; an address with a user or password refused, unprinted), and each refusal (another timeline, an event that is not one, names the story's timeline lacks, a label's markup, a line twice, another story's copy, no timing, a story without the file) |
| `node tools/engine/test-bake.mjs [--app <dir>] [--keep]` | the studio's timing and the bake end to end (step 16) | Playwright and a relay of its own (`--static <app> --scenes <temporary folder>`), about a minute, 58 checks (40 before the voice lane): a hello copy made by `HOST.arrange.copy`, its Timing button in the studio's pane, the lane view's lanes, moves by known amounts through the view's own paths (`seqViewDrag`, an Alt copy, the arrow keys, the length field and Enter, Delete), Undo and Redo, Save into `layout.json` (the copy's other fields kept), the copy played with nothing dropped, `bake.mjs` from the relay (`--dry` names each amount) into a made-up app built there, the baked `main.js` served in place of the app's: the same `TR`, waypoints, turns, cues, spans, labels, panel lines, chapters, end, state and camera as the copy; `--check` then holds (0) and a bake again writes nothing; the copy on the baked story drops its timing as made on another timeline and plays the same; a copy whose timing was made on an older timeline opens from the story's own with *Save* enabled; a copy's `<img onerror>` label plays as text (no image, no script) and, with the shortcuts' ramp moved past the lane's two others, the snaps follow it (`tlAt` by its values); an airports copy's Timing: the voice lane (at least 25 spoken lines, the title's and a line's words with `${...}` shown as an ellipsis, no silent, credits or button line, each at its line event's time, the intro's last ending at 11.35 s where its words end), the lanes below it, a press on it changing nothing, a drag of a panel line leaving it, the view one lane taller for it, airports' lanes scrolled beneath it by Shift and the wheel and back by the wheel over their names (no hit over it), the words read past braces in strings, nested templates and a tag of the line's own name (airports' `paths.def`); hello's timing with no voice. hello needs 312 and airports 321: until that release, `--app` a scratch copy with `VERSION` and `whatsnew.json` bumped and `node tools/release.mjs` run there |
| `node tools/engine/test-panes.mjs [--keep]` | the panes and state described once (step 13, slice P1-7): `PANES`, `XDEF`, their parts and the `v` rule; the search parts (step 15) | no browser, a few seconds, 126 checks at step 13, 155 since step 15, 166 since its fix round, 200 at v323 with the new pane rows and the part-reach record (a `PANES` search row in a fake pane: its head and box escaped, suggestions typed, marked, picked by Enter and by a click, none, Enter with none marked, the box kept across a redraw with the rows round it written again, an open list written again from the matches and a shut one left; in the headset `searchField`, the keyboard while open with no `KBD` (the default hint, a note's own colour, Choose, Close, the keys), a suggestion pressed, a tab whose search row the headset does not draw keeping its pane; `sigMainX` with the keyboard; `needDecl`'s search names, a search row's (`SEARCH_ROW_DECL`), `paneSearch`, `proof`'s `SEARCH_ROW_FLOOR`): each row kind's page HTML written out by hand, every button clicked (its act, a chip's id as `data-act` and `data-v`, a custom row's `acts`, the ctl and scene fallbacks, a click not taken) and `paneInput`; a `head` above a stats row, a sub and a custom row on both sides; ids and values with `&`, `<`, `>` and `"` escaped on the page and their acts found from the decoded `dataset`; `drawPane` against a twin drawn by hand with the same drawing parts (the same calls in the same state and the same regions, at three heights of the panel) and each region pressed; `XDEF`'s `xFirst`, `collabState`'s keys in order, `apply(state())` calling no setter, a full state through the setters in order, every kind, `in`, `ok`, an entry of two taken only whole, unknown, missing and bad fields never read, another `v` ignored, `sigMainX`; the `v` rule on made-up packages built by hello's `build.mjs` (`--root`) in the system's temporary folder (removed at the end; `--keep` leaves them): the first record, a field added under the same `COLLAB_V` refused by the write and `--check`, a raised `COLLAB_V` recorded, a story without one told to add one, a missing record, a kind that is none, an empty `XDEF` accepted, a spread refused, `HIDE_CTL` and `OWN_CTL` in the record, a part that needs `XDEF` or `PANES` in a story without. What it cannot see: a real story's panes (`panelsame` and the builder's state runs) |
| `node tools/engine/pagesearch.mjs <before dir> <after dir> [--keys endo,nmd,lbi]` | the page's search box of endo, nmd and lbi (step 15: `searchBox`, `attachSuggest`, a story's `matches`, `searchItem`, `searchSkip`) between two copies | Playwright, a few minutes (each story opened twice): in each copy the story in explore mode on its search tab, the same steps (focus, a query typed, the arrows, Enter on a marked suggestion and with none, a suggestion clicked, cleared, Escape, no match, a blur; lbi's route typed and entered, its From and To fields picked, Find route), and after each the box's HTML, `#q`'s value, `aria-expanded`, the list, the info pane, the address, the focus and lbi's route fields compared, and the page errors; exits 1 when a step differs. A scratch test of step 15's builder, kept since its fix round. What it cannot see: the headset's keyboard (`panelsame`'s `KQ` moments), a `PANES` search row (`test-panes.mjs`, no real story has one yet) |
| `node tools/packages/scan.mjs --check` | every push to `dev` | `packages/index.json` is current and no folder in `packages/` is left out |
| `node tools/packages/check.mjs packages/<key> [--build] [--load] [--phone]` | a package or the template | the package rules of `tools/packages/SPEC.md`, one line a finding (`FAIL` or `warn`); since 7 December 2026 also the story rules' warnings read off the story's own code (`random`, `alloc`, `traverse`, `timer`, `sig`: `tools/packages/lint.mjs`, `AUTHORING.md` section 8, `docs/agents/packages.md` "Checking one"; never a failure; `// check: allow <kind>` keeps a meant case; tested by `node tools/packages/test-check.mjs`; `check.mjs --engine` gives the same warnings for the engine's shared parts, `tools/engine/e*.js` part by part and `kit.js`, and exits 0); `--load` runs the package's code in a page (read it first), `--build` its build script. The example `packages/hello` passes with `--load --phone`; a hidden package the shell refuses to start (landing, v270) is a note under `--load`, not a failure (v283); every hidden package failed `--load` until v301 (the check's page then had no card, and `HOST.openPicker`'s focus in `index.html` threw *Cannot read properties of null (reading 'focus')*; v301 skips the focus when there is no card) |
| `node tools/packages/test-check.mjs` | `tools/packages/check.mjs`, `tools/packages/lint.mjs` | no browser, under a second, 64 checks (7 December 2026): for each warning kind a made-up story that warns and one that does not (a guard, a branch, a function only defined, a timer that stops on `LOAD.gone`, a search box's short blur timer, a `dispose` written with its `return {` indented, `// check: allow`, a live simulation's key), several on one line said once, one run of `check.mjs` on a made-up package in the system's temporary folder (exit 0, the `warn` lines with their line numbers, `ok, 3 warnings`; a `main.js` built whole gets a note), and one of `check.mjs --engine` (exit 0, each warning naming its file, its line and the part that holds it) |

## `tools/sfx-cues.mjs` and `tools/sfx-render.mjs`

After changing a story's sound cues, run `node tools/sfx-cues.mjs
http://127.0.0.1:8123/ <key>` (seconds; `all` for every story and the studio; the app's own stories on either set of cards, the Experiments set's too since v189): every name a sound the shell knows, every place finite, every time within
the story, 6 to 60 cues (the tour up to 80, the tutorial up to 70; the flock, the robots and the studio at least 1), at most 4 onsets in 3 s outside a marked sequence, no two of
one sound closer than its gap, at most 6 cue voices and 2 continuous sounds at
once; then render the story's track for the owner (`node tools/sfx-render.mjs
http://127.0.0.1:8123/ <out> --story <key>`) and report how it sounds as unheard.

## Known red results on this machine

Running is free; chasing red costs tokens, and most red results were the test's or the machine's (AGENTS.md, "Testing").
These are known, so a red there is not a regression until proved otherwise. Where a line gives no cause, none is
written down in the repository: the first person to chase one writes it here and in `docs/history/testing.md`.

| Where | What is red | What is known |
| --- | --- | --- |
| `tools/bench/test.mjs --only studio`: *studio-edit (shortened) ... did not change while held*, then move, undo, panel and the measured table | red in most runs on 29 November 2026, at v243 (HEAD, a timing probe added) as at v244 | the machine's: software WebGL stalls 3.8 to 4 s in single renders (programs compiled) about when the job's `edit move` begins; the pretend hand's button events are timed by the frame's clock, one a frame, so after such a stall the grip goes down and up in consecutive frames and the hand never moved (its circle is over by then). Green when the stall falls elsewhere |
| smoke, `anchored placement: no word while the saved place is being looked for` | no longer (row K, 27 November 2026) | the test's: its `N.wait` of 60 ms ran out during the first frames of a story just started under `--only`, so the status said *not found* before it was read. Now 2 s, and frames until *not found* (up to 10 s) instead of one sleep of 100 ms: it proves the status says *Finding* while the place is looked for and *not found* once the wait has passed |
| collab `--walk` (`walkRound`): the `headAt` crash | fixed (row K, 27 November 2026) | the test's: the room-on-this-device block walked to the flock's station, and Arrange all never places Experiments, so `headAt(undefined)` threw. It walks to a station the room has |
| collab main run: *a late joiner gets the stations, the clock and the explore state*; `--all`: *a page joining the room follows the arc*, *a card pressed there picks its story for everyone* and every arc check after it (then *allRound threw ... reading 'add'*); `--datanet`: *a fourth page joining ...* | fixed (8 December 2026; red on v320 to v323) | two causes. The app's: a page joining by `#s=XYZ` starts its own first story (airports) after up to 1.5 s, and one that finished loading after the page had followed a station (or taken the arc) counted as the person's own story and stopped the following (`own story` in the page's `__collabLog`); since then that start is no one's (`HOST.collab.booting`, `docs/agents/shared-rooms.md`). The test's: `allRound` pressed the headset's card by its index in `HOST.menu.cards()` right after opening the Experiments set, while the arch (`HOST.home`, rebuilt only in its frame) still showed the main set, so it pressed nmd; it now steps frames until `HOST.home.cards()` names the story (`pressCard`) |
| collab main run, pretend-headset part: *headset: unused, the menu closes by itself; a ray resting on it keeps it open ...* (`idleHeld`) | flaky under load, row K's `--quick` | the test's: the ray counts as use only in a frame that finds its rest under 250 ms old (`shared.js` `hovOf`), and with `menuIdle(600)` one or two long software frames closed the menu. Since the review round the hold is 3.2 s against an idle time of 1.5 s; not yet run green at load |
| collab main run: *a room on this device: Re-align with nothing to line up with keeps the stations where they are (the menu fits, also with a long note)* | intermittent (red in two `--quick` runs of three; red in both runs on v227, the full one and a `--quick`, not compared with v226) | the Circles tab drawn with only its header and tabs (vis 264 px, panel shown); cause not found. The check's detail now prints the rows drawn and whether the panel shows |
| collab main run: *headset: in explore mode Recenter also puts the view back where the story put it there (not where the room had turned it), for everyone at its circle* | once, in v227's full run; green in a `--quick` run alone | the check's own 6 s wait for the turned view never saw it applied (`rcThere` false), so Recenter was never reached; taken for a timing flake on a loaded machine, cause not proven |
| collab `--token`: *the right one is accepted ... the field goes* | no longer (27 November 2026; red on v225 too) | the test's: the dialog redraws through `changed()` 60 ms after the password is accepted, about 45 ms after the room opens, and the field was read once at once (measured: open at 40 ms, field gone at 85 ms, read at 100-130 ms; a busy machine read it first). Now waited for, 5 s: it proves the field goes |
| collab main run, pretend-headset part: *with tracked hands two quick pinches ... open and close the menu* | red once in the review round's `--quick` at a load average near 10 (`pinch2Closed` false, so every later pinch read the menu still open); green in the next run at 5 | timing under load: a pair must land within 0.4 s, on timers the loaded page runs late |
| collab `--places`: the budget and one-anchor checks | red once (q10: `fit10` null, the *places fitted* log never came), green in four other runs | cause unknown |
| collab, timing under heavy load | green alone or in the full run | smooth steadiness, preview keys and keyboard rate, the p2p clock *without a jump*, the studio voice *heard* timing, `--near` rejoin |
| smoke `studio sequences`: *a second page at the same held room time draws the same moment* | no longer (row K) | the test's: a fade's alpha steps with each frame's dt, and both pages' own frame loops ran between the test's held frames (page one, older and busier, 0.75 against page two's 0.25 at 1.6 s). Both loops are held for the comparison: it proves two pages at the same held room time, stepped through the same frames, show the same moment |
| smoke `spaceship: pickups (times shortened)`, *rapid fire for a second* | flaky (5 and 8 bolts seen once each, none in row K's runs) | rapid fire was off for all or part of the second, on the test's own clock; no cause found by reading `ships.js` (`take`, `land`, the shot interval all on the frame's time). The failure now prints the ship's rapid time, health and log, so the next red names it |
| smoke `--only studio` as one run | timed out at 900 s | it is every studio block, about a quarter of the run: `--block studio` is the main block alone, `smoke-all.mjs` the rest one by one |
| smoke `headset settings`, *panels per story*: *on the Stories screen ... its panels shown false* and *no panels or cards lines in studio* | no longer (row K; red at the origin too, so not the seat's) | the test's: the headset draws at most one Stories-screen card a frame and shows a card once drawn, so three frames were too few (now frames until all show, 60 at most); the studio's line goes on with `&& !gogHide()` since v203 (the shared part is what is checked now). Its Story-tab press waits for the foot bar drawn again in story mode |
| smoke notices read as "the last one" (`stick moving`'s walk notice, `headset settings`' *Frame rate: on/off*) | no longer (row K) | the session's own first notice, *The menu*, comes 2.5 s of real time in (`shared.js`) and on a loaded machine lands after the one the step reads: the steps read the latest notice of their own title (the frame rate's: given since a mark) |
| smoke `headset settings`, *the frame-rate read-out in the headset*: *the read-out does not show plausible numbers* ("Measuring") | no longer (27 November 2026; red 4 of 4, at the seat and the origin, on v225 too) | the test's: its loop stopped once `HOST.perf`'s second was in, while the shell's frame rate (`shared.js` `tick`, `FPS`) counts its own second from the session's first frame, here in the loop's slow first iteration. It now waits for the read-out's *N fps* line as well. The app is right to say *Measuring* for a session's first second |
| smoke `phone ar`, *the welcome says how a phone points*: *the notice The menu said []* | no longer (27 November 2026; once in a block-by-block run) | the test's: *The menu* comes 2.5 s into the session only with the 3D menu closed (`shared.js`), and *The full menu* step had it open until about 100 ms before then. The first step now waits for the notice |
| smoke `studio`, *studio v127: Play did not go on from where the slider held it*; `studio live`, *heard ... playing false* | once each in row K's full run (two blocks at a time, another builder's browsers too); green alone | timing under load (the live sound: the trap below, *the output page's live sound starves headlessly*) |
| smoke `goggles: the game on a page`, *the game is not drawn in the scene* | once in row K's runs and once in v227's (green alone), on a loaded machine; then green with the seat and at the origin | a timing flake, not the seat's |
| smoke `headset settings` (*no caption hook*, *the All stories hook lines*, *the focus mode framing lines*, *no panels or cards lines*), `away idle` (*the away lines*), `occlusion` (*the session line*, *CPU depth*, *the request's ladder*: *a TypeError for unsigned-short: [null]*) | no longer (8 December 2026; red for every story on v320 and v323 alike) | the tests': the line checks read each story's `main.js`, whose shared lines are in `engine.js`'s parts since v282 (now `progIn`, the program the shell runs); the occlusion block ended two AR sessions 0.2 s old with a plain `end()`, which AR's ladder (v249) counts as closing by itself, so the next sessions asked for no depth (now `HOST.xr.endOwn`). "Traps for a test writer" has both |
| `relay/test.mjs --watch` (a relay stopped and restarted) | on Windows only: 5 failures about a relay stopped by SIGTERM | they come from Windows, with or without the fix; on this machine `--watch` passes |
| `tools/live.mjs`, the step "within about 2 s" | misses by a little on a loaded machine (seen in v190 and v226) | it allows 3 s |
| `tools/live.mjs`, *TypeError reading 'aXrm'* (airports' `setClosedAttributes` from `enterStory`) | no longer (row K) | the test's: the step after *a shell file touched* called the story's `APP.enterStory` on a page the relay's `--watch` reloaded a second time (one write of `index.html`, two reloads), on a story not yet built. The app calls `APP` only once a story is built (`HOST.putPlace` on its frame loop, `shared.js` after `collab.scene()`). The step waits for a built story on a page that has not reloaded for 2.5 s |
| smoke, `developer mode`: the two *Older and Newer* steps | fail on Windows with or without the v149 fix | they wait for v142 to be served |
| `node tools/bench/test.mjs` as one run | does not end within the 590 s of a foreground command here: 107 passed and 4 failed when cut off (5 December 2026), the same at the base; `--only overlay` is green (still so on 6 December 2026) | not ours: run it in the background or round by round with `--only <round>`; the "about 6 min" in the bench section is out of date |
| `tools/live.mjs` (threw at its first release) and smoke `developer mode`, *tools/release.mjs writes and checks whatsnew/* (no word from `--check`) | no longer (7 December 2026, the airports pilot's fix round) | the tests': their copies of the app lacked `takes.js`, part of the shell since v304, which `release.mjs` reads, so its run threw. Then live's *Reload now* and *a shell file touched* failed (red on `dev` ecd9497 too): they set airports' `sel` to a code (`'LHR'`, `'JFK'`), which its state refuses since v320 (an airport's index, `XDEF`); they now set `A('LHR')` and `A('JFK')` and check that index comes back |
| `node tools/voice/check.mjs airports` | 26 FAIL lines, the same verdicts and words at `dev` ecd9497 (release 320) and after the airports pilot (7 December 2026) | expected: the check is for a voice made by `tools/voice/narrate.mjs` (each line 0.3 s after its cue, every chapter's words ending where `NARRATION_ENDS` says and before its slideshow stop, a jump landing the sound on a line's words), and airports' recording is a person's, timed by ear (silencedetect). It shows only that a change moved nothing; red there is not chased for airports |
| `python3 tools/mol/build.py --check` | red for every shipped `.mol` file since step 10 (7 December 2026) until the models are rebuilt (step 18, or a story's own step) | expected: the files' `src_hash` includes the tool's own bytes, and step 10 changed the tool (the `coarse` list) without rebuilding the files (the brief: rebuild none unless byte-identical). The build also needs scipy, which this machine lacks. `molParse` reads both kinds (`tools/engine/test-draw.mjs`) |

A harness-only difference is never red: WebGL runs in software (SwiftShader), frame rates are low, and anything that
needs a real headset (controllers, placement, comfort, sound, occlusion, ships, frame rate) is untested until tried
there.

## Traps for a test writer

Found only by being bitten (the whole account is in `docs/history/testing.md`).

- **A scratch copy with `VERSION` bumped needs `whatsnew.json` bumped too.** With `sw.js` at the next release and
  `whatsnew.json` still naming the last, the collab round `--arr` fails its two station checks (the page that joins by
  `#s=` never applies the copy) on `dev` as on a branch; with `whatsnew.json`'s `version` set to the same release (and
  `node tools/release.mjs` run) it passes (step 16, 7 December 2026).

- **Steps wait on frames, not time.** In this suite's software drawing a layer's write takes a few hundred ms (Sharp text:
  only that block's page, and any page given Quest Browser's user agent, as the `phone ar` block's Quest is, asks for `layers`;
  every other pretend headset has Sharp text off by default, as a desktop browser does).
- **The pretend headsets stand off the origin: never assume the head at 0, 0, 0.** Since 27 November 2026 every pretend
  headset stands at its seat (`XR_SEATS`, about 1.8 m out in x and z, 1.6 m up, turned by a yaw that is no multiple of 90
  degrees; "The smoke test" above; the exception is `tools/room-test.mjs`, still at the origin), and its controllers move with its head. A check places what it looks at, aims a ray,
  or reads a place in the head's view through `window.__xrSeat` (`p`, `q`, `m`: from the head's frame to where the headset
  has it; the inverse of `m(identity, H)` back), never at a fixed spot in front of the origin facing -z. What it caught on
  its first day: checks that aimed at the menu from the origin (`controllers after standby`, `phone ar`), a test plane
  0.8 m ahead of the origin (`occlusion`), the ship expected ahead of a controller at the origin (`spaceship`), the head
  expected back at the origin (`stick moving`). Before it, a bug that puts an eye at the origin (a draw hook calling
  `camera.getWorldDirection` on three.js r128's eye camera, whose pose is only in its matrix: the exposome's cloud, v212
  to v226, the scene and the rays stuck to the head) drew the same picture as a right one: still check the eye's
  matrices too (the `<key>: draw hooks` step).
- **Collab's pretend headsets stand off their origin too** (row K, 27 November 2026): 1.8 m off their local origin in x and
  z, turned (`SPOTS`, `xrInstall` in `tools/collab.mjs`), one spot per device (browser context), kept across its sessions.
  Give a headset's own spaces as before and compute expectations in its coordinates through `ownPose(page, P)`;
  `{ origin: true }` only when a check truly needs the origin, saying why at the call. Offsets from the head go along its
  own right, up and forward (`byHead`), not the local axes. Every later session is checked to stand at its device's spot.
- **A ray, pinch or grip takes what its ray rested on in the last 250 ms** (`shared.js` `hovOf`); a software frame can be
  longer: date the rest (`hov.get(i).at = performance.now()`) right before firing, as a headset's next frame would. The
  window itself has its own check (*the grip ... takes only what its ray rested on in the last 250 ms*): keep it when
  stamping elsewhere.
- **Since v222 the menu redraws at most 10 times a second unless a press clears `OV.panel.sig`;** calling a row's fn alone
  does neither that nor update the idle clock. `installXR` wraps `menuFind` to clear the sig; give a round that types on
  the menu a long `menuIdle`.
- **Arrange all never places Experiments:** collab's main run adds them by hand (`NST` counts them); a round in its own room
  must Add any Experiment it walks to.
- **A frame can take over 250 ms in software.** So the window for a press's own events coming late is 5 s (`lateMs` in
  `tools/smoke.mjs`), not 250 ms.
- **The pretend controllers are held as a Quest's are** (`HOLD` in `tools/smoke.mjs`: grip -z ahead along the hand, +y
  up; the raised one straight up): they point as a person's do, palms in (v216).
- **The output page's live sound starves headlessly.** It reads and encodes the input on the page's main thread, which a
  page drawing in software (frames a hundred ms and more apart) starves: the pace (50 frames a second), the kbit/s and the
  count of frames are then printed as `note ... cannot be checked here`, never failed; alone the same pipe gives 50 a second
  headless. The owner checks those on a real device.
- **Windows.** On Windows `path.dirname(new URL(import.meta.url).pathname)` gives `/C:/...`, which makes `C:\C:\...`: a tool
  takes its folder with `fileURLToPath(import.meta.url)` (inside a smoke block that loads its modules with `await import()`,
  `(await import('node:url')).fileURLToPath(import.meta.url)`); a search for `import.meta.url).pathname` finds a slip. The Python
  data generators that write story data (`packages/endo/src`, `packages/soil/src`, `packages/topo/src` `data/gen_data.py`) open
  their output with `newline='\n'`, so a run on Windows writes LF too. A checkout whose files are still CRLF (made before
  `.gitattributes`' `* text=auto eol=lf`) turns LF on a clean tree with `git rm --cached -r -q .`, then `git reset --hard`
  (two commands: Windows PowerShell 5.1 has no `&&`; untracked and ignored files are kept: a person's step, never an agent's).
- **`HOST` is a page `const`, not on `window` (v268).** `window.HOST` and `self.HOST` are undefined: an init script that
  hooks the page must test `typeof HOST !== 'undefined'`, and a stand-in script must assign `HOST.home = ...`, not
  `self.HOST.home = ...` (the first run of *start page headset* v268 failed on both).
- **The shell's file copy lists name `home.js` (v268).** `tools/release.mjs` reads `home.js`, so every test that copies the shell
  into a temporary folder lists it: `tools/live.mjs` (43), `tools/collab.mjs` (8776), smoke's *developer mode* release step,
  and `tools/bench/cmd/overlay.mjs` `APP_TOP` (the shell files a bench overlay never carries). A copy without it fails with
  ENOENT. `HOST.curKey` is null at boot and `''` after `toBare`: check `!HOST.curKey`.
- **Test seams on the home (v268).** A pretend hand is tested with a test stand-in for `HOST.bench` (`pre` only), set then removed;
  the Update question is shown by setting `HOST.live.state().ask` and calling `xrTick` (there is no exported `ask()`); frames
  come from `FPS_FAKE`: `homeContext()` steps one every 15 ms (`__fp.step`), `__fp.runUntil` waits on them and `__fp.onFrame` is
  the per-frame hook.
- **A pretend-headset picture harness sets `XR.viewH` to its picture's height.** The dots' size comes from `XR.viewH`
  (default 1600, `tools/engine/e5_xr.js`; `e2_scene.js` makes `uPx = viewH * 0.5 * R`), so a 400 px picture drawn with the
  default shows dots about four times too large and a "covered view" read from it is overstated (found by the dots
  builder, 4 December 2026): set `XR.viewH = 400`.
- **A check that reads a story's lines reads the program the shell runs, not its `main.js`.** Since v282 a story whose index
  entry says `engine` is its own text with `//#use` lines, put together by `engine.js` when it opens (`HOST.loadLate`): the
  shared hook lines (the caption hook, the All stories lines, focus mode's framing, the panels and cards lines, the away
  lines, the session line, `xrWalking`) are in `engine.js`'s parts, not in `main.js`. Six such smoke checks read `main.js`
  and stayed red for every story until 8 December 2026; they now take `window.__prog(key)`, which `progIn(page)` in
  `tools/smoke.mjs` puts into a page (`HOST.engine.assemble` with the globe's land where a story names it, as
  `HOST.loadLate` does; `stories/studio.js` and `home.js` as fetched; `__prog(null, text)` puts a made-up story together,
  the stick moving step's proof that the check can fail). A new check of a story's lines uses it. When the program cannot be
  had (`engine.js` or the land refused, missing or old, a file that gave 404, a part `assemble` does not know), the check
  fails with `progIn: no program for <key> (...; not a missing hook line)`: an engine fault, not a story that lost its lines.
- **A pretend AR session the page ends in its first 1.5 s steps AR's ladder down (v249).** `HOST.xr.watch` counts a
  headset's AR session that ends within 10 s, and not by the page after its first 1.5 s, as one that closed by itself:
  the next AR asks for less (no depth first), and it is kept in `localStorage` `xrSteps` for the next page of the same
  context too. The `occlusion` block's short sessions (the one after the context came back, the CPU depth's) ended with a
  plain `session.end()` at 0.2 s, so the CPU depth's session and the next page's ladder were asked for no depth (red until
  8 December 2026): a test ends such a session with `HOST.xr.endOwn(s)` (the page's own end at any age, v297), or lets it
  live 1.5 s.
- **A byte or hash comparison of a story's assembled program leaves out the `//# sourceURL` line.** `HOST.load` appends
  it with the story's address, which holds the test server's port, so the same program hashes differently on another
  port; with the line stripped it is stable (the engine proof's P4, 4 December 2026).
- **A scratch script that imports Playwright from the scratchpad** fails with `ERR_MODULE_NOT_FOUND: Cannot find package
  'playwright'` (the repository's tools reach it through the `node_modules` symlink, `tools/smoke.mjs`, or
  `PLAYWRIGHT_MODULE`): `import { createRequire } from 'node:module'; const { chromium } =
  createRequire('/opt/node22/lib/node_modules/')('playwright');`.

## Useful URL hashes and the console

The short list, then each story's own explore hashes in a table (the old one-paragraph list is in `docs/history/testing.md`,
"Useful URL hashes and the console"; some stories' `README.md` carry more).

| Story | Explore hashes |
| --- | --- |
| `spatial` | `#spatial&t=95`, `#spatial&explore&tab=moves&move=nfkb&now=1` |
| `proteins` | `#proteins&explore&q=TP53` |
| `lbi` | `#lbi&t=140`, `#lbi&explore&scene=atp&view=network&now=1`, `#lbi&explore&route=TP53,BRCA1` |
| `nmd` | `#nmd&explore&group=Cardiomyopathies`, `#nmd&explore&pick=5:13,11:7` (group:number), `#nmd&explore&walk=5` or `&walk=TTN,DES`, `#nmd&explore&inside` |
| `endo` | `#endo&explore&endo=2`, `#endo&explore&gene=COLQ`, `#endo&explore&tab=method&step=1&k=20`, `#endo&explore&scene=syn&view=cleft`, `#endo&explore&inside` |
| `pet` | `#pet&t=40`, `#pet&explore&tab=networks&net=C_high`, `#pet&explore&organ=muscle`, `#pet&explore&scene=scan&view=ring`, `#pet&explore&life` |
| `micro` | `#micro&t=100`, `#micro&explore&organ=Ovary`, `#micro&explore&tab=age&age=70`, `#micro&explore&scene=atlas&view=volcano` |
| `ovary` | `#ovary&t=200`, `#ovary&explore&kind=follicle`, `#ovary&explore&tab=age&age=60`, `#ovary&explore&scene=section&view=forest`, `#ovary&explore&scene=section&view=kinds&age=60`, `#ovary&explore&method=seg` |
| `qubits` | `#qubits&t=100`, `#qubits&explore&tab=network&net=blurred&cut=random&bits=2`, `#qubits&explore&brick=X2X1&alg=so6`, `#qubits&explore&sum=10`, `#qubits&explore&tab=depth&ex=on`, `#qubits&explore&scene=pairs&view=hoods` |
| `mutation` | `#mutation&t=100`, `#mutation&explore&tab=letters&mix=G` (or `mix=rule&time=0.45&reads=100`), `&tab=rule&model=even&start=C&time=0.8`, `&tab=rule&view=steps&parent=T`, `&tab=tree&seed=3&speed=2&branch=5`, `&tab=stem&src=live&w=20` (`&rebuild=2` its seed), `&scene=tree&view=up` (`up`, `stand`, `crown`) |
| `topo` | `#topo&t=100`, `&explore&tab=patch&r=13.5&tower=on` (`tower=off`: the balls; `view=bars`: the barcode; `lit=loops`), `&tab=cohort&dim=1&view=space&slide=17` (`dim=0`: pieces; `view=rack\|space\|held`), `&tab=scales&dim=1&from=5&to=15` (`to=above`), `&tab=cells&cell=1234&r=4.8&delta=50` (`show=map\|split\|genes\|proteins`), `&scene=slide&mode=points`, `&scene=body&liver=slice`, `&scene=tower&view=up` (`up`, `stand`) |
| `soil` | `#soil&t=100`, `&explore&tab=field&date=4&show=chl` (`show=nh4\|no3\|n2o\|ph`, `line=0\|1`, `fert=0\|1\|2`, `view=jars`; `plot=1` a group of plots, line * 3 + regime), `&tab=nitrogen&wheat=bni&dcd=on`, `&tab=microbes&colour=guild&kind=215` (a kind by its number), `&tab=network&mod=3&rho=0.7` (`&shuffle`, `&split=line\|fert\|random`), `&scene=web` (`&now=1` skips the glide) |
| `pass` | `#pass&t=180&lang=de`, `#pass&explore&tab=fish&k=1&links=on&shark`, `#pass&explore&start=LHR&spread=high&cut=50&day=20&city=SYD`, `#pass&explore&protein=CFTR&move=cf`, `#pass&explore&scene=globe&pillars=on` |
| `tutorial` | `#tutorial&t=60`, `#tutorial&explore&net=badge&view=side` (practice; `&signal` sends a signal from the hub) |
| `flock`, `robots` | in the list below |

- `#<key>&t=95`: any story open at that second of the timeline, paused (`#lbi&t=140`, `#spatial&t=95`, `#pass&t=180&lang=de`
  for German, `#tutorial&t=60` the guide on its markers, `&focus` the 3D alone).
- `#<key>&explore`: explore mode; `&tab=...`, `&scene=...&view=...`, `&now=1` (skips a glide) go further, per story.
- `#proteins&explore&q=TP53` (explore with a search), `#flock&explore&view=afar&links=on&birds=400` (`&hunt` sends a falcon),
  `#robots&explore&rule=chain&robots=12&trails=on&links=on&view=low` (`&crumbs` spills a pile, `&walk=1.5,1.2` walks you there).
- `#airports&repeat=all` (a kiosk that plays every story in turn), `#airports&slides=on` (every story as a slideshow),
  `#anchor=on` (anchored headset placement), `#qubits&panels=controls` (that story's panels in the headset: only the foot bar),
  `#stories&net=home` (pretend to be on a network without a relay: rooms on this network in tests), `?nofvt#tutorial` (the
  plain figure).
- `#studio` (the last scene used here, else the only one, else the list), `#studio&scene=atelier`,
  `#studio&scenes=tools/studio/test/scenes&scene=textures&edit` (the textures test scene: place its models to see the ladder
  and the cards); `&scene=test|rig|cuts|walks|puppet` are the other test scenes. `&edit` (editing on), `&visit` (a visitor's
  kiosk: no editing and no uploads at all), `&upload` (the Upload pane, where the relay's `/upload` sends people; `&relay=wss://...`
  for a relay elsewhere), `&tab=scene|add|item|items|upload`, `&view=walk`, `&scenes=<folder>` (a static folder of scenes instead
  of the relay's: a relative path only), `&maxtex=2048` (the texture limit, 512 to 8,192; 4,096 by default).
- `#design` is parked since v217: a key like any unknown one.
- In the console, `HOST.cur.peek('expression')` evaluates inside the current story (e.g. `HOST.cur.peek('NET.P')`).
