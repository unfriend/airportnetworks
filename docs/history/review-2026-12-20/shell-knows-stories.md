## What the shell still knows about particular stories, and what a new story needs outside its folder

Score 7 of 10. The shell's own code is nearly free of story keys. In tools/shell/index and tools/shell/shared nothing compares a key with a story's: all 24 'pass' strings are the relay-password page and both 'hello' strings are the protocol message. A new package needs nothing in sw.js, the relay or a release. What remains: story behaviours in tables outside story.json (sfx beds, lint's live simulations, perfrun, the bench's lists of stories), the peek seam, check.mjs never swept, collab.APP missing from the package spec, and the studio still bumping FORMAT for every story. I did not check the headsets: bench commands were off limits for this agent.

**What is good**

- Shell parts compare no story key. grep of key/cur/story ===|!== '<key>' over tools/shell/index and tools/shell/shared finds none. The 24 'pass' hits are PNL.page === 'pass', the password page (shared/09-headset-menu-pages.js:11), and code 'pass' (10-notes...:49). 'hello' is the protocol message (shared/02:695, index/22:400). tools/home/home.src.js and relay/ name no story.
- story.json drives the cards and the flags. tools/shell/index/10-story-packages.js:20-41 entry() reads 23 fields (title, kick, col, desc, page, brand, sub, aria, thing, loading, len, list, life, intro, icon, minis, needs, engine, version, authors ...) plus order. Every field used across the 32 story.json files is read. The tutorial is handled through the generic intro flag (index/21:14, 25:23).
- A new package needs no shell, worker, relay or release change. sw.js:34 listedPkgs reads packages/index.json. relay/api/files.mjs:22 serves packages/ deep. tools/release.mjs:28-30 holds no package, and --check refuses a package that needs a newer shell (release.mjs:121-131). The scan is the only file written outside the folder (new.mjs --build, publish.mjs).
- The page contract is checked and shrink-only. tools/shell/test-pages.mjs:28-36 keeps a per-file ALLOW count for lines that say studio and fails comparisons with 'studio' and the name STUDIO. It runs HOST.page in a sandbox (lines 109-140) and is the cheap check 'pages'.
- HOST's story group is checked on every package. tools/spec/scan.mjs:396 maps 'packages/*/src/**' to story:<package>. contract.mjs --only groups (cheap check 'groups') refuses a shell or tools name in any story's sources, all 32, not only the four the contract test opens.
- The peek seam is fenced in. index/14-starting-and-swapping-stories.js:124-142 legacyInfo is the only .peek( in the shell parts. The list of stories still on it is INFO_TODO in check.mjs:111, which only shrinks and calls an entry stale once the story returns info (check.mjs:318).

**Numbers**

- Story-key comparisons in shell parts: 0
- 'pass' strings in shared parts that mean the pass story: 0 of 24
- Story-keyed tables outside story.json: 3 (sfx bedOf, lint LIVE, perfrun hello and ppicell)
- Stories still on the peek seam: 12 (8 peek strings in 1 function)
- story.json fields the shell reads: 23 plus fp and order from the index
- Files a new package needs outside its folder (by tool): 1 (packages/index.json, by scan.mjs)
- Files a new package needs outside its folder (by hand, at release): 4 (AGENTS.md table, README.txt, docs/agents/stories.md, narration-timings), plus bench plans if it should be measured
- Packages missing from the bench's after-release plan: 9 of 32
- Studio bytes in sw.js SHELL: 2.90 MB (6 files)
- FORMAT entries that name the studio: 10 of 31
- Smoke block files about the studio: 16 of 29
- Lines naming stories in extras: bench 'studio' 14; perfrun 'studio' 8, 'hello' 2, 'ppicell' 1; notes 'studio' 2
- Shell code lines naming the bench extra: 17 'bench' strings, 57 HOST.bench/perfRun/notes/takes/ships references

Recounted differently by the checker: FORMAT entries that name the studio: 11 of 31, not 10. Smoke block files about the studio: 16 of 31 files in tools/smoke, not 16 of 29.

**Rows of the 17 December review, checked in the code**

- 1 One list of the app's files: yes. sw.js:16 SHELL and index/11:34 FILES are stamped from tools/app-files.mjs by release.mjs; --check fails when they drift.
- 5 The shell's parts cut by module: yes. Story loading is in 09/10-story-packages.js; 06 is sticks only; the part names match their content.
- 7 A declared hook instead of strings: partly. The shell reads info/openStories (14:170), but legacyInfo still serves 12 stories through peek strings, and contract.mjs:44 opens 4 stories, not 32.
- 8 HOST written down in groups: yes. scan.mjs:396 checks every packages/*/src as the story audience in the cheap check 'groups'.
- 10 One loader, developer tools as folders: partly. extras/README.md:4 says 'nothing outside its folder names it', yet the shell parts name 'bench' in 17 code lines (index/26:97-143, shared/09:527).
- 13 The studio as a page with a contract: partly. No 'studio' comparison in the shell parts (test-pages ALLOW), but the studio's state has no COLLAB_V, so it still bumps FORMAT; link cards are keyed 'studio' in part 16.

