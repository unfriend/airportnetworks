# The modularity and code review of 17 December 2026: the shell page (index.html from its parts, the service worker, the Stories screen)

A print-out of the review's own output for this area, not hand-written (the ranked list and the owner's answers:
`docs/plan.md`, the review's row). Read only, at commit `fb3646e` on `dev`: one Sonnet reader, then one Sonnet checker
who tried to refute each finding against the code. Counts are as read that day and drift. A finding's severity is the
cost to the project if it is left (high, medium, low); its effort S is hours, M a day or two for one builder, L several
days, XL a project of its own. Where the checker corrects the reader, the checker's word stands.

## The area as read

The shell is ten parts pasted into index.html (572 KB: 57 KB CSS, 29 KB body, then 03 to 08 about 390 KB of script, 09 and 10 about 98 KB of script inside html parts). Parts 03 to 08 are one script: a `const HOST = {...}` literal (03, about 90 lines: list, shell, makeRenderer) followed by about 25 modules, each `HOST.<name> = (function () { ... })();`. The cuts fall on module boundaries (mostly), not mid-function, so the parts are real if arbitrarily grouped. Modules and sizes in lines: xr 749 (04) plus two `Object.assign(HOST.xr, ...)` extensions of 317 and 232 (05); audio 663 (03); live 541 (08); extras 265, inputsGuard 196, loading 151, packages 98, menu 97, mods 68 (06); anchor 226 (05); focus 219, dev 196, handheld 101, hist 48 (07); then story loading (`fingerprint`, `load`, `loadSrc`, `loadLate`, 05 lines 872-989), `start/run/swap/go/teardown/link/slides/panels/repeat/soundCheck` (06 lines 970-1521). Part 09 and 10: `HOST.cards`, `HOST.arrange` plus the copy-editor drawer (about 880 lines, 62 KB, page only), `HOST.bare`, `boot()`, the install and `HOST.offline`. Outside the parts: sw.js (338 lines, one coherent worker: install/take-all, PKG cache, a fetch handler with 8 routes), home.js (1208 lines, built from tools/home: `home.src.js` 44 KB plus the engine's e5_xr/e6_panels parts pasted with stand-ins for XR, GL, XR_HERE), stories/list.js (23 lines, `STORY_LIST` empty, `STORY_EXTRA` one entry), three-compat.js (478 lines, 38 KB, loaded by every page). Surface: `HOST` has 101 distinct `HOST.<name>` names in the parts; tools/spec/host.json lists 52 members stories and the engine use and 81 more used by tools; 25 shell names are in neither. There are no top-level globals but `HOST` and `HOST_REC`, no inline handlers, no `window.x =` assignments, 0 TODO/FIXME. Cross-module calls go through `HOST.<module>` (for example `HOST.xr` is named 17 times in part 03, 29 in 06, 18 in 10), which is the right seam; nothing is shared through closure variables across parts.

## Measurements

- distinct HOST.<name> in the ten parts: 101 (74 direct assignments plus the literal) (cat tools/shell/index/*.js *.html | grep -o '\bHOST\.[A-Za-z_]*' | sort -u | wc -l)
- names in tools/spec/host.json: 52 story-facing members, 81 tool members, 25 of the 101 in neither (node over host.json against the grep above)
- empty catch blocks (comment-only or empty) in the parts: 148 of 277 catches; 47 are `/* storage blocked */` (grep -o 'catch *(\w*) *{ *\(/\*[^*]*\*/\)\? *}' over parts)
- distinct localStorage/sessionStorage keys in the parts: 41 keys, 87 lines touching storage, no registry (grep -o "Storage.(get|set|remove)Item('key'")
- .peek( string sites in the parts: 11 (04: 3, 06: 3, 07: 2, 08: 3), one of them a code string at 06:1164 (grep -c 'peek(' per part)
- guard sites `HOST.x &&` or `if (HOST.x)` in the parts / in shared.js: 227 / 270; HOST.collab named 67 times in the shell, 57 behind a guard (grep -o over parts and tools/shell/shared)
- comment bytes in the script parts: 141 KB of 389 KB (36 %); 1327 comment lines; 183 version tags; 31 owner quotations (awk on lines starting with //)
- page-only editor and developer code in every visitor's page: copy editor and arrangement 62 KB, developer mode 17 KB, live-update headset panel about 10 KB; CSS for the editor about 6 KB; together about 95 KB of 572 KB (wc -c on sed line ranges of 09, 10, 07, 08)
- copies of the fingerprint function (0xdeadbeef): 12: index part 05, sw.js, release.mjs, live.mjs, scan.mjs, check.mjs, relay/server.mjs, bench/test.mjs, smoke x2, relay/test x3 (grep -n 0xdeadbeef)
- files that name the shell's module files (occlusion.js as the probe): 7 lists in product and build code: sw.js SHELL, relay APP_FILES and SHELL_FILES, release.mjs (MODS and a read list), live.mjs, spec/scan.mjs, arch.mjs, plus HOST.mods FILES in the page (grep -l occlusion.js)
- three.min.js vs three-r187.min.js: identical, 749437 bytes each (cksum 3561946060); three-r128.min.js 603 KB; three-compat.js 38 KB (cksum)
- longest modules (lines): xr 749, audio 663, live 541, then 317, 265, 232, 226, 219, 196, 196; longest plain functions makeRenderer 67, narration 72, aqWindow 60 (node script on column-matched braces over parts 03-08)
- loaders that each fetch, fingerprint-check and inject a script: 4: HOST.mods.load, HOST.extras (06:288-295), HOST.loadSrc/loadLate (05:899, 971), plus HOST.packages reading its index (grep fetch( in 05 and 06)

## What is good here

- Module boundaries are real: every HOST.<module> is one IIFE with a return object, and calls between modules go through HOST, never through closure variables; no window globals, no inline handlers, no TODO.
- HOST.mods is a good small pattern: a table of files, fingerprints stamped by release.mjs, a refusal when the file is of another release, a retry limit, and it runs the file under HOST.quietly. Extending it is the model for the other loaders.
- three-compat.js is the best-shaped unit: one file that runs on a page, in a Node vm or through require, sets one object (THREE.COMPAT) with a listed repairs array and a test (tools/three/test-compat.mjs). The pure logic of the shell should follow it.
- sw.js is coherent: one cache per concern (VERSION shell, PKG packages and extras, NARR cleared), content-addressed ?v= addresses so a cached file is answered at once, a clear route table, and comments that say why.
- tools/home builds home.js from named engine parts with explicit stand-ins in one function, so nothing leaks, and has a --check mode.
- The module-on-demand idea already moved the notebook, perf run, bench, takes, occlusion and the ships out of the page (modules shipped but not run unless they match MODS_FP).
- tools/spec/host.json plus contract.mjs is a written, checked list of the names; the idea is right, only its direction (it records what the page shows) is weak.
- The part cut at IIFE boundaries and the byte-for-byte paste with --check and --where means a reader can find a line's part in one command.

## Findings

### shell-1: HOST.xr is a settings grab-bag of about 1300 lines split over two parts with Object.assign

- **The reader**: high, boundary, effort L, confidence high.
- **The checker**: confirmed, severity medium. 04:29 HOST.xr IIFE (to 777), 05:46 and 05:395 Object.assign extensions confirmed; 749+317+232 = 1298 lines. Real, but there is no evidence it causes faults; closure-shared state makes the split costly (risk is real). Medium, not high.
- **Evidence**: 04:29-777 `HOST.xr = (function(){` holds: session feature ladders (AR/VR/X), subtitle/label/cards look and narration voice, refresh rate (HZ), field-of-view and scale (FV/SC), the whole auto-quality controller (AQ, aqFrame, aqWindow 60 lines, 25 aq* functions), and its return object. 05:46 and 05:395 `Object.assign(HOST.xr, (function(){...})())` add sticks (317 lines) and sharp text (232 lines). 95 refs to HOST.xr from every other part and 77 tool forms in host.json.
- **Why it matters**: Unrelated reasons to change share one closure and one name. Auto quality and the session ladder never read each other but sit in one scope with 40 top-level lets; the part names (04 'session and quality', 05 'sticks, sharp text and anchors') hide that the object is assembled across files. 05's extension needs 04 loaded first and guards read it back (`if (HOST.xr.setWalk)` in shared.js:291 and 6 more).
- **A better shape**: One file per concern, each registering onto HOST.xr by name (session, look, hz, quality, sticks, sharp) in a fixed order list; each exports only what the others use. Keep the single HOST.xr surface for stories so nothing outside changes. The settings in 04:125-160 become a settings registry (see shell-2).
- **Risk**: Closure-shared lets (X, AQ, HZ, own, ovr) would have to be passed or moved to a small shared state object; a slip changes frame pacing or the layer settings, which only a worn headset shows.

### shell-2: No settings registry: a headset setting is a string spread over about eight places

- **The reader**: high, coupling, effort L, confidence high.
- **The checker**: unverified, severity medium. Did not open shared/05 SETTINGS_DEFAULTS or count the keys. The empty catch count is 145 of 277 by my regex (reader 148), so close. The shape (setting spread over getter, menu rows, reset, docs) is plausible; severity high not shown.
- **Evidence**: 41 distinct storage keys, 87 storage lines in the parts, 148 empty catches (47 `/* storage blocked */`). Example key list in shared/05-presenter-and-room-tools.js:283-296 SETTINGS_DEFAULTS: `'xrLabels2 xrCards xrFree xrSubs sfxOn narrationOn xrNarration xrNarrRoom'` with its reset function and the comment 'the docs say the same'. xrSubs appears in index 04, shared 01/09/16/17, shell.md.
- **Why it matters**: Adding one setting means: the HOST.xr (or module) getter and setter with its own try/catch and localStorage key, the room-or-device resolution, the headset menu rows in shared/09 (and a second in 16/17 for camera and phone AR), the reset list, the docs sentence, and the AGENTS rule that settings stay out of state(). Nothing fails if one is forgotten; only a test or the docs catch it.
- **A better shape**: A small `HOST.settings.def({key, store, default, scope:'device'|'room', reset})` table read by the menu builders, the reset list and the Debug tab, with one `store.get/set` that owns the try/catch. Existing getters stay as thin wrappers so stories see no change.
- **Risk**: Moderate: menu rows are drawn on canvas in a headset and hover/press code is per row; a wrong default or scope only shows on a worn headset, and rooms carry some of these (look, subs) so FORMAT must not move.

### shell-3: The shell reads story internals by evaluated string, including a pasted code snippet

- **The reader**: medium, coupling, effort M, confidence high.
- **The checker**: confirmed, severity medium. 11 peek( sites confirmed (04:3, 06:3, 07:2, 08:3). 06:1164 writes XR.stories/XR.inStory through the string and calls xrHomeOK, which is defined in tools/engine/e5_xr.js:834-837, so the string depends on an engine name. All in try/catch. Valid.
- **Evidence**: 11 `.peek(` sites in the parts: `peek('CH')`, `peek('T_END')`, `peek('GL.camera')`, `peek('XR.stories')`, `peek('XR.inStory')`, `peek('CH.map(c => narrT(c.b))')` (08:129), and 06:1164 `cur.peek('{ const k = typeof xrHomeOK !== \'function\' || xrHomeOK(); XR.stories = k; XR.inStory = !k ...')` which also writes story state. 04:374 wraps peek in a try that returns null.
- **Why it matters**: The shell depends on names (CH, T_END, GL, XR, narrT, xrHomeOK) that exist only because every story is built from the same engine; nothing declares them. A rename in tools/engine compiles fine and fails in a headset (the 06:1164 branch decides the Stories button there). Counts beside the shell: bench.js about 25, notes about 10, perfrun 8, takes 3.
- **A better shape**: Add a small read-only `info()` hook to the story object (`{chapters, end, camera, stories, inStory, chapterEnds}`) built in the engine's story-std part, next to `caption` and `peek`; the shell reads fields, not expressions; the one writing snippet becomes a named hook `homeOK()`. Keep `peek` for the bench only.
- **Risk**: Hooks must be in every story build (rebuild all, VERSION bump); a missed field degrades quietly (all reads are in try/catch returning null), so frame pacing and the Stories-button logic in a headset are the places it would show.

### shell-4: HOST is 100 names in one bag with a contract that records rather than prescribes

- **The reader**: medium, boundary, effort M, confidence high.
- **The checker**: partly, severity low. 102 distinct HOST.<name> by my grep (reader 101, off by one, trivial). I did not re-derive the host.json counts. A grouped, prescriptive list is reasonable but already half there via the contract test; low to medium.
- **Evidence**: 101 distinct HOST.<name> in the parts; host.json: members 52 (used by stories/engine), toolMembers 81, 25 shell names in neither (addr, chrome, count, hist, inXR, loadLate, loadSrc, lowpoly, next, notesLink, shellLink, rerun, swap, unknown...). `node tools/spec/contract.mjs --write` rewrites the list from the page. Stories can call HOST.bench, HOST.perf, HOST.live, HOST.dev.
- **Why it matters**: There are three audiences (stories, the shell's own modules and shared.js, tests and the bench) with one flat namespace and no declared grouping, so 'what may a story touch' is answered only by a generated file that follows the code. A rename or removal of an internal is as dear as of a public name, and tools/spec/scan.mjs keeps its own SHELL_FILES list.
- **A better shape**: Keep HOST flat for compatibility but write the three groups once (a `docs` table or a frozen `HOST.api = {stories:[...], shell:[...], tools:[...]}` in 03) and have the contract test fail when a story/engine file uses a name outside the stories group. No behaviour change.
- **Risk**: Low at run time; the danger is stories using a name outside the group (the check would list them first).

### shell-5: Page-only and developer code ships to every visitor (about 95 KB of 572 KB) and comments are 36 % of the script

- **The reader**: medium, build, effort M, confidence medium.
- **The checker**: unverified, severity medium. Part sizes and line ranges (09: 387 lines, 10: 936 lines) fit, but I did not recount the 95 KB or the 36 % comment share. The idea of putting the editor into HOST.mods is consistent with the existing pattern.
- **Evidence**: Copy editor and arrangement: 09:32-387 plus 10:1-516, 62 KB, opened only with `#<key>&edit` on a page. HOST.dev 07:417-626 17 KB. HOST.live's headset panel (08: panel, draw, xrRay, xrPress, xrTick) about 10 KB. Editor CSS lines `.ae-` 61 lines, 5.7 KB. Comments: 141 KB of 389 KB script bytes (awk on `^ *//`), 183 version tags like `(v228)`, 31 owner quotations; the same history is in docs/history.md.
- **Why it matters**: Every phone and headset parses and downloads the editor drawer and developer mode though almost none use them; the plan already wants the arrangement editor on demand in shared.js. History in comments adds a quarter of the bytes and makes each module slower to read (HOST.xr's first 28 lines are a paragraph).
- **A better shape**: Move the arrangement editor (HOST.arrange's editor half) and the dev Debug tab to modules loaded with HOST.mods (FILES, MODS_FP, SHELL, APP_FILES are the existing table) when `edit` or devMode is on; keep `HOST.arrange` API in the page. Cut comments to the why and leave dated stories in docs/history.md. The release byte-for-byte rule is untouched.
- **Risk**: A link `#<key>&edit` or developer mode used on first load must wait for the module; only a device with developer mode on a headset shows the delay.

### shell-6: The shell's file list is kept in step in seven or eight places by tests and stamps, and loader code is copied

- **The reader**: medium, copies, effort M, confidence high.
- **The checker**: confirmed, severity medium. occlusion.js is named in sw.js, relay/server.mjs, tools/release.mjs, tools/live.mjs, tools/spec/scan.mjs and tools/docs/arch.mjs (6 files, plus the page's FILES = 7 places, as the reader said). The fingerprint 0xdeadbeef is present once in each of sw.js, release.mjs, live.mjs, scan.mjs, relay/server.mjs and part 05 (six non-test copies confirmed).
- **Evidence**: occlusion.js is named in: sw.js SHELL (line 15), relay/server.mjs APP_FILES (1911) and SHELL_FILES (2058), tools/release.mjs (MODS line 82, read list line 86, comment line 12), tools/live.mjs:44, tools/spec/scan.mjs:269 SHELL_FILES, tools/docs/arch.mjs:186, and HOST.mods FILES (06:143). Also pack.mjs's AWAY, `esc` and `named` are copied 'word for word' into 06:146-153 and checked by pack.mjs. The fingerprint function is in 12 files (6 outside tests: 05:872, sw.js:53, release.mjs:47, live.mjs:33, scan.mjs:27, relay/server.mjs:2051).
- **Why it matters**: Adding a module is a seven-file edit and a failing `relay/test.mjs` is the only reminder; a copy that drifts (fingerprint, escape) gives a refusal in a headset ('of another release') that looks like a network fault. SW SHELL and APP_FILES also differ on purpose (three-r128, three-r187) so a human must tell which difference matters.
- **A better shape**: One `tools/app-files.json` (shell files, module names, the offline set) read by release.mjs, live.mjs, relay, scan.mjs and arch.mjs; release.mjs writes SHELL into sw.js and FILES/MODS_FP into the page as it already stamps MODS_FP. One `fingerprint.mjs` for node, and `HOST.fingerprint` stays the page's one.
- **Risk**: Only build tooling; a mis-stamped SHELL breaks the offline install, which a service-worker test (update.mjs) and an installed device would show.

### shell-7: Four loaders each fetch, fingerprint-check and inject a script, and the package contract is a URL convention shared with sw.js by string

- **The reader**: medium, copies, effort M, confidence medium.
- **The checker**: unverified, severity medium. Did not open the four loaders. Part 05 holds fingerprint/load/loadSrc/loadLate at 872-968 as stated. The claim that a shared fetchVerified would work is plausible but the loaders differ in what they do after the fetch (compile path off main thread for mains), which the reader notes as the risk.
- **Evidence**: HOST.mods.load (06:178-196), HOST.extras (06:249-295: fetch, `HOST.fingerprint(txt) !== m.files[f]`, createElement('script')), HOST.loadSrc/loadLate (05:899, 971: `url + '&fresh=' + Date.now()`), HOST.packages (06:62 fetch index). sw.js knows the same conventions: `?v=<fp>` as the cache key (pkgAddr 28), `fresh` stripped (sw.js 300-310), a 4 s race, range requests, `main.js` special-cased (`f === 'main.js' ? m.fp : m.files[f]`), and extras reached by the same regex `/\/(packages|extras)\//`. HOST.offline and HOST.live add two more readers of the index.
- **Why it matters**: Change how a package is fetched (a new file type, integrity, a CDN) and you touch HOST.load, loadLate, pkgUrl, HOST.extras, sw.js (3 functions and the fetch branch), takeMains/takeAll, HOST.offline, scan.mjs and the relay; the contract between page and worker is query parameter names written in two languages.
- **A better shape**: One `fetchVerified(url, fp, {fresh})` in the page used by mods, extras and packages (returns text or a reason); a short table in sw.js of route -> strategy next to the regexes; `fresh` and `v` named once in a comment block both sides cite.
- **Risk**: Loading order and the headset's compile-on-script-element path (v219, off the main thread) must not change for story main.js; a regression shows as a slower start or a refused file, mostly visible on a headset.

### shell-8: Shell code that runs before shared.js is guarded at every use of HOST.collab and sibling modules

- **The reader**: medium, coupling, effort M, confidence medium.
- **The checker**: partly, severity low. The ordering fact is right: parts 03-08 run first and 09:3 loads shared.js. But HOST.collab appears 137 times in all the parts, not 67 (the 67 is likely parts 03-08 only, by another method), plus 34 this.collab. Guards are partly needed because of this order, but 03-08 callers mostly run after load, so the guards are cheap defensive code, not an unspoken order rule. Low.
- **Evidence**: The script of parts 03-08 runs before `<script src=shared.js>` (09:3) so HOST.collab/HOST.room do not exist yet: 67 mentions of HOST.collab in the shell, 57 behind `HOST.collab &&`, `c && c.`, or `try{}catch`; 227 `HOST.x &&` or `if (HOST.x)` guards in the parts and 270 in shared.js (the plan counts 47 skew guards in shared.js; most of these are order guards). Examples: 03 `if (this.collab && this.collab.log) this.collab.log(...)` repeated at 03:68, 04:20, 04:159 (`log`, `hzLog`, a third `tell`).
- **Why it matters**: The guard hides real faults: a misspelt HOST.collab.logg is silently ignored; three private `log` wrappers copy the same try/guard. Because every call is optional the order of load is not stated anywhere except script tags.
- **A better shape**: State load order once: shared.js can register itself as `HOST.collab` before the shell script uses it only if it is loaded first; otherwise give the shell one `HOST.collabLog(ev, o)` and one `HOST.when('collab', fn)` that queues until it exists, and delete the repeated guards. Only genuinely optional modules (occlusion, notes, bench, extras) keep guards.
- **Risk**: Early frames call into collab before it exists; a wrong queue order loses a room log line or a presence send (rooms are only exercised on several headsets or the collab test).

### shell-9: Part names do not match content: story loading sits in the sticks part, and part 06 is a 1521-line grab-bag

- **The reader**: low, naming, effort S, confidence high.
- **The checker**: confirmed, severity low. Part 05 (named sticks, sharp text and anchors) holds story loading (fingerprint at 872, HOST.load at 889, loadSrc 930, loadLate 968). Part 06 is 1521 lines under the name packages-and-loading. Pure rename or move, safe.
- **Evidence**: 05-sticks-sharp-text-and-anchors.js holds HOST.fingerprint, HOST.load, loadSrc, loadLate at 872-989 (story loading). 06-packages-and-loading.js (115 KB) holds packages, flightLoad, mods, extras, pkgUrl, lowpoly, loading card, inputsGuard (196 lines), perf, teardown, stories, start, run, next, swap, rerun, place, go, link, menu, urlLater, addr, setUrl, chrome, count, soundCheck, repeat, slides, panels. 07 holds focus, handheld, hist, dev, ended, openPicker. 03's name omits makeRenderer and the HOST literal.
- **Why it matters**: A reader following README.md ('ten parts') guesses wrong: 'where is HOST.start?' is in a part called packages-and-loading, 'where is loadSrc?' in one called anchors. Order is also load order for the Object.assign extensions, so a move changes behaviour unless noticed.
- **A better shape**: One part per module: 03 host and start, 04 sound, 05 xr-session, 06 xr-settings, 07 sticks, 08 sharp, 09 anchor, 10 loading, 11 packages, 12 mods and extras, 13 menu, 14 focus, 15 dev, 16 live, 17 arrange, 18 boot. paste.mjs already allows up to 99 parts and a 04a style. A pure move: the pasted bytes do not change.
- **Risk**: None at run time if the order is kept (index.html bytes stay identical, so no release); a mistake is caught by `paste.mjs --check`.

### shell-10: r128 and old-release leftovers still ship; three.min.js and three-r187.min.js are the same 749 KB

- **The reader**: low, legacy, effort M, confidence medium.
- **The checker**: confirmed, severity low. three.min.js and three-r187.min.js have identical cksum 3561946060, 749437 bytes. 02-body.html has 3 document.write lines for the chooser (195, 197, 206). stories/list.js (23 lines) says STORY_LIST is empty and kept for older shells. All waiting on plan row TJ.
- **Evidence**: 02-body.html:176-214 the three.js chooser (THREE_ASKED, THREE_FELL, document.write of three-r128 and `<!--` tricks, about 35 lines) on every page; three-compat.js 38 KB loaded by all pages (49 lines mention r128; its r128 half only runs on the developer path); 03:37 `const r128 = !(THREE.COMPAT && THREE.COMPAT.rev >= 150)`; 05:27 and 05:387 and 06:713 comments and code for r128's reference-space and baseLayer shims. `cksum three.min.js three-r187.min.js` both 3561946060, 749437 bytes, both in relay APP_FILES. stories/list.js: `STORY_LIST = []`, kept 'because older shells read it', still stamped, fingerprinted and re-read by HOST.live. 03:483-499 and sw.js:23 clear caches of the removed `networks-narration`.
- **Why it matters**: Each leftover is cheap alone, but the chooser's `document.write` dance and the double three file are the part of the head a new reader meets first, and `three-r187.min.js` exists only for shells from before the flip.
- **A better shape**: At plan step 11 delete the r128 branch, the chooser, three-r128.min.js and the r128 half of compat; make three.min.js the only name; replace stories/list.js's empty array by reading only STORY_EXTRA from packages' own index (or drop the file, keep the studio entry in HOST.meta). Until then the chooser belongs in its own small part.
- **Risk**: The sticks reference-space shim (05:27-) may be r187-needed; keep until a headset test shows otherwise; only a Quest shows walking with the shim off.

### shell-11: Pure logic inside the shell closures can only be tested through a headless browser

- **The reader**: medium, testability, effort M, confidence medium.
- **The checker**: unverified, severity medium. Not checked whether any node test reaches the ladders. Plausible, and three-compat.js is a fair model.
- **Evidence**: The ladders (`wanted`, `down`, `arStrike`), refresh rate pick (`hzPick`), auto-quality (`aqWindow` 60 lines, `aqFrame`, `ladder`), `HOST.fingerprint`, the arrangement's `geo()` (10:16) and `HOST.link`'s address parsing are all closed over page globals (localStorage, navigator, HOST.collab); they are exercised by smoke block 21 and the contract, both needing Chromium. tools/spec/test-contract.mjs tests only the scanner; tools/three/test-compat.mjs runs the compat in Node.
- **Why it matters**: The decision code that most often breaks in a headset (when to drop quality, when to ask for fewer features) has no fast test, so a change is a 7-minute browser run or a headset trial, and every setting change feeds smoke's 18 000-line file.
- **A better shape**: Follow three-compat.js: put each pure decision function in a file that works as a page script and under `require` or a Node vm (`quality-core.js`, `ladder-core.js`), pasted into the part like the engine parts, with a node test next to it. The closures keep state, the cores take inputs.
- **Risk**: None at run time if the cores are called unchanged; pasting must stay byte-identical (paste.mjs).

### shell-12: Two small headset UIs in the shell are written beside the engine's panel kit

- **The reader**: low, copies, effort M, confidence medium.
- **The checker**: partly, severity low. 08-live-updates.js does have its own xrTick (321), xrRay (361), xrPress (369), so a private ray loop exists. I did not compare it with home.js, and the size claim of about 200 lines is not checked. The reuse proposal, a menuPage, may not fit a prompt that must appear while a story is on show.
- **Evidence**: home.js (83 KB, 1208 lines) pastes e5_xr and e6_panels with stand-ins (`XR`, `GL`, `XR_HERE`, `panelFade` stub in tools/home/build.mjs) and adds `HOST.home.rays/press/tick`; 08-live-updates.js has its own `XQ, W, panel, rr, draw, hovered, xrTick, xrLoop, xrRay, xrPress` (about 200 lines) to draw the Reload prompt; HOST.loading has its own scene; shared.js has the menu; HOST.arrange has a bar.
- **Why it matters**: Each rebuilt ray, hover and press loop is another place where the rule 'no story reads A or X' and the rig rules must hold; the live prompt's ray/press code is a second copy of home's.
- **A better shape**: Let the live-update prompt be one more card page shown by HOST.menuPage (exists since v339) or HOST.home, and delete its private ray loop. Keep home.js as the model for a built shell UI.
- **Risk**: Only a headset shows ray, hover or pointer-over-text faults of the prompt; update prompts are rare so a bug lasts long.

## What the reader missed (the checker)

- (low) **The index.html chooser for three.js uses document.write, a pre-parse trick, and its fallback depends on three-r187.min.js being a byte copy kept only for old shells**. Evidence: 02-body.html:195-206 plus the comment at 01-head-and-style.html:12-13 saying r187 is kept 'for the shells from before the flip'. Already partly covered by shell-10, so only the offline fallback path is new: offline a developer-mode device that asked for r128 falls back silently. Better: Document the fallback in one place when step 11 lands, or delete with r128.
- (medium) **The engine's xrHomeOK and XR.stories/XR.inStory are part of the shell's contract but sit in the engine, with no entry in tools/spec/host.json style lists**. Evidence: 06:1164 string uses xrHomeOK; defined only at tools/engine/e5_xr.js:834-837; AGENTS.md rules say 'keep hooks identical in every story'. Only a rebuild of all stories keeps the string true. Better: A named hook on the story object (as shell-3 says), listed in the contract test.
- (low) **HOST.collab is used 137 times across the parts (not 67), which makes a settled load order worth writing down**. Evidence: grep -o 'HOST\.collab' over the concatenated parts gives 137, plus 34 'this.collab'. Better: Fix the number in the review; the proposal of a single collab log helper stays valid.

## The reader's figures the checker corrected

- HOST.collab count: 137 occurrences across all ten parts (plus 34 this.collab), not 67.
- Distinct HOST.<name> in the parts: 102 by my grep, not 101.
- Empty catch blocks: 145 of 277 by my regex, not 148 (close; regex-dependent).
- shell-1 severity high is too strong: 1298 lines is right, but no fault is tied to it.

## Change cost

- **Add a new headset setting**: dear. HOST.xr (or the right module in 04/05) getter, setter, storage key and try/catch; room-or-device resolution if a room can carry it; shared/09 headset menu rows (and 16/17 for camera mode and phone AR if shown there); SETTINGS_DEFAULTS in shared/05; the Debug tab line in 07 if developer; docs/agents/shell.md section and the AGENTS rule list; smoke block 21 and the contract names (`node tools/spec/contract.mjs --write`); rebuild shared.js and index.html with paste, bump VERSION, release.mjs, whatsnew.json. Why: Eight or nine places joined by a string key and by tests; no registry, so a forgotten reset or a forgotten room carve-out is found only by a test or a worn headset. Stories do not need to change, which keeps it from being worse.
- **Add a new shell module loaded on demand**: fair. The module file at the root; HOST.mods FILES (06:143) and MODS_FP (stamped by release.mjs MODS table line 82 and its read list line 86); sw.js SHELL; relay/server.mjs APP_FILES and SHELL_FILES; tools/live.mjs, tools/spec/scan.mjs SHELL_FILES, tools/docs/arch.mjs table; `linked()` special cases if it needs shellLink; a `HOST.<name>` guard at every caller; spec host.json; VERSION bump and a whole release. Why: The loader itself is a one-line table entry, which is good; the cost is seven lists that name the file, kept in step by relay/test.mjs and a release check rather than one manifest.
- **Change how a story package is fetched and cached**: dear. HOST.packages (06:14-111), HOST.load/loadSrc/loadLate (05:889-1000, two fetch forms and `&fresh=`), HOST.pkgUrl and lowpoly URLs (06:491-533), HOST.extras (06:226-490, its own copy of fetch plus fingerprint check), HOST.offline and its sw message (10:854-936), HOST.live (08: index re-read, swap rules), sw.js (pkgAddr, pkgKeep, pkgPrune, takeMains, takeAll and the fetch branch with the 4 s race, range and `fresh`), tools/packages/scan.mjs (fingerprint, index shape), relay/server.mjs (index, --watch, fingerprint copy), docs/agents/packages.md, relay and update tests. A change to sw.js or any shell file is a release (VERSION bump). Why: The page and worker agree by URL parameters and by the fingerprint of the text computed in six copies; four loaders implement similar fetch-verify-run steps; and any change reaches every device through the service worker, which a headset sees only after its cache turns over.

## Rules that stand in for structure

- AGENTS.md: 'When a change touches the headset code, apply it to every story' and 'Keep the shared hooks identical in every story and the studio': exist because the engine parts and the shell both carry copies of the headset code (home.js pastes e5/e6; live.js has its own ray loop).
- AGENTS.md: 'Keep both audio engines, the hum and the watchdog' and 'Never let the page and its story files come from different versions': guard structure that MODS_FP, HOST.load's fingerprints and four loaders implement instead of one.
- AGENTS.md: 'A new file the app needs goes into sw.js SHELL and into relay/server.mjs APP_FILES or APP_DIRS; node relay/test.mjs checks every file SHELL names': exists because the file list is kept in seven places.
- AGENTS.md: the headset settings 'are the shell's or the device's: never in a story's state()': a rule standing in for a settings registry with scope.
- AGENTS.md: 'Do not rename FPS_FAKE and OCCL_FAKE in tools/smoke.mjs: tools/perf.mjs reads them': a name shared by string between two tools.

## What the decided choices cost here

- Byte-for-byte pasted parts plus 'no build step at run time' mean comments, dev code and page-only editors ship unminified and unsplit unless made modules loaded by HOST.mods: 141 KB of 389 KB script is comment, and about 95 KB is page-only or developer code in every page. The constraint is kept by making them modules, not by minifying.
- Two copies of three.js: three-compat.js 38 KB on every page, the chooser in 02-body.html (about 35 lines), r128 branches in 03, 05 and 06, and three.min.js == three-r187.min.js (749 KB twice in APP_FILES). Until step 11 each shell release carries them.
- Pasting the parts means a script cut becomes load order: 05's Object.assign extension of HOST.xr must follow 04, and 06's `HOST.inputsGuard.claim` refers to HOST.extras defined above it; this is a hidden order rule in the file names.

## Questions that depend on what the owner wants

- Should the stories' contract with the shell be the written list of 52 names (a prescriptive HOST.api group) or stay a snapshot the tests record? shell-4 and shell-3 depend on this.
- Is the arrangement editor and developer mode in every page load meant (they appear on phones), or may they become modules loaded on demand? shell-5 depends on this.
- Would the owner accept a headset-settings registry that touches the menu code in shared.js (shell-2), given that the menu rows are drawn on canvas and checked only on a worn headset?
- When is plan row TJ step 11 (removing r128) due? shell-10 waits on it; until then the shim question for the sticks' reference-space proxy stays open.

