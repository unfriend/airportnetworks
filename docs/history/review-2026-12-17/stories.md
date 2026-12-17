# The modularity and code review of 17 December 2026: the 32 story packages

A print-out of the review's own output for this area, not hand-written (the ranked list and the owner's answers:
`docs/plan.md`, the review's row). Read only, at commit `fb3646e` on `dev`: one Sonnet reader, then one Sonnet checker
who tried to refute each finding against the code. Counts are as read that day and drift. A finding's severity is the
cost to the project if it is left (high, medium, low); its effort S is hours, M a day or two for one builder, L several
days, XL a project of its own. Where the checker corrects the reader, the checker's word stands.

## The area as read

32 packages. Each is packages/<key>/{story.json, main.js, README.md, src/, audio/, minis.js}. src/ holds build.mjs (a one-screen call into tools/engine/story.mjs), program.json (a recorded fingerprint of the shared parts taken), sets/*.js (the story's own 3D sets and data), engine/e1..e7*.js (the story's own frame: e3 story and chapters, e4 explore, e5 xr, e6 panels, e7 app and collab hooks; each opens with //#use lines that name shared parts from tools/engine/), and per story SPEC.md/README.md, sweep.mjs, test-*.mjs. main.js is only the story's own code with the //#use lines left in; the shell assembles the whole program when the story opens (engine.js). So main.js is small except where data is pasted in.

Generations (key: src code bytes excluding lines over 20 KB / such data bytes / what is shared). All 32 are parts-based; none is a hand-written monolith (AGENTS.md is right).
- G3, on the standard story (@story-std, @explore-std, timeline.json, text.json): starter-net 13 KB, starter-cell 16 KB, starter-protein 15 KB, starter-body 14 KB, starter-zoom 21 KB, starter-data 19 KB. Own code is 4 to 8 percent of the whole program (starter-net: main.js 28 KB in a 664 KB program).
- G2.5, partly on it: airports 113 KB code + 353 KB inline data (timeline.json, text.json, PANES, tlNarration, XDEF; no @story-std; main 484 KB of a 967 KB program); hello 40 KB (timeline.json and XDEF, no text.json); soil 257 KB code + 433 KB data (XDEF explore only).
- G2, parts-based but hand-shaped chapters, copy, APP and collab (program.json only, no timeline.json or text.json, 23 stories): qubits 192 KB (main 198 KB of 443 KB, own about 45 percent), flock 86 KB (84 of 288 KB, about 29 percent), robots 205 KB, tutorial 125 KB, proteins 137 KB, crowds 121 KB, drawlab 177 KB, cellstress 73 KB, spatial 202 KB, ovary 230 KB, mutation 303 KB, pet 342 KB, topo 328 KB + 922 KB data, micro 371 KB, nmd 295 KB + 435 KB data, endo 254 KB + 492 KB data, exposome 259 KB + 993 KB data, cdk5 217 KB + 1.47 MB data (main 1.74 MB of 1.98 MB program, about 88 percent own), ppicell 437 KB + 1.50 MB data (main 1.94 MB of 2.19 MB), lbi 657 KB, dive 555 KB, zoom 328 KB (main 2.17 MB), pass 273 KB (main 746 KB).
Own bytes of the frame files across the 32 stories: e3 story 690 KB, e4 explore 639 KB, e7 app 194 KB, e6 panels 182 KB, e5 xr 64 KB, e2 scene 96 KB; 196 files, 2.0 MB in all.

Inside the stories read: airports e3_story is 261 lines, chapters from timeline.json, words from text.json, panes as PANES; it is the model. ppicell e3_story is 551 lines, its buildStory 407 lines: facts, set fades (70 ramp calls), panel HTML with the voice's words inline (data-say), and layout in one closure. qubits buildStory 221 lines (29 ramps, 55 HTML lines). cdk5 536 lines (45 ramps). Chapters are code in all but airports, hello and the six starters. flock is small and clean: sets/flock.js 655 lines, a flock.md, e4_explore bindCanvas 45 lines, collab by hand with 9 mentions.

Global names a story shares: its closure holds GL, ST, CH, T_END, APP, X, DEF, SETS, XR_TITLE, COLLAB_V; reached from outside by HOST.cur.peek('string') (50 uses in 16 packages' src/*.mjs tools, 12 in engine files).

## Measurements

- stories on the standard story (@story-std) / partly / hand chapters: 6 / 3 (airports, hello, soil) / 23 (grep '//#use' in packages/*/src/engine/*.js for @story-std, tlChapters, XDEF; ls timeline.json text.json)
- stories with COLLAB_V: 17 of 32; 15 lack it: endo flock lbi micro mutation nmd ovary pass pet proteins qubits robots spatial topo tutorial (grep -l COLLAB_V packages/*/src/engine/*.js)
- collab state()/apply(): hand collabApply vs the shared XDEF route: 23 define 'function collabApply' by hand; XDEF used by 9 (airports hello soil 6 starters) (grep -l '^function collabApply'; grep XDEF e4_explore.js)
- main.js committed, all 32: 16.6 MB; generated data files 6.6 MB; all tracked files under packages/ 131 MB (audio mp3 the bulk) (git ls-files | xargs stat)
- main.js much bigger than src code: zoom: 2,168,681 B main; contains PPI_DATA 1,160,605 B and PPI_SIDES 335,380 B, pasted from ppicell (REUSE) (awk length>50000 on packages/zoom/main.js lines 2684, 2744)
- pass main.js 746 KB: line 23 is airports' NET_B64 of 353,053 B (from airports sets/model.js) plus spatial's model; own code 273 KB (awk length>50000 on packages/pass/main.js)
- data inline in code files (lines over 20 KB): airports sets/model.js 353 KB of 385 KB; ppicell sets/sides.js 335 KB; cdk5 sets/balls.js 319 KB (awk length($0)>20000)
- same-name per-story tool copies: sweep.mjs 16 files (14 of 1.9-2.1 KB, 2 of 10 KB and 40 KB; qubits vs flock differ in 19 diff lines); build.mjs of 6 starters 2,940-2,943 B differing by one SETS line; harness.html 5; shot.mjs 6; SPEC.md 23 files 630 KB (wc -c, diff)
- story sets that are independent adaptations, not copies: 9 cell.js and 5 net.js, none identical by cksum; shared lines only 10 to 107 of 300 to 800 (cdk5 net vs soil net 45 of 550) (cksum; comm -12 of sorted lines)
- givers and takers: 14 stories take 25 files of 9 givers; lbi body.js reaches micro ovary pet topo zoom; ppicell reaches 5 stories with 11 files; 2 copies by hand (cdk5 net.js from soil, cellstress cell.js from spatial model.js), listed in each taker's src/copies.json (node tools/engine/uses.mjs (prints only))
- stories without any test-*.mjs: 11: cellstress endo flock hello lbi micro nmd ovary ppicell robots zoom; 21 test files in all, mostly data tests (11 test-data.mjs) (ls packages/*/src/test-*)
- cleanliness of story sources: 2 TODO/FIXME/HACK, 4 empty catch blocks, over 7.4 MB of sets and engine files; clean (grep -E on sets and engine files)
- longest functions (own sets and engine): ppicell buildStory 407, airports sets/model.js buildScene 129, airports buildStory 120, qubits buildStory 221, pass bindCanvas 68 (crude brace walk, notes in scratchpad fl.mjs)
- APP and frame glue copied per story: 26 files each define const APP = {...} (e7_app 194 KB); two stories share 33 to 105 of 120 to 155 lines (qubits/spatial 33, lbi/nmd 72, flock/robots 105) (comm -12 of sorted lines)

