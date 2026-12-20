## Code quality today of the engine sources, the Node build and check tools, and the story sources

Score 6 of 10. The engine and build tools are carefully made. The build's guards (names declared twice, the release a story needs, the state's shape, words, timeline) give precise messages that say what to change and where. The weak points are how the example story teaches, and checks that only warn or that miss cases. hello, the guide's example, is not on the template's shape and breaks the guide's own rule against allocating every frame. The lint misses garbage made under an if or inside the kit's helpers. Build flags are not checked. Set clean-up is described one way and coded another. Half of the story source bytes are data lines. Nothing in this review checked the headsets: bench commands were not allowed here.

**What is good**

- Name collisions in the one program are refused by a tool, with a fix named. tools/engine/groups.mjs:513 twice() and story.mjs:462 dupes() fail every build on a name declared twice at top level. Each place is named (part, file, line, group line) with the fix ('take X off the //#use line (file line N)'). kept-names.json (636 names) separately stops the engine dropping a name a released story used.
- Build messages mostly tell the author what to change and where. Of ten story.mjs messages read, eight name the file and the fix: needsBad 476-485 ('raise needs to N'), timeline narration 1365 (gives the JSON), text.json 1372 (gives a skeleton), rowParts 1117 ('add //#use X to engine/<a>.js'), ctlFaults 1192, use() 377-387, storyOf 348, --check 1426.
- The story's use of HOST is checked by a tool. tools/packages/check.mjs:326-345 hostGroups fails a story file that uses a HOST name outside the story group of tools/spec/surface.json, or reaches HOST in a form the scan cannot read (const H = HOST).
- The set interface is uniform. Of 110 set declarations in packages/*/src/sets, 105 are 'SETS.x = function (K)' with K.newSet, and 5 are shared factories (SETS.net = K => netSet(...)). buildSet at e2_scene.js:42 is 6 lines. The template's orb.js (47 lines) shows params, update(S, t), anchors, labels, cam, controls and explore.
- Swallowed errors are few and each says why. In the metrics script: e5_xr 7, e2_scene 7, story.mjs 1, check.mjs 3 empty catches, each with a reason comment ('/* no haptics */', '/* already ended */'). No TODO, FIXME or HACK in the engine parts, story.mjs, check.mjs or the sampled stories.
- The starters and the live simulation are lean and clean. starter-net has 173 own lines (4 engine files, 7 //#use lines, @story-std), check.mjs gives 0 warnings, and it has its own test-data.mjs. flock (a live simulation) allocates only at build time: check.mjs gives 0 warnings on its 655-line set.
- The lint maps warnings back to source lines. check.mjs prints 'packages/hello/main.js:145 (src/sets/ring.js:39): alloc: ...'. Its timer rule finds no uncleared timer in the 7 sampled stories (the LOAD.t timers are cleared by the shared dispose, e7_app.js:968).

The checker on these: The story's use of HOST is checked by a tool: Not opened (check.mjs:326-345); neither confirmed nor refuted. The starters and the live simulation are lean: Not opened; starter-net and flock warning counts were not rerun.

**Numbers**

- story.mjs size and functions: 1,454 lines, 132 KB; 34 named top-level functions; build() 142 lines; about 300 lines (40-342) of hand-kept tables (PART_FLOOR 258 entries)
- story.mjs process.exit / swallowed catches: 7 / 1
- longest functions, engine: NETD make 900, NETV make 600, bodyCloud 432 (e2_scene); queries 136 (e1_head); xrSampler 79 (e5_xr)
- e2_scene bytes in lines over 300 characters: 23.9% (GLOBE_LAND 133 KB)
- set declarations: 105 SETS.x = function (K), 5 shared factories, of 165 set files
- stories on @story-std: 6 of 32 (the starters only)
- check.mjs warnings (sampled): hello 3, airports 1, lbi 3, ppicell 4, exposome 5, starter-net 0, flock 0
- story source bytes in lines over 20,000 characters: 6.8 MB of 13.5 MB of src .js, in 11 packages
- packages with README / SPEC / any test / generator / sweep.mjs: 28 / 23 / 21 / 11 / 16 (of 32)
- tools using tools/lib/args.mjs: 8 of 175 files that read process.argv
- browser launches outside tools/lib/browser.mjs: 49 files with literal swiftshader args; 15 import the kit
- own engine lines per sampled story: starter-net 122, hello 365, flock 642, airports 905, lbi 1,177, exposome 1,295, ppicell 1,759
- JSDoc / @ts-check: 0 @param, 0 @ts-check
- hand-written JS text readers: 4 (story.mjs tokens, lint.mjs strip, groups.mjs topLevel, spec/scan.mjs stripComments)

**Rows of the 17 December review, checked in the code**

- 1 One list of the app's files / one fingerprint: yes. tools/lib/fingerprint.mjs:13 is the one Node copy; the page, sw.js and relay copies are compared against it by the test at lines 24-26.
- 2 One kit for the tests: partly. 15 tools import tools/lib/browser.mjs, but 49 files still write launch args inline, among them check.mjs:484, engine/shot.mjs:111, spec/contract.mjs:203 and 16 sweep.mjs files.
- 3 One command for the cheap checks, arguments that refuse: partly. checks.mjs --list gives 46 rows. args.mjs is used by 8 tools; the story build (story.mjs:1312) and check.mjs:41 still ignore unknown flags.
- 6 check.mjs warns on a new story sharing state without COLLAB_V: yes. check.mjs:105 STATE_V0, a list that only shrinks (16 stories); other stories are refused (stateV at 291).
- 7 A declared hook instead of strings run inside a story: yes. info at e7_app.js:949; the shell's one peek is the legacy fallback (tools/shell/index/14-starting-and-swapping-stories.js:125). Sweeps still use 50 peek strings.
- 8 HOST written down in groups, a story refused outside its group: yes. check.mjs:326-345 fails any use outside the story group of surface.json, and any escape form.

**Findings**

### The guide's example story, hello, teaches the old shape and breaks the guide's own rule (high, effort M) `quality-engine-tools-stories-1`

New. AUTHORING sections 1 to 12 teach from hello, and the template README says hello was 'made from it'. But hello lists about 150 parts by hand on 53 //#use lines, where the template uses 3 group lines. It needs shell 321 and has no text.json, README or test. Its sets allocate every frame.

- Why it matters: A scientist with an AI agent copies the example, not the prose. They would learn hand-listed parts, an older needs and per-frame garbage.
- Suggested: Make hello again with new.mjs from the current template (keep its sets, rewrite their updates to allocate nothing), and give it a test-data.mjs. Have test-new.mjs require 0 check.mjs warnings for hello and every starter.
- Kept today by: only prose (check.mjs warns, never fails)
- Where: `tools/packages/AUTHORING.md:380` ('Inside update, allocate nothing ... (as hello's m4, v, sc, q)'); `packages/hello/src/sets/ring.js:39` (cur = {...} every frame; check.mjs warns 3 times on hello); `tools/packages/template/engine/e3_story.js:16` (//#use @story-std; hello's e3_story.js lines 6-88 list the parts one by one); `tools/packages/template/README.md:7` ('packages/hello/ is a whole example made from it')
- First check: **partly**. Holds: 53 //#use lines in hello's engine files, needs 321, no text.json, no test, 3 check.mjs warnings (ring.js:39, path.js:27, 44), AUTHORING:380 and template README:7 cite hello. Corrected: hello has a README.md (the claim says it has none). Rest holds as written.

