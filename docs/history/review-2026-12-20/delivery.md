## How independently a story can be developed, published, cached and loaded

Score 7 of 10. The package model is a real unit of independent delivery. A story's folder, its fingerprinted index entry and a service-worker cache that outlives releases let a story ship with no shell release, and publish.mjs does it in one command. Independence breaks at five places: sets pasted between stories at build time (row 18), central per-story tables outside the folders, one committed index.json, a forward-compatibility gap that only part names cover, and a bench overlay that refuses a new key. The guide for non-maintainers is stale.

**What is good**

- A package change needs no shell release. sw.js:24-30 keeps a PKG cache that outlives VERSION, with addresses ?v=<fp>. tools/shell/index/10-story-packages.js:72-84 rereads the index and hands a changed fp to HOST.live. tools/packages/SPEC.md (The service worker) says only the scan is needed.
- The engine moved into the shell: main.js holds only the story's own text. hello's main.js has 74 //#from and //#use lines and is assembled at opening (09-story-loading.js loadLate, E.assemble). A part fix reaches every story with no rebuild. pack.mjs:102 refuses to drop any of the 636 kept part names (EC).
- Version gates in index, loader and build. 10-story-packages.js:26 refuses a package whose api or needs is too high. loadLate refuses text newer than the page's shell (live.behind). story.mjs:474-486 (needsBad) fails a build whose needs is below a PART_FLOOR, ROW_FLOOR or NEEDS_FLOOR of what it uses (258 part floors).
- The shell names no story in its code. The counted 'pass' (24) and 'hello' (2) in tools/shell/shared/ are the password page (09-headset-menu-pages.js:11) and the relay's hello message (02-relay-and-joining.js:695), not stories. The only real story key in shell code is sfx.js:1017 'flock' (its sound bed, by the owner's rule).
- publish.mjs is a careful one-command loop for an author. tools/packages/publish.mjs:6-21 refuses changes outside the folder (104-125), builds and proves the readers (readers.mjs, line 183), merges generated files itself, never forces, and has --dry.
- A build can run against a checkout from elsewhere. packages/hello/src/build.mjs:9,22-28 takes --root or walks up to find tools/engine/story.mjs; scan.mjs takes --root too. The templates' builds do the same.
- Story listeners are tracked and removed. tools/shell/index/03-host-and-renderer.js:90-99 records every listener a story adds on EventTarget and THREE.EventDispatcher; 14-starting-and-swapping-stories.js:21 removes them at teardown. makeRenderer locks the headset's eye cameras (03-host-and-renderer.js:64-69).

**Numbers**

- packages: 32
- builds that paste another story's files: 14 of 32, taking 25 files of 9 givers
- builds lbi's removal breaks: 7 (micro, ovary, pet, topo, zoom, dive, soil)
- stories without a test of their own: 12: cellstress endo flock hello lbi micro nmd ovary pet ppicell robots zoom
- builds without --root: 15 of 32
- needs values in story.json: 321 x11, 350-360 x6, 365 x15; shell is 393
- PART_FLOOR entries / kept part names: 258 (floors 308 to 360) / 636
- packages/index.json: 973 lines, 36,759 bytes, one shared order array
- bench plans naming airports, hello, lbi or cdk5: 17 of 28 (hello 8, lbi 7)
- central per-story tables: collab STORIES 19, say.json stories 9, STATE_V0 16, INFO_TODO 12
- story keys in shell code: 1 real (sfx.js 'flock'); 'pass' and 'hello' counts are the password page and the relay message
- checkout an author clones: 202 MB (packages 128 MB, tools 29 MB), 2,529 tracked files

**Rows of the 17 December review, checked in the code**

- EC engine contract (v372): partly. pack.mjs:102 refuses a dropped or renamed kept name (636 names, ALIAS empty); behaviour inside a part is not covered (story.mjs:490)
- IR a giver's readers tested (v372): yes. publish.mjs:183 runs proveReaders; endo, micro, ovary, pet, zoom still have no own test, as named
- 7 declared hook HOST.cur.info, openStories: partly. check.mjs:111 INFO_TODO still lists 12 stories served through legacyInfo's peek
- 8 HOST written down in groups: yes. check.mjs:117,324-332 fails a package source using a non-story name; checks.mjs row 'groups'
- 10 developer tools as extras folders: yes. shell parts name extras/<key> only in comments (11-modules-extras-and-miniatures.js:13,18; 16-menu-and-address.js:44)
- 6 COLLAB_V (small faults): yes. check.mjs:107 STATE_V0 (16 stories), shrink-only, stale entries warned
- engine-6 one fingerprint: yes. 09-story-loading.js:1-2 names tools/lib/fingerprint.mjs as the one source, with copies held by release --check; scan.mjs imports it
- 3 one command for cheap checks: yes. checks.mjs --list: 46 rows, scan, stories and contract among them
- 1 one list of the app's files: partly. relay/api/files.mjs:22 APP_DIRS marked as stamped by tools; I did not check the stamp check itself

