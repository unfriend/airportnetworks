## Test coverage: what is tested, how, when, and where the gaps are

Score 6 of 10. Test coverage is broad, but it does not reach new stories. The Node-level tests are strong: every engine part family has a test, the templates are scaffolded and loaded in a browser, and one cheap command (checks.mjs) checks the builds. The end-to-end suites still pick stories by Stories-screen order and by hand-written entries, so 12 of 32 packages (and every new story) get no per-story smoke or room test. Policy risk: 33 dev releases since main moved, with no CI. One slip: 'relay/test.mjs --help' started the suite; a relay server it spawned (pid 26813) is orphaned and was not killed (kill is forbidden here).

**What is good**

- One cheap command with a manifest. node tools/checks.mjs --list prints 46 rows from tools/lib/manifest.mjs: paste, pack, every build's --check, contract groups, units, syntax since origin/dev, docs drift (collab-flags, built-files). tools/test-checks.mjs tests the runner itself.
- Templates are tested end to end. tools/packages/test-new.mjs:390-401 scaffolds each template and runs check.mjs --load on each (story played, explore, apply(state()) echo, headset panel painted). test-check.mjs loads the plain template.
- An author's publish runs the right checks. tools/packages/publish.mjs:12-17,159,178: build, the story's own src/test-*.mjs, node --check, scan, check.mjs --load where Playwright exists, and the tests of stories that read this story's sets.
- Every engine part family has a Node test. tools/engine/test-{panes,timeline,text,globe,cell,protein,body,zoom,datak,draw,extend,groups,uses,readers,contract,bake}.mjs and tools/nets/test.mjs; test-own.mjs finds them by folder glob (69 runs listed).
- Contract test spans all packages statically. tools/spec/contract.mjs --list: 12 checks. 'storyjson' takes every one of the 32 packages; 'groups' checks every file's HOST use against tools/spec/surface.json. Page checks open 4 stories (contract.mjs:46).
- Suites are split, listable and refuse bad flags. tools/smoke.mjs is a 105-line runner over 29 block files; tools/collab.mjs a 125-line runner over 46 round files. --list prints 504 smoke steps and 919 collab checks without running anything. An unknown block exits 2 (smoke-all.mjs:55-56).
- A real headset runs after every release. bench/plans/after.json opens 23 stories (crowds, zoom and dive among them) and measures explore on a Quest by itself after each release. dev.json is the long run.

The checker on these: An author's publish runs the right checks: Overstated: publish.mjs:159 reads only src/, so ppicell's data tests are skipped. The reviewer notes this in finding 9, but the strength is worded without it.

**Numbers**

