# The modularity and code review of 17 December 2026: the studio

A print-out of the review's own output for this area, not hand-written (the ranked list and the owner's answers:
`docs/plan.md`, the review's row). Read only, at commit `fb3646e` on `dev`: one Sonnet reader, then one Sonnet checker
who tried to refute each finding against the code. Counts are as read that day and drift. A finding's severity is the
cost to the project if it is left (high, medium, low); its effort S is hours, M a day or two for one builder, L several
days, XL a project of its own. Where the checker corrects the reader, the checker's word stands.

## The area as read

The studio is one page, not a story: HOST.register('studio', ...) built by tools/studio/build.mjs (369 lines) from tools/studio/engine/ (54 files, 29.7k lines, 2.2 MB), sets/ (stage.js, looks.js), ik.js, kit.js and vendored add-ons, into stories/studio.js (2.05 MB) plus four on-demand parts (convert 260 KB, edit 43 KB, core187 183 KB, convert187 314 KB, edit187 43 KB). Every engine file is pasted into ONE closure: 2302 top-level declarations (1333 functions, 31 `let`), one shared state object STU (e6_items.js:13, 73 fields, `STU.items` 488 uses). Units by file group: scene/files/models (e2, e4, e5), items+records+Undo+room state (e6_items 2356 lines, 173 KB), item kinds as features (e6b cuts, e6c groups, e6d shapes, e6q screens, e6r paint, e6s sequences, e6zn networks, e6zp dnet and link, e6zq prefabs), behaviours and motion (e6e to e6l, e6x to e6z), upload/converter/viewer (e7b to e7f, convert.js), explore UI (e7_explore 1668 lines), XR (e8_xr 1165) and panels (e9). Pure modules with a factory and injected deps: makeConverter (convert.js), makeNETC, makeImages, makePREF, makeKTX2 - each with its own Node test (test-images, test-ktx2, test-ik, test-prefab). The studio takes 172 parts from tools/engine/ by //#use (e5_xr 71, e6_panels 30, e7_app 27, e3_story 23 ...), listed by hand in taken.txt, so its XR, panel and label code is shared, not parallel. The relay treats layout.json as opaque (relay/scenes.mjs). Surface towards the shell: the returned object (inputs, caption, recenter, panels, out, lobby, sticks, xrPose, collab, peek, dispose) and the STORY_EXTRA entry; the shell names the studio about 45 times in tools/shell/index/ (06-packages-and-loading.js 23) and about 120 times in tools/shell/shared/ (06-moving-hooks 32, 01-head 16, 04-nearby-rooms 12), the relay about 35 times in server.mjs.

## Measurements

