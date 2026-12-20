## The contract between a story and the shell: HOST in groups, the story hooks, the lifecycle, versions

Score 6 of 10. The story-shell boundary now has a written list of names and a working checker. surface.json groups all 112 HOST names and 255 HOST.collab members. The groups check refuses every alias form and found 0 escapes in 498 story-audience files. The template code calls no HOST name at all. Four things are still missing. (1) What each name means. (2) A boundary for the second-level members (HOST.xr has 88 and is open whole). (3) Assignments to HOST, which the check never sees. (4) The shell's markup ids, custom events and APP's shape, which the code uses but no group covers. The factory's return is checked at run time in 4 of 32 packages. If a factory throws, the shell stays busy and no story can start. Leaks are measured only by hand, and HOST names have no version of their own.

**What is good**

- The groups check refuses every alias form, and story code has none left. scan.mjs:472-479 (ESCAPES: window.HOST, HOST?., HOST[, destructuring, = HOST, f(HOST)); groupUses over 498 story-audience files gives 0 escapes; test-contract.mjs:158-165 has a fixture for each refusal; check.mjs repeats the rule for an author's own src (SPEC.md:250-259).
- An author writes no HOST code at all. The 8 starter templates use 0 HOST names in code (grep; only template/README.md:136-139 names 4). The 6 starter packages use 0. AUTHORING.md:139-142: 'You do not write that object', storyReturn takes it whole.
- The shell reads a story through a declared hook, with one peek seam left. Of the shell's parts, only 14-starting-and-swapping-stories.js:125 (legacyInfo) still calls .peek(. storyReturn declares info v:1 and openStories (e7_app.js:956-975). check.mjs:111,317-319 keeps INFO_TODO shrink-only and flags an entry once it is stale.
- The shell removes a story's event listeners itself. 03-host-and-renderer.js:90-98 wraps EventTarget and THREE.EventDispatcher addEventListener and records each listener in HOST_REC. teardown removes them all (14-...:21), drops audio (:3), clears the controllers (:25) and empties the panes' DOM (:27).
- The shell branches on almost no story key. The 24 quoted 'pass' in tools/shell/shared/ are the relay-password menu page and test results (02:51, 09:11, 10:49), not the pass story. Real key branches: the studio link cards (16-menu-and-address.js:19,21). test-pages.mjs (in checks) keeps a shrink-only list of pages named by key.
- needs is computed and enforced for engine parts. story.mjs:474-486: needsBad/needsFloor raise needs from PART_FLOOR, NEEDS_FLOOR and the row floors, and new.mjs writes the result. The shell refuses a package needing a newer api or shell (10-story-packages.js:25). tools/engine/test-contract.mjs pins part names and ALIAS.

**Numbers**

- HOST names in the story group: 43 of 112 (36 plain, 7 'only'; 4 of the 7 not studio)
- HOST.collab members in the story group: 31 of 255 (6 plain: effect, live, mine, mirroring, press, ray; 25 'only', 18 of them studio)
- Second-level forms story files use beyond the names: 99 (xr 12/88, room 14/41, flight 13/18, anchor 7/18)
- Story-group names and forms mentioned in the author guides: 14 of 79 (SPEC.md outside its table, AUTHORING.md, working-on-a-story.md); 29 in no guide
- Story-group table rows with a 'Why': 5 of 79
- Shell markup ids reached by story code: 21 of 93 by engine parts; 22 to 27 packages' own src reach explore, viewctl, panel, tip, btnMode
- HOST escapes in story-audience files: 0 in 498 files
- Packages whose factory return is checked at run time: 4 of 32 (contract.mjs); info/openStories regex on 20
- Packages with their own return object (peek: eval): 12
- Packages whose own src calls HOST: 25 of 32 (0 in cellstress and the 6 starters)
- Bare HOST assignments in engine parts: 5 (session x2, mode, landingVR x2)
- Feature guards on HOST members in engine parts: about 40, plus 3 typeof
- Shell .peek( calls: 1 in tools/shell/index (the seam); 46 in extras (bench 25, notebook 10, perfrun 8, takes 3)

Recounted differently by the checker: Packages with their own return (peek: eval): The grep gives 12 files. INFO_TODO lists 12, so this holds.

**Rows of the 17 December review, checked in the code**

- 1 One list of the app's files: yes. scan.mjs:6 imports scanFiles from tools/lib/app-files.mjs; a file matching no glob fails the groups check (scan.mjs:585).
- 7 A declared hook instead of strings run inside a story: partly. The shell's parts have one .peek( left (14-...:125, legacyInfo). 12 INFO_TODO stories are still read through peek strings, and contract.mjs opens 4 stories, not the 32 promised (contract.mjs:41).
- 8 HOST written down in groups: partly. Names and collab members are grouped and escapes refused (0 found). Bare assignments are not read (scan.mjs:453, 536), second-level members of HOST.xr and room are open, and DOM ids and events are outside the groups.
- 9 One table of settings: partly. As designed, stories keep reading settings through HOST.xr getters (4 in e5_xr.js, 0 HOST.settings in tools/engine), so HOST.xr stays whole in the story group.
- 10 One loader, developer tools as folders: yes. HOST.extras is story, with tool/fps/listed/why as shell forms (surface.json:57); the extras' peeks are tools audience (extras/*: dev true).
- 13 The studio as a page with a contract: yes. HOST.page reads STORY_EXTRA rooms with frozen defaults (14-...:48-70); the studio declares its own info v:1; test-pages.mjs runs in checks.mjs.

**Findings**

### Story group names are listed, but nothing says what they do (high, effort M) `story-contract-1`

New. The generated story table has names only: 74 of 79 rows have an empty 'Why'. 65 of the 79 story names and forms appear nowhere in SPEC.md, AUTHORING.md or working-on-a-story.md. 29 appear in no guide at all (shell.md and engine SPEC included). No arguments, return values or calling times are written anywhere.

- Why it matters: Template code calls the engine, not HOST, so a new author is mostly protected. But anyone changing the engine, or an older story's own code, has to read the shell's source to learn what HOST.room, HOST.anchor or collab.live() promise. A shell rewrite has no written behaviour to keep.
- Suggested: Add a 'does' field (signature, return, when it may be called) to each story-group entry in surface.json. Have surface.mjs write it into the table, and make --check fail on an empty one.
- Kept today by: prose only (surface.mjs --check checks names, not meaning)
- Where: `tools/packages/SPEC.md:264` (the generated story table: 79 rows, 'Why' empty in 74); `tools/spec/surface.json:35` (entries are {g, only}; no field for a description); `tools/packages/AUTHORING.md:139` (HOST appears 15 times in 2,268 lines)
- First check: **confirmed**. Table rows 79 (81 pipe lines), 5 with a non-empty Why; surface.json has only g/only. AUTHORING.md has 17 'HOST' lines in 2268, close to the stated 15. Severity high is generous: template authors call no HOST.

### The story group is the engine's machinery, and HOST.xr's 88 members are open whole (medium, effort M) `story-contract-2`

New. 9 of the 43 HOST story names are used only by engine parts and are shell plumbing: session hand-over and the Stories screen (inputs, xrPose, mode, landingVR, list, listRev, menu, panels, closePicker). Below the top level, story files use 99 member forms that no entry restricts: HOST.xr 12 of 88, room 14 of 41, anchor 7 of 18. Everything else in those objects is open too.

- Why it matters: 'What a story may use' really means 'what engine.js happens to touch'. An author-sized surface (pkgUrl, audio, go, makeRenderer, link, collab.effect) is hidden among session internals. A shell refactor cannot tell which members of HOST.xr or HOST.room any story relies on.
- Suggested: Split story into two groups, 'author' (for package src) and 'engine' (for tools/engine only). Add forms for xr, room, anchor, home and audio that list the members used today, so new members default to the shell.
- Kept today by: test (groups check) for top-level names only; second-level members unchecked
- Where: `tools/spec/surface.json:142` ("xr": {"g":"story"}: no forms, so all 88 members are open to stories); `tools/engine/e5_xr.js:1132` (XR.session = HOST.session; XR.mode = HOST.mode: the session hand-over runs inside the story program); `tools/engine/e6_panels.js:587` (xrLandList reads HOST.menu.cards() / HOST.list)
- First check: **partly**. surface.json:35,116,142 list anchor, room, xr as plain 'story' with no forms, and 112/43/255 recount exactly. Not new: plan row 16 (HOST.xr by concern) already covers the xr side. Per-form counts (99, 9 of 43) not recounted.

### Assignments to HOST from story code are invisible to the groups check (medium, effort S) `story-contract-3`

New: a hole in row 8. hostForms skips any bare 'HOST.a = ...' as 'no use', and groupUses records assignments only for files outside tools/ and packages/. A story's src or an engine part can assign HOST.busy, HOST.cur or HOST.renderer and pass both the groups check and check.mjs. Engine parts do this 5 times today (HOST.session, mode, landingVR).

- Why it matters: Writing shell state is the strongest coupling there is, and it is the one form the checker cannot see. The session's owner is in practice the engine, not the shell.
- Suggested: Count a story-audience file's 'HOST.a =' as a use that needs a 'w: true' flag on the entry. Flag session, mode and landingVR, and add a refusal fixture to test-contract.mjs.
- Kept today by: none
- Where: `tools/spec/scan.mjs:453` (a write with no second name is skipped); `tools/spec/scan.mjs:536` (assignments recorded only outside tools/ and packages/); `tools/engine/e5_xr.js:1018` (HOST.session = session; HOST.mode = mode); `tools/spec/test-contract.mjs:116` (test pins 'no write' as intended)
- First check: **confirmed**. scan.mjs:453 skips bare 'HOST.a =' and :536 records writes only outside tools/ and packages/. Engine writes exist: e5_xr.js:1013,1018,1056,1180 (5 assignments counted). Test pins no-write as intended.

### The shell's markup ids, events and APP's shape are a second contract with no groups (medium, effort M) `story-contract-4`

New. Engine parts look up 21 of the 93 ids in the shell's markup. The packages' own src reach #explore, #viewctl, #panel, #tip and #btnMode in 22 to 27 packages. teardown empties 5 story panes by id. The window events storypause and storyrestart, and APP's fields (t, playing, mode, seek, togglePlay, enterStory, enterExplore) that the shell reads, are in no group. The ids check tests that the ids exist, not who may use them.

- Why it matters: No shell page can be rewritten behind HOST alone: the body markup, CSS class names and events are API too, and none are written down for authors (storypause: 0 mentions in SPEC or AUTHORING).
- Suggested: Add 'ids', 'events' and 'app' sections to surface.json with audiences. Check story files' $('#x') lookups and event names against them, as the groups check does for HOST.
- Kept today by: test (contract ids: existence only, browser run with --all); events and APP shape: peekPaths for 4 stories
- Where: `tools/shell/index/02-body.html:25` (<div id="explore">: shell markup the stories fill); `tools/shell/index/14-starting-and-swapping-stories.js:27` (teardown empties labels, story, explore, viewctl, track); `tools/shell/index/21-story-end-and-picker.js:30` (dispatchEvent('storypause'); story side at e7_app.js:907); `tools/shell/shared/06-moving-hooks-and-overlay.js:554` (reads C.hook.APP.mode and .playing)
- First check: **partly**. Teardown and ids hold as cited. Overstated: storypause and storyrestart are described in docs/agents/shell.md:1048, only absent from SPEC and AUTHORING. The 21 of 93 ids, the 22 to 27 packages and the APP fields were not recounted.

### The factory's return is checked in 4 of 32 packages and documented in three different forms (medium, effort M) `story-contract-5`

Sharpens built row 7, which promised 'checks all 32'. contract.mjs opens airports, ppicell, hello and studio. check.mjs only regex-tests for info and openStories. Smoke engine 2b assembles every package but opens none. AGENTS.md lists 8 members, AUTHORING.md 11 (no langs), storyReturn returns 12. A missing member fails quietly, because every read is wrapped in try/catch.

- Why it matters: 28 packages, among them the 12 own-copy returns, are never asked whether inputs, xrPose, collab.place or dispose exist. A typo there degrades a headset hand-over without any error.
- Suggested: Write one member table (name, signature, who reads it) in tools/packages/SPEC.md. Add a contract --all-stories pass that opens each package and checks its return's keys and types against host.json.
- Kept today by: test for 4 packages; regex for 20; prose otherwise
- Where: `tools/spec/contract.mjs:41` (STORIES = ['airports','ppicell','hello','studio']); `tools/packages/check.mjs:317` (regex for info: {v: and openStories(); `tools/shell/index/14-starting-and-swapping-stories.js:9` (try { this.inputs = this.cur.inputs() } catch → []); `tools/smoke/21-headset-settings-engine.mjs:838` ('opening each is check.mjs --load's')
- First check: **partly**. contract.mjs:41 STORIES has 4 and check.mjs:111 has INFO_TODO as cited. But 'check.mjs --load' (check.mjs:444) loads and paints each package, so 'never opened' is too strong. It does not check the return's keys. The three member lists were not recounted.

### A story factory that throws leaves the shell busy for good (medium, effort S) `story-contract-6`

New, found by reading (not run). HOST.start sets busy (line 100), awaits load, then run() calls teardown and the factory with no try (line 165). A throw leaves cur null and busy true. Every later start returns at line 85 until the page reloads. swap tears down first too, despite the comment 'a file that does not run keeps the story before it'.

- Why it matters: The shell's robustness here depends on every story never throwing in its factory's synchronous part. A new author's first mistake leaves a headset on the loading card with no way back but a reload.
- Suggested: Wrap the factory call: on a throw, call loading.fail(e.message), set busy false and cur null, and open the picker. Add a smoke case with a package whose factory throws.
- Kept today by: none
- Where: `tools/shell/index/14-starting-and-swapping-stories.js:165` (this.cur = this.factories[meta.key](this); no try); `tools/shell/index/14-starting-and-swapping-stories.js:171` (the only busy = false after run); `tools/shell/index/14-starting-and-swapping-stories.js:85` (if (this.busy) return)
- First check: **confirmed**. HOST.start sets busy at line 100. run() at line 165 has no try. Only the load catch (103) and line 171 reset busy, so a sync throw leaves busy true and line 85 returns for every later start. No other watchdog resets it. Found by reading, not run.
- Second check: **confirmed**. Scratch copy at /tmp/claude-0/s/917691863726/scratchpad/review3/factory-throw/copy. Ran node tools/packages/new.mjs exthrow --title "Throws" --build. Put `throw new Error('boom in the factory');` as line 1 of packages/exthrow/src/engine/e3_story.js. Rebuilt with node packages/exthrow/src/build.mjs and node tools/packages/scan.mjs. The build did not refuse; the throw landed at packages/exthrow/main.js:101, inside the factory that HOST.register('exthrow', ...) starts at line 7. Served the copy with tools/lib/serve.mjs and drove headless Chromium through tools/lib/browser.mjs at 640x400, using the script run.mjs in the factory-throw folder. Run A: open index.html#exthrow, wait 8 s, read HOST.busy, HOST.cur and HOST.curKey, then HOST.go('hello') and wait 8 s, then HOST.start('hello') and wait 8 s. Run B: open #hello and wait 8 s, then HOST.go('exthrow'), wait 8 s, HOST.go('airports'), wait 8 s, HOST.start('airports'), wait 8 s. Screenshots are in .../factory-throw/shots/ as A1.png, A2.png, A3.png and B1.png. I did not click the Stories screen, only read the page text. Observed: Run A, after #exthrow: pageerror 'boom in the factory' (once); one console 404 for a missing resource (not the throw). HOST.busy=true, HOST.cur=null, HOST.curKey='exthrow'. The page text is 'Throws Stories Sound off 0:00 / 3:51 Loading Throws', so it is stuck on the loading card. After HOST.go('hello') and 8 s: busy=true, cur=null, curKey='exthrow', hash still #exthrow, same text, no hello panel. After HOST.start('hello') and 8 s: the same, with no new errors. Run B: hello ran normally (busy=false, cur set, curKey='hello', hello's panel text present). After HOST.go('exthrow'): pageerror 'boom in the factory', busy=true, cur=null, curKey='exthrow', page text 'Throws ... Loading Throws'. After HOST.go('airports') and after HOST.start('airports'): both unchanged, busy=true, cur=null, curKey='exthrow', no airports content. The shell never recovered in the 24 s after the throw (until reload, as claimed). Not run: reload, or the headset Stories screen. The page text does show 'Stories' as a top-bar word, but I did not click it.

### Timers and GPU objects depend on each story, and leaks are only measured by hand (medium, effort M) `story-contract-7`

New. The shell cleans up listeners, audio and controllers itself. Timers, intervals and GPU objects depend on each story's dispose(): lint's 'timer' rule only warns. The only check across story changes is tools/perf.mjs. It is a measuring tool that 'exits 0 always', covers 5 stories, and is not in checks.mjs.

- Why it matters: Leaks between stories build up over an event day on a headset. No test would catch a new story that leaves an interval or a texture behind.
- Suggested: Record setTimeout and setInterval handles during the factory, as HOST_REC does for listeners, and clear them at teardown. Add a smoke round that opens each story, then A→B→A, and fails on grown geometries, textures or intervals.
- Kept today by: lint warning; perf.mjs by hand
- Where: `tools/shell/index/14-starting-and-swapping-stories.js:19` (cur.dispose() in try; nothing else frees timers or GPU objects); `tools/perf.mjs:557` (renderer.info.memory compared after flock, pass, lbi and back; a finding, not a failure); `tools/packages/SPEC.md:230` (timer: a warn line, never a failure)
- First check: **confirmed**. HOST_REC wraps only addEventListener; teardown (line 19) just calls cur.dispose() in a try. check.mjs timer rule warns only; the lint header says so. perf.mjs is not in checks.mjs (grep found no match). 'Covers 5 stories' not rechecked.

### HOST names have no versions: no 'since', no retirement, and storyApi has never moved (medium, effort M) `story-contract-8`

New. HOST.storyApi has been 1 since packages began. needs is the shell's release number. Engine parts have floors (PART_FLOOR, NEEDS_FLOOR with 4 names), but HOST names have none: a story's own src calling HOST.menuPage (v339) with needs 321 passes. Retirement exists only as 'only' lists that shrink. About 40 'HOST.x &&' guards in the engine stand in for versions.

- Why it matters: An author cannot learn which shell first had a name, and the shell cannot retire one safely. Together with engine.js being a shell file (earlier engine-11), the contract moves only with whole releases.
- Suggested: Add 'since' (and an optional 'until') to story entries in surface.json, seeded from git history. Make needsBad also read HOST names in the story's own text, and bump storyApi when a name is removed.
- Kept today by: build for engine parts; none for HOST names
- Where: `tools/shell/index/10-story-packages.js:13` (HOST.storyApi = 1); `tools/engine/story.mjs:60` (NEEDS_FLOOR: textW, addUpdateRange ...; no HOST names); `tools/spec/surface.json:84` (menuPage: {g: story}; no since)
- First check: **confirmed**. HOST.storyApi = 1 at 10-story-packages.js:13. NEEDS_FLOOR has 4 entries (story.mjs:60), none a HOST name. Weakness: the 'never moved since packages began' claim was not checked in git history.

### Today's seams for the older stories (row 17) (low, effort M) `story-contract-9`

Sharpens open row 17. These lists stand in for the older stories today: INFO_TODO has 12 stories, STATE_V0 16, 'only' lists 7 HOST names and 25 collab members (18 of the 25 studio-only). 12 packages carry their own return with 'peek: src => eval(src)'. 25 of 32 packages call HOST in their own src (tutorial 15 names, drawlab, pass and robots 10).

- Why it matters: Each seam doubles the contract: the shell keeps legacyInfo, and the groups keep old-story exceptions. Row 17 decides when the HOST surface can shrink.
- Suggested: Make row 17's first step the 12 INFO_TODO returns onto storyReturn, ppicell first since the contract test opens it. That deletes legacyInfo and 3 of the 7 HOST 'only' lists.
- Kept today by: test (shrink-only lists with stale warnings)
- Where: `tools/packages/check.mjs:111` (INFO_TODO: 12 keys); `tools/packages/check.mjs:107` (STATE_V0: 16 keys); `packages/ppicell/src/engine/e7_app.js:125` (its own return with peek: eval)
- First check: **none**. 
- Second check: **partly**. Counted array entries in tools/packages/check.mjs lines 107-111, parsed tools/spec/surface.json with python, grepped packages/*/src/engine/e7_app.js for the peek line, and counted packages with HOST in their src. Observed: INFO_TODO has 12 and STATE_V0 has 16: confirmed (check.mjs:107-111, with its own comment saying the 17 December review counted 15). surface.json: 7 host names carry 'only' lists directly (bodies, curKey, flight, flightLoad, globe, notes, occlusion), plus 4 more 'only' lists inside forms of bench and dev (bench.hold, bench.on, bench.dry, dev.on): 11 in all. 25 collab members have 'only' lists: confirmed. The peek line: 12 e7_app.js files match 'peek: *src *=> *eval(src)' exactly; 14 files mention peek at all. HOST in their own src: 25 packages, confirmed, but of 34 package folders (packages/index.json also lists 34), not 32.

The checker added: tools/shell/index/14-starting-and-swapping-stories.js:171-174: after run() builds, a throw in the later code (the factories cleanup loop, bare.took) can also skip nothing important; but HOST.swap (line 197) sets busy, and if this.load succeeds and its follow-on code throws, busy is never reset. This is the same wedge as finding 6.

Open questions of the reviewer: The factory-throw wedge (story-contract-6) was found by reading HOST.start and HOST.run, not by running a throwing package. A loading watchdog elsewhere could still reset HOST.busy. My first count matched collab members through aliases (C., Co.) and got false hits for collab.body and collab.id in engine and lbi files. Exact grep shows no such engine use, and the groups check refuses 'only' names in engine parts, so I did not rely on those counts. Is the in-story Stories-screen fallback in e6_panels.js (xrLandList, for a shell without home.js) still wanted, now that every story needs 321 or later? It keeps HOST.menu, list and listRev in the story group.

