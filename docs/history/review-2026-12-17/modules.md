# The modularity and code review of 17 December 2026: the shell's modules loaded on demand, and the extras

A print-out of the review's own output for this area, not hand-written (the ranked list and the owner's answers:
`docs/plan.md`, the review's row). Read only, at commit `fb3646e` on `dev`: one Sonnet reader, then one Sonnet checker
who tried to refute each finding against the code. Counts are as read that day and drift. A finding's severity is the
cost to the project if it is left (high, medium, low); its effort S is hours, M a day or two for one builder, L several
days, XL a project of its own. Where the checker corrects the reader, the checker's word stands.

## The area as read

Area "modules": 12 root files, about 1.0 MB, in four loading mechanisms plus the extras. (1) HOST.mods in tools/shell/index/06-packages-and-loading.js:141: a FILES table of 7 names (occlusion, notes, perfRun, bench, takes, engine, globeLand), fetched as ?v=<fingerprint>, checked against MODS_FP, run as inline script, retried after 30 s; this is the best-made loader. (2) HOST.flightLoad (06:116): a hand-written script tag, onload as a property, no fingerprint, studio only. (3) bodyScript in tools/shell/shared/07-station-icons.js:481 (ik.js then bodies.js) and (4) output.js in shared/17-phone-ar-and-dialog.js:882: two more hand-written script-tag loaders inside shared.js, neither fingerprinted. sfx.js and three-compat.js are plain <script src> tags (09:2, 02:208). lowpoly.js is fetched by load('lowpoly.js') (06:525/535) for the studio and extra pages. (5) HOST.extras (06:226): a folder, extra.json, a fingerprint index, a sounds file, hold/claim for the controllers; contract in extras/README.md; ships.js is 90 KB.

Sizes: bench 236 KB (2974 lines, 105 functions), output 114 KB, notes 103 KB, takes 84 KB, sfx 77 KB, bodies 76 KB, perfrun 67 KB, occlusion 62 KB, flight 62 KB, ik 55 KB, three-compat 38 KB, lowpoly 25 KB. Extras: ships 90 KB + sounds 5 KB + README 19 KB; template main.js 49 lines.

Peek sites counted per file: bench 27, notes 11, perfrun 8, takes 3, all others 0. Longest functions: bench edit 150 lines, calibrateStep 143, runJob 136; notes watch 91; takes keep 60; perfrun boot 54. Empty catch blocks 0 and TODO/FIXME/HACK 0 in all twelve files (clean). Only 2 leftovers of ships.js in sfx.js and flight.js, all comments or an honest note ("a copy of its own since v373").

## Measurements