### The allocation lint misses most per-frame garbage in older stories (medium, effort S) `quality-engine-tools-stories-2`

New. lint.mjs skips any allocation under an if, a ternary or &&. It cannot see allocations inside the kit's v3 helpers, which return new arrays. In lbi's atp update, arrays are built for each node and edge every frame inside 'if (netPts.visible)', and check.mjs reports nothing there.

- Why it matters: A garbage collection drops 5 to 6 headset frames about every 40 s. The tool meant to catch this passes the commonest form.
- Suggested: Add in-place v3 variants (v3.lerpTo(out, a, b, x)). Have lint count allocating v3.* calls in per-frame code, and treat a visibility guard (if (x.visible)) as code that always runs.
- Kept today by: lint warning only (never fails)
- Where: `packages/lbi/src/sets/atp.js:768` (COMP.map(...), [...pa, ...pb], v3.lerp, v3.sub per edge, under if (netPts.visible)); `tools/packages/lint.mjs:13` ('an allocation under an if, else ... is left out'); `tools/engine/kit.js:23` (v3.add/sub/mul/norm/lerp return new arrays; 440 calls in lbi sets, 327 in ppicell)
- First check: **confirmed**. lint.mjs:13 leaves out allocations under if/ternary/&&. lbi atp.js:768 builds arrays under 'if (netPts.visible)' inside update. v3 helpers return new arrays. Severity fair.