**Findings**

### Giver stories: a set change or a removal crosses nine folders (high, effort M) `independence-deploy-1`

Sharpens open row 18 with today's counts. 14 of 32 builds paste 25 files of 9 other stories at build time. Removing lbi's folder breaks 7 builds. A giver's publish commits other stories' main.js files.

- Why it matters: A story is not a unit while others paste its files. A giver's author changes other stories' built files, and a removal fails the takers' builds.
- Suggested: Make row 18 first: move takers of lbi/body and micro/organs onto the existing body parts (bodyCloud, ORGANK, proven to the bit by test-body). That removes 9 of the 25 edges. Then do web.js and ppicell's balls and crowd.
- Kept today by: tools record and test it (uses.mjs, readers.mjs, copies.mjs); nothing prevents a new edge
- Where: `tools/engine/uses.mjs` (prints: lbi body.js reaches micro, ovary, pet, topo, zoom; web.js reaches dive, soil, zoom; 14 of 32 builds take 25 files); `tools/packages/publish.mjs:89` (GEN allows readers' main.js and program.json to be committed with the giver's change); `packages/drawlab/src` (pkgUrl('ppicell', ...) twice: fetches another package's files at run time); `tools/engine/e1_head.js:2239` (ORGANK is already micro's ORGAN3D as a shared part (S3), yet 4 builds still paste micro/organs)
- First check: **confirmed**. uses.mjs prints 14 of 32 taking 25 files of 9; lbi removal breaks 7; ORGANK exists and 4 builds paste micro organs. Minor: drawlab has one pkgUrl('ppicell') call (mols.js:23, with a fallback path), not two.

### A new story cannot reach a headset before its first push to dev (medium, effort S) `independence-deploy-2`

New. The bench overlay refuses a key that is not in the deployed index, and its index lookup only swaps existing entries. A new story's first try on a headset needs a commit to dev or a borrowed key.

- Why it matters: The first look in a headset is the most valuable moment for a new story. Today it either goes public on the test site or the agent hijacks another story's key.
- Suggested: Let overlay put accept an unknown key whose entry says list hidden, append it in lookup (cookie-gated, as now), and keep the needs and api checks. Add a relay/test.mjs case.
- Kept today by: a tool (the relay refuses)
- Where: `relay/overlay.mjs:86` (no(`${key}: not a package of this deploy`) when the deployed index lacks the key); `relay/overlay.mjs:143` (lookup maps j.packages over keys it already has; never appends); `docs/working-on-a-story.md:64` (the only alternative is a local relay with --lan on the same Wi-Fi)
- First check: **confirmed**. overlay.mjs refuses a key missing from the deployed index and lookup only maps existing entries. Cited lines are off: 88 and 142, not 86 and 143. The --lan alternative is in the guide.

### One committed index.json that every story branch rewrites (medium, effort S) `independence-deploy-3`

New in detail; designed in S3a, which is parked. packages/index.json (973 lines, 36 KB) holds every package's per-file fingerprints and one shared order array. Two branches that each add a story conflict, and a person resolves it by hand with checkout --theirs and a rescan.

- Why it matters: This is the one file outside its folder that a story's branch must touch. A GitHub pull request merge cannot rerun the scan.
- Suggested: Write the index one package per line in key order, with order inside each entry (the shell sorts), so different stories touch different lines and git merges cleanly. Document an optional merge driver that runs scan.mjs.
- Kept today by: a tool (scan --check fails a stale index); resolution is by hand
- Where: `packages/index.json:3` (one order array of 20 keys shared by all; entries are pretty-printed, multi-line); `docs/working-on-a-story.md:194` (conflict recipe: git checkout --theirs, then rerun scan); `docs/independence-plan.md:32` (S3a: the list written at deploy; dropped for Pages, its design 'still to be drawn')
- First check: **confirmed**. 973 lines, 36,759 bytes, 20-key order array, 32 multi-line entries. Guide recipe and S3a parked status match. Severity medium is fair.