## What is good here

- airports is the model of the standard shape: timeline.json for chapters and narration sync, text.json read through T(), PANES described once for page and headset, XDEF for collab. Its e3_story is 261 lines against 551 for ppicell.
- The six starters show where the framework works: 13 to 21 KB of own code buy a complete story (about 4 percent of the program), the rest comes by //#use, and each has a test-data.mjs.
- uses.mjs and story.mjs are good: no hand list of who pastes what; each build records its own uses and program.json fingerprints, so all.mjs and publish.mjs find what a change reaches. The one case the record misses (hand copies) is at least declared in copies.json and warned on.
- tools/packages/new.mjs makes a story from a starter in one command, with key substituted everywhere, so adding a story is cheap (see change_cost).
- Story sources are tidy where measured: 2 TODOs and 4 empty catches in 7.4 MB; no deleted-feature residue found in the sets read; the data generators (gen_data.*) sit next to the data.
- Per-package fingerprint means a change to one story reaches devices with no shell release.

## Findings

### stories-1: 23 of 32 stories still hold chapters, panel copy and voice text as code, not data

- **The reader**: high, legacy, effort XL, confidence high.
- **The checker**: confirmed, severity medium. Counts re-run: timeline.json in 8 packages (airports, hello, 6 starters), text.json in 7 (hello has none); @story-std only in the 6 starters. ppicell e3_story.js is 551 lines, buildStory starts at line 136, and airports e3_story.js is 261 lines, so the line counts hold. I would give it medium, not high: the older stories are rarely edited, the XL migration risks narration and timing, and the reader itself proposes leaving ppicell and cdk5 alone. The real cost is two ways of building a story side by side.
- **Evidence**: Standard story (timeline.json + text.json) in airports, hello and 6 starters only. ppicell e3_story.js: buildStory lines 136-542 (407 lines) holds facts, 70 ramp() calls, panel HTML and the voice's words (data-say) in template strings; qubits buildStory 221 lines (29 ramps, 55 HTML lines); cdk5 536 lines; lbi 475. e3 total 690 KB.
- **Why it matters**: A line of narration or a retimed chapter in an older story means editing a 400-line closure with HTML in it, and rebuilding. airports shows the same story as 261 lines plus data. The framework exists but was only taken by new stories, so two ways of building a story live side by side and every rule in AGENTS.md has to hold for both.
- **A better shape**: Move the older stories on in order of how often they change (qubits, mutation, ovary, then lbi/nmd): chapters to timeline.json (bake.mjs exists), words to text.json with T(), keep sets as they are. Do it one story at a time with the story's own program check as the guard; leave ppicell and cdk5 (data heavy, rarely edited) for last or never. Retiring buildStory's facts/copy/ramp mix into the three files is the gain.
- **Risk**: Timing and wording regressions the headset or an ear would catch (a ramp moved by a frame, a voice line out of step with the mp3 NARRATION_SYNC). Narration needs re-rendering and check.mjs per story; only a listener hears it.

