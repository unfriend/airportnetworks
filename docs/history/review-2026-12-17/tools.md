# The modularity and code review of 17 December 2026: the tools, the tests and the build graph

A print-out of the review's own output for this area, not hand-written (the ranked list and the owner's answers:
`docs/plan.md`, the review's row). Read only, at commit `fb3646e` on `dev`: one Sonnet reader, then one Sonnet checker
who tried to refute each finding against the code. Counts are as read that day and drift. A finding's severity is the
cost to the project if it is left (high, medium, low); its effort S is hours, M a day or two for one builder, L several
days, XL a project of its own. Where the checker corrects the reader, the checker's word stands.

## The area as read

tools/ (outside engine, studio, packages) is about 4.3 MB of JS in the top-level test files plus many small, mostly well-separated tool folders. Test suites: tools/smoke.mjs 2.52 MB / 25,348 lines, pasted from 30 parts in tools/smoke/ (73 blocks, run one per process by smoke-all.mjs); tools/collab.mjs 1.39 MB / 14,242 lines, one file, about 30 round functions in one module scope; audio.mjs 69 KB, perf.mjs 57 KB, room-test.mjs 41 KB, live.mjs 33 KB, update.mjs 27 KB, test-own.mjs (glob runner for cheap own tests). Shared test kit tools/lib/: serve.mjs (static server, free ports; used by smoke-all, audio, live, update, room-test), three.mjs, shell.mjs, slow.mjs (Playwright proxy); there is no shared browser or fake-headset library. Build graph: paste.mjs (shared.js, index.html, smoke.mjs from parts), release.mjs (version.json, sw.js, whatsnew/, state lines in HANDOVER.md and docs/setup-and-release.md, kept-names.json), engine/all.mjs (story builds, home, studio, lowpoly, scan, hooks, uses, takenby), plus separate generators with --check: arch, toc, now, rules, vendor, narration, examples make.mjs, takes/make, cardinal make, nets/pack. About 22 tool files outside engine/studio/packages carry a --check. tools/bench: bench.mjs 1,302 lines with cmd/ (ab, budget, checks, group, overlay, replay, show, three) and adb/ (adb, fleet, console, systrace, kit) is split by command and is the well-shaped one. Nothing sampled is dead: every top-level tool is named in docs or another tool.

## Measurements

