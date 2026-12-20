## How far the existing stories are from the standard a new story gets (open row 17)

Score 5 of 10. Two generations of story live side by side. Only the 6 starters use the full standard (@story-std, @story-end, @explore-std, timeline.json, text.json, PANES/XDEF). Airports, the owner's pilot, is a hybrid: it names parts one by one and keeps its own explore mode and APP object. Hello and soil are part-way. The other 23 use none of it, and no story on the main Stories screen is fully on it. Shared headset and panel code is well guarded and reaches every story with no hand edits. The gap is in the story and explore layers (e3/e4/e7), where 1.2 MB of older code lives. The standard is stable enough to move to. The guide's running example (hello) is itself old-style.

**What is good**

- Shared changes reach every story with no hand edits. cc5017e (panel backs), 4bd9a56 and 3e3375e (r187 names) each changed 32 program.json, 0 main.js and 0 story engine files. 02176ab (languages) needed one hand edit: packages/pass/src/engine/e7_app.js. Stories are put together from engine.js when they open.
- Headset and panel code is identical by tool, not by care. tools/engine/hooks.mjs:164-171: TODO and OWN are empty for e5_xr and e6_panels. 'hooks --check' is a row of node tools/checks.mjs. The 17 story-own e5_xr.js files only fill the named HOOKS (hooks.mjs:41-79) and STATED values.
- Lists that only shrink, with a warning when an entry goes stale. tools/packages/check.mjs:107 STATE_V0 (16 stories), :111 INFO_TODO (12), :303 fails a new sharing story without COLLAB_V; story.mjs:141 HELPER_COPIES. test-check.mjs:243-246 tests the stale warnings.
- The standard is small for an author. tools/packages/template/engine/e3_story.js is 51 lines and e4_explore.js 35. The six starters' e3+e4 total 53.5 KB (about 9 KB each) against about 51 KB for an older story. The build refuses a changed state shape without a new COLLAB_V (story.mjs:889-890).
- The standard's story and explore parts have been still for 35 releases. git log shows no commit to tools/engine/e3_story.js, e4_explore.js, groups.mjs or defaults/ since 102ab06 (10 December, v360; the history is shallow there), now v395. Only storyReturn in e7_app.js changed (8bbb858, 7142582, the info hook).
- Proof tools for a move already exist and are named by the build. tools/engine/all.mjs:137-139 prints the same.mjs, panelsame.mjs and xrsame.mjs commands for the stories a change reached. progdiff.mjs shows exactly which program lines moved. copies.mjs with packages/cdk5 and cellstress copies.json tracks the two hand copies.

**Numbers**

- Packages on the full standard (@story-std, @story-end, @explore-std, timeline, text, PANES/XDEF): 6 of 32 (the starters)
- Hybrid or partial: 3: airports (story-std 85%, explore-std 59% of parts by name), hello (timeline, PANES/XDEF), soil (PANES/XDEF)
- No standard story or explore groups at all: 23 of 32; 0 of the 15 main-screen stories on the full standard
- timeline.json / text.json / PANES+XDEF: 8 / 7 / 9 packages
- Stories through the legacyInfo seam (INFO_TODO): 12
- Stories without COLLAB_V (STATE_V0): 16
- Own e3_story+e4_explore source: 1.33 MB over 32 stories; starters 53.5 KB in total; airports 51.8 KB (older average about 51 KB)
- Own engine files per area: e3 32, e4 32, e7 26, e6 26 (1 extends), e5 17, e2 32 (6 extend), e1 23 (7 extend)
- Older stories' own lines copied word for word from engine parts: 2,188 of 16,694 distinct normalised lines (13%); 469 distinct lines recur in 3 or more stories
- Pair overlap, all own engine files (e4 only): lbi/nmd 19% (36%), nmd/endo 19% (19%), ovary/micro 22% (31%), micro/pet 13% (20%), topo/soil 15% (14%), mutation/qubits 14% (15%)
- Story-owned headset pane / page scenes pane / sigMainX: 21 / 19 / 23 stories
- Stories without a test of their own: 12, 7 of them on the main Stories screen
- Shared-part releases needing hand edits in stories: cc5017e, 4bd9a56, 3e3375e: 0 story engine files; 02176ab: 1 (pass)
- Releases since the standard's story and explore parts last changed: 35 (v360 to v395)

Recounted differently by the checker: Story-owned page scenes pane / sigMainX: renderScenes 19 matches. sigMainX is 24 files, not 23.

**Rows of the 17 December review, checked in the code**