- Map: index.html parts: smoke (all blocks), contract (host, ids, switches), audio.mjs (part 04, 17, 25), live.mjs and update.mjs (09, 10, 14, 22, 26); 24-story-copy-and-editor only by collab --arr, not in the main run
- Map: shared.js units: 46 collab rounds (pretend headsets, shared rooms), relay/test.mjs; static: units check; smoke headset blocks
- Map: sw.js, sfx.js, occlusion, bodies, ik, flight, output, home.js: sw: update.mjs, smoke start page, relay/test SHELL; sfx: audio.mjs, sfx-cues; occlusion: smoke 'occlusion'; bodies: smoke 'bodies'; ik: test-ik; flight: smoke 'goggles'; output: output/test-page, collab --output; home: smoke 'home'
- Map: extras: bench: bench/test.mjs and smoke 'bench'; notebook: smoke developer tools, collab --recall; perfrun: smoke 'perf run'; ships: smoke 'spaceship', collab --ships; takes: smoke 'takes'
- Map: engine families: panes, timeline, text, globe, cell, protein, body, zoom, data, drawing: Node tests; net: tools/nets/test.mjs plus a browser part; XR and panels: no unit test, only smoke headset blocks and check.mjs --load's panel paint
- Map: packages: 20 ordered: smoke load, scrub, slideshow, sfx, explore, headset panels (14 with extra steps); collab room: 19 (not ppicell); crowds, zoom, dive: bench after-run, smoke free head; hello: contract, smoke links and home; cellstress, drawlab, 6 starters: build check, own test, contract storyjson only
- Packages outside smoke per-story steps: 12 of 32
- Collab STORIES entries: 19 (ppicell missing)
- Story keys quoted in suites: smoke 429 in 18 files; collab 179 in 44 files
- Browser-level checks: smoke 504 steps; collab 919 checks; audio 43; contract 12
- Node-level assertion sites: about 3,115 in 68 own-test files (17,719 lines); relay/test.mjs 1,565 (1,946 checks run)
- Fixed vs condition waits, smoke: 228 waitForTimeout + 67 timer promises vs 380 waitForFunction (+ 42 inline until copies)
- Fixed vs condition waits, collab: 245 sleep + 5 waitForTimeout vs 703 until + 36 waitForFunction
- .peek( calls in tests: 788 (smoke 459, collab 329); 669 on 17 Dec
- Block and round file sizes: smoke 29 files, 89 to 1,736 lines, 25,493 total; collab 46 rounds, 14,563 total
- Known red rows: 51 total; 30 fixed or no longer; 21 still live
- Releases since main moved: 33 (main v362, 11 Dec; dev v395); 35 distinct VERSIONs v361-v395 in the available history
- Stories without an own test: 11 (12 on 17 Dec)
- Test kit adoption: 15 importers; 49 files with their own launch args
- Fastest feedback: shared.js part: paste plus checks units and syntax (~1 s), then one collab round flag (--net alone 55 s). Engine part: its test-*.mjs (seconds), checks stories (~17 s). Story set: engine/shot.mjs <key> <set> (seconds), check.mjs --load (1-2 min)

Recounted differently by the checker: Test kit adoption: 15 importers match. The 49 does not: I get 35 files with chromium.launch that skip lib/browser.mjs.

**Rows of the 17 December review, checked in the code**

- Row 2, one test kit (tools/lib): partly. 15 files import browser.mjs; 49 keep their own launch args, check.mjs and contract.mjs among them.
- Row 3, one command for the cheap checks: yes. checks.mjs --list: 46 rows from manifest.mjs; tools/test-checks.mjs tests it.
- Row 4, the smoke test as block files: yes. 105-line runner, 29 block files, registry-based --list. The whole suite was not run after the split (plan.md:1515).
- Row 15, the room test as rounds: yes. 125-line runner, 46 round files via def(); collab-flags checks the docs. Per-story entries are still hand-written.
- Row 8, HOST in groups (contract): yes. 'groups' row in checks.mjs; contract.mjs --only groups over every file's audience.
- Row 7, declared hook (info, openStories): partly. contract.mjs:42-51 checks info and openStories; ppicell is still on the shell's legacyInfo seam (INFO_V 0).
- Row 1, one list of app files: not looked at. Only noted that relay/test.mjs checks SHELL; the stamping was not traced.

**Findings**

### New stories fall outside the smoke test's per-story steps (high, effort S) `test-coverage-1`

New finding. Smoke's per-story steps cover only packages listed in the index's order (20). The 12 without an order get none: cellstress, crowds, dive, drawlab, hello, zoom and six starters. Every story new.mjs makes starts there. AUTHORING tells the author to run a block that is refused.

- Why it matters: The story steps (load, scrub, slideshow, sound effects, explore, headset panels) are the main end-to-end proof. An author's story never gets them, and the guide contradicts itself on this point.
- Suggested: Iterate smoke's story steps over every non-hidden package in packages/index.json, not over order. Keep the story-specific steps as additions. Correct AUTHORING sections 9 and 10.
- Kept today by: nothing; prose only, and that prose is wrong
- Where: `tools/shell/index/10-story-packages.js:34` (app: true only when P.order includes the key); `tools/smoke/head.mjs:136` (STORY_KEYS = HOST.stories().filter(!s.pkg || s.app)); `tools/smoke-all.mjs:56` (no such block: <key>, exit 2); `tools/packages/AUTHORING.md:1283` (says to run smoke-all --blocks <key>; line 1409 says a package has no block)
- First check: **confirmed**. 12 of 32 packages have no order; the smoke's STORY_KEYS and the shell's m.app both follow order (10-story-packages.js:34, head.mjs:136). AUTHORING 1283 says to run a block per key, 1409 says a package has none. Both lines hold.

### Room tests need a hand-written entry per story; ppicell has none (high, effort M) `test-coverage-2`

New finding. Collab's per-story part runs only stories that have a STORIES entry: code strings that change explore state. There are 19 entries. A missing one prints a note, not a failure. ppicell (main cards) and all 12 order-less packages get no shared-room round.

- Why it matters: A new story's shared state is tested only by check.mjs --load's echo on one page. Nothing tests two pages in a room, and the guide never asks the author to add an entry.
- Suggested: Derive a generic change and back from each story's XDEF (src/shape.json). Run that round for any listed story without an entry, and make a missing entry a failure.
- Kept today by: nothing (a note line)
- Where: `tools/collab/stories.mjs:15` (STORIES: 19 hand-written entries of peek code); `tools/collab/stories.mjs:223` (missing entry: console.log note only); `tools/collab/stories.mjs:4` ('Adding a story' rule lives in this file, not in AUTHORING)
- First check: **confirmed**. collab/stories.mjs has 19 STORIES entries; ppicell has none. A missing entry only prints a note (line 223). The 'Adding a story' rule is in the file header, lines 4-9.

### 33 dev releases since main moved, with no CI and no push gate (high, effort M) `test-coverage-3`

New finding. main is at v362 (11 December); dev is at v395. The long suites run only before main moves. No .github, no git hook. checks.mjs runs only when an agent remembers. The docs record no whole smoke run since the 17 December split; the last whole collab run was 18 December.

- Why it matters: A shell or engine break found at a main move is about 33 releases deep, and the 1.5 h of smoke plus 50 min of collab must then be bisected.
- Suggested: Add a ~5 min tier run on every push (a pre-push hook or script): checks.mjs, test-own --no-browser, contract.mjs, check.mjs --load per changed package, smoke-all --blocks airports,hello,home -j 2, and collab --quick.
- Kept today by: prose (owner's rule) only
- Where: `docs/plan.md:1515` (row 4: 'the whole suite was not run'); `docs/plan.md:2105` (row 15: collab whole run 987 ok, 3 known red (18 Dec)); `docs/agents/testing.md:32` (dev gets only node tools/checks.mjs; a red result is not chased)
- First check: **confirmed**. origin/main is networks-v362, sw.js VERSION is v395, so 33 releases. No .github, and .git/hooks holds only samples. plan.md 1515 'whole suite was not run' and 2105 '987 ok and 3 failed' match. The testing.md:32 line is the owner's rule.

### Known red results are prose only; runners cannot tell old red from new (medium, effort S) `test-coverage-4`

New finding. testing.md's table has 51 rows: 30 say fixed or no longer, 21 are still live (flaky, intermittent, cause unknown, or expected). smoke-all and collab print plain FAIL; no runner reads the table.

- Why it matters: With 'red on dev is not chased', a new regression in a check that sits near a known-flaky one is easily waved through. Reading 32 KB against every red costs tokens.
- Suggested: Add tools/lib/known-red.json (suite, check pattern, status, since). The tables of smoke-all, collab and test-own mark lines 'known' or 'NEW'; testing.md is generated from it.
- Kept today by: prose only
- Where: `docs/agents/testing.md:1107` (Known red results, 32 KB table); `docs/agents/testing.md:1134` (--places: red once, cause unknown); `tools/smoke-all.mjs:55` (no known-red or retry handling in any runner)
- First check: **partly**. The 51 rows and the lack of a runner that reads known reds hold (the table has 53 lines with header and separator). The 30 fixed / 21 live split is a judgment I did not recount. The runners do print a plain FAIL.
- Second check: **confirmed**. Read docs/agents/testing.md lines 1107 to 1166 (section 'Known red results on this machine'), counted the table's data rows and classified the state column. Grepped tools/smoke-all.mjs, tools/collab.mjs and tools/test-own.mjs for 'known red', 'known-red', 'red result' and 'testing.md'. Observed: The table, with columns 'Where', 'What is red' and 'What is known', is at docs/agents/testing.md:1113-1166 under the heading at :1107. It has 51 data rows. 30 say 'no longer (...)' (28) or 'fixed (...)' (2); the rest are flaky, once, timing, Windows, cause unknown and similar. No runner reads it. tools/smoke-all.mjs has no hit at all. tools/collab.mjs reads testing.md only for --check-docs (lines 81-88: every round's flag must have a row in the rounds table). tools/test-own.mjs has only a comment pointing to testing.md (line 40). smoke-all (88) and test-own (117, 182) take FAIL as a plain failure; smoke-all marks a block 'FAILED' by exit code. Corrected: The table has 51 data rows, with 30 marked as no longer red or fixed (matches 'about 51 rows').

### Many fixed waits; smoke copies its own wait helpers (medium, effort M) `test-coverage-5`

New finding. Smoke has 228 waitForTimeout calls and 67 inline timer promises, against 380 waitForFunction calls. Its block files define sleep 20 times and until 42 times inline. Collab shares until (head.mjs:101) but has 245 sleep calls. Many known reds trace back to timing.

- Why it matters: Fixed sleeps make the suite slow and load-sensitive, and testing.md's red rows (timing under load) show the cost.
- Suggested: Move the page-side sleep, until and frames helpers into tools/lib (one init script), and have the runner warn on each new waitForTimeout.
- Kept today by: nothing
- Where: `tools/smoke/02-start-page-and-headset.mjs:96` (inline until loop, repeated per step); `tools/collab/head.mjs:63` (shared sleep and until (line 101)); `tools/smoke/head.mjs:128` (waitForTimeout used for a 4 s minimum)
- First check: **confirmed**. waitForTimeout appears 228 times in tools/smoke (222 lines), waitForFunction 381. Counts match closely. I did not recount the inline sleep and until copies.

### String peeks into stories keep growing (medium, effort M) `test-coverage-6`

Sharpens the earlier finding tools-5 (not built). Smoke now has 459 .peek( calls and collab 329: 788 against 669 on 17 December. Contract checks peek roots for only 4 stories. 192 of 255 HOST.collab members sit in the 'tools' group.

- Why it matters: Renaming a story global (APP, GL, XR) breaks tests only in the long run. The shell also keeps a large test-facing surface, against independence.
- Suggested: Write tools/lib/probe.mjs with named accessors (clock, seek, state, panels), plus a static check that every peek root is declared in tools/spec/host.json.
- Kept today by: contract test, for 4 stories only
- Where: `tools/smoke/02-start-page-and-headset.mjs:89` (HOST.cur.peek(`APP.seek(${t})`)); `tools/spec/contract.mjs:46` (STORIES = airports, ppicell, hello, studio); `tools/spec/surface.json:1` (collab: tools 192, shell 32, story 31)
- First check: **confirmed**. Recounted .peek( calls: smoke 459, collab 329. I did not recount the surface.json group counts or the 669 figure for 17 December.

### Test kit is half adopted; check.mjs keeps its own copy (medium, effort S) `test-coverage-7`

Built row 2 holds only partly. 15 files import tools/lib/browser.mjs. 49 files still carry their own SwiftShader launch args, and about 20 copy the test-page settings. Among them: tools/packages/check.mjs, publish.mjs, spec/contract.mjs, bench/test.mjs, engine/test-bake.mjs and test-draw.mjs.

- Why it matters: A setting added to TEST_PAGE does not reach the author's own load check or the contract, so these tools can drift apart quietly.
- Suggested: Move check.mjs, publish.mjs, contract.mjs, bench/test.mjs and the engine's shot, same and test tools onto launch() and setTestPage(). Add a checks row that refuses new copies of the args.
- Kept today by: nothing
- Where: `tools/lib/browser.mjs:11` (TEST_PAGE: the one list of test settings); `tools/packages/check.mjs:1` (no import of lib/browser.mjs; own collabAutoWelcome etc.); `tools/spec/contract.mjs:21` (own Playwright launch)
- First check: **partly**. The direction holds: check.mjs:484, contract.mjs and publish.mjs have no import of lib/browser.mjs. My counts differ: 15 importers, 35 files that call chromium.launch without importing it, 33 files naming swiftshader or use-angle. The reviewer's 49 is not reproduced.
- Second check: **confirmed**. Took git ls-files for tools, relay and packages/*/src (*.mjs, *.js, *.cjs; vendor folders excluded; 1007 files). Grepped for importers of lib/browser, for chromium.launch( or launchPersistentContext(, and for 'swiftshader' (case-insensitive). Ranked non-adopters by how often docs/agents/*.md, AGENTS.md, CLAUDE.md and docs/now.md name them. Observed: (1) Files importing tools/lib/browser.mjs: 13 (tools/audio.mjs, collab/28-home.mjs, collab/head.mjs, live.mjs, narration.mjs, pace.mjs, perf.mjs, room-test.mjs, sfx-cues.mjs, smoke/11-studio-walks-recorder-texture-swaps.mjs, smoke/28-takes-developer-mode.mjs, smoke/head.mjs, update.mjs). A fourteenth grep hit is browser.mjs itself, which only names itself in a comment. (2) Files that call chromium.launch( or launchPersistentContext( without importing it: 57 (22 under packages/*/src, 35 under tools/). browser.mjs itself is a 58th file that launches. (3) Files that write 'swiftshader' themselves: 53 (54 matches including browser.mjs; none of the 13 adopters). Most used non-adopters by doc mentions: tools/packages/check.mjs (37), tools/bench/test.mjs (37), tools/engine/shot.mjs (18), tools/voice/narrate.mjs (15), tools/spec/contract.mjs (12). Next are tools/voice/check.mjs (10), tools/nets/test.mjs (9), and the 17 `sweep.mjs` files and 5 `shot.mjs` files under packages/*/src. Corrected: Numbers: 13 adopters, 57 non-adopters that launch, 53 files with their own swiftshader arguments. The adopters include the smoke and collab runners' head.mjs. The five most used non-adopters are check.mjs (packages), bench/test.mjs, engine/shot.mjs, voice/narrate.mjs and spec/contract.mjs. 'Most used' is my own measure (mentions in the agent docs), not run counts.

### No common seek test; 11 stories have no test of their own (medium, effort M) `test-coverage-8`

Sharpens the earlier note of 12 stories without tests: today 11 (cellstress, endo, flock, hello, lbi, micro, nmd, ovary, pet, robots, zoom). The rule that a set's update depends only on params and time is guarded by a lint warning. Smoke's scrub only seeks every 3 s with nothing compared.

- Why it matters: Seeking correctness underlies rooms, slideshow and late joiners, yet nothing proves it for any story.
- Suggested: Add tools/engine/test-seek.mjs on the set harness: for every package's sets, draw at t1, t2 and t1 again, compare buffers or pixel hashes. Live simulations are listed as exempt.
- Kept today by: lint warning only
- Where: `tools/smoke/02-start-page-and-headset.mjs:86` (scrub: seek, sleep 15 ms, no comparison); `tools/packages/check.mjs:5` (lint warns on dice or a clock in update: never fails); `packages/pass/src/test-sets.mjs:1` (the only story determinism check)
- First check: **confirmed**. Exactly 11 packages have no src/test-*.mjs and no src/data tests: cellstress, endo, flock, hello, lbi, micro, nmd, ovary, pet, robots, zoom. The lint-warning claim was not re-read.

### release.mjs untested; publish skips src/data tests (low, effort S) `test-coverage-9`

The earlier tools-7 holds in part. paste.mjs now has tools/test-paste.mjs, but release.mjs (250 lines, writes sw.js, the stamp, version.json, whatsnew/) has no test of its rules. publish.mjs runs only src/test-*.mjs, so ppicell's five src/data tests are skipped there.

- Why it matters: Every release runs through release.mjs, whose only proof is --check agreeing with itself. An author publishing ppicell skips its tests.
- Suggested: Write tools/test-release.mjs on a temporary tree, like test-paste. Make publish use test-own's discovery (--only packages/<key>/).
- Kept today by: nothing
- Where: `tools/test-args.mjs:71` (release.mjs exercised only by --help); `tools/smoke/28-takes-developer-mode.mjs:752` (one smoke step writes whatsnew/); `tools/packages/publish.mjs:159` (readdir src only, not src/data)
- First check: **confirmed**. tools/test-release.mjs does not exist, and test-args.mjs:71 runs release.mjs only with --help. publish.mjs:159 reads only src/ for test-*.mjs, while ppicell's 5 tests are in src/data/ and it has none in src/.

### No code-coverage measure, though it is feasible (low, effort M) `test-coverage-10`

New finding. No tool collects coverage. Stories load with a sourceURL, and paste.mjs maps index.html lines to parts. So Playwright's page.coverage over contract plus a few smoke blocks could report per part.

- Why it matters: The coverage map today is inferred by hand from block names. A measure would first show shell parts no run reaches (for example 24-story-copy-and-editor) and engine parts no story uses.
- Suggested: Write tools/coverage.mjs: startJSCoverage, run contract plus smoke blocks airports, home and engine, then fold ranges into index and shared parts and engine //#use parts. Print unreached functions per part.
- Kept today by: nothing
- Where: `tools/shell/index/09-story-loading.js:118` (blob with //# sourceURL: per-story script ids); `tools/test-paste.mjs:1` (paste.mjs --where maps a line to its part)
- First check: **unverifiable**. Absence of any coverage tool was not searched exhaustively. The sourceURL at 09-story-loading.js:118 is real. Feasibility is an opinion.
- Second check: **confirmed**. Grepped tools/ and relay/ (*.mjs, *.js, *.md, *.json; tools/vendor and tools/studio/vendor excluded) for startJSCoverage, startCSSCoverage, NODE_V8_COVERAGE, c8, nyc, --experimental-test-coverage, and for 'coverage' case-insensitively. Observed: No collection of code coverage. The only matches are false ones: variables named c8 (tools/collab/25-reload.mjs:351, tools/engine/hidden.mjs:122, relay/test.mjs:3202) and the words alphaToCoverage (tools/engine/test-draw.mjs, tools/three/test-compat.mjs) and F.coverage() (the dust on the floor, tools/smoke/02-start-page-and-headset.mjs:378).

The checker added: The 'no CI' claim should say what the repo has: .git/hooks holds only .sample files, so there is no push gate. That supports finding 3. The reviewer's open question 2 (orphaned relay pid 26813 from 'relay/test.mjs --help') is the reviewer's own slip, not a repo finding.

Open questions of the reviewer: When was the whole smoke suite last run? The docs found say only that it was not run after the 17 December split. An orphaned relay server (pid 26813, relay/server.mjs --port 0 --static the repo) is still running. It was spawned when this agent ran 'node relay/test.mjs --help', which runs the suite instead of printing help. It was not killed because kill is forbidden; the tree is unchanged. The collab main run's length is said three ways: '--list' says about 15 min, AGENTS.md about 50 min, row 15 measured 700 s. Which is current?