### stories-2: The app and headset glue (APP, panels, xr) is written out again in 26 stories and kept alike by comparing tools

- **The reader**: high, copies, effort L, confidence medium.
- **The checker**: partly, severity medium. 26 e7_app.js files and 26 files defining 'const APP = {' confirmed. The five comparing tools named exist (same, xrsame, panelsame, fontsame, textsame, progdiff: six files in tools/engine/). Not re-measured: the 105/72/33 shared-line counts and the e5/e6 byte totals. The better shape (older stories moved onto a story-std APP) is the same migration as stories-1, so it is not a separate finding: the effort of L is for the APP part alone and it cannot be done without the stories-1 work, since APP depends on the chapters model. Merge with stories-1 or rank lower.
- **Evidence**: 26 e7_app.js (194 KB) each define const APP = {...}; e6_panels.js 26 files 182 KB, e5_xr.js 17 files 64 KB. flock/robots e7_app share 105 of 155 lines, lbi/nmd 72 of 141, qubits/spatial 33 of 120. The rule 'keep the shared hooks identical in every story' is held by tools/engine/{same,xrsame,panelsame,fontsame,textsame,progdiff}.mjs and by AGENTS.md text, not by one source. The starters use @story-std instead and have no e7.
- **Why it matters**: A change to a hook (a new xr line, a collab line) is made once in a shared part only if every story already takes it; otherwise it is made N times and a comparing tool checks. 6 comparing tools exist for this one reason.
- **A better shape**: Make the standard story's @story-end / APP part (already working in the 6 starters and airports) take overrides per story, then move the older stories onto it by deleting their hand APP and keeping only what differs (audio file, own enter/exit steps). Each move deletes about 5 KB of e7 plus part of e6.
- **Risk**: APP carries mode switches, narration seek and the explore hand-over; a subtle change shows only with narration playing and in a worn headset (xrIdle, recentre).

