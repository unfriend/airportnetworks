## The shared engine as a module system (parts, groups, use and extend lines, floors, the build, engine.js)

Score 6 of 10. The engine is a home-made module system with good guards, read at c8e98db. A part is a named stretch of text in tools/engine/e1..e7. A story lists the parts it takes on //#use lines (groups @x and drops -x are resolved at build time; //#extend adds to a default file). The build pastes the parts into one closure. The floors (PART_FLOOR) set story.json's lowest needs. main.js is not complete by itself: it needs the shell's engine.js, the same release or a newer one, which assembles the story when it opens and runs it from a Blob. A part change reaches every story at once and cannot be pinned without copying the part. Dependencies are free names, kept in step by hand tables. The standard story and the five kits are taken only by the six starters. Keep the pasting, but derive needs and map line numbers. I ran no bench command (the brief forbids it), so this does not answer whether both headsets work.

**What is good**

- One assemble in Node and in the shell, proven byte for byte. tools/engine/late.mjs:14 assemble() is packed into engine.js by toString (pack.mjs header). story.mjs:508 proof() builds the program with late.mjs and with engine.js as it is, and refuses any difference.
- Groups resolved at build time, so old stories are safe. groups.mjs:1-4: main.js keeps plain //#use lines. When a part is added to @story-std later, it never enters an already built story's program. pack.mjs refuses an engine that drops a taken or kept name (636 kept names, test-contract.mjs has 28 checks).
- The template hides the build. starter-net's own engine text is 122 lines with 7 //#use lines naming 13 parts, and it gets 410 parts. Airports writes 905 lines naming 150 parts by hand. new.mjs writes the lowest needs (story.mjs:492 needsFloor).
- Build messages name the place, the fix and the doc. groups.mjs:318 (-name with no group), :330 (-d: the group has no part d), :393 (says a variant is dropped by its whole name), story.mjs:480 (needs too low: says the number to raise it to), :1360 and :1372 (timeline or text.json not taken: the line to write). Weak: :519 'differs ... (N against M characters)' names no place.
- The copied-code backlog is gone and is checked. hooks.mjs:164-171: TODO is empty for e5_xr and e6_panels, OWN is empty, and --check fails on a stale entry. The earlier engine-1 backlog was paid off. The typeof rule for stated names (50 STATED) is checked by unguarded().
- Kit tests run the real part text, and one command runs them all. cellk.mjs:7 new Function(parts('e1_head').get('CELLK')...). test-own.mjs --list runs 69 tests, 16 of them in tools/engine (cell, protein, body, zoom, datak, globe, panes, timeline, text, draw, groups, extend, uses, bake, contract, readers).
- Reach and who-takes-what are read from the records, not written by hand. reach.mjs compares engine.js at a commit with the sources and names the takers from src/program.json. Since EC, a part's text change rewrites no story file (commit 8bbb858 touched only engine.js and home.js).

**Numbers**

- parts / variants / groups: 652 / 84 (~N) / 35
- parts by area e1..e7: 22/81/105/185/138/67/54
- stories taking each part: 16 no taker, 124 one, 48 two, 181 all 32
- engine.js parts only starters take: 103 parts, 311 KB of 1,068 KB (GLOBE_LAND aside)
- real stories on @story-std/@explore-std: 0 (6 starters)
- hand-kept dependency tables: NEEDS_DECL 107, PART_FLOOR 258 parts (17 floors 308-360), PART_BEFORE 4, STATED 50, VARIANT_NEEDS 2
- cross-area references between parts: 556 (94 to a later area)
- parts changed in place and stories reached: 14 parts and the kit since 10 Dec, 6 since v366; 32 stories each time
- own engine files in 32 packages: e1 23 (7 extend), e2 32 (6), e5 17, e6 26 (1), e7 26
- stories on the info seam (row 7): 12 in INFO_TODO; the contract opens 4
- engine tests: 16 test-*.mjs in tools/engine; e5_xr parts named in a test 27 of 138

**Rows of the 17 December review, checked in the code**

- 1 One list of the app's files (one fingerprint): yes. tools/lib/fingerprint.mjs:13 is the only function fingerprint in tools; it checks the sw.js and relay copies (lines 25-26).
- 3 One command for the cheap checks (engine-5): yes. checks.mjs lists pack, stories, hooks, uses and takenby; test-own.mjs runs all 16 engine tests.
- 7 A declared hook instead of strings (engine-8): partly. storyReturn gives info (e7_app.js:948), but 12 stories still go through legacyInfo, and contract.mjs:41 opens 4 stories, not 32.
- 8 HOST written down in groups: yes. contract.mjs:81: the groups check holds the engine's parts to the story group of HOST.

**Findings**