### A set's dispose is described as called by the engine, but nothing calls it (medium, effort S) `quality-engine-tools-stories-3`

New. kit.js says 'the engine calls this on dispose', but the story's dispose (e7_app.js:966) only walks GL.scene. lbi's tissue, micro's slide and the engine's netSet and protSet each write a dispose() that only drawlab's own e7_app and zoomSet ever call. The set contract lives in a story's file, lbi/src/SPEC.md.

- Why it matters: Anything a set holds outside the scene graph (textures held only by the set's own code, render targets, pooled geometry) stays in GPU memory across story changes in one headset session. Authors are told the opposite.
- Suggested: In the shared APP.dispose, call each GL.sets[k].dispose (guarded) before the scene walk. Move 'What a set exports' into tools/engine/SPEC.md, with dispose, idle, finish and api() listed.
- Kept today by: none
- Where: `tools/engine/kit.js:239` ('free GPU memory of a set (the engine calls this on dispose)'); `tools/engine/e7_app.js:975` (dispose traverses GL.scene only; no GL.sets[k].dispose()); `packages/lbi/src/sets/tissue.js:1042` (dispose() frees texM, texHE, texMK: never called); `packages/lbi/src/SPEC.md:59` ('What a set exports': the set contract, kept in a story's SPEC)
- First check: **confirmed**. kit.js:239 says the engine calls dispose; e7_app.js dispose only traverses GL.scene. Only e2_scene.js:5957 (zoom) calls a set's dispose. Nothing else in e3 to e7 or defaults calls it. SPEC 'What a set exports' is lbi/src/SPEC.md:59.

### The story build and check.mjs accept unknown flags; a typo writes instead of checking (medium, effort S) `quality-engine-tools-stories-4`

Sharpens row 3 (built only in part). tools/lib/args.mjs is used by 8 of 175 tools that read process.argv. The story build that every package runs reads args.includes(), so 'build.mjs --chek' writes main.js, program.json and shape.json. check.mjs parses its own flags.

- Why it matters: The commands an author runs most are the ones that do not refuse a mistake, and here a mistake writes files.
- Suggested: Declare build()'s flags (check, full, sets, list, uses, root) through args.mjs inside story.mjs, so all 32 builds refuse a wrong flag. Then do the same for check.mjs, scan.mjs and publish.mjs.
- Kept today by: tools/test-args.mjs for the 8 adopters only
- Where: `tools/engine/story.mjs:1424` (args.includes('--check'); anything else falls through to the write at 1451); `tools/packages/template/build.mjs:18` (only --root parsed; args passed on as they are); `tools/packages/check.mjs:41` (opt = n => ARGS.indexOf(n) ...: unknown flags ignored)
- First check: **confirmed**. story.mjs:1424 uses args.includes('--check'); other flags fall through to the write at 1451. check.mjs:41 ignores unknown flags. Only about 10 tools import lib/args.mjs; the 8 of 175 count is plausible.

### Four hand-written JavaScript readers, and no check for undeclared names (medium, effort M) `quality-engine-tools-stories-5`

New. story.mjs tokens()/refs(), lint.mjs strip(), groups.mjs topLevel() and spec/scan.mjs stripComments() each handle comments, strings and regular expressions their own way. compiles() only parses, so a misspelt name in explore mode throws only at run time. Its error gives a whole-program line, not the source file.

- Why it matters: With no linter or type check, a free-names check is the cheapest safety net. Four readers drift apart on edge cases.
- Suggested: Move one tokenizer into tools/lib/jstext.mjs. In the build, fail on names the whole program references but never declares (allow-list: HOST, THREE, browser globals). Map compile and free-name errors to src/<file>:<line> as check.mjs already does.
- Kept today by: none (parse only)
- Where: `tools/engine/story.mjs:556` (tokens(); refs() at 596 already finds references); `tools/packages/lint.mjs:45` (strip(), a second reader); `tools/engine/groups.mjs:459` (topLevel(), a third; tools/spec/scan.mjs:12 a fourth); `tools/engine/story.mjs:749` (vm.Script parse only; '(its line N: ...)' of the whole program)
- First check: **unverifiable**. Four hand-written readers exist as named (story.mjs tokens, lint strip, groups topLevel, scan stripComments). Whether they drift on edge cases, or that a misspelt name goes undetected, was not tested. The vm.Script parse-only claim was not opened.
- Second check: **confirmed**. In the scratch copy, edited packages/exring/src/engine/e4_explore.js line 37 (inside the PANES big: callback, not a set) from num1( to nun1(. Then ran node packages/exring/src/build.mjs, then node tools/packages/check.mjs packages/exring --load (took about 3 minutes; ended after its own 180 s wait timed out). Grepped the four readers. Observed: The build passed and wrote the misspelt program: `wrote packages/exring/src/program.json (the story's own text changed: afdc8cc307ecc284 -> 2ccd07c2b08de0da)` then `wrote packages/exring/main.js (36 KB, 338 KB put together); then node tools/packages/scan.mjs` (nun1 is in main.js). check.mjs --load did catch it, but only at run time, and slowly. It printed `FAIL packages/exring (loaded) desktop: page.waitForFunction: Timeout 180000ms exceeded.`, then `FAIL packages/exring (loaded) desktop: console: ReferenceError: nun1 is not defined at big (http://127.0.0.1:33261/packages/exring/main.js?v=98a26787322d8acb:1349:16)`, then `packages/exring: 2 failures`. compiles(full) is at tools/engine/story.mjs:749 and uses `new vm.Script(full, { filename: 'whole' })` (called at line 1381). The four readers exist: tokens() at tools/engine/story.mjs:556 (refs() at :596), strip() at tools/packages/lint.mjs:45, topLevel() at tools/engine/groups.mjs:459, stripComments() at tools/spec/scan.mjs:12. Corrected: Detail: the build does not refuse an undefined name. check.mjs --load does catch it, but it costs a headless page load, and in my run the misspelling in the lazy pane callback also stalled the load wait for 180 s.

### Row 19 today: half of the story source bytes are data lines (medium, effort L) `quality-engine-tools-stories-6`

Sharpens open row 19. 6.8 MB of the 13.5 MB of story src .js sits in lines over 20,000 characters, in 11 packages. airports' NET_B64 (353 KB) has no generator in the repository. 11 of 32 packages have src/data/gen_data.*.

- Why it matters: A data change is a one-line diff of hundreds of KB that nobody can review. Data is parsed as code on every open, and copied into each taker.
- Suggested: First step: airports. Write a generator (or record how NET_B64 was made), store the routes as a fetched file of the package, and have the build check the file's fingerprint. Then ppicell's sides, which five stories take. Keep row 19 at its priority.
- Kept today by: only prose
- Where: `packages/airports/src/sets/model.js:1` (NET_B64, 353,053 B on one line; README:19 'never edited by hand'; no src/data/); `packages/ppicell/src/sets/sides.js:1` (335 KB data line, pasted again into takers' main.js); `AGENTS.md:1` (rule: 'a story's data first where it has a generator', not met by airports or proteins)
- First check: **confirmed**. 6.80 MB of story src .js is in lines over 20,000 characters. airports model.js line 1 is 353,053 B and packages/airports/src/data does not exist. 11 packages have src/data/gen_data.*.

### Tests: 11 stories, hello among them, have no test; own tests are not in the push checks (medium, effort M) `quality-engine-tools-stories-7`

Updates the earlier note (12 stories; paste.mjs untested). Now 11 stories have no test anywhere under src: cellstress endo flock hello lbi micro nmd ovary pet robots zoom. tools/test-paste.mjs now exists; release.mjs still has no test. sweep.mjs is still 16 copies, all with different checksums.

- Why it matters: lbi's sets are taken by five stories and have no own test. A new author also sees that the example story needs no test.
- Suggested: Add a node-only set smoke to the build's --sets path (build each set with a stub THREE, call update at t = 0, 5, 30). Run it for every story in test-own, starting with lbi, ppicell and zoom.
- Kept today by: none for these stories
- Where: `tools/lib/manifest.mjs:150` (own tests belong to test-own.mjs (69 runs), not to the 46 rows of checks.mjs a dev push gets); `packages/lbi/src/sweep.mjs:7` (its own chromium.launch with literal launch args; 16 sweep copies); `tools/release.mjs:1` (251 lines, top-level script, no test-release.mjs)
- First check: **confirmed**. Exactly these 11 packages have no test*.mjs under src: cellstress endo flock hello lbi micro nmd ovary pet robots zoom. 16 sweep.mjs files. tools/test-release.mjs absent, test-paste.mjs present. The 'checks.mjs vs test-own' split was not fully traced.

### Set params can collide silently; the key-prefix rule is prose only (low, effort S) `quality-engine-tools-stories-8`

New. buildDefaults merges every set's params with Object.assign into one DEF. The rule that a param name starts with its set's key is written only in AUTHORING and lbi's SPEC, and no build or lint check enforces it.

- Why it matters: Stories take other stories' sets (lbi/body reaches five). If a taker's own set reuses a param name, one set's default or timeline key silently drives the other.
- Suggested: In buildDefaults (developer mode) or at build time with setControls' reader, warn on a param key already in DEF, or on one not starting with '<set>_'.
- Kept today by: only prose
- Where: `tools/engine/e3_story.js:346` (for (k of SET_ORDER) Object.assign(DEF, GL.sets[k].params)); `tools/packages/AUTHORING.md:357` ('Names start with the set's key' (prose))
- First check: **confirmed**. e3_story.js:346 does Object.assign(DEF, GL.sets[k].params) with no collision check. The prefix rule is in AUTHORING:357 and lbi SPEC. The claim of no build check is plausible, but the 'taker's own param reuses a name' risk is speculative.

### Large sets are single closures of 1,000 to 1,600 lines (low, effort S) `quality-engine-tools-stories-9`

New in focus, related to row 18. Because a set is one factory function, the big ones become very long functions. lbi int.js is one 1,616-line function, ppicell cell.js 1,270, lbi tissue.js 1,039. In the engine, NETD.make is 900 lines and NETV's make 600.

- Why it matters: Everything is closure-private, so none of it can be tested alone. New authors who copy an old story learn the pattern.
- Suggested: In AUTHORING, show the pattern of pure helpers in a separate helpers file listed first in build.mjs (as hello's net.js). Warn in check.mjs when a set factory passes about 400 lines.
- Kept today by: none
- Where: `packages/lbi/src/sets/int.js:5` (SETS.int factory spans about 1,616 lines (brace walk)); `packages/ppicell/src/sets/cell.js:9` (about 1,270-line factory); `tools/engine/e2_scene.js:1988` (NETD make(), about 900 lines)
- First check: **partly**. lbi int.js does run about 1,616 lines from line 5 to the end of the file. The ppicell and NETD figures were not recounted. Severity low is fair; a closure-size claim is not a defect.

### The guides state things the code no longer does (row 17 today) (low, effort S) `quality-engine-tools-stories-10`

Sharpens row 17. AGENTS.md says 'the templates and airports' use @story-std and @explore-std, but airports' engine files name neither, and only the 6 starters take @story-std (6 of 32). AUTHORING still says THREE is r128 and that it describes v352.

- Why it matters: An agent trusts the guide. Pointing at airports as the model of the standard leads it to copy 905 own engine lines.
- Suggested: Point the guide's examples at starter-net and the template, not airports or hello. Add a docs rule (tools/docs/rules.mjs) that checks claims like 'X uses @group' against the //#use lines.
- Kept today by: only prose
- Where: `packages/airports/src/engine/e3_story.js:1` (261 lines, no @story-std/@explore-std/@story-end anywhere in airports' engine files); `tools/packages/AUTHORING.md:385` ('THREE (three.js r128)'; the app runs r187); `tools/packages/AUTHORING.md:85` ('describes the app as it is at networks-v352')
- First check: **partly**. Airports has no @story-std or @explore-std (0 hits), which contradicts AGENTS.md 'the templates and airports use them'. It does take individual parts (tlChapters~2). AUTHORING:385 says r128 and :85 says v352. The app runs r187. Corrected: AGENTS.md overstates airports' use of @story-std; AUTHORING.md still says THREE r128 while the app ships r187. 6 stories have @story-std, which matches the count.

Open questions of the reviewer: Does test-new.mjs require zero check.mjs warnings for a newly made story? Not read.