### stories-3: Shared-room state is done by hand in 23 stories, 15 of them without COLLAB_V

- **The reader**: high, coupling, effort M, confidence high.
- **The checker**: partly, severity low. The counts are right: 17 stories have COLLAB_V, the 15 listed lack it, 23 files define 'function collabApply' by hand, XDEF appears in 9 packages. But the claim that for the 15 'the guard does not exist' is wrong. docs/agents/shared-rooms.md ('A story's state version', around line 3305) says a story with no COLLAB_V has state version 0, and the shell compares versions itself (svOf, svCmp). FORMAT moves for the state of a story with no COLLAB_V. 9 packages have a shape.json that fails a changed shape under the same COLLAB_V. check.mjs (lines 275 to 286) warns on a bad COLLAB_V. So the version-compare was already done in v371 to v373. The remaining point is only whether a story without the constant gets a one-off bump to 1; adding it changes a v0 state to v1, so old and new copies would lock each other out, and it needs a FORMAT note and the owner's word. Making check.mjs demand it for collab stories is a cheap, safe idea. The reader's 'M' effort is fair; the severity 'high' is not.
- **Evidence**: grep -l COLLAB_V packages/*/src/engine/*.js: 17 stories have it; endo flock lbi micro mutation nmd ovary pass pet proteins qubits robots spatial topo tutorial do not. 23 stories define function collabApply by hand; XDEF-driven collab only in airports, hello, soil and 6 starters (XDEF 0 uses elsewhere). ppicell COLLAB_V is 6 with a six-step history comment.
- **Why it matters**: AGENTS.md says a state() change comes only with a new COLLAB_V, 'added first where it has none': for 15 stories the guard against an old and a new device meeting in a room does not exist, and each story has its own state shape and apply checks. The rule is the substitute for the constant.
- **A better shape**: Add COLLAB_V = 1 to the 15 now (cheap, no shape change, but it changes what a room sends: confirm with a FORMAT note), have tools/packages/check.mjs refuse a collab story without it, and take stories onto XDEF/collabState as part of stories-2.
- **Risk**: A mismatch only shows between two devices in a room; no test would show it alone. Adding the constant changes the sent state of 15 stories, which needs the owner's FORMAT view.

### stories-4: Big data lives inside code files and is pasted again into takers' main.js

- **The reader**: medium, build, effort L, confidence medium.
- **The checker**: unverified, severity medium. The sizes were not re-measured in this pass (the reader's own numbers are plausible: total committed main.js is 16,607,951 B over 32 files, matching its 16.6 MB). The rebuild-and-redownload of zoom on a ppicell data change follows from uses.mjs, which is how the build is designed. A data file loaded at the load step is a real change of the load path and cache; it needs headset load timing, and per-file fingerprints would need a change to the package index. Keep as medium.
- **Evidence**: airports sets/model.js: one line of 353,053 B (NET_B64) in a 557-line file; ppicell sets/sides.js 335 KB in 4 lines; cdk5 sets/balls.js 319 KB in 8 lines. zoom main.js 2,168,681 B holds PPI_DATA 1,160,605 B (line 2684) and PPI_SIDES 335,380 B (line 2744) from ppicell; pass main.js 746 KB holds the 353 KB airports NET line 23. cdk5 and exposome main.js 1.7 and 1.3 MB. Committed main.js total 16.6 MB.
- **Why it matters**: A one-line change to ppicell data rebuilds zoom and makes a device fetch 2.1 MB again (the fingerprint covers the whole file). Hand-edited code files carry lines nobody can read or diff, and the sets cannot be tested apart from the data.
- **A better shape**: Put each large block in its own data file in the package (data/*.json or .js) loaded by HOST.pkgUrl at the load step, listed in story.json so the fingerprint is per file; takers (zoom, pass, dive) name the giver's data file instead of pasting its text. Keep model.js to code. No new loader is needed: stories already fetch audio and models by pkgUrl.
- **Risk**: Load order and the load step's budget; a taker needs the giver's file cached offline (sw/packages cache rules). Headset load time would need measuring.

### stories-5: Stories are givers of shared code; a shared part should be an engine part

- **The reader**: medium, boundary, effort L, confidence medium.
- **The checker**: partly, severity medium. The mechanism is as stated: uses.mjs and copies.json (two hand copies, sets/net.js from soil and sets/cell.js from spatial model.js, confirmed). Promoting shared sets into tools/engine parts is a sound direction, but the existing machinery (uses.mjs, all.mjs, publish.mjs finding what a change reaches, copies.mjs warning) already removes the silent-drift worry for builds; only the two hand copies drift, and they are warned on until looked at. So the cost is the visual and review reach of a giver change, not silence. Not re-counted: '14 of 32 take 25 files of 9 givers' (given as already known).
- **Evidence**: uses.mjs: 14 of 32 take 25 files of 9 others. lbi/src/sets/body.js reaches micro ovary pet topo zoom; micro/organs.js reaches dive pet topo zoom; ppicell cell.js, balls.js, structs.js, crowd.js and data files reach 5; zoom's REUSE pastes ppicell/lbi/micro files by path with cuts (cut: marker for micro organs). 2 hand copies (cdk5 sets/net.js from soil; cellstress sets/cell.js from spatial model.js) are warned on but never built. Nine stories each have their own cell.js (1.5 KB to 95 KB), five their own net.js.
- **Why it matters**: A giver cannot change without reaching its takers, and its author does not know it: the body model of lbi is the body of three other stories. A fix for a giver is a rebuild and a fingerprint change of up to 5 other stories. The hand copies silently drift (copies.json 'seen' only says someone looked).
- **A better shape**: Promote the sets taken by 3 or more stories (lbi body, micro organs, ppicell cell and balls, topo look) into tools/engine as parts or kit sets with their own harness, and let the stories take them like the other parts; keep uses.mjs for the one-off takes. Make the two hand copies real takes with a cut or a param, or leave them copies and say so in the file.
- **Risk**: Visual: the sets are shared with the same look in several stories; a headset or screenshot sweep per taker.

### stories-6: Per-story scripts and spec files are copies kept alike by hand

- **The reader**: low, copies, effort S, confidence high.
- **The checker**: partly, severity low. sweep.mjs is in 16 packages, not all the same size: 15 files of 1.76 to 2.06 KB and one (crowds) of 10.5 KB. There is no 40 KB file; 40,296 B is the total of all 16. Also, no two are byte-identical (cksums all differ), and qubits vs flock differ in 19 diff lines, as the reader says. The shared tool idea stands, effort S, low severity. The starters versus tools/packages/template-* drift check: tools/packages/test-new.mjs exists, so a part of it may already be covered; not opened.
- **Evidence**: sweep.mjs in 16 packages (14 of 1.9-2.1 KB, qubits vs flock differ in 19 diff lines, only the URL hash and the story key differ); build.mjs of the six starters 2,940-2,943 B, one SETS line apart; shot.mjs 6, harness.html 5, SPEC.md 23 files (630 KB, between 2 KB and 72 KB). The starters also exist a second time as tools/packages/template-* (90-127 diff lines each, key and set names substituted).
- **Why it matters**: A fix to sweep.mjs (the peek string, the chromium flags) is made 16 times. Each package is a place where an old copy lingers. Starters and templates can drift, and I found no check that compares them.
- **A better shape**: One tools/packages/sweep.mjs <key> <times>; stories keep only what differs. Starters' build.mjs become a 3-line call (SETS list). Have test-new.mjs check that a starter equals new.mjs output for its template, or generate the starter from the template at scan time.
- **Risk**: Low; tooling only, nothing a headset can show.

### stories-7: The shell and tools reach into stories by peek strings

- **The reader**: medium, coupling, effort M, confidence medium.
- **The checker**: confirmed, severity medium. 'peek(' lines in packages/*/src/*.mjs: 50 in 16 files, which matches. The rule in AGENTS.md that peek-names are the contract and are held only by SPEC prose holds. Plausible and cheap on the story side but the reader's own note is right that bench.js and perfrun.js (about 60 sites) read the same names, so the shell side is the bulk of the work; that belongs to the shell area.
- **Evidence**: 50 uses of HOST.cur.peek('...') in 16 packages' src/*.mjs (sweep.mjs reads 'ST.items.length', 'GL.sets[k].finish', 'APP.seek(narrT(t))'); 12 more in engine files. Each peek is a string run inside the story closure, so names (ST, GL, APP, narrT, X) are the contract.
- **Why it matters**: Renaming ST or APP in one story breaks a sweep or a bench step with no error until it is run; the contract of names is in tools/engine/SPEC.md prose.
- **A better shape**: The story returns a small test/probe object ({ seek, state, sets }) in its register result next to inputs/caption/dispose, and tools call that; peek stays for debugging. Names in the closure then can change.
- **Risk**: Bench and perf tools read the same names; change the shell side first.

### stories-8: 11 stories have no test of their own, among them the biggest

- **The reader**: medium, testability, effort M, confidence medium.
- **The checker**: partly, severity medium. The count is wrong: 12 stories have no test-*.mjs, not 11. The reader's list left out pet (packages/pet/src has no test file: README, SPEC, build, data, engine, minis, program.json, props.json, sets, sweep). The list is cellstress, endo, flock, hello, lbi, micro, nmd, ovary, pet, ppicell, robots, zoom. 21 test files in all is right. Note that tools/engine/ holds 16 test-*.mjs of its own (set harness, cell, zoom, body, globe etc.), so the shared kits the stories stand on are tested; the gap is the stories' own data and sets.
- **Evidence**: No test-*.mjs in cellstress endo flock hello lbi micro nmd ovary ppicell robots zoom (21 test files in all: 11 test-data.mjs plus test-globe, test-qmath, test-balls ...). A set runs only in the harness (harness.html in 5 packages) or the headless smoke.
- **Why it matters**: ppicell (2.1 MB src), lbi (657 KB code), zoom and nmd have the most code and the most data and the least own checking; only the generic program check and the smoke block stand between a change and a story. Sets depend on THREE and the kit, so a set cannot run under plain node without the harness.
- **A better shape**: A test-data.mjs for each story with a data generator (checks of ranges, counts, sources), copied from the starters' shape; a node-runnable set harness (tools/engine/harness) that builds a set with a stub THREE and reports counts. Start with lbi, nmd, ppicell data.
- **Risk**: Low; only finds things.

### stories-9: Engine file naming and splitting is uneven

- **The reader**: low, naming, effort S, confidence medium.
- **The checker**: confirmed, severity low. exposome has e3b_substances, e3c_world, e4b_substances, e4c_world, e6b_substances, e6c_world, confirmed by ls. ppicell has e4b_network.js, 627 lines? (ppicell e4b_network.js counted 627 lines here; the reader said 48 KB). Cosmetic, low.
- **Evidence**: e1..e7 in all, but exposome has e3b_substances, e3c_world, e4b_substances, e4c_world, e6b_substances, e6c_world; ppicell e4b_network.js (48 KB, 43-line netLoad); pass e2_text.js (24 KB); zoom/dive/lbi have no e1_head (it comes from defaults). The numbering is the paste order, not a boundary.
- **Why it matters**: The file is the unit a reader opens; the same concern (a world) is in 3 files in exposome, and ppicell's explore tab for networks sits in a file called network next to e4_explore. Order dependence is by file name.
- **A better shape**: Name the parts by concern (story/, explore/, xr/, panels/, app/) with a short order file or the //#use order, for new stories and when a story is moved on (stories-1). No sweeping rename.
- **Risk**: None for the headset; only paths in docs and tool messages.

## What the reader missed (the checker)

- (low) **The per-story peek, collab and sweep tooling has no single owner, and 26 e7_app.js store their own copy; the six comparing tools show that the check, not the source, is the guard**. Evidence: tools/engine/ holds fontsame, panelsame, progdiff, same, textsame, xrsame (6 compare tools), against 26 packages with their own e7_app.js and 'const APP = {'. This is already the reader's stories-2; the miss is that the compare tools themselves are a second set of rules to learn and keep in step. Better: Fold into stories-2.
- (low) **COLLAB_V coverage is only a check warning, so a new story can still ship with no version**. Evidence: tools/packages/check.mjs lines 275-286 only validate a COLLAB_V that is present and any top-level v; it does not require one for a story that has collabState. 15 stories lack it and are v0 by definition. Better: Warn in check.mjs when a story has a collabState and no COLLAB_V, so new stories do not add to the 15.
- (medium) **Reader's story-state-version discussion ignores docs/agents/shared-rooms.md's existing design (v0, svCmp, shape.json in 9 packages)**. Evidence: docs/agents/shared-rooms.md lines 3305-3326; ls packages/*/src/shape.json gives 9. Better: Reframe stories-3 as: roll the 15 stories to COLLAB_V 1 when each next changes its state shape (the shape.json guard already exists for 9).

## The reader's figures the checker corrected

- Stories without any test-*.mjs: 12, not 11 (pet was left off the reader's list of 11 names).
- sweep.mjs: 15 files of 1.76 to 2.06 KB plus crowds of 10.5 KB; there is no 40 KB file (40,296 B is the sum of all 16).
- stories-3: 'the guard does not exist' is wrong; a story with no COLLAB_V has state version 0 and the shell compares versions (svOf/svCmp), see docs/agents/shared-rooms.md around line 3305; 9 packages have a shape.json guard.
- Confirmed counts: COLLAB_V in 17 packages, collabApply by hand 23, XDEF 9 packages, e7_app 26, peek 50 in 16 files, main.js total 16,607,951 B in 32 files, 21 test files.

## Change cost

- **a colleague adds a new story from a starter**: cheap. node tools/packages/new.mjs <key> --net|--cell|... writes packages/<key>/ (story.json, README, src/ with build.mjs, timeline.json, text.json, sets, engine files, test-data.mjs, models for protein/zoom) and packages/index.json via scan; AUTHORING.md Quick start. Then fill FILL IN fields, data, narration (tools/voice), minis, publish.mjs. Not touched: sw.js, shell, story table (only the AGENTS.md table at a release). Needs the shell floor in story.json (set by new.mjs). Why: One command makes a building story with nothing to rename; the work left is the story's own content. Only the six starter shapes are covered: a story of another shape (live simulation, studio like) has no starter.
- **an older story takes a shared part it does not use yet (for example LABELD)**: fair. engine/e*.js of that story: add //#use LABELD (and what it needs: its dependencies are resolved by the part reach), then the story's own call sites; node packages/<key>/src/build.mjs rewrites main.js and program.json; node tools/packages/scan.mjs for index.json; node tools/engine/all.mjs only if a shared source changed; releases.md says a shared source change needs VERSION bump, a taker change alone does not. Draw hooks must then be checked (headset: no per-frame getWorldDirection on the eye camera; keepClear 0.35 m). Why: The //#use line is cheap and the build resolves dependencies; the cost is that the old story's hand code that did the same job now has to be removed and the look checked in a headset and by smoke. If the part is in a giver story (lbi body) instead of tools/engine, it is dearer (stories-5).
- **one line of narration text changes in an older story**: fair. packages/<key>/src/engine/e3_story.js: the data-say text in the panel HTML (inside buildStory, e.g. ppicell 407 lines) plus the on-screen text beside it; node packages/<key>/src/build.mjs (main.js); node tools/voice/narrate.mjs <key> then node tools/voice/check.mjs <key> (re-renders audio/narration.mp3, 4 to 7 MB, and the timeline of NARRATION_SYNC/CH may need a retime); node tools/packages/publish.mjs <key>; docs/narration.md and docs/narration-timings.txt at the next release; no VERSION bump. For airports (text.json) the line is one key in one JSON file. Why: No shell release, but the line sits inside HTML in a long closure, the mp3 must be rendered again (only a listener hears the result) and timings may drift. In the 7 on text.json/timeline.json it would be cheap.

## Rules that stand in for structure

- 'Keep the shared hooks identical in every story and the studio (the collab object, the ray and press lines, the grip line, xrRoomOnly, xrAway, xrCards, xrAllHere, xrWalking, xrIdle, Recenter, caption, panels)' and 'When a change touches the headset code, apply it to every story: their XR, panel and landing-screen code is meant to stay identical': exists because e5/e6/e7 are written out per story (26 e7_app.js), checked by same/xrsame/panelsame.
- 'Every pane exists twice, HTML (render*) and canvas (draw*): keep both in step' and 'a story's state() changes only with a new COLLAB_V, added first where it has none': kept by rule and by hand in the 23 stories not on PANES/XDEF, not by one description.
- 'Rebuild the dependants after a shared source changes' and the two copies listed in src/copies.json: exist because stories take each other's files (14 of 32 take 25 files) and two adapted ones no build reads.
- 'Never edit a built file by hand ... commit both (--check says when they are out of step)': exists because 32 main.js (16.6 MB), shared.js, index.html and smoke.mjs are committed beside their sources.

## What the decided choices cost here

- Committed main.js beside src: 16.6 MB in 32 files; every change to a shared part or a giver (lbi body, ppicell data) rewrites up to 6 main.js, and zoom's 2.17 MB changes whenever ppicell's data does, so git history and device downloads both grow. The runtime assembly (main.js with //#use lines left in) already limits this to the story's own code; the pasted data (stories-4) is the part that costs.
- No build step at run time and plain JS: stories rely on //#use text pasting by name and closure globals, so names (ST, GL, APP, SETS) are the only interface between a story's parts and the tools that peek in (stories-7). That is why 6 comparing tools (same, xrsame, panelsame, fontsame, textsame, progdiff) exist; they are the price of text pasting without modules.

## Questions that depend on what the owner wants

- Is the aim for the older stories to reach the standard story shape (timeline.json, text.json, @story-end), or are ppicell, cdk5, lbi and nmd frozen as they are? stories-1, 2 and 3 depend on it.
- Should shared sets that several stories take (lbi body, micro organs, ppicell cell/balls) become engine parts, or stay in their first story with uses.mjs?
- May the 15 stories without COLLAB_V get COLLAB_V = 1 now, given that rooms refuse another FORMAT or version?
- Should large data blocks leave the code files and the takers' main.js (stories-4), at the price of a load step and a cache entry per file?