### Part dependencies live in hand tables; nothing checks a program's free names (high, effort M) `engine-modularity-1`

Sharpens the earlier engine-2, which was not built and is in no row. Today the needs are hand tables: NEEDS_DECL has 107 entries, plus PART_BEFORE, ROW_NEEDS, ROW_DECL, SEARCH_ROW_DECL, VARIANT_NEEDS and STATED. The free-name scanner refs() exists but only picks parts for the set harness. compiles() checks syntax only.

- Why it matters: A missing or reordered name passes the build and throws when the story opens, often only in the headset path. Every new kit adds rows to the tables by hand (S1 to S5 each did).
- Suggested: In every build, run refs() over the whole assembled program. Subtract its top-level declarations, a list of browser and three.js globals, and STATED. Fail on whatever is left. Then derive NEEDS_DECL and PART_BEFORE from the same pass.
- Kept today by: tables kept by hand, checked by the build; the rest only by check.mjs --load or a headset
- Where: `tools/engine/story.mjs:66` (NEEDS_DECL, 107 hand-written keys for 652 parts); `tools/engine/story.mjs:596` (refs(): free names of a text, used only by setParts and setProgram); `tools/engine/story.mjs:749` (compiles(): vm.Script syntax only); `tools/engine/story.mjs:963` (history: 'numRow is not defined' showed only on a headset's panel)
- First check: **confirmed**. NEEDS_DECL has 107 keys; refs() at story.mjs:596 and compiles() at :749 exist as cited; the :963 comment records numRow failing only on a headset. Severity high is arguable. Nothing in the build checks the whole program's free names (check.mjs --load does at run time).

### The standard story and the five kits run only in the six starters (high, effort L) `engine-modularity-2`

Sharpens rows 17 and 18 with today's counts. @story-std and @explore-std are taken by 6 starters and 0 real stories. 103 parts (311 KB of engine.js) are taken only by starters. Airports, the pilot, still names 150 parts by hand. ppicell, spatial, lbi and micro keep their own cell and body code beside CELLK and bodySet.

- Why it matters: The template a new author starts from is a different engine path from the one 26 real stories run. Its parts are proven only on examples, and every headset downloads them for every story.
- Suggested: Raise row 17's priority. First step: move hello, then qubits, onto @story-std and @explore-std. Then make spatial or ppicell take cellSet (row 18), so each standard has one real taker before the next standard is added.
- Kept today by: prose only (AGENTS.md says 'no existing story takes it yet')
- Where: `packages/airports/src/engine/e4_explore.js:189` (control parts listed one by one, not @explore-std); `tools/engine/e1_head.js:1` (NETK 56 KB, ORGANK 35, CELLK 24, ZOOMK 20, DATAK 18: takers are starters only (parts.mjs report)); `tools/engine/e2_scene.js:1728` (NETD 94 KB, NETV 69 KB: the starter-net and the studio only)
- First check: **partly**. Groups @story-std and @explore-std are taken only by the 6 starters (and the templates). Airports does take individual std parts, such as tlChapters~2 and tlNarration, and names 150 by hand (counted). So 'runs only in starters' overstates; the group path is the starters'. Matches plan rows 17 and 18. Corrected: The groups @story-std and @explore-std are taken only by the 6 starters and the templates. Airports takes some of their parts by name (150 names on use lines) but not the groups, and the other real stories use neither.

### A part's change reaches all 32 stories; the proofs are printed, not run (medium, effort M) `engine-modularity-3`

New. The earlier review accepted the release cost (engine-11), not how a change is checked. Since 10 December, 14 parts and the kit changed in place, reaching all 32 stories (reach.mjs). all.mjs prints progdiff, same, panelsame, xrsame and bench whole but runs none of them. The floors cannot see a change in place. A story pins an old part only by copying it.

- Why it matters: A fix made for one story changes behaviour in 31 others without any test of theirs running. The engine contract keeps old stories opening, not working the same.
- Suggested: When reach names stories, have all.mjs run their own tests and check.mjs --load headless, as it already does for a giver's readers (proveReaders). Record the release in which each part last changed, so needsFloor can see changes in place.
- Kept today by: a tool names the stories reached; proving them is by hand
- Where: `tools/engine/all.mjs:137` (the proofs are printed as commands for a person to run); `tools/engine/story.mjs:490` ('What the floors cannot see (... a change inside a part that kept its name)'); `tools/engine/pack.mjs:33` (the contract guards names only; ALIAS is empty)
- First check: **confirmed**. all.mjs:136-137 prints the progdiff and same commands; only proveReaders runs (line 211). The needsFloor comment at story.mjs:490 admits floors cannot see changes in place. I did not recount '14 parts since 10 Dec'.

### Kits do not compose: each pick is a near copy under one global name (medium, effort M) `engine-modularity-4`

New. pickWith, pickPos, pickText and choosePick come in 7 variants each (pickWith~2 to ~7), one per kit, and each declares the same top-level function. 84 of the 652 parts are variants. The duplicate-name check refuses a story that takes both @cell-pane and @prot-pane, unless the author writes a dispatcher.

- Why it matters: Starter-zoom needed a seventh variant to combine the cell, the body and proteins. Every new kit adds 4 more copies, and two kits in one story need hand-written glue.
- Suggested: Make one picker registry part: each pane group pushes { of, hit, text, press }, and a single pickWith and choosePick go through the list. Then retire the ~2 to ~7 variants behind ALIAS.
- Kept today by: the duplicate-name check (refuses the mix, offers no way to combine)
- Where: `tools/engine/e4_explore.js:1118` (pickWith~3: cellOf(), then the same 5 lines as ~4, ~5, ~6 and ~7); `tools/engine/e4_explore.js:1207` (pickWith~4: the same shape with protOf()); `tools/engine/groups.mjs:15` (twice() refuses a name declared twice)
- First check: **confirmed**. pickWith~3 to ~7 exist (lines 1118, 1207, 1290, 1407, 1530) with variants of the other pick parts, and 84 '~' parts counted (3+12+47+11+6+5). twice() refuses duplicate names (groups.mjs:16). The combined-kit failure was reasoned, not built, as the reviewer said.
- Second check: **confirmed**. Read tools/engine/groups.mjs GROUPS table and tools/engine/e4_explore.js variant parts, and ran the actual refusal in excombo (attempt 1 above). Observed: Each pane group brings its four pick parts as numbered variants of the same four top-level names, in groups.mjs: netview-pane pickWith~2 pickPos~2 pickText~2 choosePick~2 (line 158), cell-pane ~3 (173), prot-pane ~4 (190), body-pane ~5 (206), zoom-pane ~6 (226), data-pane ~7 (246). @explore-std brings the stubs (lines 148). Taking two panes is refused by the twice() duplicate-name check with the message quoted above ('pickWith is declared at top level 2 times: ... Keep one: write -pickWith~3 on the group's line ... or write -pickWith~2 on the group's line ...'). The refusal does offer a fix (drop one group's variant with -name~N), which builds but loses that kind's picking; combining both picks needs an own dispatcher (done in 33 lines, built and loaded). The zoom template (tools/packages/template-zoom/) is not an example of two pane groups combined: it takes only @zoom-pane (pickWith~6 ... choosePick~6), which is a single pane and pick set written for the whole chain. Corrected: Variants and refusal confirmed. 'Does not build and offers no way to combine' is too strong: the message suggests -name~N drops, and with a hand-written dispatcher a combined story builds and passes check --load.

### A story's stack trace lines match no file on disk (medium, effort S) `engine-modularity-5`

New. The shell runs the assembled program from a Blob named after main.js. Its line numbers count the pasted parts, so they match neither main.js (which holds //#use lines) nor tools/engine/eN.js. paste.mjs --where maps lines for the shell's pasted files, but nothing does it for a story.

- Why it matters: An author or an AI agent who gets 'main.js:23410' from a headset's log cannot find the part or their own line without rebuilding and counting.
- Suggested: Add build.mjs --where <line> (in story.mjs). It assembles with a line map and prints the part, its area file and its line, or the story's own file and line. Name it in AUTHORING.md's debugging notes.
- Kept today by: nothing
- Where: `tools/shell/index/09-story-loading.js:118` (Blob of the assembled program, sourceURL set to main.js's URL); `tools/paste.mjs:18` (--where exists for shared.js and index.html only); `tools/packages/AUTHORING.md:1233` (the advice is only 'read the whole program' (--full -))
- First check: **confirmed**. 09-story-loading.js:118 builds a Blob with a sourceURL; paste.mjs --where covers shell files only; story.mjs has no line map; AUTHORING.md section 9 only advises --full -. Low-effort, real gap.

### Row 7's seam: the contract still opens four stories, and 12 use the old path (medium, effort S) `engine-modularity-6`

A built row with a hole. The plan said the contract test would check all 32 stories, but STORIES is still 4. 12 stories (INFO_TODO) still give no info, so the shell reads them through legacyInfo and peek. The extras still make 46 .peek( reads.

- Why it matters: A part rename that breaks a peek read in bench.js or notes.js is caught only for four stories. The shell keeps a second path until INFO_TODO is empty.
- Suggested: In contract.mjs, check info.v and the peek roots for every package in index.json (the storyjson step already loads all of them). Move the 12 onto storyReturn, which is a single //#use line each.
- Kept today by: contract test for 4 stories; a shrink-only warning in check.mjs
- Where: `tools/spec/contract.mjs:41` (STORIES = ['airports','ppicell','hello','studio']); `tools/packages/check.mjs:111` (INFO_TODO: 12 stories, a list that only shrinks); `tools/shell/index/14-starting-and-swapping-stories.js:124` (legacyInfo, the seam through peek)
- First check: **confirmed**. contract.mjs:41 STORIES has 4 entries; check.mjs:111 INFO_TODO has 12 names, and the check.mjs:318 stale warning shows the shrink-only list. The 46 .peek( reads were not recounted.

### e1 to e7 are paste-order bins, not layers, and there is no catalogue of parts (low, effort S) `engine-modularity-7`

Sharpens the earlier engine-3 with a count. There are 556 references from a part to a name in another area, 94 of them to a later area: e3's setLang reads e4's renderAll and e5's dropSprite. The template's e3_story.js reads swCol, inkCol and XR_TITLE (declared in e6) with nothing saying where they come from. SPEC.md is 3,951 lines of dated slices.

- Why it matters: An author or agent cannot tell where a name comes from, what a part reads, who takes it or since which release, without grepping 1 MB of parts.
- Suggested: Generate a catalogue: parts.mjs --catalog writes tools/engine/PARTS.md with, for each part, its area, the names it declares and reads (refs), its takers, its floor and its test. Checked by checks.mjs. Do not split the files.
- Kept today by: nothing (the who-takes-what tables cover sets, not parts)
- Where: `tools/engine/e3_story.js:1029` (setLang reads e4 and e5 parts (NEEDS_DECL)); `tools/engine/e6_panels.js:700` (XR_TITLE, which the author's e3 file uses); `tools/packages/template/engine/e3_story.js:33` (esc(XR_TITLE), T(), swCol, all implicit)
- First check: **unverifiable**. I did not recount the 556 and 94 cross-area references. The qualitative claim (no catalogue, e1 to e7 are paste-order areas) is plausible. Severity low is fair.
- Second check: **partly**. Listed tools/engine/*.md and the directory. Ran node tools/engine/parts.mjs --help. Grepped e3_story.js, e2_scene.js and e4_explore.js for setLang, renderAll and updateExtraLabels. Did not recount the 556 and 94 cross-area figures. Observed: The existing docs are partly confirmed: the only markdown file is tools/engine/SPEC.md. No generated catalogue exists. parts.mjs has no --help; it prints a usage-style report (which stories use each part, and parts nobody uses), and it printed that report for me. No catalogue lists name, declares, reads, takers and floor per part. Later-area references confirmed: (1) tools/engine/e3_story.js:1037 function setLang calls renderAll() at :1053 with updateExtraLabels() guarded by typeof. renderAll is defined in e4_explore.js:738 and :741, a later area. (2) e2_scene.js:4044 calls renderAll() (guarded by typeof) from e2, defined in e4. (3) e3_story.js:177, :403 and :1018 read XR (XR.on, XR.elInfo), declared in e5_xr.js:13. The e2 and e3 uses of renderAll and updateExtraLabels are guarded by typeof, so some of the later-area references are deliberate and soft. The counts 556 and 94 are unverified.

### Two parsers and two pasters of parts, kept equal by proof (low, effort S) `engine-modularity-8`

New, code quality. late.mjs partsOf() repeats parts.mjs parts(); the comment says 'the same split'. Builds paste with expand(), the shell with assemble(), and each build proves the two equal. It is guarded, but there are two code paths to change.

- Why it matters: Small. A change to the part syntax (a //#needs line, for instance) has to go into both, and engine-modularity-1's check would want one parser.
- Suggested: Make parts.mjs call late.mjs partsOf() and assemble() (with a //#from line added in front), so the part syntax lives in late.mjs alone.
- Kept today by: a tool: proof() compares the two outputs on every build
- Where: `tools/engine/late.mjs:34` (partsOf: 'the same split as parts.mjs parts()'); `tools/engine/parts.mjs:21` (parts(): the same split, cached); `tools/engine/parts.mjs:34` (expand(): a second paster)
- First check: **confirmed**. late.mjs:34 partsOf comments 'the same split as parts.mjs parts()'; parts.mjs:21 has parts(). Two pasters are checked equal by proof(). Low severity is fair.

Open questions of the reviewer: Whether a story that takes both @cell-pane and @prot-pane really fails twice() was reasoned from both declaring function pickWith, not built. Whether progdiff, same, panelsame and xrsame were run for the 14 part changes since 10 December was not checked. How long a Quest takes to parse the 1.13 MB engine.js and assemble was not measured (no bench, by the brief). The 230 free names that are not part names (from refs) is an overcount, since a part declares more names than its own; it was not used as a finding.