**Findings**

### Story behaviours kept in key tables outside story.json (medium, effort S) `shell-knows-stories-1`

New. sfx.js maps story keys to backgrounds, lint.mjs keys the live-simulation exemption by story, and perfrun leaves out 'hello' and defaults to 'ppicell'. A story cannot declare any of these itself; each needs an edit to a shell or tools file.

- Why it matters: A shell file has to change for a story's sound or for its exemption from a rule, and removing a story leaves stale entries behind. test-pages.mjs covers only 'studio', so a new key table would pass unnoticed.
- Suggested: Add story.json fields bed, live: [sets] and perf: false. sfx, lint and perfrun read HOST.meta or story.json; check.mjs keeps the owner's rule that only flock and pass have a background.
- Kept today by: prose only (AGENTS.md rule); test-pages.mjs checks 'studio' alone
- Where: `sfx.js:563` (bedOf = key => ({ flock: 'dusk', pass: 'sea' }[key] || ''): about 135 lines of bed code (555-692) belong to two stories); `tools/packages/lint.mjs:196` (LIVE = { flock: ['*'], robots: ['*'], pass: ['fish'] }); `extras/perfrun/perfrun.js:360` (.filter(k => k !== 'hello'); DEF story 'ppicell' at line 26)
- First check: **confirmed**. sfx.js:563 bedOf, lint.mjs:196 LIVE and perfrun.js:360 and :26 all exist as cited. AGENTS.md:218 confirms only flock and pass have a background. Not in the 17 December rows.

### No cheap check sweeps check.mjs's boundary rules (medium, effort S) `shell-knows-stories-2`

New. check.mjs is the only tool that refuses a story using new WebGLRenderer, navigating, reading A or X, a camera-moving draw hook, or lacking info/openStories. It runs on one package at a time and appears in neither tools/checks.mjs nor test-own.

- Why it matters: Only publish.mjs runs it, and only for its own key. A story edited on a branch or by an agent can break the shell contract while every cheap check on a push to dev stays green.
- Suggested: Add a cheap-check row that runs check.mjs's static part (no --load) over every packages/<key>. Fold the per-package loop into tools/checks.mjs.
- Kept today by: a tool exists but is run only by hand or by publish.mjs
- Where: `tools/lib/manifest.mjs:191` (LEFT_TESTS: 'tools/packages/check.mjs' needs a package and a browser); `tools/packages/check.mjs:2` (the AGENTS.md story rules it enforces (makeRenderer, navigation, A/X, draw hook)); `tools/packages/check.mjs:319` (infoHook fails a story with no info, but only when run)
- First check: **partly**. check.mjs is absent from tools/checks.mjs and listed in LEFT_TESTS (manifest.mjs:191) as needing a package. But test-check.mjs and the 'groups' check cover part of its rules on made-up packages. No sweep of all real packages exists. Corrected: No cheap check runs check.mjs over every real package; test-check.mjs and the groups check cover some of its rules only on made-up packages or for HOST names.

### The peek seam serves any story without info, not only the 12 (medium, effort M) `shell-knows-stories-3`

Sharpens row 7 and open row 17. legacyInfo runs whenever cur.info is missing, so 12 stories (INFO_TODO) still go through 8 peek strings. Any future story without info falls back silently too. The contract test opens 4 stories, not the 32 row 7 promised.

- Why it matters: The rule 'never by a peek string' holds only by convention. Nothing in the shell refuses a peek on an existing root, because contract.mjs pools the shell's peek roots with the extras' (scan.mjs:300).
- Suggested: First step for row 17: move the 12 with //#use storyReturn alone, one batch with no other change. Until then, call legacyInfo only for keys in a shared INFO_TODO list.
- Kept today by: check.mjs (per package, by hand); contract.mjs on 4 stories
- Where: `tools/shell/index/14-starting-and-swapping-stories.js:170` (if (!this.cur.info && typeof this.cur.peek === 'function') legacyInfo(this.cur)); `tools/shell/index/14-starting-and-swapping-stories.js:140` (openStories by peek string writing XR.stories); `tools/spec/contract.mjs:44` (STORIES = ['airports','ppicell','hello','studio']); `tools/packages/check.mjs:111` (INFO_TODO: 12 keys)
- First check: **partly**. Line 170 and INFO_TODO (12 keys, check.mjs:111) are right, and contract.mjs:44 opens 4 stories. But legacyInfo has about 10 peek strings, not 8. check.mjs's infoHook fails a new story without info when run, so a new story falling back silently is overstated. Corrected: 12 stories use legacyInfo (about 10 peek strings); a new story without info is refused by check.mjs when run, not silently accepted.

