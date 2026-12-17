# The modularity and code review of 17 December 2026: the engine the stories are put together from, and the package tools

A print-out of the review's own output for this area, not hand-written (the ranked list and the owner's answers:
`docs/plan.md`, the review's row). Read only, at commit `fb3646e` on `dev`: one Sonnet reader, then one Sonnet checker
who tried to refute each finding against the code. Counts are as read that day and drift. A finding's severity is the
cost to the project if it is left (high, medium, low); its effort S is hours, M a day or two for one builder, L several
days, XL a project of its own. Where the checker corrects the reader, the checker's word stands.

## The area as read

The engine is source text, not code modules. tools/engine/e1_head.js to e7_app.js hold 652 `//#part <name>` blocks (22/81/105/185/138/67/54 parts; 243K/565K/64K/108K/102K/91K/64K bytes; e2_scene is 6,029 lines, NETD 1,162 lines, NETV 985, NETK 778 in e1). A story's main.js is its own code plus `//#from <area>` and `//#use name ...` lines, about 55 to 68 each. `assemble()` in late.mjs is the one resolver. Node (story.mjs, check.mjs) and the shell (engine.js, 1.13 MB, packed by pack.mjs, carrying assemble's source) both call it. At open the shell pastes the named parts, in the order written, into the story's closure. The layers: (1) `//#use` with `@group` and `-name` (groups.mjs, 585 lines) and `//#extend`. (2) Default engine files (defaults/e1,e2,e5,e6,e7; 11 KB). A package's own src/engine/eN.js replaces a default whole: 23 own e1, 32 e2, 17 e5, 26 e6, 26 e7 in 33 packages. (3) Build-time part takes from givers (uses.mjs, copies.mjs). (4) engine.js late assembly plus kept-names.json (636 names a released main.js ever used) and ALIAS (empty). (5) Kit wrappers cellk/protk/bodyk/zoomk/datak.mjs, 7 to 54 lines each; they `new Function` the part's text for Node tests, so they are one shape. A part declares only its name. Needs and gives are implicit. Free names (APP, CH, ARR, SLIDE, XR_HERE, HOST, slideStop and so on) are resolved in the story's closure at paste time. slideStep, for example, reads about 8 free names, none declared. Stated names are guarded by the rule 'typeof on the same line', checked by hooks.mjs. tools/engine/ holds 49 tools: 14 tests, 5 comparing tools (same, xrsame 920 lines, panelsame 573, textsame, fontsame), the build chain (all, pack, story, parts, groups, late, uses, reach, copies, readers, takenby, hooks, progdiff) and bake, text and timeline. Nothing runs all the tests.

## Measurements