- bytes of dev-only modules in sw.js SHELL (bench, perfrun, takes, notes): 236301+66870+84274+102832 = 490277 (about 479 KB) (wc -c; sw.js:15 SHELL names ./notes.js ./perfrun.js ./bench.js ./takes.js)
- .peek( sites per module: bench 27, notes 11, perfrun 8, takes 3, others 0 (grep -o '\.peek(' per file | wc -l)
- empty catch blocks / TODO / FIXME / HACK in the 12 root files: 0 / 0 (grep -c)
- clamp helper definitions in module files: sfx, takes, bodies, flight, output (5), plus tools/engine/kit.js and e1_head.js (7 total, not counting the shell and the studio) (grep -cE '(const|function) clamp')
- hand-written script-tag loaders outside HOST.mods: 3 (flightLoad, bodyScript, output.js loader), none fingerprinted (Grep s.src / createElement('script') in the shell parts)
- callers of HOST.audio.fx(): 8 in tools/studio/engine, 6 in tools/shell/shared, 2 sfx.js, 4 takes.js, 2 notes.js; 0 in tools/engine, 0 in ships.js; no argument is passed anywhere (grep -o 'audio\.fx()' on the folders)
- MODS_FP entries vs FILES entries: 7 and 7 (the same names, written twice in one function) (06-packages-and-loading.js:144 and :164)

## What is good here

- HOST.mods (06:141) is a solid contract: one table, fingerprint check against another release's file, refusal for the page's life, retry after 30 s, 'every call site already asks first' so the app runs with the file missing; loads fail soft to null.
- The extras contract (extras/README.md, extra.json, scan-built extras/index.json with per-file fingerprints, a version gate with api and needs, sounds file, hold/claim for the controllers) is the right model: a folder is the whole unit. ships moved out of shared.js and sfx.js in v373 and the leftovers are 2 comments.
- HOST.audio.fx() is a narrow seam: it takes no argument and returns the one AudioContext or null; modules (takes, notes, sfx) all follow 'no context of my own' and null-check.
- The modules keep 0 empty catch blocks and 0 TODO markers; headers state the decisions and dates.
- link(HOST.notesLink / shellLink) hands notes.js and takes.js a small explicit surface from shared.js instead of reaching in.

## Findings

### modules-1: Developer-only code (479 KB) ships to every visitor through sw.js SHELL

- **The reader**: medium, build, effort M, confidence high.
- **The checker**: partly, severity low. Sizes confirmed (236301+66870+84274+102832=490277). SW SHELL lists them (sw.js:15) and install caches all of SHELL. But the cost is one-time per release for the install and the SHELL list is the owner's decided offline path; the gain is real yet modest, and a dev tier would break the 'one VERSION cache = one consistent shell' guarantee. Also output.js 114 KB, flight 62, bodies 76, ik 55 are in SHELL too (another ~300 KB, not dev-only but on-demand), which the reader missed. 'forcing a VERSION for a bench fix' is by design (MODS_FP stamp), not a defect.
- **Evidence**: sw.js:15 SHELL lists ./notes.js ./perfrun.js ./bench.js ./takes.js; wc -c: 102832+66870+236301+84274 = 490277 bytes, 49% of the 12 root files. HOST.mods loads notes only if developer mode, bench only with #bench or a kept flag; takes only with dev mode or a take; perfrun on a hash or dev. A visitor never runs them but the service worker pre-caches them.
- **Why it matters**: The install cost and offline cache of every phone and headset carry half a megabyte that only the owner's device runs; each dev change to bench.js (the most edited file) also bumps a cached shell file and its MODS_FP, forcing a VERSION and release for a bench fix.
- **A better shape**: Move the four into a dev tier the worker caches only when developer mode is first turned on (the loader already fetches on demand; SHELL entries become fetch-and-cache on first load, as packages are). Keep the fingerprint check. Offline for a dev device then needs one online load.
- **Risk**: A dev headset that turns on bench mode offline would find the file missing; only a worn headset session shows the install-size gain.

### modules-2: Four unlike loaders with three hand-written script-tag copies, only one fingerprinted

- **The reader**: medium, coupling, effort M, confidence high.
- **The checker**: partly, severity low. Loaders confirmed: flightLoad 06:116-127, bodyScript shared/07:469-475, output loader shared/17:881-885 (plain src, no fingerprint). But the skew claim is overstated: all three files are in sw.js SHELL and served from the page's VERSION cache, so within a service-worker install they match the page; MODS_FP guards the ?v= fetch path of HOST.mods. Unfingerprinted loaders are untidy duplication (three near-identical script-tag promises) rather than a live fault. Consolidating onto HOST.mods is sensible but bodies/ik ordering and the shared.js (not index.html) placement make it M, and shared.js-side code cannot call index.html's M table without a HOST member (HOST.mods is on HOST, so it can). Also there are 8 other createElement('script') sites (05:911, 05:935, 08:49, shared/03:342 etc.) not all loaders of modules.
- **Evidence**: HOST.mods (06:141, fingerprint + retry + refusal); flightLoad 06:116-127 (plain src, onerror retry); bodyScript shared/07-station-icons.js:481 (ik.js then bodies.js); output.js loader shared/17-phone-ar-and-dialog.js:882 (appRoot() + 'output.js'). The last three are not in MODS_FP, so they bypass the 'never run another release's file' rule written in the HOST.mods comment.
- **Why it matters**: The page-and-file-version rule in AGENTS.md ('never let the page and its story files come from different versions') holds for 7 files and not for flight, ik, bodies or output, which are the same risk: a headset that opens the studio an hour after an update can run next release's flight.js against this shell.
- **A better shape**: Add flight, bodies, ik, output to the FILES and MODS_FP tables (release.mjs already stamps the table); replace the three loaders by HOST.mods.load('x'). One loader, one fingerprint rule, no new tool. ik and bodies need a 'needs' order, one line.
- **Risk**: Studio goggles, bodies and the output recorder paths are headset or page only; flight and bodies would need a headset check.

### modules-3: The shell knows modules by name in several places: linked(), MODS_FP and FILES, SHELL, APP_FILES, loaders

- **The reader**: medium, change-cost, effort M, confidence high.
- **The checker**: confirmed, severity medium. FILES (06:142) and MODS in tools/release.mjs:82 are the same 7 names written in two places, plus MODS_FP stamp, linked() (06:166-172 hard-coded notes/takes), SHELL, APP_FILES (relay/test.mjs:3953-3956 checks SHELL against served files). release.mjs:82 MODS table is a separate copy from FILES in the page, so it is really three writes of the same table. Fair, though only 7 names change rarely.
- **Evidence**: 06:144 FILES and 06:164 MODS_FP are the same 7 names written twice and stamped by tools/release.mjs; linked() (06:166-172) hard-codes notes -> HOST.notesLink and takes -> HOST.shellLink and engine/AWAY; sw.js SHELL and relay APP_FILES list each file again (AGENTS.md: 'a new file the app needs goes into sw.js SHELL and relay/server.mjs APP_FILES'); node relay/test.mjs checks SHELL against the relay.
- **Why it matters**: The same list is kept in step by a rule and a test, not by one source. Adding one module means editing at least FILES, MODS_FP's stamper, the linked() chain, SHELL, APP_FILES and a call site, then VERSION and release.
- **A better shape**: One table in a small manifest (modules.json: key, file, link name, dev-only, needs) that the loader, release.mjs, sw.js SHELL generation and APP_FILES all read, in the way extras/index.json is already generated by scan.mjs. linked() becomes 'call m.link(HOST[m.linkName])'.
- **Risk**: Release tooling; a missed entry shows as a 404 in the relay test, not on a headset.

### modules-4: Dev modules read the stories' insides by name through .peek( without a check

- **The reader**: medium, coupling, effort L, confidence high.
- **The checker**: partly, severity medium. Counts confirmed (bench 27, notes 11, perfrun 8, takes 3). But 'no test names them' is refuted: tools/spec/contract.mjs has a 'peek' check and tools/spec/scan.mjs peekFiles() (scan.mjs:294) covers index.html, shared.js, bench.js, perfrun.js, notes.js, takes.js; it verifies the roots and members peek reads exist in four checked stories with their type (contract.mjs:72, host.json peek). So the unchecked claim from the 17 December note is already largely covered; what remains is only 'checked in four stories, not all 32'. Severity lower than reader's; a declared probe object would be a large change for modest gain.
- **Evidence**: grep -o '.peek(': bench.js 27, notes.js 11, perfrun.js 8, takes.js 3 (49 in this area); bench.js uses peek('CH' 3 times; names are strings of the engine's variables.
- **Why it matters**: Rename CH or X in the engine and a dev tool breaks silently at run time in a headset; no test names them. The plan's known fault, confirmed here as 4 files, bench.js being 55% of it.
- **A better shape**: A declared surface: stories register a small 'probe' object ({chapters, time, set, params}) in the engine kit once, and the four modules read that. Then one test checks the probe in every story. Start with the 8 names bench and perfrun share.
- **Risk**: Only bench runs on a headset would show a wrong name; an A/B number could silently read zero.

### modules-5: bench.js is one 236 KB file mixing a console, a job runner, a calibrator and the relay link

- **The reader**: medium, boundary, effort L, confidence medium.
- **The checker**: unverified, severity medium. bench.js 2974 lines, 236301 bytes confirmed. I did not recount the 105 functions or the function lengths (150/143/136). tools/bench/test.mjs, test-tool.mjs exist but test the laptop side; contract.mjs references bench.js for HOST.bench and depth-sensing so there is some contract coverage. Split is plausible but a headset-only measuring tool that works is a poor split candidate; rank lower.
- **Evidence**: bench.js 2974 lines, 105 functions; edit 150 lines, calibrateStep 143, runJob 136; 17 HOST.room reads, 27 peek sites, 4 HOST.dev; no own test found next to it (tools/bench holds the laptop side).
- **Why it matters**: The three longest functions each mix state, drawing and I/O; the headset side cannot be tested alone, so a change is measured only on a headset (the repository rule). It is also the most edited module so each edit re-fingerprints a quarter-megabyte file.
- **A better shape**: Split by what binds them: link (room, jobs in and out), runner (runJob, calibrate, A/B), probes (the 27 peeks), UI (edit, panels); keep one entry file that registers HOST.bench. The runner and probes can then be driven by a fake HOST in a node test.
- **Risk**: A worn headset only: timing paths in runJob and calibrateStep are frame-time sensitive.

### modules-6: Module and shell helpers are copied: clamp, wrap, formatting

- **The reader**: low, copies, effort S, confidence medium.
- **The checker**: partly, severity low. clamp defined once each in sfx, takes, bodies, flight, output (confirmed with grep -cE: 1 each; 0 in notes, bench, perfrun, occlusion, ik). Claim that they differ in NaN handling and feed a fail-safe not verified. Modules being standalone files that cannot import is the cost of the no-bundler rule; a HOST.u for one-liners would add coupling. Fine as is.
- **Evidence**: clamp defined separately in sfx.js, takes.js, bodies.js, flight.js, output.js (5 files) plus tools/engine kit.js and e1_head.js; wrap/wrap-like helpers in occlusion.js, ik.js, flight.js; formatting helpers (fmt, pad2, mmss, two) in notes.js (2) and perfrun.js (1).
- **Why it matters**: Each is one line so no fault, but the five clamps differ in argument order or handling of NaN in places (flight's clamp feeds the BUBBLE fail-safe: a distance that is not a number). Nothing keeps them in step.
- **A better shape**: Not worth a shared file at run time for one-liners; but give modules one small util on HOST (HOST.u: clamp, lerp, mmss, wrapText) defined once in the shell, as modules already read HOST.audio. Do it only for the canvas wrap and the time format, which are longer than a line.
- **Risk**: low; flight's clamp must keep its NaN behaviour.

### modules-7: Extras contract is good but modules cannot follow it: what stops each

- **The reader**: low, boundary, effort L, confidence medium.
- **The checker**: unverified, severity low. Speculative design question about extras; extras/README.md not re-read. No evidence either way.
- **Evidence**: extras/README.md fields: key, api, entry, sounds, needs, load, controls, menu, room; the shell slot (HOST.extras.hold/claim/frame/xr) is a controller and frame slot. takes/notes/bench: need shared.js links (HOST.notesLink, HOST.shellLink) and dev mode; perfrun: needs story peeks; flight: owned by the studio, uses HOST.extras.hold; bodies/ik: called by shared.js room bodies; output: the phone recorder in shared.js; occlusion: a headset session setting in the shell; sfx.js: a script tag before the boot.
- **Why it matters**: Answer to question 4. Only flight, and with a small change takes, fit (flight and takes: no shell code calls into them except named hooks). notes, bench, perfrun need developer-only gating the extras folder lacks. The others are interlinked with shared.js.
- **A better shape**: Add an optional 'dev: true' field and a 'link' name to extra.json (the slot already gates by 'needs' and 'load'); then notes, takes, perfrun and bench become extras with no hand-written FILES entry. flight could be extras/flight/ (the key is already reserved as 'flight' in README's forbidden list, which says the owner planned that). Leave sfx, occlusion, bodies, ik, output in the shell.
- **Risk**: Developer menu paths; only a dev headset shows a missing link.

### modules-8: Unlinked, load-order-sensitive pairs: ik before bodies, ships' sounds before code, link after load

- **The reader**: low, coupling, effort S, confidence medium.
- **The checker**: partly, severity low. linked() runs only after load (06:166-172) and silently skips if HOST.notesLink/shellLink is not yet set; the bodyScript order uses typeof makeIK (shared/07:481). Mechanism confirmed; no evidence of an actual race.
- **Evidence**: shared/07-station-icons.js:481 loads ik.js by testing typeof makeIK === 'function' (a global) then bodies.js; linked() runs only after a successful load; notes.js and takes.js need HOST.notesLink/shellLink set by shared.js (shared/18:1197) or silently skip the link; occlusion called after 'HOST.mods.xr()'.
- **Why it matters**: Order is kept by call sequence and a global's typeof, not by a declared dependency; a module loaded before shared.js's link exists gets no link and does not complain (m.link only if HOST.notesLink).
- **A better shape**: A 'needs' list in the module table (see modules-3) and a link retried when the link object appears (link(HOST.x) called by whichever of the two comes second).
- **Risk**: Rare race on first boot; a slow headset could show it.

### modules-9: HOST.audio.fx() returns a raw AudioContext; every caller keeps its own checks around it

- **The reader**: low, coupling, effort M, confidence medium.
- **The checker**: unverified, severity low. Did not recount audio.fx() callers. Speculative redesign of a working seam; AGENTS.md keeps sound in the shell with fx() null-checks.
- **Evidence**: callers: tools/studio/engine 8, shared 6, sfx 2, takes 4, notes 2; takes.js:1121 repeats 'HOST.audio && HOST.audio.fx && HOST.audio.fx()' plus muted and voice checks; sfx.js:1066 wraps the same test again.
- **Why it matters**: The function takes no arguments, so changing it is cheap to code but dear to reach: 22 call sites each with their own muted test; a future argument (a channel, a bus) must be added at every site to mean anything.
- **A better shape**: Return a small object per use: HOST.audio.bus(kind) giving {ctx, out, muted()}; keep fx() as a thin alias for a release.
- **Risk**: Sound is unheard-until-tried on a device; wrong gain would show only with a headset.

### modules-10: Leftovers of ships and a comment that no longer matches a loader name

- **The reader**: low, legacy, effort S, confidence high.
- **The checker**: unverified, severity low. Comment leftovers not individually checked; the 06:131 header comment does name only occlusion and notes while FILES lists 7 (seen in 06:128-131, confirmed in part).
- **Evidence**: sfx.js:261 'spaceships' eleven went to extras/ships/sounds.js in v373'; flight.js:839 'HOST.extras.hold, v373'; shell.md 'How modular things are' still says the ship-line counts are out of date; the 06:131 comment says 'Each is in sw.js SHELL' and describes only occlusion and notes while FILES lists 7. flightLoad's header calls itself 'the VR goggles' game' yet extras/README forbids the key flight, which hints at an unfinished move.
- **Why it matters**: Small: history in comments lies the longer it stays; no dead code found in sfx.js or flight.js after v373.
- **A better shape**: Trim the three comments to the present tense when next touched; list the 7 names in the HOST.mods header.
- **Risk**: none

### modules-11: Modules have no test of their own; contract tests are the smoke blocks

- **The reader**: medium, testability, effort M, confidence medium.
- **The checker**: partly, severity low. No per-module test files for takes, notes, ik, sfx etc.: true. But not 'no test': tools/spec/contract.mjs checks module HOST members and peek roots, relay/test.mjs checks the cached files, and smoke blocks cover them. Pure-node tests for ik.js are a reasonable low-priority suggestion; ik.js uses globals (makeIK) so a node test needs a vm harness.
- **Evidence**: No per-module test files beside takes, notes, perfrun, bench, occlusion, bodies, ik, flight, output (the stories have src/test-*.mjs); ik.js and sfx.js are plain functions that could run in node. Testing is the smoke suite and a headset (AGENTS.md 'There is no unit-test suite').
- **Why it matters**: A change to ik.js or sfx.js is checked only by a full browser smoke block; a fault in a module costs a whole block run.
- **A better shape**: Start with the pure ones: ik.js (maths), sfx.js (the recipes into an OfflineAudioContext-free analysis), takes.js (the pose encoding), each with a node test under tools/spec/ like contract.mjs. Do not try bench.
- **Risk**: none to the app

## What the reader missed (the checker)

- (medium) **release.mjs keeps a third copy of the module table**. Evidence: tools/release.mjs:82 const MODS = { occlusion: 'occlusion.js', notes: ..., takes: 'takes.js' } duplicates FILES in tools/shell/index/06-packages-and-loading.js:142, and MODSTAMP regex at release.mjs:82-83 and :135 must find the exact 'const MODS_FP = {...};' text in index.html; a name added to one but not the other gives an unstamped (unchecked) module with no error beyond a console warning. Better: Have release.mjs read the FILES object out of the index part, or one modules.json read by both.
- (low) **SHELL also caches ~300 KB of on-demand non-dev files, the reader's 479 KB argument is only part of it**. Evidence: sw.js:15 lists output.js (114019), bodies.js (75883), flight.js (61751), ik.js (55477) in SHELL: 307130 bytes more, used only in a room, a studio or a goggles game.
- (low) **Contract test coverage of module peeks exists but only against four stories**. Evidence: tools/spec/scan.mjs:294 peekFiles and contract.mjs CHECKS 'peek' (line 72): roots and members checked in four stories (STORIES), not the 32; the reader's finding should be scoped to that gap.

## The reader's figures the checker corrected

- modules-4: 'no test names them' is wrong: tools/spec/contract.mjs (check 'peek', host.json) and scan.mjs peekFiles cover bench.js, perfrun.js, notes.js, takes.js, shared.js and index.html, in four stories.
- modules-2: the unfingerprinted loaders' files (flight, ik, bodies, output) are in sw.js SHELL and served from the page's VERSION cache, so the version-skew risk is smaller than stated.
- HOST.mods header at 06:128-131 names occlusion and notes only; reader said so correctly, but the MODS table also lives in tools/release.mjs:82, not only in 06 (two places, not one 'written twice in one function').

## Change cost

- **Remove takes.js from the app entirely**: fair. takes.js; FILES and MODS_FP in 06:144/164 (release.mjs stamps it); linked() branch 06:169; sw.js SHELL; relay APP_FILES; 09-cards:326 HOST.mods.load('takes') condition and the card UI; shared.js HOST.shellLink users (the takes' link, then the .link surface); docs shell.md; the smoke blocks and bench plans that use takes; the studio's prefab and takes records and the 3 peeks. Rebuild shared.js/index.html (paste) and bump VERSION, release.mjs, whatsnew. Why: The loader guards every call (HOST.takes is unset until it loads), so the app runs; but the name is in 8 to 10 places across 4 built files, and recorded takes in rooms and the studio need a decision about data. Not one folder, unlike an extra.
- **Add a new module**: fair. As an extra: a folder plus scan.mjs, no VERSION (cheap). As a shell module: the file, FILES and MODS_FP, linked() if it needs a link, sw.js SHELL, relay APP_FILES, a trigger in the right shell part then node tools/paste.mjs, VERSION, release.mjs, whatsnew.json, docs. Why: Cheap as an extra, dear as a shell module because the name is listed in 5 to 6 places kept in step by a test (modules-3).
- **Change the arguments of HOST.audio.fx()**: dear. definition 03-host-and-sound.js:780 (fx), sfx.js:1066, takes.js (4 sites, :1037 and :1121 with muted checks), notes.js:170, shared.js 6 sites (shared/18...), tools/studio/engine 8 sites (e5_models, e6j_voice, e6zn_net, e7_explore, e6_items, e6q_screens); stories/studio.js rebuilt from them, shared.js and index.html rebuilt, VERSION; ships.js has 0 callers. Why: 22 sites in three packs with no signature check; it is currently argument-free so any argument must be threaded at every site, and each site has its own muted test. Only a device shows a sound fault.

## Rules that stand in for structure

- AGENTS.md: 'A new file the app needs goes into sw.js SHELL and into relay/server.mjs APP_FILES or APP_DIRS' (checked by node relay/test.mjs): the same list kept in two places.
- AGENTS.md: 'Keep the sound-effect lines (sfxCue, sfxHold, sfxAct, sfxLive) the same in every story and the studio': one helper copied into every story, kept in step by a rule.
- AGENTS.md: 'After editing one [module], run node tools/release.mjs' (MODS_FP is stamped): a derived list that a human must remember to refresh.
- MODS_FP comment in 06:164 and pack.mjs AWAY: 'these two lines are pack.mjs's word for word, which it checks': a copy kept by a comparing tool.

## What the decided choices cost here

- Pasted-part files (index.html, shared.js): every module name in shell parts is one more 'node tools/paste.mjs' plus a VERSION bump and a release; the module table (FILES, MODS_FP, SHELL, APP_FILES) is kept by a comparing test rather than one source: 4 lists for 7 names. A small manifest that tools generate (as extras/index.json already is) fits the no-build rule.
- No package.json and no unit tests mean module logic (ik, sfx, takes) is tested only through the browser smoke suite.

## Questions that depend on what the owner wants

- Should the developer tools (bench, perfrun, takes, notes: 479 KB) stop being in every visitor's cache and become a developer tier fetched on first use?
- Do you want modules to become extras (a folder, a manifest, a dev flag) or stay in the shell with one declared table?
- Should flight.js (the studio's goggles game) become extras/flight/ as the reserved key suggests?