### collab.APP, the real control seam, is missing from the package contract (medium, effort M) `shell-knows-stories-4`

New. The shell and shared.js write story state directly through collab.APP (playing, t, mode; enterStory, enterExplore, seek) and wrap its methods. tools/packages/SPEC.md says the shell reads a story only through info and openStories, and never names APP.

- Why it matters: A story's play/seek/mode semantics are a contract with 27 APP uses in the shell parts, but only the engine copy knows it. A story not written on the engine has no written spec to meet.
- Suggested: Write APP's members and who writes them into packages/SPEC.md 'The shell'. Better: give info a control trio (play(on), seek(t), mode(m)) and keep APP as the engine's implementation.
- Kept today by: contract.mjs checks APP member types in 4 stories (peekPaths); otherwise prose in shared-rooms.md
- Where: `tools/shell/index/15-links-out.js:72` (if (A && !room && A.mode === 'story') A.playing = false); `tools/shell/index/14-starting-and-swapping-stories.js:257` (A.playing = ... (putPlace)); `tools/shell/shared/06-moving-hooks-and-overlay.js:507` (wrap(C.hook.APP): seek, togglePlay, enterExplore, enterStory); `tools/packages/SPEC.md:173` ('The shell reads a story only through them' (info, openStories))
- First check: **confirmed**. packages/SPEC.md has no description of collab.APP (its only 'APP' hit is APP_DIRS). Lines 170-175 name only info and openStories. I did not recount the 27 APP uses; the shell parts show 12 in index/ alone.

### The studio still costs every story a FORMAT bump and cache bytes (medium, effort M) `shell-knows-stories-5`

New. The studio has no COLLAB_V, so its records still move the room FORMAT, which splits rooms for every story. sw.js SHELL also caches about 2.9 MB of studio files for every visitor.

- Why it matters: A studio change can make headsets on different releases refuse a shared room while they show an ordinary story. Phones that never open the studio still download it.
- Suggested: Give the studio's collab.state a COLLAB_V like a story's (v371), so FORMAT moves only for the room's own keys. Mark the studio files cache:false or load them on #studio.
- Kept today by: prose (FORMAT comment); test-pages part 4 is ready for COLLAB_V
- Where: `tools/shell/shared/01-head-and-session.js:30` (bump when ... the studio's records change shape; 10 of 31 FORMAT entries below name the studio (73, 74, 75 among the last 11)); `tools/shell/test-pages.mjs:143` (part 4: 'the studio's COLLAB_V if it ever has one': none today); `tools/app-files.mjs:57` (studio-convert, edit, core187 cache: true; studio.js 2.06 MB in SHELL)
- First check: **partly**. FORMAT comment (01-head:30) names the studio's records, and 11 of 31 entries mention studio (reviewer said 10). test-pages.mjs:143 is cited correctly. The studio byte totals and cache:true flags I did not recount. Corrected: 11 of 31 FORMAT entries name the studio; the claim that studio changes bump FORMAT is correct.

### The bench's 'every story' plans are hand-written lists of keys (low, effort S) `shell-knows-stories-6`

New. after.json (the run after a release) names 23 keys and dev.json 21. Nine packages are absent: all six starters, hello, cellstress and drawlab. A new story is never measured automatically on a headset.

- Why it matters: CLAUDE.md says the headset comes first, yet a new author's story goes unmeasured until someone edits a bench file outside its folder.
- Suggested: Generate the open steps from packages/index.json (the listed packages), with a story.json opt-out (bench: false) for test stories. Or check the plans against the index with a warning.
- Kept today by: nothing
- Where: `bench/plans/after.json:2` (label 'every story opened', open steps by literal story key); `tools/bench/SPEC.md:3247` (34.1 the short run 'the 21 ...' stories, a fixed list)
- First check: **confirmed**. after.json names 23 story keys, dev.json 21, and packages/ holds 32. The nine absent from after.json are the six starters, hello, cellstress and drawlab. Whether the omission is deliberate is unknown.

### Release-time docs for a new story have no check (low, effort S) `shell-knows-stories-7`