- engine files / lines / bytes: 54 / 29,682 / 2,216,499 (wc over tools/studio/engine/*.js)
- top-level declarations in the one closure: 2302 (1333 functions, 31 let) (grep -c '^(const|let|function...) ' over engine/*.js)
- `.kind === '<letter>'` sites: 797 in 23 files; e6_items 138, e7_explore 103, e8_xr 46, e7b_upload 46, e4_files 43 (grep -oh over engine/*.js)
- inline chains of 3 or more kind tests in one condition: 17 (5 are exactly v||k||w) (grep -c over cat engine/*.js)
- files that name kind 'k' (link card, the newest kind): 11 files, about 40 places (grep -c "'k'" per file)
- hand-kept kind lists: GROUP_KINDS, SHOWS_KINDS, GRAB_KINDS, KEY_KINDS, FOLLOW_KINDS, SW_KINDS (e6_items); KINDS, PLACED, TURNED, MEMBERS (prefab.js); LAYOUT_LISTS (e4_files); ITEM_KEY regex; layoutOut's own list; a kind loop at e7_explore.js:255 and :287 (grep KINDS)
- longest functions (lines): makeConverter 1241, makeNETC 716, makeImages 679, makePREF 435, makeKTX2 268; itemBlocks 199, paneBlocks 184, norm 157, buildExplore 134, drawBlock 125, itemsStep 119, pfFollowRun 117 (awk from column-0 function to column-0 })
- try/catch blocks, and ones with a comment-only body: 349 catch; 142 with only a comment ('gone', 'closed', 'none', 'not open') (grep -o over cat engine/*.js)
- TODO/FIXME/HACK: 0 (grep -c)
- r187 branch flag R187 and LIT: R187 37 uses in 11 files; LIT 17; build.mjs 25 mentions of r128/r187/REVISION; convert.js 17 (grep -c)
- built sizes of the three.js twins: studio-convert.js 260 KB vs studio-convert187.js 314 KB; studio-edit 43.3 KB vs edit187 43.2 KB; core187 183 KB; r128 vendor sources 502 KB, r187 507 KB (wc -c stories/studio*.js tools/studio/vendor*)
- tests in tools/studio/: 4 Node tests (ik 605, images 239, ktx2 280, prefab 669 lines), same.mjs 1289 lines; smoke blocks 04-20 (17 of the 29 smoke parts), 2.49 MB of smoke source for them; 180 .peek( calls in those (wc -c tools/smoke/{04..20}*.mjs; grep -c '.peek(')
- studio.md: 3754 lines, no per-kind checklist: each kind's recipe is a bullet (e.g. lines 747, 1566, 1644, 1803) (grep -n 'A new kind' docs/agents/studio.md)

## What is good here

- The pure-module pattern: makeConverter, makeNETC, makeImages, makePREF, makeKTX2 take THREE and hooks as arguments, run in the page and in Node (tools/studio/convert.mjs, tools/nets/convert.mjs), and have their own tests. This is the model for the rest of the studio.
- One choke point for records: norm(kind, x, id) (e6_items.js:40) checks a record the same way from layout, room and edit; setRec/change/UNDO (e6_items.js:1823-1880) make every edit one journal step; records are never changed in place. The relay stores layout.json opaquely, so no second schema exists outside the client.
- Sharing with tools/engine is done: 172 named parts taken by //#use with a build guard against a top-level name declared twice (build.mjs topNames) and a build that fails if taken.txt differs. The studio's XR, panels, labels and collab view are the same code as the stories'.
- build.mjs proves each built file parses, that comment-stripping is idempotent, and that the r187 add-ons are pasted after the siblings they read; test-prefab holds PREF's tables against what norm actually reads, so a field cannot slip past.
- Comments carry the owner's reasons and the slice or version, and there are zero TODO/FIXME/HACK; the examples are plain folders served like any scene.

## Findings

### studio-1: Item kinds are single letters tested by hand in 797 places; there is no kind table

- **The reader**: high, boundary, effort L, confidence high.
- **The checker**: partly, severity medium. Pattern real, count wrong. `kind === 'x'` is 651 sites (779 with !==), not 797 with `.kind ===`. 'k' appears in 11 files, confirmed. A registry is plausible but L-cost, and the kind set may be closed. Medium unless the owner plans more kinds.
- **Evidence**: grep -oh "\.kind === '.'" engine/*.js = 797 sites in 23 files (e6_items 138, e7_explore 103, e8_xr 46). Kind 'k' (link card, v297) appears in 11 files, about 40 places: e6_items.js:193,333,372,407,429,1149,1455,2169; e7_explore.js:48,233,255,287,327,369,530,1158,1242,1617; e8_xr.js:493,634,635,689; e6c_groups.js:47,122,275. Chains like `kind === 'v' || 'k' || 'w'` repeat 17 times.
- **Why it matters**: A kind's behaviour (norm, place, drop, box, size limits, select, drag, group member, layout list, card tile, subtitle) is spread over the shared files by if-chains, so a kind's own file (e6zp_link.js) holds only its inside. Adding or removing a kind means finding every chain by grep; a missed chain does not throw, it drops the kind from a case (a screen, link and data network share the scale branch at e8_xr.js:634-635 and e6c_groups.js:124).
- **A better shape**: A KINDS registry, one entry per kind, filled by the kind's own file in the same closure: { key, name, plural, list, norm, place, turn, member, shows, grab, drop, box, widthLimit, card, tile, sub, layoutOut, hit }. The existing capability arrays (GROUP_KINDS, SHOWS_KINDS, GRAB_KINDS, KEY_KINDS, FOLLOW_KINDS, KIND_NAME, KIND_PLURAL, LAYOUT_LISTS, prefab.js PLACED/TURNED/MEMBERS) derive from it. Convert chain by chain, 'v','k','w' first (the screen-like kinds), keeping each step byte-identical in behaviour, which same.mjs can check.
- **Risk**: Frame-time paths (itemsStep, pointing at e7_explore.js:1158-1242) must not gain per-frame lookups or allocations; xr behaviour (grip, size limits) only a worn headset can show. same.mjs and the studio smoke blocks cover the page.

### studio-2: The record shape is written out several times by hand: layoutOut, LAYOUT_LISTS, ITEM_KEY, roomState, prefab tables

- **The reader**: high, copies, effort L, confidence high.
- **The checker**: confirmed, severity high. e4_files.js:446 LAYOUT_LISTS exists and :455-470 layoutOut hardcodes L.objects..L.links by hand. ITEM_KEY at e6_items.js:2259 (reader said 2253). prefab.js:332 MEMBERS carries the comment-only link to GROUP_KINDS. Real drift risk, though test-prefab guards part of it. Medium-high.
- **Evidence**: e4_files.js:446 LAYOUT_LISTS maps kind to list name, but layoutOut (e4_files.js:455-470) ignores it and hardcodes L.objects, L.cubes ... and per kind scrubs (screens delete r.play; datanets keep only card p/q/ts); e6_items.js:2253 ITEM_KEY=/^[ocsxgpevdqnkw]\.[a-z0-9]{6}$/; roomState (e6_items.js:2227-2257) lists qr/pr/sw/nr/wr/bt twice, once to detect change and once to build; prefab.js:51-54 KINDS/PLACED/TURNED/MEMBERS with a comment 'GROUP_KINDS, e6_items.js' as the only link; test-prefab.mjs holds them against norm.
- **Why it matters**: A field or kind added in one list and not another loads fine and loses data later (a field not in prefab REFS survives remap with a stale id; a list missing in layoutOut is dropped on Save). Only a comment, a test and AGENTS.md rules keep the lists in step; the shape is implied by norm's code (157 lines of branches) with no schema a tool can read.
- **A better shape**: Per-kind descriptor data next to its norm: fields with type, default, limits, and which are references (ids, files, folders). norm, layoutOut/readLayout, prefab REFS/FILES, the room-key pattern and the scrub of per-person fields (play, card selection) are all derived from it; test-prefab then checks the derivation rather than the copies. A descriptor can go into the factory form of studio-3.
- **Risk**: FORMAT and layout.json must read and write exactly as before, so a byte-for-byte round trip of the examples/ layouts and the test scene is the proof; a worn headset adds nothing here.

### studio-3: One 2 MB closure with 2302 names and one shared state object; units cannot be used or tested alone

- **The reader**: high, coupling, effort XL, confidence high.
- **The checker**: partly, severity medium. 54 files, 29,682 lines, 2,216,499 bytes and 2302 top-level declarations are exact. STU.items is 474 matching lines (488 occurrences). The closure and shared STU are real. The XL registry-of-features redesign is overkill next to a name-clash guard extension (S), which is the cheaper win. Dispose by hand list confirmed in e10_app.js.
- **Evidence**: build.mjs:292 pastes 54 files in a fixed order; STU has 73 fields (e6_items.js:13-31) used by name everywhere (STU.items 488, STU.scene 142, STU.gen 126, STU.plp 103); dispose() (e10_app.js:~500-540) calls 10 Dispose() functions by hand, each in a try/catch; names are taken from later files freely (e6_items calls linkBox, dnetBox, screenBox, paintDrop). Only the taken parts are guarded against name clashes (build.mjs topNames); the studio's own 2302 are not.
- **Why it matters**: Order and name collisions are silent: a declaration added in a later file that shadows an earlier one, or a feature that forgets its Dispose in the list, shows only as a leak after a scene change. The pointer, picks and cards of every kind hang off one STU (plp, txp, gpick, cutTo, keyPick, livePick ... are all 'a thing picking a thing'), so a feature's state is not in the feature.
- **A better shape**: The step already taken for the converter, images and prefabs, taken further: each feature file registers { init, step, dispose, state } with a small hook list (a features array the frame loop and dispose walk), keeps its own state object (STU.plp becomes the cube-play feature's), and extend the build guard to all top-level names. No move to ES modules is needed; the closure stays.
- **Risk**: The frame loop order (itemsStep, screensStep, trails, behaviours, xr) matters for pose pipeline rules; reordering changes what is drawn one frame late. Dispose order and leaks show only over a long session on a headset.

### studio-4: Tests reach into the closure by string: peek's eval, 180 smoke peeks and a scanner that cuts norm out of the built file

- **The reader**: medium, testability, effort M, confidence high.
- **The checker**: partly, severity low. peek: src => eval(src) confirmed at e10_app.js:516. Peek calls in smoke parts 04-20 count 203, not 180. Smoke source for those parts is 1.5 MB, not 2.49 MB. The pure-logic factory extraction is reasonable but is a testability convenience, not a fault source. I did not open test-prefab's scanner, so that claim is unverified.
- **Evidence**: e10_app.js:516 `peek: src => eval(src)`; 180 `.peek(` calls in tools/smoke/04-20; same.mjs rebinds inner names through peek; test-prefab.mjs:56-120 has its own copy of the comment/regex scanner to cut top-level statements out of stories/studio.js 'as built' and run them with stubs, after running build.mjs --check.
- **Why it matters**: norm, readLayout, layoutOut, remap and the room-state logic are pure but can only be run in Node by re-implementing the build's scanner, and in the browser only by eval strings, which no tool checks when a name is renamed (a rename fails at run time inside a smoke block). The scanner is a second copy of build.mjs's strip logic.
- **A better shape**: Move the pure record logic (norm and its helpers, layout read/write, room keys, remap) into a factory module like makePREF, loaded by Node tests directly (new Function(file)). Keep peek, but give the frequently used names a small named test API (STUDIO.state already exists for some). test-prefab then drops its scanner.
- **Risk**: None at run time while the factory is byte-compatible; the studio smoke blocks and test-prefab prove it. No headset needed.

### studio-5: r128 twins still built, shipped and cached; their removal is spread over about 60 places

- **The reader**: medium, legacy, effort M, confidence high.
- **The checker**: confirmed, severity medium. Sizes exact: studio-convert 259,670; convert187 313,753; edit 43,343; edit187 43,189; core187 183,013; studio.js 2,048,434. R187 is 34 uses in 10 files, not 37 in 11. Removal is tied to row TJ step 11, already planned. Doing it first is sensible.
- **Evidence**: stories/studio-convert.js 260 KB and studio-edit.js 43 KB (r128) are in sw.js SHELL beside convert187 314 KB, edit187 43 KB and core187 183 KB; studio.js still pastes r128's GLTFLoader (96 KB source), WorkerPool, KTX2Loader and SkeletonUtils inside `if (THREE.REVISION !== '187')` (build.mjs three const); PART_187 name switch (e10_app.js:242-244); R187 in 37 places in 11 files, LIT 17, build.mjs 25 mentions; vendor/ 502 KB source beside vendor-r187/ 507 KB; test-prefab loads r128-era wording.
- **Why it matters**: On the flip all devices run r187, so every installed copy and every offline cache holds the r128 twins (about 303 KB of parts and about 125 KB of r128 add-ons in studio.js, stripped sizes not measured) and each build compares both. The R187 branches hide which behaviour is the real one (e.g. convert.js:428 uv2, :1025 mimeType, e5_models.js:361).
- **A better shape**: With plan row TJ step 11: delete the two r128 parts, vendor/ and the VENDOR block, make core187 the only core (it can be named core), drop PART_187 and the 187 suffix, turn R187 into the r187 branch and delete the else branches, drop LIT (pi) as a constant if r128 is the only reader of 1. Do the R187 sweep as its own commit, one file at a time, with convert.mjs's round trip as proof.
- **Risk**: The converter's output (GLB bytes) must stay the same: compare convert.mjs output on the examples before and after. Skinned culling and lighting (LIT) look the same only on a headset.

### studio-6: The studio is wired into the shell, shared.js and the relay by name, with no package or extra contract

- **The reader**: medium, boundary, effort L, confidence medium.
- **The checker**: partly, severity low. Shell index mentions are 3+6+23+2 = 34 lines (reader said 45, which may include other files). Shared.js counts match the top files (32, 16, 12, 10, 10). The coupling is real but belongs to the existing shared.js clean-up plan row, so it is not new.
- **Evidence**: Grep -ci studio: tools/shell/index/ 45 (06-packages-and-loading.js 23: STORY_EXTRA entry, the two link cards 'studio-card' and 'tracker-guide', the HOST.link gate, swap-with-megabytes comments), tools/shell/shared/ about 120 (06-moving-hooks 32, 01-head 16, 04-nearby-rooms 12, 18-talk 10, 09-headset-menu-pages 10; a STUDIO constant, `sc:true` stations, SCN scene list as circles, roomLockAt exception at 06:262), relay/server.mjs 35. The studio's return object also carries out, lobby, sticks, none of which a story has.
- **Why it matters**: The studio's presence is a set of special cases in the room code (stations, locks, scene circles, scene list), so a second page of its kind, or changing the studio's room model, means editing shared.js. shared.js is the file the plan already wants to split.
- **A better shape**: Name the studio's slot in the shell the way extras are: a page contract (STORY_EXTRA entry with optional hooks: scenes(), stationKind, lock, sticks, lobby, out) read by shared.js through HOST.page(key) instead of `story === STUDIO`. Do this as part of the shared.js split, not before; a studio package (packages/studio/) needs the relay's scenes API and the 'scenes as circles' list moved behind those hooks first.
- **Risk**: Rooms: a station kind that changes shape needs a FORMAT bump and every device on one version; shared-room behaviour only shows with two devices, and presenter, lock and lobby only on headsets.

### studio-7: The pane and card code is one long function per pane, branching on kind

- **The reader**: medium, cleanliness, effort M, confidence medium.
- **The checker**: unverified, severity low. Function lengths not re-measured. Depends on studio-1, so it is a consequence rather than an independent finding.
- **Evidence**: e7_explore.js: itemBlocks 199 lines (:382), paneBlocks 184 (:110), buildExplore 134 (:914), bindCanvas 116 (:1310); e9_panels.js drawBlock 125; e6_items.js itemsStep 119 (:1113), triggerStep 95, collabApply 90 (:2261); e6q_screens.js screensStep 110; e7b_upload.js upRow 104 async. Condition chains with 6 kind tests at e8_xr.js:634-635 and :689-691.
- **Why it matters**: Each long function mixes layout of a card with per-kind facts and state changes; adding a kind or a card field means reading 200 lines to find the right branch, and `if (it.kind === ...)` ladders hide which kinds are treated alike (screens, link cards and data networks share a width rule in at least five places).
- **A better shape**: With studio-1: each kind supplies its card blocks and hit shape, and itemBlocks becomes a loop over the registry's pieces plus the shared rows (name, place, lock, group, shows). The three or four pane builders can then be split by pane (Scene, Items, Add, Upload) in the same files.
- **Risk**: The HTML (render*) and canvas (draw*) twins must stay in step; only a headset shows the canvas side's comfort and press targets.

### studio-8: Silent catches: 142 of 349 have only a comment as body; teardown is a hand-ordered list of them

- **The reader**: low, cleanliness, effort S, confidence medium.
- **The checker**: confirmed, severity low. 349 catch blocks, 142 with comment-only body, 0 TODO/FIXME/HACK. All exact. Comments stripped in the built file, so the empty catch is not a real hazard beyond being untidy.
- **Evidence**: grep -o over cat engine/*.js: 349 catch, 142 like `catch (e) { /* gone */ }` (32 'gone', 12 'closed', 11 'none', 5 'not in a room now'); dispose() wraps ten feature disposers each in try/catch { /* none */ } (e10_app.js ~500-530), plus `try { hooksOff(); } catch (e) { /* an older shell */ }`. The built file strips comments, so shipped they are `catch (e) {}`.
- **Why it matters**: A real failure in a disposer or a hook is swallowed in the field; the comment says why it may fail but nothing is logged, so a leak or an older-shell mismatch cannot be seen on a headset without the bench's logs.
- **A better shape**: A tiny guard(label, fn) that swallows the expected case and counts the rest through the existing pC counter or the bench log; teardown through the features list of studio-3 so no disposer needs its own try. Keep the plain ones where the throw is the normal answer (storage blocked, a closed audio context).
- **Risk**: Low; a guard that logs must not run in a frame loop (garbage, console spam on a headset).

### studio-9: The link-gate rule, the build list and docs checks are kept in step by comparison, not by one source

- **The reader**: low, copies, effort S, confidence medium.
- **The checker**: partly, severity low. taken.txt has 173 lines, not 172 (one blank or header line). The comparison-kept-copies point is valid but the tax is small, and the build guard already catches a taken.txt difference.
- **Evidence**: index.html HOST.link and tools/packages/check.mjs hold the same text between 'link-rule:start' and ':end' marks (check.mjs:44-70), compared by the smoke block 'studio links'; tools/studio/taken.txt (172 lines) is edited by hand and build.mjs refuses a difference; prefab.js:332 'MEMBERS ... (GROUP_KINDS, e6_items.js)'; AGENTS.md rule: keep sfx lines and shared hooks identical in every story and the studio.
- **Why it matters**: Each is a steady tax: a rule change is made twice and checked by a test that runs late, and taken.txt makes every //#use edit a second edit.
- **A better shape**: Make the link rule one file read by both (a small module under tools/ pasted into the shell by tools/paste.mjs and imported by check.mjs); build taken.txt as a generated file with --taken and make the check compare, as docs/agents already does for tables of contents.
- **Risk**: Low; the link gate is a safety rule, so the smoke block must still run it against both copies until there is one.

### studio-10: Docs hold the contract in 3754 lines of bullets, with no per-kind or per-field checklist

- **The reader**: low, other, effort S, confidence medium.
- **The checker**: confirmed, severity low. docs/agents/studio.md is 3754 lines, exact. Adding a checklist section is cheap and useful.
- **Evidence**: docs/agents/studio.md 3754 lines; its kind recipes are separate bullets (lines 747, 833, 1566, 1644, 1803); tools/studio/SPEC.md is an index that points back into studio.md and docs/history/studio-spec.md; Grep 'a new kind' gives five different recipes; no text lists the places a new kind or field must touch.
- **Why it matters**: The place list of studio-1 and studio-2 lives in people's and agents' memory of the last kind added; the next one starts by reading the newest bullet and grepping for its letter.
- **A better shape**: One short 'Adding a kind / a field' section in studio.md until the registry exists (the list of files and tables from studio-1 and 2), then a generated table of kinds from the registry in place of the prose.
- **Risk**: None.

## What the reader missed (the checker)

- (low) **Both prefab.js and e6zq_prefab.js exist in the engine, and the map names only the factory**. Evidence: ls tools/studio/engine | grep -i pref shows e6zq_prefab.js and prefab.js. The reader treats makePREF in prefab.js as the pure model but does not describe the split with e6zq_prefab.js (the item-kind glue). The MEMBERS list at prefab.js:332 and GROUP_KINDS in e6_items.js are the cross-file copy. Not read in full. Better: Say in the review which half owns the kind tables, so a registry would sit in one place.

## The reader's figures the checker corrected

- `.kind === '.'` sites are 651 (779 counting !==), not 797.
- STU.items is 474 matching lines (488 occurrences).
- R187 is 34 uses in 10 files, not 37 in 11.
- peek( calls in smoke parts 04-20 are 203, not 180; their source totals 1.5 MB, not 2.49 MB.
- ITEM_KEY is at e6_items.js:2259, not 2253.
- The shell's index/ parts name the studio 34 times in the four files with hits, not 45.
- taken.txt has 173 lines.

## Change cost

- **Add a new item kind**: dear. norm branch and helper (e6_items.js), its own file (engine, plus ENGINE list in build.mjs), KIND_NAME/KIND_PLURAL/GROUP_KINDS/SHOWS_KINDS (e6_items.js), LAYOUT_LISTS and layoutOut (e4_files.js), ITEM_KEY regex, LIMITS and the card/tile/sub (e7_explore.js, about 6 places), size and drag branches (e8_xr.js, e7_explore.js), group box and member code (e6c_groups.js), prefab.js KINDS/PLACED/TURNED/MEMBERS, roomState if it has room state, dispose(); then node tools/studio/build.mjs, release.mjs, sw.js VERSION, docs, a smoke block. Kind 'k' touched 11 files. Why: No registry: each site is an if-chain found by grep, test-prefab and the smoke blocks are the only net, and a forgotten chain fails quietly in one case.
- **Remove r128**: fair. delete stories/studio-convert.js and studio-edit.js and their sw.js SHELL and relay APP_DIRS entries; build.mjs (VENDOR/three block, PARTS.convert/edit as r128, the 187 suffix, 25 mentions); e10_app.js PART_187 and coreWait; R187 (37 uses, 11 files) and LIT (17); convert.js 17; vendor/ folder; test-prefab/same.mjs wording; docs. Then studio build, release.mjs and VERSION bump. Why: Many small places, but each is a flag or an else branch, the tests already default to r187 and the part and core files are built by name; only the R187 branches need care.
- **Add a field to an item's record**: fair. one branch of norm (e6_items.js), the card block and its setter in e7_explore.js, a prefab table (prefab.js REFS/FILES) only if it names an item or file, a layoutOut scrub only if it is per person; layout.json and the relay need nothing (opaque, only a size limit of 2 MB); Undo and the room come with setRec and state()[kind.id]. A FORMAT bump (shared.js) only when the room's record shape changes incompatibly, and version, release.mjs, studio build. Why: One choke point (norm, setRec) makes a plain field cheap; a field that names an item or file, or a new per-person field, hits the hand-kept prefab and layout lists of studio-2, and a room-visible change needs a FORMAT bump and everyone on one version.

## Rules that stand in for structure

- AGENTS.md: 'Keep the shared hooks identical in every story and the studio' and 'Keep the sound-effect lines (sfxCue, sfxHold, sfxAct, sfxLive) the same in every story and the studio': partly by shared parts (172 taken), partly by rule.
- AGENTS.md studio rules (motions through the pose pipeline, nothing see-through, locked items refuse every change, per-person cubes) exist as code paths each feature must obey, with no single place that enforces them.
- Comments such as prefab.js:332 'GROUP_KINDS, e6_items.js' and test-prefab's tables-against-norm check exist only because the kind lists are doubled.
- taken.txt, the link-rule marks in check.mjs and index.html, and 'Do not rename FPS_FAKE and OCCL_FAKE' (tools/perf.mjs reads them) are comparison-kept copies.

## What the decided choices cost here

- Pasting every engine file into one closure (no modules at run time) is why there are 2302 top-level names in one scope, why dispose is a hand list and why tests reach in by eval or by a scanner; the factory pattern (makeConverter and four more) shows the closure can hold true modules, so the constraint costs much less than it appears if used on the pure parts.
- Shipping two copies of three.js doubles the studio's parts: 260 KB + 43 KB of r128 parts in sw.js SHELL, 502 KB of vendored sources twice, R187 branches in 11 files; this goes with row TJ step 11.

## Questions that depend on what the owner wants

- Is the goal to add more item kinds (prefab-like ideas, new screens), or is the kind set now closed? Only the first makes the registry of studio-1 worth its cost.
- Should the studio stay inside the shell's room code (studio-6) or become a page that declares its own station and scene hooks? This decides whether the shared.js split can treat it as a plug-in.
- Is r128's removal due soon (row TJ step 11)? If yes, do studio-5 first as it also removes the branch-flag noise from every file the registry work touches.

