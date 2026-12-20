## The story templates and the scaffold tool (new.mjs, the eight templates, the starters)

Score 7 of 10. The scaffold is one of the stronger parts of the repository. One command (new.mjs) checks a new story before writing anything, then writes a package that builds, with a test stub and a live-reload loop. The shared groups took over the boilerplate, so the templates are mostly content, and the six starters match what new.mjs writes today. The weak points: the guides' worked example (hello) still uses the old shape; kinds cannot be combined because each pane brings its own picking code; the address's reserved words are stale prose; publish.mjs ignores mistyped switches (e.g. --dry), so it can push for real; and a new story's first publish turns shell-side checks red.

**What is good**

- One command, checked before writing. tools/packages/new.mjs:59-93 checks key, set name and switches, builds every file in memory (out map, :115) and writes only at :446. Probed: two kind switches refused (:55), hello refused (:69), 'My' and 'x' refused (:61).
- Templates are content, plumbing is shared. The plain scaffold is 12 files, 321 lines, ~200 of them JavaScript. e3_story.js/e4_explore.js take @story-std, @story-end and @explore-std. build.mjs is 33 of 34 lines identical in all 8 templates; only 78 distinct lines are common to all 8 templates.
- Starters equal the scaffold today. I scaffolded each kind into scratch with --root and diffed it, keys substituted, against packages/starter-*/src. Code files: 0 differing lines in all six. Only README.md (title, 2 lines) and shape.json (filled by the build) differ.
- Live loop documented for authors. AUTHORING.md:13 Quick start and docs/working-on-a-story.md:53-78 give one command, relay/server.mjs --static . --watch --build (server.mjs:119): it rebuilds on save and the page swaps the story in.
- Build and check say what to write. My net+cell combination build printed both clashing parts with file and line (the build's duplicate-name check). check.mjs:560 --load checks that apply(state()) gives state() back; story.mjs:1209 warns on device-setting switches.
- A data test per kind, generated. new.mjs:418-443 writes src/test-data.mjs. For each kind it recomputes the quoted facts with the engine's own kit in Node (netgen, cellk, protk, bodyk, zoomk, datak). test-new.mjs covers all 8 kinds with --build.
- Extras starter shows the lean shape. tools/extras/template/ is 3 files, 86 lines: a 4-step README, extra.json and main.js. Copy, scan, open. A useful yardstick for a bare story template.

The checker on these: Starters equal the scaffold today: I did not re-diff it. No test enforces it (finding 8), so the strength depends on hand upkeep.

**Numbers**

- Scaffold size by kind (files / lines / comment lines): plain 12/321/98, globe 13/326/112, net 14/343/127, cell 14/419/133, body 14/453/125, protein 20/508/133, zoom 20/617/180, data 15/691/138
- Template lines also in template/ (trimmed line hash): globe 48%, net 34%, cell 26%, body 25%, protein 22%, data 17%, zoom 17%; build.mjs 33/34 in all; 78 lines common to all 8
- Starters against a fresh scaffold: 0 differing code lines in all 6; 8 lines each in README.md and shape.json
- Kind branches in new.mjs: 33 lines, 105 references; 165 lines of per-kind test bodies as strings
- Address words read by the shell but not reserved: 10 of 43 (arr, bench, edit, fresh, handson, occlsmooth, perfrun, sharp, sharpsize, turn)
- Copies of story.json rules: FIELDS 2 (scan:61, check:133), key pattern 4 (new, scan, check, shell part 10)
- Author tools on lib/args.mjs: 0 of 5 (new, build, scan, check, publish); new.mjs refuses by hand
- check.mjs and lint.mjs rules: 9 regex refusals + draw hook + other origin + HOST groups + COLLAB_V + story.json fields; 5 lint warning kinds
- hello references in AUTHORING.md: 41

Recounted differently by the checker: Kind branches in new.mjs: A grep for the kind flags matched 33 lines, which is consistent. The 105 references and 165 test-body lines were not rechecked.

**Rows of the 17 December review, checked in the code**

- 1 One list of files, one fingerprint.mjs: yes. scan.mjs:22 and check.mjs:34 import ../lib/fingerprint.mjs; no own copy in tools/packages
- 3 One command for the cheap checks, arguments that refuse: partly. test-new and test-check run through test-own (manifest.mjs:168-169); none of the package tools use lib/args.mjs, and publish.mjs ignores unknown switches (:35-37)
- 6 Small faults: check.mjs and COLLAB_V: yes. check.mjs:303 fails a story that shares state without COLLAB_V; STATE_V0 (16 keys, :107) only shrinks
- 7 Declared hook (info, openStories): yes. defaults/e7_app.js:93 takes storyReturn for every scaffold; check.mjs:111 INFO_TODO lists 12 older stories
- 8 HOST written down in groups: yes. check.mjs:337-342 refuses a story's use of HOST outside the story group in tools/spec/surface.json
- 10 Extras as folders with a starter: yes. tools/extras/template/ (3 files, 86 lines); scan.mjs:123-194 indexes extras/

**Findings**

### The guides teach hello and copy-by-hand, not the template's shape (high, effort M) `templates-scaffold-1`

New. AUTHORING sections 1-12 use packages/hello as their worked example. hello has no text.json and no @story-std or @explore-std; it uses fine-grained //#use lines and its own e7_app. working-on-a-story.md never mentions new.mjs: it says copy the template or hello by hand.

- Why it matters: An author with an AI agent copies the example the guide shows, so new stories start on the shape the framework is moving away from.
- Suggested: Move hello onto the plain template (@story-std, text.json), or rewrite sections 1-12 around a story new.mjs makes. Replace working-on-a-story.md lines 183-195 with the new.mjs Quick start.
- Kept today by: prose only
- Where: `tools/packages/AUTHORING.md:80` (Sections 1 to 12 take their examples from packages/hello (41 mentions)); `packages/hello/src/engine/e3_story.js:6` (//#use TL_KINDS tlNorm ...: the old fine-grained form, no @story-std); `tools/packages/template/engine/e4_explore.js:8` (points to packages/hello for -pickWith ..., which hello does not use); `docs/working-on-a-story.md:186` (a new story: copy template/ or hello/ and rename in 5 files)
- First check: **confirmed**. AUTHORING.md:80 says sections 1-12 use hello (41 mentions). hello's e3_story.js:6 is the fine-grained //#use form. working-on-a-story.md never names new.mjs and still says copy the template or hello by hand (lines 183-195). AUTHORING's own Quick start does name new.mjs, so the gap is partial.

### Kinds cannot be combined: each pane owns the single pick slot (medium, effort M) `templates-scaffold-2`

New. new.mjs takes one kind. In the engine, the data and drawing groups combine (the zoom template takes body, cell and prot). But every -pane group brings its own pickWith/pickPos/pickText/choosePick, so a network tab next to a cell tab cannot build.

- Why it matters: A real story often mixes kinds (data on a globe, a network in a cell). The build refuses clearly, but no guide or part shows the way out, so the author writes picking by hand.
- Suggested: Make picking a dispatcher: each pane group registers a picker (PICKERS.push) keyed by tab or set, and @explore-std's pickWith asks them in turn. Add a --net --cell case to test-new.mjs.
- Kept today by: a tool (the build refuses duplicate names); no route
- Where: `tools/engine/groups.mjs:158` (@netview-pane brings pickWith~2 ...); `tools/engine/groups.mjs:173` (@cell-pane brings pickWith~3 ...: the same four names); `tools/packages/new.mjs:55` ('one template at a time')
- First check: **unverifiable**. I did not re-check the groups.mjs pick-slot clash. new.mjs:55 does refuse a second kind switch ('one template'). Whether pane groups can be combined was not tested.
- Second check: **partly**. In a scratch copy of HEAD I ran new.mjs --help, tried `new.mjs t1 --net --cell`, scaffolded excombo (--cell --build) and exnetx (--net --build), read both e4_explore.js //#use lines and groups.mjs, then tried to put a network tab into excombo (3 build attempts, 3rd one built). Ran node tools/packages/check.mjs packages/excombo --load on the 2nd and 3rd. Observed: (1) The scaffolder refuses two kind switches, writes nothing (no packages/t1). Exact message: `--net and --cell: one template at a time (a globe story, a network story, a cell story, a protein story, a body story, a zoom story or a data story)`. The usage line is `[--globe | --net | --cell | --protein | --body | --zoom | --data]`. (2) excombo e4_explore.js has `//#use @cell-pane` (line 7) and `//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick` (line 37); exnetx has `//#use @netview-pane` (line 7) and the same explore-std line (49). Making excombo also show the network took these edits: copy sets/net.js (EXNETX_DATA renamed EXCOMBO_DATA); add a `gen` recipe to sets/data.js; 'net' added to build.mjs SETS; text.json keys (tab.network, scene.net, scene.net.about, x.netCard); e1_head `//#use @netview-data` + `//#use netGen`; e2_scene `const NET = {...}` + `//#use @netview @netset`; e4_explore: a second group line, a net scene in SCENES, a network tab in TABS, 8 net* XDEF fields, `network: netRows` in PANES, net_* names in STEP, and sigMainXS. ATTEMPT 1 (both pane groups, no drops) failed to build; exact first message line: `packages/excombo: a name is declared at top level more than once in the program (the later one would win, or lose, silently):` followed by four lines like `pickWith is declared at top level 2 times: the part e4_explore pickWith~3 (packages/excombo/src/engine/e4_explore.js line 7, //#use @cell-pane) and the part e4_explore pickWith~2 (packages/excombo/src/engine/e4_explore.js line 8, //#use @netview-pane). Keep one: write -pickWith~3 on the group's line (...line 7); or write -pickWith~2 on the group's line (...line 8)`, the same for pickPos, pickText and choosePick. ATTEMPT 2: dropped the net's four (`//#use @netview-pane -pickWith~2 -pickPos~2 -pickText~2 -choosePick~2`) and merged the tabs/fields: it built ('wrote packages/excombo/main.js (35 KB, 725 KB put together)') and check.mjs --load passed ('loaded excombo on a desktop page: 66 s of story, played, explored; the headset's panel painted 4 times (the story, 3 tabs)' / 'ok, 4 warnings', the warnings being the FILL IN fields). But the network then cannot be pointed at or pressed (only the cell's pick survives). ATTEMPT 3: dropped both groups' pick parts and wrote one dispatcher of about 33 lines (pickWith, pickPos, pickText, choosePick; cell picks carry .cell, network picks carry .net; bodies copied from tools/engine/e4_explore.js pickWith~2/~3 etc.): built, check --load ok (same message). Cost: about 5 build attempts of effort in total counting edits, 3 actual builds; glue: about 33 lines of dispatcher plus roughly 24 lines of merging (e4_explore diff vs exnetx: 57 added lines) and about 8 more across data/head/scene/text/build. I had to read engine sources: the variant bodies in tools/engine/e4_explore.js (lines ~1045-1070, 1118-1140) to write the dispatcher, groups.mjs for the group contents, and the net/cell e4 files to know which XDEF fields, PANES and STEP entries to merge. The build message itself names the fix for the refusal (-name~N), but not that a combined story needs a dispatcher. Not tested: the dispatcher's picking in a real browser (check --load does not point at anything); only that it builds, loads, plays and paints the 3 tabs. Corrected: The claim is half right. A story with both a cell tab and a network tab does build and pass check.mjs --load, so 'does not build' / 'no way to combine' is too strong. But new.mjs takes exactly one kind switch (confirmed), the author must combine by hand, and keeping picking for both needs a hand-written dispatcher of about 33 lines copied from engine sources.

### publish.mjs ignores unknown switches: a mistyped --dry pushes to dev (medium, effort S) `templates-scaffold-3`

Sharpens row 3 (declared arguments, built). lib/args.mjs reached 8 tools but none of the author's tools (publish, check, scan, the build). publish.mjs tests flags with includes() and drops every --word from the positional arguments.

- Why it matters: An author who types --drry or --dyr gets a real commit, merge and push to dev, the opposite of what they asked for.
- Suggested: Port publish.mjs, then check.mjs, scan.mjs and story.mjs's build, to tools/lib/args.mjs. Add a publish case to tools/test-args.mjs.
- Kept today by: nothing for publish.mjs; new.mjs refuses by hand (new.mjs:51)
- Where: `tools/packages/publish.mjs:35` (flag = n => args.includes('--' + n)); `tools/packages/publish.mjs:37` (pos drops any --x silently; there is no unknown-flag refusal or confirmation); `tools/lib/args.mjs:1` (declared arguments: users are checks, collab, paste, perf, release, test-own, all)
- First check: **confirmed**. publish.mjs:33-38: flag() uses includes() and pos drops any --word. A mistyped --dry gives a real run, and the code has no confirmation step. Its own USAGE advertises --dry. The call is publish's by design, so medium is fair.

### Reserved address words are stale prose; new.mjs accepts perfrun and bench (medium, effort S) `templates-scaffold-4`

New. new.mjs, scan.mjs and check.mjs each regex-parse the reserved list out of SPEC.md's prose. The shell's boot reads at least 10 address words that are not on that list.

- Why it matters: I scaffolded keys perfrun and bench into a scratch copy and both were accepted. #perfrun would open the story and start the performance run. Also unlisted: arr, edit, fresh, sharp, sharpsize, turn, occlsmooth.
- Suggested: Export the address words from one module the shell parts and the package tools both import (or generate it from the boot part). Add a test that every hp.has/get word in tools/shell is reserved.
- Kept today by: prose only (three tools parse the prose)
- Where: `tools/packages/SPEC.md:26` (the reserved list, kept by hand in a sentence); `tools/packages/new.mjs:65` (regex over SPEC.md (also scan.mjs:38, check.mjs:128)); `tools/shell/index/26-boot-and-offline.html:82` (hp.has('perfrun') || hp.has('handson') starts the performance run)
- First check: **confirmed**. The SPEC.md:26 list is prose, which new.mjs:65 parses by regex. It lacks perfrun, handson, bench, edit, arr, fresh, sharp and turn, and the boot code reads all of them (26-boot-and-offline.html:64,67,82,97,143). Whether a story key perfrun actually clashes at runtime is untested, but the claim holds as stated.

### A new story's first publish turns shell-side checks red (medium, effort S) `templates-scaffold-5`

New. docs/maps/facts.json pins '32 packages'. architecture.html is computed from packages/index.json and each main.js. publish.mjs refuses changes outside packages/<key>/ and runs neither arch.mjs nor maps.mjs.

- Why it matters: A story is not independent while adding one breaks the cheap dev checks (the maps and arch rows) and only a maintainer may fix them. This also hides real red results.
- Suggested: Have the maps and the architecture page read counts at view time or treat package counts as warnings. Or let publish.mjs regenerate those two files as allowed outputs, like packages/index.json.
- Kept today by: a tool (checks.mjs goes red), with no fix path for the author
- Where: `docs/maps/facts.json:25` ('32 packages, a folder each', value 32, probe counts the package folders); `tools/docs/arch.mjs:78` (reads packages/index.json and each package's main.js and program.json); `tools/packages/publish.mjs:172` (runs release --check only, not arch or maps)
- First check: **partly**. docs/maps/facts.json:25 does pin 32 packages (probe counts package folders; the count is 32 now), and the 'maps' check is in checks.mjs. publish.mjs runs release --check only. I did not run maps.mjs. Whether the arch.mjs --check goes red is unverified. Corrected: A 33rd package makes the maps check go red (facts.json lines 25, 438, 457 pin 32). Whether the architecture page check also goes red is unverified.

### Each kind's knowledge lives inside new.mjs, not in its template folder (medium, effort M) `templates-scaffold-6`

Sharpens engine-10 (earlier review: templates as 8 trees). The rename rules, the default set name, the README rows, the test tool and 165 lines of per-kind test bodies are JavaScript strings in new.mjs: 33 lines branch on the kind. Template folders hold only the story files.

- Why it matters: A ninth kind, or a fix to one kind's test, means editing about 15 places in new.mjs, test-new.mjs and AUTHORING. Template folders cannot be read or run alone.
- Suggested: Give each template a template.json (flag, set name, tool, renames) and its own test-data.mjs and README rows with placeholders. new.mjs then only substitutes.
- Kept today by: a test (test-new.mjs builds every kind)
- Where: `tools/packages/new.mjs:129` (rename(): six near-identical per-kind regex chains); `tools/packages/new.mjs:251` (lines 251-415: each kind's test-data.mjs body as a template string); `tools/packages/new.mjs:226` (per-kind README rows built inline)
- First check: **partly**. new.mjs is 459 lines with 33 lines that mention the kind flags. The per-kind logic (renames, the test-data bodies) is inside it. I did not check the 165-line figure or the claim that a new kind means about 15 edits. Corrected: The per-kind rename rules, the README rows and the test-data bodies live in new.mjs and not in the template folders. The exact line counts were not rechecked.

### story.json has no schema; its rules are copied in four places (low, effort S) `templates-scaffold-7`

Sharpens engine-7 (earlier review, not ranked). FIELDS and NEED are copied in scan.mjs and check.mjs. The key pattern is in new.mjs, scan.mjs, check.mjs and the shell's reader, each with its own defaults. SPEC.md is prose.

- Why it matters: A new field (for example a language list) must be added in three or four places. No editor or agent can check story.json against a schema.
- Suggested: Write tools/packages/story.schema.mjs (fields, types, required, help text), import it in scan, check and new, and generate SPEC.md's field list from it.
- Kept today by: two tools agree by hand
- Where: `tools/packages/scan.mjs:61` (FIELDS, NEED); `tools/packages/check.mjs:133` (the same FIELDS, 'the same fields and rules as scan.mjs'); `tools/shell/index/10-story-packages.js:16` (the shell's own KEY/COL and defaults)
- First check: **confirmed**. FIELDS and NEED are defined twice, in scan.mjs:61,68 and check.mjs:134,142. There is no schema file. I did not recount the four key-pattern copies.

### No test keeps the starters equal to what new.mjs writes (low, effort S) `templates-scaffold-8`

Open since stories-6 (earlier review), unbuilt. The starters match today; I checked with a substituted diff. test-new.mjs never mentions a starter, so a template change kept equal by hand can drift.

- Why it matters: The starters are the running proof of each template on the headset. If one drifts, measurements describe a scaffold nobody gets any more.
- Suggested: In test-new.mjs, scaffold each kind with the starter's key into a temporary root and compare src/ byte for byte with packages/starter-<kind>/src, leaving out shape.json and program.json.
- Kept today by: by hand (same commits touch both)
- Where: `tools/packages/test-new.mjs:1` (its header lists 8 kinds; 0 mentions of 'starter'); `tools/lib/manifest.mjs:146` (template-*/build.mjs left out: 'the starters' build ... the row stories')
- First check: **confirmed**. test-new.mjs has no mention of 'starter' (grep gave no hits). I did not re-run the starter diff.

### No bare template: every kind ships demo content to unpick (low, effort S) `templates-scaffold-9`

New. Each kind writes a demo set, data, text.json and a timeline of chapters (plain: 321 lines; zoom 617, data 691). 96 of the plain scaffold's ~200 JavaScript lines are comments that point to five guides. Miniatures are not scaffolded (template/minis.js is never copied).

- Why it matters: An author has to tell the demo from the frame before real work starts; deleting the demo set breaks timeline, text and test lines that name it.
- Suggested: Add new.mjs --bare: one empty set, one chapter, one text key, a one-check test. Move the long how-to comments into AUTHORING links of one line each.
- Kept today by: prose only
- Where: `tools/packages/template/sets/orb.js:7` (the demo set every plain story starts with); `tools/packages/template/engine/e3_story.js:1` (16-line comment block citing SPEC, AUTHORING 4 and 15, and the voice README); `tools/packages/new.mjs:159` (copies engine/, sets/, data/ only; minis.js left out)
- First check: **unverifiable**. The comment-line counts and the claim that minis.js is not scaffolded were not rechecked. Only the existence of the demo content is plausible.
- Second check: **partly**. Listed tools/packages/template/ and ran node tools/packages/new.mjs zzdemo --root <scratch copy> (writes only in the scratch copy). Counted files, lines and comment lines. Grepped new.mjs for 'minis'. Observed: Confirmed: the plain scaffold writes 12 files totalling 321 lines (README.md 11, src/README.md 28, build.mjs 35, e3_story.js 51, e4_explore.js 35, data.js 14, sets/zzdemo.js 47, shape.json 4, test-data.mjs 20, text.json 24, timeline.json 39, story.json 13). JavaScript is 202 lines (.js and .mjs), of which 96 are comment lines (the review's 'about 96 of roughly 200'). new.mjs has no 'minis' match, and the scaffold has no minis.js, so tools/packages/template/minis.js (17 lines) is not copied. Template kinds: every kind ships demo content (an orb set; data.js numbers), and every kind was not individually checked beyond the plain one and the 'template-*' flags in new.mjs, so 'no bare template' is true for the plain one as far as I saw. The template folder itself has 9 files (412 lines with its 150-line README), so '12 files, 321 lines' applies to the generated output, not the template folder.

### Many story rules from AGENTS.md have no check at all (low, effort M) `templates-scaffold-10`

New. check.mjs refuses 9 regex rules plus draw hooks, other origins, HOST groups and COLLAB_V. lint.mjs warns on 5 kinds. Nothing checks these, and no troubleshooting section lists the failures.

- Why it matters: Unchecked: GL.rig moved past HOST.anchor; xrWalking; step params eased; sound only via HOST.audio.fx, no hums; ts and h on hand moves; per-story wording (soil's words, spelling, no 2D chart chapters). An AI agent follows only what fails.
- Suggested: Add lint warnings for GL.rig writes without anchor.held(), ramps on params named as steps, and AudioContext-free sound calls other than HOST.audio.fx. Let story.json declare spelling and banned words for a lint. Add an 'It failed with...' table to AUTHORING.
- Kept today by: prose only
- Where: `tools/packages/check.mjs:203` (RULES: 9 entries (lines 203-218)); `tools/packages/lint.mjs:551` (5 warning kinds: random, alloc, traverse, timer, sig); `tools/packages/AUTHORING.md:96` (Contents: no troubleshooting section)
- First check: **unverifiable**. I did not recount the check.mjs and lint.mjs rules or look for coverage of the AGENTS.md rules elsewhere. Another tool may cover some of them.
- Second check: **confirmed**. Read the RULES table in tools/packages/check.mjs (lines about 195-272), the lint kinds in tools/packages/lint.mjs, and AUTHORING.md section 8's table (lines 1180-1224). Observed: check.mjs refuses: AudioContext, new THREE.WebGLRenderer, page navigation, HOST.start, buttons[4], eval/new Function, window.open, .shell = true, setAttribute width/height, camera-moving draw hooks (hookMoves), other-origin addresses, HOST.link gate, HOST escapes and non-story-group HOST names, file and folder sizes, the miniature checks and the shell needs. lint.mjs warns on five kinds: random, alloc, traverse, timer, sig. AUTHORING section 8's table has 26 rules: 11 marked yes (checked), 3 warned, 12 no or prose only. Five AGENTS.md story rules neither covers (section 8 itself says 'no' for each): GL.rig moved past HOST.anchor without held() or locked(); no hums or backgrounds; a 2D chart as a chapter; British or American spelling per story; the headset settings kept out of state(). Also uncovered: patient or variant data, step params eased, and the science wording rules.

Open questions of the reviewer: Does a story keyed perfrun really open both itself and the performance run at #perfrun? I read the boot code (26-boot-and-offline.html:82) but did not load such a story. Does tools/docs/maps.mjs --check fail (not warn) on a 33rd package folder, and does arch.mjs --check fail after a package's main.js size changes? I read the code and facts.json but did not run either. Is leaving the miniature (template/minis.js) out of new.mjs intended, so new stories show the plain shape until the author adds one? How long test-new.mjs takes for all 8 kinds with --build; I did not run it.