- pretend-headset (fake navigator.xr / requestSession) implementations: at least 9: smoke.mjs lines 1494, 18256, 22381, 23008, 23414, 23672; collab.mjs 664 (xrInstall) and 10485; room-test.mjs 158 (grep -n 'requestSession' tools/smoke.mjs tools/collab.mjs tools/room-test.mjs)
- copies of the SwiftShader Chromium launch args: 7 files (smoke 3 sites, audio, live, update, perf, collab, room-test); the Playwright dynamic import in 6 (grep -c swiftshader / 'import(process.env.PLAYWRIGHT_MODULE')
- hand-written argument parsers: 118 tool files read process.argv, 3 use parseArgs; collab.mjs has about 44 'const X_ONLY = argv.includes(...)' lines plus a FLAGS table (line 192) (grep -l process.argv tools/*.mjs tools/*/*.mjs tools/*/*/*.mjs)
- tests' reach into the app: smoke+collab use 82 distinct HOST.<name>s; HOST.collab 3,411 uses, HOST.cur 1,247; 669 .peek( calls with string expressions (smoke 401, collab 268) (grep -o 'HOST\.[a-zA-Z]*' | sort | uniq -c; grep -c '\.peek(')
- smoke blocks: 73 blocks; largest 'studio' 1,719 lines, 'stick moving' 1,139, 'studio guide' 1,018, 'studio datanet' 851; only 2 top-level lets (seatN, stepsRun) so blocks are independent (awk over grep -nE "^(if \(runs\('|inGroup\('" tools/smoke.mjs)
- empty catch blocks, TODO/FIXME/HACK in tools top level: 1 empty catch (smoke.mjs), 4 TODO (smoke.mjs), 0 elsewhere: clean (grep -cE on the test tools)
- release.mjs --check: 2.4 s, covers scan, home, pack, paste, version, sw.js, whatsnew only (node tools/release.mjs --check)
- largest tracked built files: smoke.mjs 2.52 MB, zoom/main.js 2.17, stories/studio.js 2.05, ppicell/main.js 1.94, cdk5/main.js 1.74, topo/main.js 1.33, shared.js 1.30, exposome/main.js 1.26, engine.js 1.13, home.js/others smaller: ten largest about 17.4 MB; all 32 main.js 16.6 MB; whole tracked tree 203 MB (packages 131 MB, mostly narration mp3), .git pack 114 MB (git ls-files -z | xargs -0 stat -c '%s %n' | sort -rn)
- duplicate vendored file: three.min.js and three-r187.min.js are byte identical (749,437 bytes, cksum 3561946060) (cksum)
- tests with no test of their own: release.mjs (21 KB, writes 6 kinds of file), paste.mjs, lib/serve.mjs, smoke-all.mjs, docs/toc.mjs, docs/arch.mjs (ls tools/*/test*.mjs)

## What is good here

- tools/bench/ is the model: bench.mjs (1,302 lines) is a dispatcher, each command lives in tools/bench/cmd/*.mjs with a shared lib.mjs, the adb and fleet tools are separate files with their own SPEC.md and tests.
- tools/smoke-all.mjs runs every smoke block in its own process with its own timeout, so blocks really are independent (2 top-level lets in 30 parts) and a hang costs one block; tools/test-own.mjs finds tests by glob (a new test-*.mjs is in without an edit).
- tools/engine/all.mjs --check plus release.mjs --check give a fast, mostly uniform check surface (release --check 2.4 s); every built file has a source, a build and a --check, and paste.mjs states its byte-for-byte rule in its header.
- tools/stories.mjs (one way to find a story's files, used by collab, live, update) and lib/serve.mjs (free ports, two serving modes) are the right kind of shared kit, just too small a kit.
- Hygiene in the tools top level is good: 1 empty catch and 4 TODO in 4.3 MB, and no tool sampled for deadness was unreferenced.

## Findings

### tools-1: The pretend headset is rewritten in at least nine places; the browser launch in seven

- **The reader**: high, copies, effort L, confidence high.
- **The checker**: partly, severity medium. Recounted requestSession: smoke 8 hits, but 1494 wraps the real xr (not a fake), 22842 is a string that calls the real one, and 23414 is a template string; that is about 5 fakes in smoke, 2 hits in collab, 1 in room-test: about 7 to 8, not 9+. SwiftShader appears in 10 files in tools/*.mjs (also narration, pace, sfx-cues), 3 sites in smoke. The copy problem is real, but the high rating is too high: the fakes serve different purposes (a wrapper over the real xr, a feature-less viewer, a Session class). A shared launch and context kit is cheap and clearly good; one single fake XR is a bigger and riskier step. XR_SEATS vs SPOTS being different tables is the sharper point.
- **Evidence**: requestSession stand-ins: tools/smoke.mjs 1494, 18256, 22381, 23008, 23414, 23672; tools/collab.mjs 664 (xrInstall, 538 __xr uses) and 10485; tools/room-test.mjs 158. SwiftShader launch args in 7 files; chromium dynamic import in 6; XR_SEATS (smoke 01-head.mjs:105) and SPOTS (collab.mjs:657) are two seat tables with different numbers; check/sleep/until helpers redefined per file (collab 586-624, smoke 27 sleeps).
- **Why it matters**: Every headset behaviour the app claims is proved against these fakes, and each fake decides what a Quest does (features granted, anchors, shared space, frame loop). They differ by case, so smoke and collab can pass against different headsets, and a change to how a session is faked (the seat rule in AGENTS.md exists only because of it) has to be made by hand 9 times. AGENTS.md's Testing rule about seats is a rule that stands in for one source.
- **A better shape**: Add tools/lib/browser.mjs (launch args by profile, the playwright import, free port, context with collabAuto* defaults) and tools/lib/fakexr.js (one init-script source taking {mode, features, spaces, seat}, returning the page's window.__xr), imported by smoke, collab, room-test and perf; keep per-suite extras as options. Do smoke's six first, collab's two second; one seat table.
- **Risk**: Tests only; red results from small differences between the copies show where they had drifted. Rooms and Quest behaviour stay untested on a real headset either way.

### tools-2: collab.mjs is one 14,242-line scope with rounds sharing module state and a hand-kept flag table

- **The reader**: high, boundary, effort XL, confidence high.
- **The checker**: confirmed, severity high. collab.mjs is 14,242 lines; 44 'const X_ONLY = argv.includes' lines confirmed by grep -c. The module-scope rounds sharing state is the real tax. Splitting is XL as stated; severity high is fair for reading and merge cost but not for faults (tests only).
- **Evidence**: tools/collab.mjs: 180-line header prose, FLAGS table at 192, STORIES 267-480, then about 44 'const NAME_ONLY = argv.includes(...)' lines 492-536; about 30 round functions (standbyRound 909, namesRound 1528, headsetRound 1919, askRound 2283 ... netRound 4683 and on to line 14,000+) all use module lets browser, relay, port, ROOM, spotN, spotOf, spotChecked, fails, rounds. Seat, pose and frame maths (rot, apply, compose, ownPose 633-663) sit among them.
- **Why it matters**: A round cannot be run, read or tested alone except through the main file's flags; adding a round means a new _ONLY constant, a FLAGS entry, the header paragraph and a call site in the main run, four places kept in step by hand (--list reads FLAGS; a forgotten line makes a silent no-op). Merge conflicts and reading cost scale with 1.39 MB.
- **A better shape**: Directory tools/collab/: lib/ (relay start, pages, poses, fake headset from tools-1) and rounds/NN-name.mjs each exporting {flag, title, needs, run(ctx)}; collab.mjs becomes a runner that builds the flag list and --list from the registry and shares one ctx object instead of module lets. Plain node imports, no paste step needed for a tool.
- **Risk**: Tests only. Split in the order of the rounds' dependence on shared state (ROOM, spot counters); keep the old flags.

### tools-3: No one command checks everything; the order and the full list live in docs

- **The reader**: medium, build, effort M, confidence high.
- **The checker**: partly, severity medium. No single check command exists and the order is in docs; plausible and consistent with what I saw (release.mjs, engine/all.mjs and many separate --check tools). test-own.mjs already has a KNOWN table with args, timeouts and needs, which is a partial manifest the proposal could extend. I did not run all the --check tools, so the 22 count is unverified.
- **Evidence**: release.mjs --check (2.4 s) runs scan, home, pack, paste, version, sw.js, whatsnew. engine/all.mjs --check runs story builds, studio, lowpoly, hooks, uses, takenby. Left to be remembered: docs/arch.mjs --check, docs/toc.mjs --check, docs/rules.mjs, docs/now.mjs --check, vendor/vendor.mjs --check, narration.mjs, studio/test/make.mjs, takes/make.mjs, output/cardinal/make.mjs, nets/pack.mjs, spec/contract.mjs, test-own.mjs: 22 tool files carry a --check. Order (builds, then scan last, then release, then arch.mjs 'after each release', paste before release) is written in docs/agents/releases.md 'Built files', 'Rebuilding dependants' and in header comments.
- **Why it matters**: A change that touches a built file has to be followed by the right subset; the known failure is a built file left out of step until a later --check. Two tools (release, all) each own a different half of the checks and both run scan.
- **A better shape**: One manifest, tools/builds.json (or builds.mjs): name, reads, writes, build command, check command, runs-after. tools/all.mjs and release.mjs --check both read it; 'node tools/check.mjs' runs every cheap check in manifest order, and a new generator is one entry, which is also the answer to the 'add a built file' change.
- **Risk**: Low: builds stay as they are, only the caller changes. Ordering bugs show as a failed --check, not on a headset.

### tools-4: Smoke block identity is found by regex over the file's own text and kept in three places

- **The reader**: medium, coupling, effort M, confidence medium.
- **The checker**: confirmed, severity low. 01-head.mjs lines 68-76 read the file's own text and match /^if \((?:runs|inGroup)\(/ per line. LONG at smoke-all.mjs:37 has 7 keys, as stated. Failure mode is a missing timeout entry, not a silent wrong run, so low.
- **Evidence**: tools/smoke/01-head.mjs:68-76: --list and --blocks read the file with fs.readFileSync(import.meta.url) and match /^if \((?:runs|inGroup)\(/ and /step\(/ per line. tools/smoke-all.mjs:37 holds a LONG = {...} timeout map keyed by 7 block ids by hand. tools/smoke/README.md says to find a part by grep. 5 blocks are over 650 lines (studio 1,719, stick moving 1,139, studio guide 1,018) and 'studio' is split across two parts so a part is not a block.
- **Why it matters**: Renaming a block id or moving a line off column 0 silently changes what --blocks lists; a slow new block times out at 900 s because nobody added it to LONG. Parts are cut by line count not by block.
- **A better shape**: Within the paste rule: first line of each block a data comment or call, runs('id', { timeout: 1500 }), and smoke-all reads timeouts from --list output; cut parts on block boundaries (one block or a group of short ones per part, 'studio' split into its own sub-blocks or sections) so a part is findable by name.
- **Risk**: Tests only. The 1.5 h whole run is the check; one block at a time with smoke-all --blocks.

### tools-5: Tests reach the app by about 670 string-named peeks and 82 HOST names that nothing checks cheaply

- **The reader**: medium, coupling, effort M, confidence medium.
- **The checker**: unverified, severity medium. I did not re-run the peek and HOST name counts. The idea is sound, and a static name check duplicates part of tools/spec/contract.mjs; the stated gap (strings inside peek calls) is plausible.
- **Evidence**: smoke+collab: 669 '.peek(' calls with expression strings (smoke 401, collab 268), 82 distinct HOST.<name>, HOST.collab 3,411 uses, HOST.curKey 269, HOST.home 245. tools/spec/contract.mjs checks HOST names and types in a page run (about 7 s) but not the strings inside peek calls or tests' own use.
- **Why it matters**: A rename of an engine variable (GL.rig, APP.mode) or a HOST.collab member is found by a red block in a 1.5 h run, and the owner's rule says a red result on dev is not chased. This is the same hidden surface the shell has toward the engine, seen from the test side.
- **A better shape**: tools/lib/probe.mjs with named accessors (rigOf, clockOf, stateOf already exist twice, collab 625-630) used by both suites, plus a node-only static check (seconds) that every HOST.x and every peek identifier in tools/smoke/*.mjs and collab exists in the contract list and the story program's names.
- **Risk**: Static check will report false positives for names built in strings; start as a warning. Tests only.

### tools-6: Hand-written argument parsing: unknown flags are ignored, and a bare --blocks starts the 1.5 h suite

- **The reader**: medium, cleanliness, effort M, confidence medium.
- **The checker**: partly, severity low. parseArgs is used in 2 files (I found 2 in tools/*.mjs and one level down; the reader said 3). Whether a bare --blocks starts the whole suite was not checked in code, only the CLAUDE.md rule. Hand parsing in 118 files is not itself a fault; the risk is the few big tools. Low.
- **Evidence**: 118 tool files read process.argv, 3 use parseArgs. collab.mjs has about 44 argv.includes(...) constants; smoke-all.mjs uses its own val('--logs'). CLAUDE.md carries a rule 'never with a bare --blocks, which starts the whole suite' for an agent; guarded by prose, not the tool. process.exit used in release/paste/docs tools with differing codes (paste 5, vendor 7, now 5).
- **Why it matters**: A mistyped or valueless flag runs the default (the whole suite, or a build that writes) instead of failing; each tool re-invents --help, --check and exit codes, so 'is --check even' is only by reading each file.
- **A better shape**: tools/lib/args.mjs over node:util parseArgs: declared flags with types, refuses unknown ones and a flag missing its value, generates --help; exit 0 ok, 1 check failed, 2 usage. Apply first to smoke, smoke-all, collab, release, paste, all.mjs.
- **Risk**: Tests and tools only. Scripts in docs that pass old flags break loudly, which is the point.

### tools-7: The central build tools have no tests, and own-test discovery is half glob and half list

- **The reader**: medium, testability, effort M, confidence medium.
- **The checker**: partly, severity medium. No tools/test-release*.mjs or test-paste*.mjs exists (ls failed). But test-own.mjs has a KNOWN table plus an EXTRA list (line 92) that includes relay, nets, logbook, docs and more, so own-test discovery is glob plus a named list by design, with the reasons written in its header. bench/test.mjs and notes/test.mjs are not named in the lines I read, so whether they are outside the runner is unverified. The release and paste gap is real.
- **Evidence**: No test-*.mjs for tools/release.mjs (21 KB; writes version.json, index.html stamp, sw.js, whatsnew/, kept-names.json, HANDOVER.md, docs/setup-and-release.md), tools/paste.mjs (15.9 KB), tools/lib/serve.mjs, smoke-all.mjs, docs/toc.mjs, docs/arch.mjs. tools/test-own.mjs finds tests by glob but names others by hand (lines 73, 88: test-bake, test-compat); bench tests (bench/test.mjs 2,663 lines, adb/test.mjs 4,629) and notes/test.mjs are outside it. release.mjs is a 21 KB top-level script that executes at import (no exported functions).
- **Why it matters**: paste.mjs and release.mjs decide what every release contains; their only proof is --check agreeing with itself, which cannot find a wrong rule (a part order, a stamp rule). Two ways of declaring a test make a list to forget.
- **A better shape**: Export release.mjs and paste.mjs as functions over a root path, then a test-release.mjs and test-paste.mjs that run them on a small temp tree (names with 04a-words, a missing newline, whatsnew mismatch); make test-own take every tools/**/test*.mjs by glob plus a small 'needs' map.
- **Risk**: Low; tools only.

### tools-8: release.mjs writes prose into docs and reaches into the engine

- **The reader**: low, coupling, effort S, confidence medium.
- **The checker**: unverified, severity low. I did not open release.mjs lines 176 to 207.
- **Evidence**: tools/release.mjs 176: writes 'The current release is ...' state lines into HANDOVER.md and docs/setup-and-release.md; 207: runs tools/engine/pack.mjs --keep (adds to tools/engine/kept-names.json); 187-194: runs scan, home, pack, paste checks inline with execFileSync and a try/catch each.
- **Why it matters**: A release changes six kinds of file in one run, so a diff after it is hard to review, and the release tool cannot run on a part of the repository (no engine) without the fs.existsSync guards at 187-192. The engine's contract memory is updated as a side effect of a shell release.
- **A better shape**: Make the state lines a generated section read from version.json (or drop them), run pack --keep from the manifest in tools-3 rather than inside release, and let release.mjs only write version.json, sw.js stories, whatsnew/ and the stamp.
- **Risk**: Docs that state the current release go stale if the section is dropped; tests only otherwise.

### tools-9: Weight: the smoke test is committed twice, and three.js r187 is committed twice

- **The reader**: low, copies, effort S, confidence medium.
- **The checker**: partly, severity low. cksum confirms three.min.js and three-r187.min.js are identical (3561946060, 749437). git log shows 15 commits touching tools/smoke.mjs, as stated. But git ls-files finds 0 tracked files under tools/bench/exp/multiview/three-r187, so the 47 files and 5 MB claim is wrong or the path is different. The smoke copy is the cost of the decided paste rule.
- **Evidence**: tools/smoke.mjs 2.52 MB plus its 30 parts 2.52 MB (5 MB tracked for one file's text); three.min.js and three-r187.min.js are byte identical (cksum 3561946060, 749,437 bytes); bench/exp/multiview/three-r187/ holds 47 tracked files, 5.06 MB with three.core.js 1.47 MB and three.webgpu.js 1.35 MB. Whole tracked tree 203 MB, .git pack 114 MB; ten largest built files about 17.4 MB.
- **Why it matters**: Every edit to one smoke block adds a second diff to history for the pasted copy (tools/smoke.mjs has 15 commits at 2.5 MB each); a clone pulls what a browser never needs.
- **A better shape**: Smoke is not served to browsers, so its built copy only exists because of the 16 December paste rule (see constraint_costs). The identical three copy is deliberate in the three-tier vendor plan; make the second a hard link or have sw.js and relay read one name until r128 goes (plan row TJ).
- **Risk**: None for the app; sw.js SHELL and relay APP_FILES name both files, so a rename needs a VERSION bump.

### tools-10: Hand-written one-off coupling between smoke-all, smoke, and docs on how long and how to run

- **The reader**: low, other, effort M, confidence low.
- **The checker**: unverified, severity low. Not opened. A reach map for shell parts is a reasonable idea but low confidence, as the reader says.
- **Evidence**: smoke.mjs help line: 'The whole run takes about 1.5 h'; smoke-all default -j 2; LONG map; CLAUDE.md says an agent runs smoke only as '--blocks <id,id> -j 1 --logs <dir>' and never bare --blocks; docs/agents/testing.md says which block after which change by hand.
- **Why it matters**: Which blocks a change needs is a table in prose; a change to a shell part has no command that names the blocks it reaches, though engine/reach.mjs does that for engine parts.
- **A better shape**: A tools/smoke/reach.json mapping source paths (tools/shell/index/*, shared/*, extras/*) to block ids and a 'node tools/smoke-all.mjs --since <commit>' that runs the reached blocks, as engine/reach.mjs already does for stories.
- **Risk**: A wrong map under-tests; start as a printed suggestion.

## What the reader missed (the checker)

- (low) **Browser launch is copied further than counted, in tools that are not tests**. Evidence: grep -lci swiftshader tools/*.mjs lists 10 files: audio, collab, live, narration, pace, perf, room-test, sfx-cues, smoke, update. The reader counted 7 and missed narration.mjs, pace.mjs and sfx-cues.mjs, so a shared tools/lib/browser.mjs would reach 10 tools. Better: Make the first step of tools-1 the launch kit alone (args, playwright import, chromium path), used by all 10.
- (low) **test-own.mjs already holds a manifest of tests and their needs that could become the build or check manifest**. Evidence: tools/test-own.mjs lines 66 to 92: a KNOWN table with args, timeout, browser mode and a need() guard, plus an EXTRA list of tests outside the glob (relay, nets, logbook, docs). Better: Extend that table to hold --check commands of generators rather than invent tools/builds.json; one runner, one place for what a tool needs.
- (low) **smoke --list and block lookup read the pasted smoke.mjs text at run time**. Evidence: tools/smoke/01-head.mjs:68-80 reads fileURLToPath(import.meta.url), so the tool only works as the pasted file, never from its parts; every block edit needs a paste before --list or --blocks sees it. Better: Have the lister read tools/smoke/*.mjs in order, or generate a block index during paste.

## The reader's figures the checker corrected

- Fake requestSession sites: smoke has about 5 fakes (18256, 22381, 23008, 23414 as a string template, 23672); 1494 wraps the real xr and 22842 calls the real one. Total about 7 to 8, not 9 or more.
- SwiftShader launch args are in 10 files under tools/*.mjs, not 7.
- parseArgs is used in 2 files by my grep over tools/*.mjs and tools/*/*.mjs, not 3.
- bench/exp/multiview/three-r187 has 0 tracked files by git ls-files, so the claim of 47 files and 5.06 MB tracked is not supported at that path.
- test-own.mjs is not glob-only: it has a KNOWN table of tests with args and a need() guard and an EXTRA list, by design.

## Change cost

- **Add a smoke block**: fair. One if (runs('<id>')) block in the neighbouring tools/smoke/NN-*.mjs part (or a new 24a-words.mjs); then node tools/paste.mjs to rebuild tools/smoke.mjs (commit both, 5 MB diff counted twice); add to LONG in tools/smoke-all.mjs if slow; a line in docs/agents/testing.md (what each block protects); the block id is found by regex, so nothing else lists it. Why: Blocks are independent and discovered by pattern, so it is 2-3 places, but the pasted copy and the hand LONG map and the docs table are step-keeping by hand, and the fake headset helper has to be copied if the block needs one (tools-1, tools-4).
- **Add a new built file with its --check**: dear. Write the generator and its --check; add a row to the 'Built files' table in docs/agents/releases.md; call it from release.mjs --check (lines 187-194 inline) or engine/all.mjs (builds array), whichever owns that area; add to sw.js SHELL and relay APP_FILES if the app needs it; add to the AGENTS.md rule or layout.md; plan the order in the docs; maybe a test-own entry. Why: No manifest: the caller list, order and docs are each edited by hand, and a forgotten call means the file is never checked. Argument parsing and exit codes are written again each time (tools-3, tools-6).
- **Cut a release**: fair. About 12 steps by releases.md: bump VERSION in sw.js; node tools/release.mjs (writes version.json, index.html stamp, sw.js stories, whatsnew/, kept-names.json, HANDOVER.md, docs/setup-and-release.md); hand-write whatsnew.json; rebuild dependants (engine/all.mjs, home, pack, studio) if a shared source changed; contract.mjs --write for a new HOST name; node tools/docs/arch.mjs; toc.mjs; now.mjs; commit; push to dev; logbook posts (pull, posts, chart, check, push); headset-runs, plan, now, agents files, AGENTS.md line. Then cheap checks (release --check, paste --check, scan --check, node --check). Why: release.mjs --check does enforce the parts it knows (2.4 s) and fails while whatsnew names another release, so order mistakes are caught; but the docs and logbook half is by hand and the generated-state half is spread over six tools with no single check (tools-3, tools-8).

## Rules that stand in for structure

- AGENTS.md Testing: 'Every pretend headset (smoke XR_SEATS, collab SPOTS) stands about 1.8 m off its session's origin ...: checks compute what they expect from that pose, never from the origin; { origin: true } only where a check truly needs it' exists because the fake headset is rewritten per suite rather than one shared source (tools-1).
- AGENTS.md Testing: 'Every test page sets collabAutoAll, collabAutoWelcome, tutorialHold and runAuto to off, collabAskDefault to walk and collabMenus to full ... keep that when adding a round': a rule in place of one shared context factory (collab.mjs 564, 3412, 3569 repeat it).
- AGENTS.md: 'Do not rename FPS_FAKE and OCCL_FAKE in tools/smoke.mjs: tools/perf.mjs reads them': a name in one file read by another by string.
- CLAUDE.md: an agent runs smoke only as --blocks '<id>' -j 1 and never with a bare --blocks, which starts the whole suite: guards a command-line parser that accepts a flag with no value (tools-6).
- AGENTS.md Built files: 'edit the parts, never the built file, then node tools/paste.mjs; --check says when out of step' and 'edit a part ... commit both': exists only because smoke.mjs is committed twice (tools-9).

## What the decided choices cost here

- Pasting tools/smoke.mjs from 30 parts (decided 16 December) buys nothing at run time, since smoke is a node tool not served by Pages and smoke-all already runs it block by block in separate processes: it costs 2.52 MB committed twice (5 MB tracked, 15 commits at that size), a paste and --check step in every block edit, and a regex that reads the file's own text to list blocks (tools-4, tools-9). If the same split as modules were allowed for tools, blocks could be separate files loaded by a small runner with no built copy. For index.html and shared.js the paste is needed (served by Pages) and fine.
- Two copies of three.js (r128 compat and r187) cost: three.min.js and three-r187.min.js are byte identical (749,437 bytes each), tools/lib/three.mjs, three-compat.js, a --three flag on five suites, THREE_REV, and a bench copy under bench/exp/multiview/three-r187/ (5 MB); the whole thing goes with plan row TJ.

## Questions that depend on what the owner wants

- Does the owner want the tests to stay free of a shared library (each suite standalone, which explains the copies), or may tools/lib grow a browser and fake-headset kit (tools-1, tools-2)?
- Is the pasted tools/smoke.mjs still wanted if it is only a tool and is run block by block? If not, blocks as modules loaded by a runner removes the 5 MB copy and the regex scan.
- Should one command check every generator and doc table (tools-3), and should release.mjs stop writing prose into HANDOVER.md and docs/setup-and-release.md?

