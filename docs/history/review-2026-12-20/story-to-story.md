## Dependencies between stories (sets, data and models one story takes from another; open rows 18 and 19)

Score 6 of 10. Stories depend on each other through build-time pasting only: 14 of 32 packages take 41 files (24 package edges) from 9 givers. There are no cycles and chains are at most two deep. The tooling is good: uses, the generated table, readers' proofs and warned hand copies. The costs are large: zoom is 85% other stories' bytes, and a giver edit re-downloads 4 to 5.5 MB on every device. The engine's new body, cell and protein standards duplicate the givers, and no story has moved onto them. The guide still teaches taking 'lbi/body'.

**What is good**

- One recorded way to take another story's file. tools/engine/SPEC.md 1256-1290: '<key>/<set>' or use() only. uses.mjs --check (tools/engine/uses.mjs 15-18) refuses a hand path and runs in the cheap checks (tools/lib/manifest.mjs 51). A missing set or moved marker fails the build.
- The graph is generated, not kept by hand. Each build records 'takes' in src/program.json (packages/zoom/src/program.json). takenby.mjs writes SPEC.md's table, checked by --check (manifest.mjs 52). The relay's --build, all.mjs <file> and publish.mjs read the same table (publish.mjs 83-86).
- A giver's readers are proved (row IR holds). all.mjs <file> and publish.mjs run each reader's own tests and check.mjs --load (tools/engine/all.mjs 211, publish.mjs 179-185). They name readers with no test (readers.mjs 50). test-readers.mjs covers the mechanism.
- Hand copies are declared and warned. cdk5 and cellstress each list their copy in src/copies.json with the original's fingerprint. all.mjs (lines 92, 204) and publish.mjs warn when the original moves (tools/engine/copies.mjs).
- No cycles, shallow graph, self-contained main.js. uses.mjs table: 24 package edges, none circular, the longest chains two deep (topo>micro>lbi, drawlab>crowds>ppicell, dive>zoom). Only one runtime fetch crosses packages (drawlab mols.js 23), so the shell needs no graph.
- The standards are proven equal to their originals. test-body.mjs 5-7: bodyCloud rebuilds lbi's scan and ORGANK micro's 30 models byte for byte. test-cell.mjs 4: CELLK equals ppicell's and spatial's CELL. test-protein.mjs 8: PROTK packs ppicell's CROWD to the bit. test-datak.mjs: a sample of TDATA, SDATA and CDATA.

**Numbers**