- parts per area e1..e7: 22/81/105/185/138/67/54 = 652 (grep -c '^//#part ' tools/engine/e*.js)
- lines e2_scene / e1_head / e4_explore / e5_xr: 6029 / 3148 / 1561 / 1593 (wc -l)
- largest parts: NETD 1162, NETV 985, NETK 778, MOLC 452 (awk over //#part boundaries)
- packages holding their own engine file (of 33): e1 23, e2 32, e3/e4 all, e5 17, e6 26, e7 26 (ls packages/*/src/engine/eN.js | wc -l)
- own e6_panels bytes in packages: 182,069 total, up to 17.7 KB each (wc -c packages/*/src/engine/e6_panels.js)
- kept-names entries / ALIAS entries: 636 / 0 (node count over tools/engine/kept-names.json; pack.mjs line 33)
- copies of fingerprint(): 5 (release.mjs, live.mjs, check.mjs, scan.mjs, shell/index/05-*.js) (grep -n 'function fingerprint' over tools and tools/shell/index)
- empty or near-empty catch blocks in engine parts: 20 across e1..e7 (e2 7, e5 7) (grep -c catch with an empty body)
- TODO/FIXME/HACK: 11 in all (hooks.mjs 8, all.mjs 3); the parts hold 0 of them. hooks.mjs counts the word TODO because it is a table name. (grep -c)
- engine tools: 49 files in tools/engine (14 test-*.mjs), 28,002 lines in tools/engine in all (ls and wc -l)
- peek sites in engine parts: one definition, peek: src => eval(src), at e7_app.js:944 (grep peek)
- package tools: check 574, lint 611, new 459, publish 371, scan 192, test-check 364, test-new 407 lines (wc -l)

## What is good here

- late.mjs `assemble` is one small function (about 40 lines) that does the same job in Node and in the shell, taken with Function.prototype.toString, so the two cannot drift. It is the model for a single source.
- The kit wrappers (cellk, protk, bodyk, zoomk, datak .mjs) run the very text of the part, so a story's test runs the code the story runs, not a copy.
- kept-names.json together with pack.mjs refuses an engine that drops a name a released story used, with ALIAS as the way out. This is a real contract guard made from the data and not from a convention.
- uses.mjs reads the who-takes-what table from the builds, so there is no hand-kept list. all.mjs with files given rebuilds only the stories a change reaches, and reach.mjs compares part text with engine.js at HEAD. Change cost is lower than it looks.
- The `typeof` rule for stated names, checked by hooks.mjs, makes a newer engine meet an older story safely. It is a rule, but it is enforced by a tool.

## Findings

### engine-1: Headset code is shared by pasting but replaced whole by most stories

- **The reader**: high, copies, effort L, confidence medium.
- **The checker**: partly, severity medium. Counts confirmed (e1 23, e5 17, e6 26, e7 26 of 33; e2 is 33, not 32). But hooks.mjs already tracks it: TODO is a shrink-only baseline of pairs still to share and OWN (currently empty for e5_xr/e6_panels) is the owner-reasoned list; --check fails when a listed pair is no longer replaced. So divergence is a measured, enforced baseline, not hidden. Per-part override already exists (//#use of a part, //#extend, -name). Whole-file replacement of e6 is largely story-specific panes, which AGENTS.md allows ('identical apart from story-specific panes'). Real remaining cost is the TODO backlog; 'high' overstated. Did not open the TODO list size.
- **Evidence**: Own engine files in packages: e6_panels 26 of 33 (182,069 bytes), e7_app 26, e5_xr 17, e2_scene 32, e1_head 23 (ls packages/*/src/engine/eN.js | wc -l). Defaults are only 11 KB (tools/engine/defaults/). AGENTS.md rule: 'their XR, panel and landing-screen code is meant to stay identical'.
- **Why it matters**: A part replaced by the story's own file does not receive the fix. A panel fault fixed in the shared part reaches only stories on the default or on `//#use` of that part. The other 26 stories need a hand edit, and the owner-only list OWN/TODO in hooks.mjs tracks which names are still copied. The rule 'identical in every story' is kept by xrsame/panelsame and hooks.mjs, not by one source.
- **A better shape**: Make the unit of replacement a named part, not a whole eN file. A story keeps the default eN and overrides only the part it changes, with `//#extend` or `-name` plus its own part. Then the OWN/TODO baseline in hooks.mjs is the only list of divergences and it can shrink. Do the e6 first (26 files).
- **Risk**: Panel signature and hit-regions can change quietly; panelsame can show it, but only a worn headset shows comfort and pointing faults.

### engine-2: Parts declare nothing: needs and gives are implicit free names

- **The reader**: high, coupling, effort M, confidence medium.
- **The checker**: partly, severity medium. No declared needs per part: true; hooks.mjs derives decls/needsMissing/unguarded/VARIANT_NEEDS (exports 'needsMissing'), so a tool does already check missing needs for stated hooks. The proposal to add //#needs comments partly exists in derived form; a written-line version risks drifting from the text. The gap is free-name needs of unstated names, which is real but a load-time check (--load run) exists. Medium.
- **Evidence**: slideStep (e7_app.js:87) reads SLIDE, XR_HERE, APP, CH, ARR, HOST, slidesOn, slideStop, none declared. Rules like 'unset const read without typeof throws' sit in hooks.mjs comments. `assemble` takes the named parts only, so a missing dependency shows only when the story is opened or in a --load run. Renaming has no scan.
- **Why it matters**: A renamed or dropped part breaks a story at load time and not at build time. kept-names.json (636 names, ALIAS empty) guards only against releasing a rename, not against a missing need. 652 parts, no `//#needs`.
- **A better shape**: Add one comment line per part (`//#needs A B`, `//#gives C`), derived once by a tool from the existing text, then checked by check.mjs --engine through parts.mjs. Make assemble pull in unlisted needs or fail the build. This leaves the pasting model as it is.
- **Risk**: Low, since it is only metadata and a check; a wrong derivation gives false alarms, not changed behaviour.

### engine-3: e2_scene and e1_head are bins of unrelated things named by order

- **The reader**: medium, boundary, effort L, confidence medium.
- **The checker**: partly, severity low. Part counts confirmed (22/81/105/185/138/67/54 = 652). Area names e1..e7 are order-named and are baked into every //#from, so renaming costs 56+ lines per story. NETD/NETV/NETK sit in e1 and e2. Judgement call; the reader's own 'every story's main.js changes' makes it low value for an untidiness gain. Order of pasting matters, which is the real reason for numbered names.
- **Evidence**: e2_scene.js 6,029 lines, 565 KB, 81 parts: NETD 1162 lines, NETV 985, MOLC 452, bodyCloud 443, LABELD 352, BALLD 352. e1_head.js 3,148 lines: NETK 778, ORGANK 425, CELLK 330, NETVS 329, ZOOMK 260 together with D2R, esc, fmt, css, K. The names e1..e7 say only 'order'.
- **Why it matters**: The scene file holds drawing, the network viewer, the molecule, the body cloud and the set machinery. A reader cannot tell the kits (e1) from the drawing parts (e2) or know in which file to add a part. The part-file name is also in every story's `//#from`, so a split touches 56+ lines per story.
- **A better shape**: Keep part names and the `//#from <area>` mechanism but name the areas by content (kits, draw, net, scene) and split NETD/NETV/NETK into a net area. A rename of an area can be an alias in pack.mjs for the old `//#from`. Do not split by size alone.
- **Risk**: Every story's main.js changes; the order of pasted parts must stay the same.

### engine-4: Four comparing tools hold in step what has no single source

- **The reader**: medium, coupling, effort M, confidence medium.
- **The checker**: partly, severity low. Tools exist and are by-hand proofs for refactors, true. An entry point proofs.mjs would help, but they need a before-copy checkout so are not routine tests. Claim that they 'cover for' replaceable files is speculation. Low.
- **Evidence**: xrsame.mjs 920 lines, panelsame.mjs 573, textsame.mjs 337 (frozen e7a93b80 helpers), fontsame.mjs 205, same.mjs 157. all.mjs prints 'the proofs to run: progdiff, same, panelsame and xrsame against a copy from before'. Each needs headless Chromium and a base checkout.
- **Why it matters**: They prove that a refactor changed nothing, which is real value, but they are run by hand and only against a before copy. They need a worktree and a browser. They cover for 26 and 17 own e6/e5 files that could be one part. textsame freezes today's helpers as the reference.
- **A better shape**: Fewer own copies (engine-1) makes these needed only for engine edits, not for every story. For the rest, keep them as release-time checks listed in one `node tools/engine/proofs.mjs` entry point.
- **Risk**: None to behaviour; only tooling.

### engine-5: No single command runs the engine's tests; 14 test files stand alone

- **The reader**: medium, testability, effort S, confidence high.
- **The checker**: partly, severity medium. There are 16 test-*.mjs in tools/engine (reader said 14 in the map, listed 16 in finding). A run-all wrapper is cheap and not present, but docs/agents/testing.md already maps change to command, and AGENTS.md says there is deliberately no unit suite run per push. Cheap win, medium-low.
- **Evidence**: tools/engine/test-{bake,body,cell,contract,datak,draw,extend,globe,groups,panes,protein,readers,text,timeline,uses,zoom}.mjs (about 5,500 lines). docs/agents/testing.md maps each change type to its own command by hand (lines 69 to 72). all.mjs --check runs hooks, uses and takenby only.
- **Why it matters**: A part change needs the author to know which of 16 tests matter. The per-kit tests (test-cell, -protein, -body, -zoom, -datak, -globe) are good because the kit wrappers make them cheap, but nothing runs them together. Cost is in knowing, not in running.
- **A better shape**: One `tools/engine/test-all.mjs` that globs test-*.mjs and tools/packages/test-*.mjs, runs them in parallel with a timeout, prints one line each; or add it as all.mjs --test. The reach record could name which tests a part's change needs.
- **Risk**: None.

### engine-6: fingerprint() is copied five times, and kept in step by hand

- **The reader**: medium, copies, effort S, confidence high.
- **The checker**: confirmed, severity medium. function fingerprint found in tools/release.mjs:47, tools/live.mjs:33, tools/packages/check.mjs:402, tools/packages/scan.mjs:27 (plus the shell copy in tools/shell/index/, which paste.mjs-built index.html must carry as a copy since it runs in the browser). Four node copies are trivially unifiable in tools/lib. Did not byte-compare the bodies.
- **Evidence**: function fingerprint in tools/release.mjs:47, tools/live.mjs:33 ('index.html's HOST.fingerprint'), tools/packages/check.mjs:402, tools/packages/scan.mjs:27, and tools/shell/index/05-sticks-sharp-text-and-anchors.js. check.mjs's copy sits inside a function.
- **Why it matters**: The fingerprint decides whether a device refetches a story. A drift in one tool gives a wrong index.json or a missed update, and only a device that serves a stale copy shows it. A shared module already exists at tools/lib/.
- **A better shape**: One tools/lib/fingerprint.mjs imported by the four tools; the shell copy stays a paste of the same text (tools/paste.mjs style), checked by --check.
- **Risk**: Fingerprints must come out byte-identical; scan --check proves it.

### engine-7: Package tools overlap: scan, publish, check and new each re-read the package layout

- **The reader**: low, copies, effort S, confidence medium.
- **The checker**: unverified, severity low. Did not open scan/check/publish file-listing code. Plausible, low.
- **Evidence**: scan.mjs lists a package's served files with readdirSync and excludes src/, README, dot-files (lines 75 to 91, 150). check.mjs:411 repeats the file list with limit `split('/').length <= 5`. publish.mjs:65 and :80 list keys and builds again, and :159 globs src/test-*.mjs. lint.mjs 611 lines and check.mjs 574 together are over 1,100 lines of rules.
- **Why it matters**: The definition of 'a package's served files' exists in three places with different filters. check.mjs holds rules (no eval but peek, no window.open, HOST.go) that exist because story code can reach the page; a boundary the code lacks.
- **A better shape**: Export one `packageFiles(dir)` from scan.mjs and use it in check and publish. Leave the lint rules as they are; they are the right place until HOST is frozen.
- **Risk**: Low.

### engine-8: peek is eval in the story's closure; it makes every closure name public

- **The reader**: medium, boundary, effort M, confidence high.
- **The checker**: confirmed, severity medium. peek: src => eval(src) at e7_app.js:944 confirmed. Count of '.peek(' lines (grep -c counts lines): index.html 9, bench.js 25, notes.js 10, perfrun.js 8, takes.js 3 = 55 lines; index.html is 9 not 11. Roughly the 'about 60' claim. A probe object is a sound shape but the reader's risk note is right: only a headset run shows bench reads of missing names.
- **Evidence**: e7_app.js:944 `peek: src => eval(src)` with comment 'for tests and the browser console'. The shell reads about 60 names by it (bench.js 25, index.html 11, notes.js 10, perfrun.js 8). check.mjs allows 'no eval but the engine's own peek'.
- **Why it matters**: This confirms the known finding. Because peek is by string, renaming APP, XR, CH, ARR or a part that holds them breaks bench.js or notes.js with no error until it runs; kept-names.json does not cover it. A rename of an engine part (change 3) needs a grep of the shell's peek strings.
- **A better shape**: Return a small `probe` object from the engine part with the names the shell needs (`APP.t`, `XR.state`...) as getters, listed in one place; keep peek for the console. The 60 sites change to `.probe.x`.
- **Risk**: Bench and perf code read names a story may lack; only a headset run shows the changes in what they measure.

### engine-9: Legacy aids stay: empty ALIAS, 636-name kept list, `audioInit~2`, 15 stories without COLLAB_V

- **The reader**: low, legacy, effort S, confidence low.
- **The checker**: confirmed, severity low. pack.mjs:33 export const ALIAS = {} confirmed; e7_app.js:40 has '//#part audioInit~2' confirmed (the ~ is a variant suffix, recognised by hooks.mjs VARIANT_NEEDS, so it is a convention not an accident). Pruning kept names against fingerprints is risky for little gain; the list being append-only is a deliberate guard. Low.
- **Evidence**: pack.mjs:33 `export const ALIAS = {};` while kept-names.json holds 636 names, 'only added to'. e7_app.js has `//#part audioInit~2` (a variant suffix as a name). defaults/README.md lists stories 'took it that day' and dates through December 2026. 20 empty-catch blocks across e1..e7.
- **Why it matters**: The kept list grows without bound and has no way to retire a name that no installed copy still reads. The `~2` suffix is a second variant carried as a convention. The defaults README is a dated history and not a spec.
- **A better shape**: Let release.mjs prune kept names against the oldest story fingerprint still served. Give the variant a real name. Move dated history out of defaults/README.md into docs/history.
- **Risk**: Pruning a name an installed copy still uses breaks it at open; only a very old device shows it.

### engine-10: The five kit wrappers are near copies, and templates are 8 trees

- **The reader**: low, copies, effort S, confidence medium.
- **The checker**: partly, severity low. cellk.mjs is a 2-line body: new Function(parts('e1_head').get('CELLK')+'\nreturn CELLK;')(); confirmed trivial duplication of one line. A kitOf helper saves almost nothing. Template tree copies claim not checked.
- **Evidence**: cellk.mjs and zoomk.mjs differ in one line (`new Function(parts('e1_head').get('X') + '\\nreturn X;')()`); bodyk the same; protk 26 lines and datak 54 hold extras. tools/packages has template, template-body/cell/data/globe/net/protein/zoom (52 to 80 KB each).
- **Why it matters**: Small cost: a one-line function copied. The kits are one design (a pure object part plus a Node wrapper). Eight templates each have their own engine/ copy of the files the story starts from; a template change needs eight edits.
- **A better shape**: A single `kitOf(name)` in parts.mjs and five one-line exports. For the templates, a base template and a few overlay files, generated by new.mjs.
- **Risk**: Low.

### engine-11: engine.js is a 1.13 MB shell file, so any part change is a shell release

- **The reader**: medium, build, effort M, confidence low.
- **The checker**: partly, severity low. engine.js as a shell file so a part change is a release is the decided late-assembly design and the reader says so ('keep it'). Not a finding; at most a constraint cost. Size 1.13 MB not re-measured.
- **Evidence**: engine.js 1,130,938 bytes, one line hundreds of KB; all.mjs header 'a shell file, so a change to a part is a release'. Parts that a story fetches at open come from the shell, so story and engine must match (an older story's text meets a newer engine.js).
- **Why it matters**: A fix to one drawing part costs a VERSION bump and a service-worker refresh of the whole 1.1 MB engine, and the 'typeof rule' exists to keep old stories safe against the new engine. This is the price of the chosen design (late assembly). It is fair, but it means a headset needs the release before a part fix.
- **A better shape**: Keep it. If measured to hurt, split engine.js by area (e2 alone is 565 KB) so that a change refreshes less.
- **Risk**: Splitting adds load-order cases that only a headset shows.

## What the reader missed (the checker)

- (medium) **hooks.mjs already enforces part-level divergence; reader's engine-1 and engine-2 ignore it**. Evidence: tools/engine/hooks.mjs lines 6-22, 164-171, 313-347: TODO shrink-only baseline, OWN list (empty for e5_xr and e6_panels), needsMissing and unguarded exports, --check fails on stale entries and prints 'NEW' for unlisted replacements. Better: Rank the review by the size of the TODO baseline (the real measure of copied code), not by file-count of own eN files.
- (low) **Reader's own correction list: counts slightly off**. Evidence: packages with own e2_scene: 33 of 33 (reader said 32); test-*.mjs in tools/engine: 16 (map said 14); index.html .peek( lines: 9 (finding said 11).
- (low) **Packaged-story engine-file replacement vs defaults: defaults total only 11,328 bytes**. Evidence: wc -c tools/engine/defaults/* = 11328 across 5 files; a story-owned e2_scene in all 33 packages means the 'default' e2 is effectively unused, so the defaults layer is a thin fallback and the real unit of sharing is //#use of a part. Better: State in SPEC.md that defaults are fallbacks and //#use is the sharing mechanism; consider whether the defaults layer is worth keeping for e2.

## The reader's figures the checker corrected

- Packages with their own e2_scene: 33 of 33, not 32.
- tools/engine/test-*.mjs: 16 files, not 14 (the reader's own list names 16).
- Lines containing .peek( in index.html: 9, not about 11 (bench.js 25, notes.js 10, perfrun.js 8, takes.js 3 confirmed); total 55 lines.
- OWN in hooks.mjs is currently empty ({ e5_xr: {}, e6_panels: {} }), so 'the owner-only list OWN/TODO tracks which names are copied' is TODO only; OWN holds no divergences now.

## Change cost

- **Fix a fault in the headset panel code (e6_panels / e5_xr)**: fair. Edit the part in tools/engine/e6_panels.js (or e5_xr). Run all.mjs with the file: it rebuilds engine.js (pack.mjs), home.js (it pastes e5/e6 parts), the studio, and the stories whose program.json names the changed part. VERSION bump in sw.js, release.mjs, whatsnew.json. It reaches devices through the shell release because the parts live in engine.js. Stories with their own e6_panels (26 of 33) or own e5 (17) are untouched and need the same edit by hand, each as a package publish. Why: One edit and one release for the stories on the default or on `//#use`; dear for the 26 stories with their own file, which need hand edits and then panelsame/xrsame proofs.
- **Add a new shared drawing part**: cheap. Add a `//#part` to e2_scene.js (or e1_head). Add `//#use` lines to the stories that want it. The part list goes to kept-names.json at release (`pack.mjs --keep`). engine.js is rebuilt, a shell VERSION bump follows. A test goes in test-draw.mjs; the studio only if it pastes the part. The docs (SPEC, stories.md) are updated by hand. Why: A new name changes no existing story; nothing is rebuilt but engine.js, and adding a name is never refused. The cost is the shell release and the lack of a declared-needs line (engine-2).
- **Rename an engine part**: dear. The part header, every `//#use` of it in 33 packages (src/engine/*.js and main.js) and the studio's files; kept-names.json will refuse the engine unless pack.mjs ALIAS maps the old name; then the string reads in peek in bench.js (about 25), notes.js, perfrun.js, takes.js and index.html if the part holds a name they read. Then all.mjs, VERSION bump, release. Free-name uses in other parts are not found by any tool. Why: Names are text, with no declared needs. The ALIAS and kept guard protect released stories but not free-name uses or the peek strings, which only a run shows.

## Rules that stand in for structure

- AGENTS.md: 'When a change touches the headset code, apply it to every story: their XR, panel and landing-screen code is meant to stay identical apart from story-specific panes' exists because 26 stories hold their own e6 and 17 their own e5; kept by xrsame, panelsame and hooks.mjs, not by one source.
- AGENTS.md: 'Keep the shared hooks identical in every story and the studio (the collab object, the ray and press lines ...)' guards the same split.
- hooks.mjs's rule that a shared part reads a stated name only with `typeof` on the same line exists because parts have no declared needs and an older story text meets a newer engine.
- AGENTS.md: 'Keep the sound-effect lines (sfxCue, sfxHold, sfxAct, sfxLive) the same in every story and the studio' is a copy rule where those lines are already parts in e7_app.js.

## What the decided choices cost here

- Parts pasted by name into one closure (no module boundary) cost the main thing found here: 652 parts, no declared needs, and every closure name a possible peek target (about 60 reads by eval). The design is fine for a no-build runtime; the missing declared needs and the missing fixed probe surface are the cost, and both can be added inside the constraint.
- A shell-file engine.js of 1.13 MB makes every part change a shell release, with the `typeof` rule and the 636-name kept list as the price of old stories meeting a new engine.

## Questions that depend on what the owner wants

- Should a story be allowed to replace a whole eN file (26 do for e6), or only a named part? That decides whether the headset code can ever be one source.
- Is a part change reaching devices only through a shell release acceptable, or should engine.js be split by area so a fix refreshes less?