New. The AGENTS.md story table, README.txt, docs/agents/stories.md and narration-timings.txt are updated by hand at a release. tools/docs/rules.mjs checks only that named files exist, not that every package is named.

- Why it matters: A story can ship without a row in the map that agents read first. The starters already collapse into one row (AGENTS.md:44).
- Suggested: Add a warning rule to tools/docs/rules.mjs: every non-hidden key in packages/index.json is named in AGENTS.md's table and in docs/agents/stories.md.
- Kept today by: prose only
- Where: `AGENTS.md:257` ('The story table here, README.txt ... brought up to date at a release'); `tools/docs/rules.mjs:14` (refs: backticked paths must exist; no package coverage)
- First check: **unverifiable**. Plausible: AGENTS.md:257 states the manual release step. I did not open tools/docs/rules.mjs to confirm it has no package-coverage rule.
- Second check: **confirmed**. Read the header and check list of tools/docs/rules.mjs (193 lines). Grepped tools/docs, tools/packages/check.mjs and tools/lib for AGENTS.md / stories.md. Compared packages/index.json with AGENTS.md and docs/agents/stories.md. Observed: The checks are size, toc, detail, dated, now, refs, never, quotes and pasted. refs only tests that a backticked path exists. detail only tests that each docs/agents file is named in AGENTS.md's Detail files table. Nothing compares packages/index.json with the story table or stories.md. Gap seen in practice: index.json has 34 packages, and the keys exhubs and exring appear in neither AGENTS.md nor docs/agents/stories.md (grep found nothing). The AGENTS table names 32 keys.

### new.mjs gives no miniature and leaves a manual template file (low, effort S) `shell-knows-stories-8`

New. tools/packages/template/minis.js still says 'Rename yourkey'. new.mjs does not copy it, so none of the six starters have a station icon (11 of 32 packages have no minis).

- Why it matters: A shared room shows only a plain glow for new stories. The documented path needs hand renaming plus a shell-level build tool.
- Suggested: Have new.mjs write src/minis.js with the key and set filled in and add minis/icon to story.json; --build runs tools/lowpoly/build.mjs --only <key>.
- Kept today by: lowpoly build counts triangles; nothing prompts its creation
- Where: `tools/packages/template/minis.js:2` ('Rename yourkey to the package's key ... then node tools/lowpoly/build.mjs'); `tools/packages/new.mjs:150` (the files written: build, timeline, text, engine, sets; no minis)
- First check: **confirmed**. 21 of 32 packages have a minis.js, so 11 have none. grep of new.mjs for 'minis' finds nothing, so it writes no miniature.

### Page and story leftovers in shell files (low, effort S) `shell-knows-stories-9`

New. Studio link cards are shell data in part 16, and two story-specific redirect pages (proteins.html, spatial.html) sit in the shell's file list and SHELL.

- Why it matters: Small, but each one is a place where removing or renaming a story or page needs a shell edit and a VERSION bump.
- Suggested: Move the link cards into the studio's STORY_EXTRA entry (cards: [...]). Keep old-link redirects in the relay's or the start page's alias table instead of shell files.
- Kept today by: test-pages ALLOW (shrink-only) for the studio lines
- Where: `tools/shell/index/16-menu-and-address.js:19` ({ key: 'studio-card', open: 'studio' ... } and 'tracker-guide' (line 21)); `tools/app-files.mjs:43` (proteins.html, spatial.html: 'old links: a redirect to the story')
- First check: **unverifiable**. app-files.mjs does name the studio in several rows. I did not open the studio-card lines (part 16:19, 21) or the proteins.html and spatial.html redirect rows.
- Second check: **confirmed**. Read tools/shell/index/16-menu-and-address.js lines 15-25 and grepped tools/app-files.mjs and sw.js. Observed: 16-menu-and-address.js:19 has { key: 'studio-card', menu: 'link', open: 'studio', ... } and :21 has { key: 'tracker-guide', menu: 'link', open: 'studio', tail: '&scenes=examples&scene=tracker-guide&visit', ... }, inside const LINKS (line 18). tools/app-files.mjs:43 lists proteins.html (role 'old links: a redirect to the story') and :44 lists spatial.html. sw.js:17 SHELL contains './proteins.html' (I did not read the spatial.html part of that long line).

Open questions of the reviewer: Are the starters, hello, cellstress and drawlab left out of bench/plans/after.json on purpose, or is that list just out of date? Can the studio's records (g.<id>, w.<id>) carry a COLLAB_V like a story's state, or are some of them room keys that must stay under FORMAT? Is perfrun's exclusion of 'hello' (the example story) deliberate, and should a story.json flag carry it?