- Row 7, the declared hook (HOST.cur.info, openStories): partly. The shell reads peek only in legacyInfo (tools/shell/index/14-starting-and-swapping-stories.js:124,170). 20 stories use storyReturn; 12 still go through the seam (check.mjs:111).
- Row 6, a story's state version (COLLAB_V warning, STATE_V0): partly. check.mjs:303 fails a new sharing story without COLLAB_V and :107 lists 16. But check.mjs is not a checks.mjs row (manifest.mjs:191).
- Row 3, one command for the cheap checks: yes. checks.mjs --list runs stories, hooks, uses and takenby. The proof tools (same, panelsame, xrsame) stay manual, as designed.
- Plan row IR, readers tested and hand copies: yes. packages/cdk5/src/copies.json and cellstress/src/copies.json exist; all.mjs:41-45 proves readers and warns about copies.

**Findings**

### The pilot, airports, does not use the standard groups (high, effort M) `legacy-1`

Sharpens row 17. The owner's plan is to try framework changes on airports and the starters. But airports names parts one by one: 85% of @story-std, no storyRun, 59% of @explore-std. It also keeps its own APP and initEnd. A change to the groups therefore reaches only the six small Experiments starters.

- Why it matters: A framework change can look proven on the pilot while its main path, the groups, is never used by a real, narrated story on the main Stories screen.
- Suggested: Make row 17's first step: put airports on //#use @story-std, @story-end and @explore-std, dropping parts with -name for its globe camera and picking. Prove it with progdiff, same, panelsame and xrsame, then a whole run on q3x.
- Kept today by: only prose (the owner's choice, docs/plan.md:1491)
- Where: `packages/airports/src/engine/e3_story.js:15` (story-std's parts listed by hand, never //#use @story-std); `packages/airports/src/engine/e4_explore.js:363` (pane parts by hand; 31 of @explore-std's 74 parts not taken); `packages/airports/src/engine/e7_app.js:12` (its own const APP, not the default's); `tools/engine/groups.mjs:139` (@explore-std, used only by the 6 starters)
- First check: **confirmed**. airports lists parts by hand (e3_story.js has //#use TL_KINDS ... lines, no @story-std; e4 has no @explore-std). Plan row 17 already named airports among the 8 on timeline data, so the sharpening is fair; the owner's-choice reference was not re-checked.

### The guide's running example, hello, is old-style (high, effort S) `legacy-2`

New. AUTHORING.md takes sections 1 to 12 from hello (41 mentions), and working-on-a-story.md calls it 'a finished small example'. Hello has no @story-std or @explore-std, no text.json, its own 112-line e7_app.js, no test and no src/README. The guide also says it describes v352, but the app is now at v395.

- Why it matters: A scientist with an AI agent copies what is open beside the guide. That gives them hand-listed //#use lines and their own APP object: the old generation the template was written to replace.
- Suggested: Move hello onto the standard groups plus text.json (243 lines in e3/e4, so the move is cheap), or make starter-net the guide's example. Then update the guide's version line.
- Kept today by: only prose
- Where: `tools/packages/AUTHORING.md:80` (sections 1 to 12 take their examples from packages/hello/); `tools/packages/AUTHORING.md:85` ('describes the app as it is at networks-v352'); `docs/working-on-a-story.md:147` ('packages/hello/ is a finished small example'); `packages/hello/src/engine/e3_story.js:6` (parts listed by hand (TL_KINDS ... TLX), not @story-std)
- First check: **confirmed**. hello is cited 41 times in AUTHORING.md. Its e3 lists parts by hand, with no text.json, no test, no src/README, and a 112-line e7_app.js. The guide's line 85 still says v352. hello does have PANES/XDEF and timeline.json, so 'old-style' fits the story and explore layers but not everything. Working-on-a-story.md:147 quote is accurate.

### Row 17 today: 23 of 32 stories use none of the standard (medium, effort L) `legacy-3`

Today's counts for row 17. Full standard: 6 (the starters). Hybrid: airports. Partial: hello (timeline, PANES/XDEF) and soil (PANES/XDEF). The other 23 have no timeline.json, text.json or PANES. 12 stories still go through the shell's legacyInfo seam (INFO_TODO), 16 have no COLLAB_V, and none of the 15 main-screen stories is fully on the standard.

- Why it matters: Every story-layer rule must hold twice. The legacyInfo seam and two lines of story-state versions cannot be removed. Story-layer code totals 1.33 MB of e3+e4 source across 32 stories.
- Suggested: Raise row 17 to follow straight after the pause: airports and hello first (legacy-1, legacy-2), then one main-screen story (soil), measured. Freeze the rest by name until then.
- Kept today by: lists that only shrink in check.mjs (see legacy-4)
- Where: `tools/packages/check.mjs:111` (INFO_TODO: 12 stories with their own returned object); `tools/shell/index/14-starting-and-swapping-stories.js:170` (legacyInfo seam kept alive for them); `packages/lbi/src/engine/e3_story.js:53` (buildStory is 374 lines with 63 ramp() calls (soil 315, ppicell 407))
- First check: **partly**. Counts hold: 6 starters on the full standard, 8 with timeline, 7 with text, 9 with PANES, none of the 15 main-screen stories fully on it, INFO_TODO 12, STATE_V0 16. But row 17 of the 17 December review already said '8 of 32 ... 24 keep chapters inside one function', so this is a recount, not new.

### The per-story lists that only shrink are not in the cheap checks (medium, effort S) `legacy-4`

New. STATE_V0, INFO_TODO and the COLLAB_V failure for new stories are in tools/packages/check.mjs. That runs on one package at a time, only from publish.mjs and all.mjs's readers. tools/checks.mjs leaves it out as 'needs a browser'. hooks.mjs's TODO, by contrast, runs on every push.

- Why it matters: Two things go unseen on a push to dev: a story that drifts back (gains a peek-only return or loses COLLAB_V), and a list entry that has gone stale. That happens unless someone publishes through publish.mjs.
- Suggested: Add a checks.mjs row that runs check.mjs without --load over every package (or a --all switch) and reports the STATE_V0 and INFO_TODO verdicts.
- Kept today by: a tool, but run only by hand or by publish.mjs
- Where: `tools/lib/manifest.mjs:191` (check.mjs in LEFT_TESTS: 'needs a package and opens it in a browser (--load)'); `tools/packages/check.mjs:18` (usage takes a single packages/<key>, no --all); `tools/packages/check.mjs:303` (a sharing story without COLLAB_V fails, but only when check.mjs is run)
- First check: **confirmed**. manifest.mjs:191 lists check.mjs as a left-out test, and it takes one package. STATE_V0 and INFO_TODO have a stale-entry test (test-check.mjs:214) but no all-packages row in checks.mjs. all.mjs only mentions check.mjs in a comment, so 'all.mjs readers' is loose. Severity medium is fair.

### Page and headset copies of each pane are kept in step by hand in 21 stories (medium, effort M) `legacy-5`

New. The rule is that every pane exists twice: once for the page and once for the headset. 21 stories write their own headset pane function (drawTabPane), 19 their own page scenes pane (renderScenes) and 23 their own sigMainX. No tool compares a story's page pane with its headset pane. panelsame only compares headset panels before and after a change. PANES is checked by test-panes, but only 9 stories use it.

- Why it matters: A row added to the page pane but missed in the headset (or the reverse) only shows when someone looks in a headset. This is the kind of drift the standard's single description removes.
- Suggested: As a smaller step before a whole move, move each older story's explore tabs to PANES and XDEF (soil already half-did this). That makes the pane twins one description per story.
- Kept today by: only prose (AGENTS.md rule), plus panelsame against before-and-after regressions
- Where: `packages/lbi/src/engine/e6_panels.js:22` (own drawTabPane); `packages/lbi/src/engine/e4_explore.js:221` (own renderScenes, the page twin); `tools/engine/test-panes.mjs:1` (the only pane test, PANES stories only)
- First check: **partly**. Counts approximately hold: renderScenes 19 files, sigMainX 24 (reviewer said 23), 22 e6_panels files mention drawTabPane (reviewer said 21 own functions). The no-twin-comparison claim is plausible but I did not check it exhaustively. Probably old drift risk, already inside row 17's 'own panel files'.
- Second check: **partly**. Read the header of tools/engine/panelsame.mjs (lines 1-14) and the header of tools/engine/test-panes.mjs. Grepped tools/engine and tools/packages for twin, render/draw and e6_panels. Counted 'const PANES' in packages/*/src/engine/*.js. Observed: panelsame.mjs draws each story's headset panel in two copies of the app, before and after a refactor, and compares signature, regions and pixels, so it never compares a page pane with a headset pane. tools/engine/test-panes.mjs tests the PANES mechanism with synthetic stand-in stories and a hand-written 'twin' (TWIN, :124, :265). It checks the engine's renderPane and drawPane on test data, not each real story's own render*/draw* pair. tools/packages/check.mjs and lint.mjs have no check that pairs a render* with a draw*. 'const PANES' is in 11 packages: airports, exhubs, exring, hello, soil and starter-body, -cell, -data, -net, -protein, -zoom. Corrected: No tool compares a real story's page pane with its headset pane. The engine's PANES mechanism is tested by test-panes.mjs, but not each story. 11 packages, not 9, now declare 'const PANES' (6 of them are starters).

### The APP glue is copied 27 times and is a default file, not a part (medium, effort M) `legacy-6`

Sharpens stories-2 (row 17). 26 stories plus defaults/e7_app.js each declare const APP. 15 normalised lines (seek, togglePlay, enterExplore ...) appear word for word in all 26 older stories. 2,188 of their 16,694 distinct own lines (13%) are copies of lines in engine parts. Pair overlap: lbi/nmd 19% (e4 36%), ovary/micro 22%, micro/pet 13%, topo/soil 15%.

- Why it matters: A change to how a story plays, seeks or opens explore mode is made 27 times or not at all. No tool keeps these copies alike: hooks.mjs covers only e5 and e6.
- Suggested: Make APP and initEnd a part or a group (@app) with named hooks (enterExploreMore, onSeek), so older stories can take it before their content moves. Extend hooks.mjs's TODO baseline to e7_app.
- Kept today by: nothing (same.mjs and xrsame.mjs only before and after a change, by hand)
- Where: `tools/engine/defaults/e7_app.js:13` (APP in a default file: replaced whole, never partly); `packages/lbi/src/engine/e7_app.js:1` (one of 26 own APP objects); `packages/airports/src/engine/e7_app.js:48` (own initEnd as well)
- First check: **partly**. 26 e7_app.js files declare const APP (airports and hello included), so '26 older stories' is really 24 plus airports and hello. The duplicate-line percentages were not recounted. The hooks.mjs claim holds: TODO and OWN cover only e5_xr and e6_panels.

### The main-screen stories most worth moving have no test to move them against (medium, effort M) `legacy-7`

Sharpens the earlier 'also noted' (stories-8). 12 stories have no test of their own. 7 of them are among the 15 on the main Stories screen: lbi, nmd, endo, pet, micro, ovary and ppicell. The proof of a move would then rest on screenshot comparisons in a browser and a headset run.

- Why it matters: Moving chapters into timeline.json and words into text.json can shift a ramp or a voice line by a frame. Without a test of CH, T_END and the quoted numbers taken before the move, only an ear or a headset would notice.
- Suggested: Before a story moves, add test-story.mjs to record its CH a/b, T_END, NARRATION_SYNC and FACTS from the old build, then run it against the new one.
- Kept today by: only prose
- Where: `packages/lbi/src:1` (no test-*.mjs; only sweep.mjs (one of 16 copies)); `packages/soil/src/engine/e4_explore.js:343` (soil has tests and PANES: the safer first move)
- First check: **confirmed**. 12 packages with no test-*.mjs: cellstress, endo, flock, hello, lbi, micro, nmd, ovary, pet, ppicell, robots, zoom. Seven of these (lbi, nmd, endo, pet, micro, ovary, ppicell) are among the 15 main-screen stories. Already noted as stories-8 in row 17, as the reviewer says.

### No list says which stories to copy from and which are frozen (low, effort S) `legacy-8`

New. AUTHORING.md says 'the older stories' 7 times without naming them. AGENTS.md's table notes only airports' template status. story.json has no generation or frozen field. Live simulations (flock, robots), the draw lab, cellstress, and dive and zoom (overtaken by the S4 zoom standard) are not marked as stories not to copy.

- Why it matters: An author or agent who opens lbi or ppicell to learn from copies 300 to 400-line buildStory closures and its own panes.
- Suggested: Have a script write a 'generation' table into AUTHORING.md (standard, hybrid, old, frozen) from program.json, the way takenby.mjs writes SPEC's tables, and add a 'Models to copy' line that names the starters.
- Kept today by: nothing
- Where: `tools/packages/AUTHORING.md:717` ('the older stories: every built story but hello and airports' (hello is not on F3 either)); `docs/working-on-a-story.md:148` ('An existing one is in packages/<key>/' (any story looks like a model))
- First check: **partly**. The AUTHORING.md:717 quote is correct (every built story but hello and airports), and the 'older stories' wording is unnamed. Practical severity is low. I did not check the count of 7 mentions or the frozen-stories claim.

Open questions of the reviewer: The git history is shallow from 102ab06 (10 December, v360), so changes to @story-std and @explore-std between v338 and v360 could not be checked in git. AGENTS.md's feature lines suggest the groups grew at F3, F4, F6, V3, F8, T1 and S1 to S5 over those releases. Cost of the first move after airports is an estimate, not measured: soil (main screen, already PANES/XDEF, has tests, DATAK proven against SDATA; 1,208 own engine lines, buildStory 315 lines with 55 ramp() calls). I put it at about 1.5 to 3M tokens and a few days: one Opus builder, a review, a fix round, a narration timing check and a whole run on q3x. The house's estimates have run 2 to 3 times low. Suggested order (my judgement): airports onto the groups, then hello, soil, qubits, mutation, topo and cdk5 (the data family on DATAK). Then lbi, nmd, endo, pet, micro and ovary, each only after a baseline test. Freeze flock and robots (live simulations), drawlab, cellstress, pass (two languages, pastes others), and dive and zoom (overtaken by the S4 zoom standard). Ppicell, proteins and spatial are open: they are takers' sources. Whether the owner's 'twelve older stories onto the declared hook' batch (INFO_TODO; plan.md:1561, '2 to 4M tokens said') should be folded into row 17's per-story moves or kept as a separate small batch (adding storyReturn only) was not judged against the code here.