### Behaviour inside a part is unversioned between story text and engine.js (medium, effort M) `independence-deploy-4`

New; EC covers names only. A story is assembled with whatever engine.js the device has at or above needs. Floors see part names, not changed behaviour, and 11 of 32 stories still say needs 321 while built against shell 393. An engine change reaches every story without any check opening it.

- Why it matters: A shell release can break an unchanged story, including one on a fork. For a push to dev nothing loads the stories a part reached; that runs only before main moves.
- Suggested: Make checks.mjs run check.mjs --load (headless, about 9 s each) on the stories reach.mjs names for an engine change. Record each part's fingerprint in program.json and raise needs when a used part changed.
- Kept today by: tools for names (pack.mjs, PART_FLOOR); behaviour only by smoke before main
- Where: `tools/engine/story.mjs:490` ('What the floors cannot see (a part not in PART_FLOOR, a change inside a part that kept its name) is not in it'); `tools/engine/kept-names.json` (636 names kept; no fingerprint or version per part); `tools/shell/index/09-story-loading.js:104` (assemble(txt, E.parts, E.kit): the device's parts, whatever their release)
- First check: **confirmed**. story.mjs:490 says plainly that changes inside a part with an unchanged name are not seen. needs: 321 x11 and 365 x15 against shell 393, as counted. Behaviour checks run only before main moves.

### Per-story tables outside the folders; hello is a test fixture (medium, effort M) `independence-deploy-5`

New. Planned in S6a and S6b, both parked. A story's room-test entry, pronunciations and lint exceptions live in central files that publish refuses to commit. hello is read by about 30 tool files, so it cannot be removed by its folder.

- Why it matters: An outside author must ask the maintainer to add a pronunciation or a room-test entry. Removing a story by its folder silently breaks tests, unlike an extra.
- Suggested: Move say.json's stories.<key> to packages/<key>/src/say.json and the collab entries to src/collab-test.json, both read by the runners. Mark fixtures (hello, airports, ppicell) in story.json so scan refuses their removal with a reason.
- Kept today by: only prose (a release step); publish refuses the central edits
- Where: `tools/collab/stories.mjs:16` (STORIES: 19 per-story entries of peek strings); `tools/voice/say.json` (stories.<key> pronunciations for 9 stories, outside their folders); `tools/spec/contract.mjs:41` (STORIES = ['airports','ppicell','hello','studio']; test-timeline and test-panes read packages/hello); `tools/packages/check.mjs:107` (STATE_V0 (16) and INFO_TODO (12) per-key lists; lint.mjs:196 LIVE; sfx-cues.mjs:26 MANY)
- First check: **confirmed**. collab STORIES has 19 entries, say.json has 9 stories, STORIES in contract.mjs:41, STATE_V0 has 16 entries, INFO_TODO has 12, LIVE and MANY exist. hello is named in 29 top-level tools files.

### Timers, globals and prototypes leak between stories, unguarded (medium, effort S) `independence-deploy-6`

New. The shell tracks listeners but not timers, requestAnimationFrame, window globals, THREE prototype edits or body classes. lint.mjs only warns on timers, and check.mjs refuses none of the others.

- Why it matters: A careless story's timer keeps firing into the next story, and a prototype patch changes every later story. These are exactly an outside author's likely mistakes.
- Suggested: Wrap setTimeout, setInterval and requestAnimationFrame while curKey is set, as listeners are, and clear them at teardown. Have check.mjs refuse '.prototype.x =' and writes to window, self or globalThis except __ test hooks.
- Kept today by: listeners: the shell; timers: lint warning; the rest: only the trust prose in SPEC.md
- Where: `tools/shell/index/03-host-and-renderer.js:91` (only addEventListener is wrapped while HOST.curKey is set); `tools/packages/lint.mjs:519` (setTimeout/setInterval: a warning, never a failure); `tools/shell/index/14-starting-and-swapping-stories.js:26` (teardown clears five DOM ids and the 'exploring' class only); `tools/engine/e2_scene.js` (window.__frames set at 13 sites in sources; today no .prototype writes in any story)
- First check: **partly**. Shell wraps only addEventListener, teardown clears five DOM ids plus 'exploring'. Timers are a lint warning. Not checked: the 'xr' body class is removed in e5_xr.js:1181, so that example is not a leak. Corrected claim: timers, rAF, globals and prototypes are unguarded; the 'xr' class is handled.

### The non-maintainer's guide is cdk5-specific and teaches the old manual start (medium, effort S) `independence-deploy-7`

New. docs/working-on-a-story.md is written for cdk5 (14 mentions) and never mentions new.mjs (0 hits). Its 'A new story, from the start' says to copy template or hello by hand and rename the key in e7_app.js, which contradicts AUTHORING's Quick start. Its fork route is 'not yet tried by anyone'.

- Why it matters: A scientist with an AI agent reads this page first. Two guides that disagree send the agent down the hand-copy path and skip the floors new.mjs writes.
- Suggested: Make the page generic (<key>), replace 'from the start' with the new.mjs Quick start, and link AUTHORING for the rest. Have one person run the fork route once and record the result.
- Kept today by: only prose
- Where: `docs/working-on-a-story.md:3` ('Written for the CDK5 story'); `docs/working-on-a-story.md:180` (manual copy and rename steps; no new.mjs); `tools/packages/AUTHORING.md:8` (Quick start: node tools/packages/new.mjs <key> writes everything, 'nothing to rename'); `docs/working-on-a-story.md:131` (fork route never tried end to end)
- First check: **confirmed**. Page says it is written for CDK5, 18 cdk5 mentions, 0 new.mjs hits. Its 'from the start' steps are a manual copy, the fork route is 'not yet tried', and the guide disagrees with AUTHORING's Quick start.

### 15 of 32 builds cannot build outside the checkout (low, effort S) `independence-deploy-8`

Sharpens row 17. 15 builds lack --root and walk up three folders by hand, so these older stories cannot be built from a folder elsewhere. The template's and newer builds can.

- Why it matters: The cdk5 story, the one written on a fork, is among them. Any relay-hosted or out-of-tree route needs every build to accept a root.
- Suggested: Swap in the template's root-finding head (12 lines) in the 15 builds, mechanically, and have all.mjs --check prove the bytes are unchanged.
- Kept today by: none
- Where: `packages/cdk5/src/build.mjs` (no --root; one of 15 (cdk5 endo flock lbi micro mutation nmd ovary pass pet qubits robots soil topo tutorial) with '../../../'); `packages/hello/src/build.mjs:22` (the template's way: --root or walk up to tools/engine/story.mjs)
- First check: **confirmed**. 15 builds lack --root and 17 have it, names exactly as listed. cdk5 is among the 15.

### No check that the shell stays free of story keys (low, effort S) `independence-deploy-9`

New. test-pages.mjs forbids the studio's page keys in the shell's parts but not package keys. The shell is clean today (only sfx.js 'flock'), and only prose keeps it so.

- Why it matters: This is cheap insurance for the owner's main goal. A key that creeps in is found only by a reviewer.
- Suggested: Extend test-pages section 2 to every packages/* key and to extras' keys, with a shrink-only allow list holding sfx.js's flock and pass beds.
- Kept today by: only prose for stories; a test for pages
- Where: `tools/shell/test-pages.mjs:56` ('no page named by key in the shell's code': STORY_EXTRA keys only); `sfx.js:1017` (bed(G, 'flock', 0): the one real story key in shell code)
- First check: **partly**. test-pages section 2 checks only the 'studio' key (STUDIO id and the 'studio' comparison). sfx.js:1017 'flock' is the only real key, but sfx.js has no 'pass' bed: its other beds use info.key. The suggestion's allow list need only hold flock.

Open questions of the reviewer: One edit-build-see cycle was not timed (builds write into the tree). The 'stories' check row says about 17 s for all 32 builds, roughly 0.5 s each, and the guide says the watch swap takes 1 to 2 s. Is the 'xr' body class one story adds removed at teardown? 14-starting-and-swapping-stories.js removes only 'exploring'. Does anything check that an extra's key appears nowhere outside its folder, or is extras/README.md's claim prose only? Should the owner revisit the parked relay's own stories (branch relay-stories, aaa8251a, not in this shallow checkout)? Today nothing of S1, S3a, S3b, S4, S6a or S6b is merged, and S2 (order in story.json) is built.