- stories that take from another: 14 of 32
- file edges / package edges / cycles: 41 / 24 / 0
- most taken givers (taker packages): lbi 7, ppicell 5, micro 4, airports 2, topo 2
- zoom main.js from other packages: 1,836,270 of 2,168,681 B (85%); ppicell 1,651,241
- dive / pet / exposome from others: 113,255 of 671,470 (17%) / ~82,800 of 546,370 (15%) / 10,627 of 1,262,632 (0.8%)
- bytes pasted from other packages, all main.js: about 3.15 MB of 16.6 MB (upper bound: drawlab's cut counted whole)
- re-download after a giver edit: ppicell data 4.10 MB; lbi body 5.48 MB; micro organs 5.25 MB; ppicell cell 5.37 MB
- givers with no test of their own: 5 of 9 (lbi, micro, ppicell, nmd, zoom)
- takers with no test of their own: 5 of 14 (endo, micro, ovary, pet, zoom)
- engine standards duplicating a giver: body ~91 KB, cell ~43 KB, zoom ~43 KB in tools/engine

**Rows of the 17 December review, checked in the code**

- IR: a giver's readers tested (all.mjs <file>, publish.mjs): yes. all.mjs 58 and 211 and publish.mjs 179-185 call proveReaders; readers with no test are named (readers.mjs 50).
- IR: copies by hand declared and warned: yes. packages/cdk5/src/copies.json present; all.mjs 92 and 204 and publish.mjs warn when an original moves.
- Row 3: one command for the cheap checks (covers uses and takenby): partly. manifest.mjs 51-52 has uses --check and takenby --check, but the readers' proof is not in checks.mjs (finding 7).
- Earlier count stories-5: 14 of 32 take 25 files of 9 givers: yes. Unchanged today: uses.mjs prints '14 of 32 built stories take 25 files of 9 others'.

**Findings**

### The standards exist, yet every old taker still takes the old givers (high, effort M) `story-to-story-1`

Sharpens row 18. The engine parts row 18 asks for already exist and are proven bit-equal (BODYK/ORGANK, CELLK, PROTK). No story uses them. The 16 edges they could replace remain: lbi/body x5, micro/organs x4, ppicell balls/crowd/structs x7.

- Why it matters: Two implementations of the body, cell and crowd ship and must be kept equal. Devices carry both: engine.js has the standard, and five or six main.js files the pasted original. Every giver edit reaches up to five stories that need not take it.
- Suggested: Row 18's first step: move pet, ovary and topo from 'lbi/body' and 'micro/organs' to bodyCloud/ORGANK, a change the proof says shows nothing. Then move lbi and micro themselves, then crowds, drawlab and cdk5 to PROTK/BALLD. Raise row 18 above row 17.
- Kept today by: prose only (no rule that a taker should prefer an engine part)
- Where: `tools/packages/AUTHORING.md:1937` ('the LBI tour, micro, ovary, pet, topo, zoom and dive keep their own'); `tools/engine/test-body.mjs:5` (bodyCloud = lbi's scan, ORGANK = micro's models, byte for byte); `tools/engine/e1_head.js:2237` (ORGANK 35 KB + bodyCloud 28 KB + BODYK 9 KB + bodySet 18 KB, beside lbi body.js 41 KB and micro organs.js 45 KB)
- First check: **partly**. Edge counts and AUTHORING 1937-38 check out (lbi/body 5, micro/organs 4, ppicell 7). But 'no story uses them' is wrong: the starters do, and drawlab already uses BALLD. Row 18 already asked for this (plan.md 1440), so it is a sharpening. Corrected: No existing story takes the body, cell or protein standards (only the starters do). The 16 edges remain. Row 18 already covers this.

### Row 19 today: zoom is 85% pasted, and a giver edit re-downloads 4 to 5.5 MB (high, effort M) `story-to-story-2`

Open row 19, with today's numbers. Of zoom's main.js (2,168,681 B), 1,836,270 B come from other packages, 1.65 MB of it ppicell's. Dive: 113,255 of 671,470 (17%). Pet: about 82,800 of 546,370 (15%). Exposome: 10,627 of 1,262,632 (0.8%). Pasted bytes from the engine: only the //#use lines (about 3 KB).

- Why it matters: A change to ppicell's data makes every device fetch ppicell and zoom again: 4.10 MB. A comment-only fix in lbi's body.js refetches lbi, micro, ovary, pet, topo and zoom: 5.48 MB. Across all packages, about 3.15 MB of the 16.6 MB of main.js is pasted from others.
- Suggested: First step: have zoom's build run ppicell's cell in Node and write the few numbers zoom keeps (zcStep) into zoom's own src/sets/cellfacts.js. Stop pasting ppicell's 1.6 MB. Then strip comments from pasted giver text so comment edits do not change takers.
- Kept today by: nothing; zoom's SPEC.md 51-55 says the chain is too heavy and asks the builder to trim it
- Where: `packages/zoom/src/build.mjs:32` (REUSE pastes ppicell data, pdata, sides, psides, pnet, pathways and cell whole); `packages/zoom/src/sets/cell.js:25` (keeps only PDATA, CELL, placeCol, places, net(0) and degP, then drops the built cell); `sw.js:123` (every listed package's main.js is taken by every installed device); `tools/packages/scan.mjs:31` (the fp is the whole text, comments included)
- First check: **confirmed**. Header sizes recount: lbi 143 KB, micro 42 KB, ppicell data 1.16 MB, sides 336 KB. Cell is up to the 424 KB the next header allows. zoom SPEC 51-55 says it is too heavy. Same as row 19 (plan.md 1442), now with today's numbers. zcStep keeps places and net(0), not 'a few numbers'.

### The guide teaches taking an old story's set and has no rule for new stories (medium, effort S) `story-to-story-3`

New. AUTHORING section 3 gives 'lbi/body' as its example of uses, the very set that BODYK/bodySet replaces. It sets no policy: a new story may take any old story's file. Sections 16 to 20 offer the standards but never say to prefer them over uses.

- Why it matters: A scientist with an AI agent will copy the example. Each new taker adds an edge to an unowned, untested giver, which grows the problem row 18 is meant to shrink.
- Suggested: Write the rule: a new story takes shared things from tools/engine only. uses is for a one-off, needs the giver's owner to agree, and never takes a set an engine part covers. Have check.mjs warn on a new 'lbi/body', 'micro/organs', 'ppicell/cell|crowd|balls|structs' take. Swap the example to an engine group.
- Kept today by: prose only
- Where: `tools/packages/AUTHORING.md:465` ("const SETS = ['data', 'lbi/body', 'organ']" as the example); `tools/packages/AUTHORING.md:476` ('A set you take is the other story's: a change it makes reaches your story')
- First check: **confirmed**. The 'lbi/body' example is at AUTHORING 466 (the paragraph starts at 465), the 'a change reaches your story' sentence at 476. No prefer-the-engine rule found in AUTHORING, check.mjs or lint.mjs.

### The equality proofs do not run when a giver changes (medium, effort S) `story-to-story-4`

New. test-body, test-cell, test-protein and test-datak read the giver stories' files (lbi, micro, ppicell, spatial, topo, soil, cdk5). But readers.mjs, all.mjs <file> and publish.mjs prove only packages that take the file. An edit to ppicell's cell.js or crowd.js breaks the engine's proof unseen until test-own runs before main moves.

- Why it matters: Drift between the standard and the original is only caught later, and the engine's tests depend on story packages: the arrow points the wrong way for independence.
- Suggested: Add the engine tests that read a package file to the readers list: scan tools/engine/test-*.mjs for 'packages/<key>/' reads and make readers.mjs run them. Once a story is moved (finding 1), freeze the reference as a fixture in tools/engine/.
- Kept today by: a test exists, but nothing runs it on a giver change
- Where: `tools/engine/readers.mjs:40` (proves packages/<key> readers only); `tools/engine/test-cell.mjs:53` (reads packages/ppicell/src/sets/cell.js); `tools/engine/test-protein.mjs:76` (reads ppicell's structs.js and crowd.js); `tools/packages/publish.mjs:12` (runs the package's own tests: ppicell, lbi and micro have none)
- First check: **confirmed**. test-cell, test-protein and test-body read ppicell, lbi and micro files (test-cell 53-55, test-protein 76-77). readers.mjs and all.mjs <file> prove only the packages that take a file. test-own does run tools/engine/test-*.mjs, but only by hand before main moves.

### Taken sets have no written interface, and the most-taken givers no test (medium, effort M) `story-to-story-5`

Sharpens stories-5 and stories-8. Givers' own SPEC.md and README files never name their takers or what they promise; ppicell, airports and zoom have 0 mentions. lbi (7 takers), micro (4), ppicell (5), nmd and zoom have no test of their own. zoom uses ppicell's internals.

- Why it matters: A rename in ppicell's cell api passes every build and is found only if a reader's headless load reaches that set. For zoom, with 11 takes and no test, that load is the only guard; zoom's ZUSE_ calls are lazy.
- Suggested: For each giver file taken twice or more, add a 'Taken by' block naming the names takers use, plus a small src/test-api.mjs that runs the set in Node and checks those names and shapes. Start with lbi body/web, micro organs and ppicell cell.
- Kept today by: the build checks only files, sets and markers; names are guarded only by readers' loads
- Where: `packages/zoom/src/sets/cell.js:25` (api().net(0), api.placeCol, api.places, stats().degP); `packages/zoom/src/SPEC.md:45` (the interface is written only on the taker's side); `packages/lbi/src/sets/body.js:1` (header names no takers and no contract)
- First check: **confirmed**. packages/zoom/src has no test file. lbi, micro, ppicell and nmd have none either. The lbi body.js header names no takers. zoom's cell.js 20-27 calls api().net, placeCol, places and stats().degP.

### Hidden dependencies on story packages outside the uses table (medium, effort S) `story-to-story-6`

New. drawlab fetches ppicell's model files at run time. new.mjs (--protein, --zoom), hidden.mjs and four engine tests read packages/ppicell/models. The general set contract lives in lbi's SPEC.md. None of this is in uses.mjs's table, so ppicell's or lbi's author is never told.

- Why it matters: The scaffold and the engine depend on two story packages. Renaming a model or editing lbi's SPEC silently breaks new stories or the guide. Offline, drawlab needs ppicell's models in the cache, and only main.js is precached.
- Suggested: Move the four structure files new.mjs copies, and their index.json entries, into tools/engine/models/ (or tools/packages/assets/). Move 'What a set exports' into tools/engine/SPEC.md. Make drawlab carry its own copies of the models it fetches.
- Kept today by: test-new.mjs guards new.mjs; the rest only by prose
- Where: `packages/drawlab/src/sets/mols.js:23` (HOST.pkgUrl('ppicell', 'models/' + f)); `tools/packages/new.mjs:179` (copies structure files from packages/ppicell/models); `tools/packages/AUTHORING.md:355` (the set contract: packages/lbi/src/SPEC.md, 'What a set exports')
- First check: **partly**. drawlab fetches ppicell models at runtime (mols.js 23), and new.mjs 179 and four engine tests read packages/ppicell/models. But drawlab's take of ppicell's models/index.json IS in the uses table. AUTHORING 355 does point at lbi's SPEC. Only the model files themselves are outside the table. Corrected: drawlab's take of ppicell models/index.json is in the table. Only the runtime-fetched model files, new.mjs's copies and the lbi SPEC pointer sit outside it.

### The dev-push check confirms takers are rebuilt, not that they still work (low, effort S) `story-to-story-7`

New. The cheap check run on a dev push (checks.mjs) runs all.mjs --check with no files, which compares bytes only. The readers' proof runs only on all.mjs <file> or publish.mjs. A giver change committed by hand and rebuilt with plain all.mjs reaches dev unproved.

- Why it matters: Agents often rebuild with plain all.mjs. The guard row IR built is bypassed unless the author remembers the file argument.
- Suggested: In checks.mjs, run readers.mjs --no-load for stories whose taken files changed since origin/dev (git diff plus uses.mjs --of). It takes a few seconds without a browser.
- Kept today by: a tool, on a path that is optional
- Where: `tools/lib/manifest.mjs:38` (stories row: check is all.mjs --check); `tools/engine/all.mjs:41` (readers proved only with files of packages/ given)
- First check: **confirmed**. The manifest's stories row checks all.mjs --check only. The readers proof is not in manifest.mjs, and readers only run with files of packages/ given. Severity low is fair.

Open questions of the reviewer: Does check.mjs --load on zoom build every set (calling ZUSE_PPICELL and the other lazy wraps)? If not, a renamed name in a giver can pass the readers' proof. Offline, does drawlab draw its molecules when only main.js was precached (sw.js 123)? Its .mol files come from ppicell's package at run time. Untested here and on a device. Do pet's, topo's and zoom's uses of micro's ORGAN3D API match ORGANK's API closely enough for a no-visual-change swap? Equality is proven for the models, not for the call surface. Is Playwright with Chromium installed wherever authors run publish.mjs? Without it, readers are proved only by their own tests, and zoom has none.

