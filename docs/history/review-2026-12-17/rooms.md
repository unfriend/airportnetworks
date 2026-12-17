# The modularity and code review of 17 December 2026: shared.js from its parts (the shared-room client and the headset menu)

A print-out of the review's own output for this area, not hand-written (the ranked list and the owner's answers:
`docs/plan.md`, the review's row). Read only, at commit `fb3646e` on `dev`: one Sonnet reader, then one Sonnet checker
who tried to refute each finding against the code. Counts are as read that day and drift. A finding's severity is the
cost to the project if it is left (high, medium, low); its effort S is hours, M a day or two for one builder, L several
days, XL a project of its own. Where the checker corrects the reader, the checker's word stands.

## The area as read

shared.js is 18 parts, 16,789 lines, 1.3 MB, pasted into ONE IIFE (part 01 opens `(function () {`, part 18 closes it). Pasted parts are not modules: the cut points are section lines, so a part is a reading unit only. Top level of the closure: 1,458 declarations (grep of `^  (const|let|function|class)`). Concerns by part (lines): room core 01-07 = 6,050 (01 head/session/FORMAT/state objects C, ML, HOLD, SUBO, CAM, PC, OUT, MEM; 02 relay+joining; 03 device hub, local+peer-to-peer rooms (LocalSocket, PeerSocket, host logic); 04 nearby rooms and stations; 05 presenter and room tools; 06 moving, story hooks, overlay; 07 station icons); headset menu 08-09 = 1,795 (08 holds drawPanel, 755 lines); 10 notes test list and asking = 1,045; 11 getting around and trackers = 968; 12 subtitles, pointing, frames = 993; 13-14 room frame, areas, anchors, where this headset is = 1,818 (the HOST.room part); 15 room set-up guide = 741; 16 camera mode and preview camera = 1,204; 17 phone AR and the page dialog = 952; 18 talk and live sound = 1,216 and the two HOST objects. So the room itself (relay, keys, stations, presence, effects) is about 6,000 to 7,000 lines (40%); the other 60% is things that live here because they need the room's state or its socket: menu, subtitles, anchors, guide, camera, phone AR, talk, trackers. Public surface: HOST.collab (part 18, ~line 791, a long object of getters and one-line forwards with comments inside) and HOST.room (part 15, ~668). Everything inside shares one state object C (2,184 uses of C.x, 140 distinct fields) plus ~80 small state objects declared in part 01 (ML, HOLD, SUBO, CAM, PC, PCP, OUT, MEM, BN, AUTH, HOME, FRESH, R ...). Room keys are strings: 'st.<id>.play|x|view|place|ui|arr' (six k* factories but 42 inline 'st.' + id concatenations), 'rf.', 'rs.', 'rp.', 'rm', 'trk', 'allp', 'pres', 'storiesoff', 'q.reload|frame|check|ask', 'e.<station>', 'x.<extra>', dispatched by one if/else chain on m.k in part 06 (~line 2700). The relay validates keys separately (relay/server.mjs 415-417: KEY, STATION, DELETABLE regexes).

## Measurements

- parts / lines / bytes: 18 parts, 16,789 lines, 1,299,824 bytes, one IIFE (wc -lc tools/shell/shared/*)
- top-level declarations in the one closure: 1458 (grep -cE '^  (const|let|var|function|async function|class) ' over concatenated parts)
- shared state object C: uses and distinct fields: 2184 uses, 140 fields (grep -o '\bC\.[a-zA-Z]*' | sort -u)
- catch blocks / empty or comment-only: 283 / 156 (grep -c catch; grep for catch {} with optional comment)
- TODO/FIXME/HACK: 0 (grep per part)
- longest functions (lines): drawPanel 755 (08), talkLine 443 (18), renderDialog 234 (17), mirror 207 (03), align 146, bindDialog 145, whole 142, guidePage 135 (awk over top-level function starts)
- longest line: 1,525 characters; 14 lines over 400 (awk length)
- history comments (vNNN) and networks-NN mentions in code comments: 153 and 57 (grep)
- MIGRATE: `const MIGRATE = {}` (part 01, line 122) called by migrate() and part 03 line 25; empty since FORMAT began (grep MIGRATE)
- inline 'st.' key concatenations vs factories: 42 inline vs 6 k* factories (kPlay used 13x, kView 1x, kPlace 5x) (grep)
- fmtN(FORMAT) version comparisons: 18 (grep -c fmtN)
- names of studio / reads of the current story: 'studio' literal 4 times, 112 case-insensitive 'studio' mentions (mostly comments, 32 in part 06), HOST.curKey 34, .peek( 1 (03: studioBusy) (grep per part)
- menu pages switched by PNL.tab/PNL.page === literal: 35 comparisons: tabs story, settings, circles, debug; pages pass, notes, guide, same, news, checks, sound, off, places, pres, code, add (grep -oE)
- test hooks on window: 1 (window.__collabLog); testing goes through tools/collab.mjs 14,242 lines + relay/test.mjs (grep window.__)

## What is good here

- Story-facing surface is small and stable: one object with a handful of hooks (state, apply, view, setView, effect, hover, panel, place); the shell publishes, stories send only effects. The rules for echoes, ts and h are uniform.
- The headset menu has an extension seam for others: story/module-supplied pages (MP map, 'pg:' tabs, pagesSig in 09 line 2) and extras enter through HOST.extras.rows()/presIn/fxIn and the generic x.<key> key, so adding a game did not need a new case in the room code. This is the model for the rest.
- SETTINGS_DEFAULTS (part 05 ~line 3370) is one data list that drives 'everyone's settings back to the defaults': table, not branches.
- FORMAT and the version-compare helper fmtN are one constant and one function; the relay, local copy, peer id, nearby slot and hello all stamp the same FORMAT, and a mismatch has one explicit older/newer/other path.
- Concerns are lazily added through hook objects (TKH for talk, TRK for trackers) rather than reaching into each other's variables; talk is the cleanest example.
- Zero TODO/FIXME; the section comments say why (owner's words and version) and the file has a README and a paste --check/--where tooling, so it can be navigated.

## Findings

### rooms-1: One 16.8k-line closure with a single shared mutable state hub; the parts are reading cuts, not units

- **The reader**: high, boundary, effort XL, confidence high.
- **The checker**: confirmed, severity medium. Re-ran counts on the concatenated parts: 1458 top-level declarations, 2184 C. uses, 140 fields, one IIFE. All match. But the pasted-closure shape is a decided constraint and the proposed 'several IIFEs' is a change to that decision (16 Dec), so it is an owner question, not a plain finding. Severity high overstates it: no fault is traced to C. Real, but a steady tax.
- **Evidence**: part 01 `(function () {` ... part 18 closes it; 1,458 top-level declarations; `C.` used 2,184 times with 140 distinct fields (C holds relay, ws, keys, stations, members, hook, follow, boot, benchSkip, joinHow ...); ~80 further module-level state objects (ML, HOLD, SUBO, CAM, PC, PCP, OUT, MEM, BN, AUTH, HOME, FRESH, R) declared in part 01 and used from every later part.
- **Why it matters**: Any part can read or write any other part's state, so nothing can be moved, tested or understood alone: camera mode (16) and phone AR (17) set fields on C that the menu (08) and the hello (02) read. 'Which part owns C.x' is not answerable without grep. Every change to the room has the whole 1.3 MB as blast radius, and the paste split (18 parts) hides this by looking modular.
- **A better shape**: Keep the paste/no-bundler rule but split into several IIFEs (several pasted files, same build) that talk through a small internal bus: (1) room core (keys, relay/local/peer sockets, stations, presence, effects; owns C), (2) frame/anchors (HOST.room, 13-15), (3) menu (08-09 plus pages registered by their owners), (4) camera/output/phone AR (16-17), (5) talk (18, already via TKH). Each exposes a frozen object of what the others may call; C stays private to the core, with getters for the rest (HOST.collab already has most of them). Do it by following the existing hook objects, one concern at a time, talk and camera first.
- **Risk**: Closure variables are renamed to member reads; a missed one throws only on a path a test does not walk (headset-only branches: anchors, camera, pointing). Needs collab.mjs rounds plus a worn-headset pass for 13-15.

### rooms-2: Room keys are string literals and an if/else chain; the relay checks them again by regex

- **The reader**: high, coupling, effort M, confidence high.
- **The checker**: partly, severity medium. Dispatch chain exists (cat lines 2697-2711: x., q.reload/frame/check/ask, e.). 'st.'+ concatenation: grep -c gives 42 lines, but 3 are the factory definitions (163,164,4055), so about 39 inline sites; kView used once, kPlay 17x (reader said 13). Weak part: relay/server.mjs 415-417 holds no key table. KEY is a generic shape regex, STATION and DELETABLE are two prefix patterns; the relay never enumerates q.*, rm, trk, pres, so there is no second copy of the names to keep in step. The 'six places' change cost is overstated; a shared table would help the client chain and docs more than the relay. Inline 'st.' use is real, cheap fix (S).
- **Evidence**: part 06 ~line 2700: `else if (m.k === 'q.reload') ... 'q.frame' ... 'q.check' ... 'q.ask' ... m.k.startsWith('e.') ... startsWith('x.')`; 'st.' + id appears 42 times inline although kPlay/kX/kView/kPlace/kUi/kArr factories exist (kView used once); other keys as literals: val('rm') x13, 'trk', 'allp', 'pres', 'storiesoff', 'storylock', 'hush', 'look'. relay/server.mjs 415-417: `KEY`, `STATION = /^st\.([\w-]{1,32})/`, `DELETABLE = /^(st|pose)\./` define the same names a second time.
- **Why it matters**: A new key must be added in the writer, the reader chain, the local-room save, the peer host's rules, the relay's regex lists and the docs table; one missed place shows up as a write the relay silently refuses or a key a peer host keeps but the relay drops. FORMAT is the only thing that ties the two sides together, and it is bumped by hand.
- **A better shape**: One key table (name, pattern, who may write, deletable, ephemeral, persisted) as a small data file under tools/shell/shared/ that is pasted into shared.js and also read by relay/server.mjs through a tiny generator (as built files already are, with --check); the dispatch becomes a lookup from table entry to handler. Replace the 42 inline 'st.' concatenations by the six factories. No runtime change, build-time sharing only.
- **Risk**: The relay is a separate process: regenerate and bump FORMAT only if shapes change. A mis-copied pattern is caught by relay/test.mjs and collab.mjs rounds; no headset needed.

### rooms-3: Half of the file is not the room: menu, camera, phone AR, subtitles, anchors, guide, talk live here for convenience

- **The reader**: high, boundary, effort L, confidence high.
- **The checker**: partly, severity medium. Part sizes are right (08+09 1795, 12 993, 13+14 1818, 15 741, 16 1204, 17 952, 18 1216, 10 1045, 11 968). The 'only frame/anchors need room keys' claim is unproven: the menu, subtitles, camera and talk read C.members, C.keys and the socket, and talk uses effects, so they do need room state. A split would need exactly the bus rooms-1 asks for. Loading camera, phone AR and talk on demand through HOST.mods is plausible but unmeasured (no byte or first-use cost given). Same decided-constraint caveat as rooms-1.
- **Evidence**: part sizes: 08-09 menu 1,795 lines; 12 subtitles/pointing 993; 13-14 frame/anchors 1,818; 15 guide 741; 16 camera 1,204; 17 phone AR + page dialog 952; 18 talk 1,216; 10 notes test list 1,045; 11 getting around/trackers 968. Surface owners: HOST.collab (18 ~791) lists these under one object; HOST.room (15 ~668).
- **Why it matters**: Of these, only the frame/anchors (HOST.room), station circles and the per-station presence truly need room keys. The menu, subtitles, camera, phone AR, notes test list, trackers and talk need only a small interface to the room (members, a send, the current station). Putting them here means the menu's drawPanel (755 lines in 08) can reach C directly, and a menu or camera change rebuilds and re-validates the room client, and the room's FORMAT/skew rules apply to them.
- **A better shape**: Make three groups in tools/shell/: room (01-07, 10 asking), headset frame (13-15, HOST.room), and 'face' modules (08-09 menu, 12, 16, 17, 18, 11) each pasted separately or loaded on demand through HOST.mods (it already loads occlusion.js, notes.js, bench.js on demand; the camera, output page and phone AR are used only on those pages). Camera mode, phone AR and talk are the best first moves since they already use hook objects.
- **Risk**: On-demand loading changes first-use latency of the menu/camera in a headset; load order and 'before the module has loaded' paths show only on a worn headset.

### rooms-4: Giant single-purpose functions mix drawing, state and input

- **The reader**: medium, cleanliness, effort L, confidence high.
- **The checker**: partly, severity medium. drawPanel is 753 lines (cat 6796-7548) but lives in part 09 (headset-menu-pages), not part 08 as stated; it is the menu's page switch. PNL.tab/page === literal comparisons: 51 occurrences, not 35 (grep -o). talkLine 443 lines in part 18 was not rechecked line by line but its start matches. The data-driven page table proposal is sound, and the existing MP/pg: seam is the model.
- **Evidence**: drawPanel 755 lines (part 08, ~line 6796 of the paste), talkLine 443 (18, ~16339), renderDialog 234 (17), mirror 207 (03, ~1385), align 146, bindDialog 145, whole 142, guidePage 135. 35 `PNL.tab/PNL.page === '...'` comparisons across drawPanel and its friends.
- **Why it matters**: drawPanel renders every menu tab and page in one function, so adding a page means editing a 755-line switch (and the HTML twin of the dialog in renderDialog, kept in step by hand: AGENTS.md 'every pane exists twice'). talkLine at 443 lines mixes voice detection, playback and state; mirror mixes grip, scaling and publishing.
- **A better shape**: Make menu pages data: { key, tab, title, visible(), draw(S,x,y,w), onPress } registered in a table, which the existing MP/'pg:' mechanism already is for outside pages; move the built-in pages into that table one by one. Split talkLine and mirror by phase (decide, apply, publish).
- **Risk**: The menu draws onto canvas textures in a headset; spacing and hit-boxes change only visibly on a headset, and the menu's frame-time budget (no whole-card uploads) must be re-measured.

### rooms-5: Compatibility and legacy machinery outweighs what it protects

- **The reader**: medium, legacy, effort S, confidence high.
- **The checker**: partly, severity low. MIGRATE is empty (01:122) with a comment saying why: every bump so far only added keys. But 'dead by construction' is wrong: migrate() is called at 1157 when a room is read as older (keys are still loaded and kept as 'older') and at 1316 for a local copy whose f differs. It is an intentional empty seam, reachable, not dead code. Deleting it leaves no place for the first value-changing bump. fmtN occurs 12 times (not 18); svStep 5. OLD_NAMES (149, used at 187) is a live name-migration check, not obviously removable. The comment-history count (153 vNNN, 57 networks-) was not rechecked; the point about stale ship comments is plausible. Better: keep migrate, add a line that a test pins it, trim comments.
- **Evidence**: `const MIGRATE = {}` (01:122) and migrate() looping over it in 01:124-126 and 03:25; 5 svStep/skew sites and 18 fmtN comparisons; `OLD_NAMES` list of 24 names kept in 01:149; 153 `(vNNN` and 57 `networks-NN` tags in code comments, e.g. 06:131-141 comments stacked with FORMAT networks-27, -33, -35, -36, -61; 01:35-38 networks-80 comment on the ships key move.
- **Why it matters**: The room refuses another FORMAT (older/newer paths in 02:582-632, 04:212, 03:177), so migrate() can never run and is empty: dead by construction. Comments carry change history that lives in docs/history.md and git, and several no longer describe the code (the ships were replaced by extras/x.<key> in networks-80, comments still say ships in 36-38). They make the part files longer and harder to scan.
- **A better shape**: Delete MIGRATE/migrate and the `f` handling that has no consumer; delete OLD_NAMES if no saved copy still names one; reduce comments to the rule and a docs pointer. Keep the older/newer/other state machine, it is the part that works.
- **Risk**: Low: removed code is not on any live path. Only the local-room load of a copy written in an old format (03:25) must still be treated as foreign; one collab round covers it.

### rooms-6: 156 empty catch blocks of 283 hide failures in a client that is debugged only through its own log

- **The reader**: medium, cleanliness, effort M, confidence medium.
- **The checker**: partly, severity medium. 283 catch confirmed. The 156 empty or comment-only figure is plausible but my strict regex found only 2 with a truly empty body, so most of the 156 carry a comment; the reader's own point that commented ones are deliberate guards cuts the finding. The extras hook catch (cat 2697) swallows an exception from HOST.extras.fxIn with no log, which is a real gap at hook boundaries. A guard(label, fn) helper with rate-limited logging for hook, extras and story boundaries is reasonable. Many places already log '... failed' (21 sites).
- **Evidence**: grep over the parts: 283 `catch`, 156 with an empty or comment-only body, e.g. 01:126 `catch (e) { /* that step's own slip: the keys as they were */ }`, 06 `try { HOST.extras.presIn(...) } catch (e) { /* a bad one */ }`; the code elsewhere has a good `log('... failed', { e })` path (06 effect hook).
- **Why it matters**: A story, extra or hook that throws inside the room's message loop is swallowed with no trace in __collabLog, so a worn-headset fault is only reconstructed by the owner's automatic log, if at all. The commented ones are deliberate guards; the bare ones are not distinguishable from forgotten ones.
- **A better shape**: One helper `guard(label, fn)` that runs, catches and log()s the label and message once per label; use it for hook, extras and story boundaries (the places listed in lens 2), leave true no-op catches (storage, JSON parse) as they are with a one-word comment.
- **Risk**: Logs gain lines; a rate limit per label is needed so a throw every frame does not fill __collabLog's 1000 entries. No behaviour change.

### rooms-7: Station and key model keeps the studio and stories as named special cases inside the room

- **The reader**: medium, coupling, effort S, confidence high.
- **The checker**: confirmed, severity low. studioBusy at cat 1957 (part 03) is the only .peek( and evaluates 'UP.busy || CV.busy ...' inside the studio's closure, guarded by typeof, so a rename silently makes it false. HOST.curKey is read 37 times (not 34). 'studio' literal in 4 lines. A busy() hook on the studio's collab object is a clean fix (S). No rule against it.
- **Evidence**: HOST.curKey read 34 times; 03:666 `studioBusy = () => HOST.curKey === 'studio' && HOST.cur.peek('!!((typeof UP !== "undefined" && UP.busy) || (typeof CV ...')` is the only .peek( in the area, a string evaluated inside the studio's closure; 'studio' literal 4 times, 112 mentions of studio in code and comments (32 in part 06).
- **Why it matters**: The room client knows an internal variable name (UP.busy, CV...) of the studio's code; renaming either silently turns the busy check off (typeof guards hide the failure), which is what lets a room reload or kick interrupt an upload. A guarantee the studio owns is kept by a string.
- **A better shape**: The studio exposes a collab hook `busy()` (the same collab object every story has) and the room calls `C.hook.busy && C.hook.busy()`; same for the other story-name checks (`L.story === HOST.curKey` is fine, it is identity, not a name of an engine internal).
- **Risk**: None in a headset; the room reload path during an upload must be re-tested once in a browser.

### rooms-8: Effects are ephemeral and typed in the story, but the room cannot say what types exist

- **The reader**: low, coupling, effort S, confidence medium.
- **The checker**: partly, severity low. The effect branch is where described, and unknown types dropped with only the 'effect in' log line. Folding shell effect kinds into one table is a small tidy-up. The claim that a story effect needs no shared.js change is right and is the good part. Low value; keep as low.
- **Evidence**: 06 ~2711-2726: effect in -> `C.hook.effect(v.type, v.data, m.by)` for the station's own story only; menu effects intercepted by `v.type === MSH.type` before it; x.<key> separate branch for extras; talk 'TKH', trackers 'TRK.type', 'q.*' separate branches. fx('e.' + L.id, {type, data}).
- **Why it matters**: Adding an effect to a story costs nothing here (cheap), but there is no registry, so a type the other side does not know is dropped without a log (only `if (!v.q) log('effect in'...)` records it) and the three shell-owned kinds (menu, talk, tracker) are each their own branch in the same chain.
- **A better shape**: Fold the shell-owned effect kinds into the key table of rooms-2 (kind: 'shell-effect', handler) so the dispatch is one place; stories keep sending free-form types.
- **Risk**: None visible; dispatch order matters (MSH check before story hook), keep it in the table.

### rooms-9: Testability: no unit can be exercised alone; only the whole client in a browser tests it

- **The reader**: medium, testability, effort M, confidence medium.
- **The checker**: partly, severity medium. window.__collabLog is the only window hook (grep). collab.mjs 14,242 lines, not rechecked. Pure helpers (fmtN, key factories, migrate, svStep) exist inline. A node vm test over a pasted pure part is feasible and cheap, but 'no unit test' is true of the whole repo by decision (AGENTS.md Testing). Proposal is fine, sized M; small payoff.
- **Evidence**: 1 window hook (`__collabLog`); no exports of the IIFE; tools/collab.mjs is 14,242 lines and drives the whole page; relay/test.mjs tests the server only. Pure parts exist inside: fmtN/version compare, key factories, freeCode, roomNameClean, SETTINGS_DEFAULTS, the older/newer decision (02:582-607), svStep.
- **Why it matters**: A change to the version logic, key naming or the host's rules needs a browser run of collab.mjs rounds; failures take minutes and are noisy (AGENTS.md says red results there are not chased). Pure logic written inline cannot be pinned by a one-second node test.
- **A better shape**: Move the pure decisions (version order, key table, station id rules, svStep, reconcile) into a pasted-in part with no DOM and no C, expose it also via `if (typeof module !== 'undefined')`-free means such as a tools/shell/shared/pure.js file loaded by node with `vm`, and add a node test for it. Pairs with rooms-2.
- **Risk**: None at run time; the pure part must not read C.

### rooms-10: HOST.collab is a 200-line object literal of one-line forwards and getters, mixing public and internal calls

- **The reader**: low, boundary, effort M, confidence medium.
- **The checker**: partly, severity low. HOST.collab starts at cat 16357 and ends 16760: about 403 lines, not 200. Grouping into story/shell/bench/debug is reasonable, but a rename of flat names across 30+ stories is dear for the gain; documenting the story-facing list is the cheap part.
- **Evidence**: 18 ~791-1000: getters (id, code, joined, status, joinHow ... ) next to `bench: { out, skipped, join, keep, forget, held, is, codes }`, `relayFind`, `relaySaw`, `setRelay`, `setPeer`, `booting`, and the story-facing `ray`, `press`, `effect`, `val`, `publish`; comments inside the literal run 3-8 lines each.
- **Why it matters**: A story, the studio, the bench and index.html all call different subsets; which names a story is allowed to use is stated only in docs/agents/shared-rooms.md. A story author cannot see the contract; removing an unused member needs a grep across 30+ story files and the shell.
- **A better shape**: Group it as HOST.collab.story (hooks stories call), .shell (what index.html and modules call), .bench, .debug; keep the old flat names as getters for one release if needed, then drop them. Document the three lists in one table in shared-rooms.md, generated from the code.
- **Risk**: A forgotten flat name throws in a story that is not in smoke; collab.mjs plus a grep of packages/*/src for 'HOST.collab.' finds them.

## What the reader missed (the checker)

- (low) **The extras hook swallows exceptions silently in the same dispatch chain**. Evidence: cat line 2697: try { HOST.extras.fxIn(m.k.slice(2), m.v, m.by); } catch (e) { /* a bad one */ } with no log, while the story effect path next to it logs; shows the guard gap of rooms-6 at the one boundary extras cross. Better: log the extra's key and message once per key at that catch.
- (medium) **Constraint cost of rooms-1/3 is an owner decision, not an engineering one**. Evidence: The proposals need several pasted outputs (sw.js SHELL, relay APP_FILES, load order) against the 16 December paste decision; the reader asks this in owner_questions but ranks the findings high without saying they wait on it. Better: state rooms-1 and rooms-3 as one option conditional on the answer, and put cheap steps (inline st. keys, studio busy hook, guard helper) first.

## The reader's figures the checker corrected

- drawPanel is in part 09 (cat lines 6796-7548, 753 lines), not part 08.
- PNL.tab/page === literal comparisons: 51, not 35.
- fmtN occurs 12 times, not 18 (svStep 5).
- HOST.collab object is about 403 lines (cat 16357-16760), not 200.
- HOST.curKey is read 37 times, not 34.
- kPlay is used 17 times, not 13; inline 'st.' concatenations are about 39 (42 grep lines include 3 factory definitions).
- relay/server.mjs 415-417 holds generic KEY, STATION and DELETABLE patterns only; it has no list of q.*, rm, trk, pres, so it does not duplicate the client's key names.
- migrate()/MIGRATE is not dead by construction: called at 1157 for an older room's keys and at 1316 for an older local copy; it is an empty, reachable seam by design.

## Change cost

- **add a new room key**: dear. 01 (a k* factory or literal), 06 dispatch chain (~2700) and its writer, 03 local-room save (key list/`f` field) and the peer host's rules, 04/05 if a circle or presenter reads it, relay/server.mjs regexes KEY/STATION/DELETABLE (415-417), FORMAT bump in 01:34 (and peer id, nearby slot follow automatically), docs/agents/shared-rooms.md table, collab.mjs round; then node tools/paste.mjs, release.mjs, VERSION in sw.js. Why: Six or more places that are kept in step by hand and by FORMAT; a miss between client and relay is silent (the relay drops or refuses it). One key table (rooms-2) would make it two places.
- **add a page to the headset menu**: fair. 08-09: PNL page literal, drawPanel (755-line switch), pageRow, hit-test, the HTML twin renderDialog in 17 (and maybe bindDialog), pagesSig; for a page supplied by a module the MP/'pg:' registration alone, with no edit to shared.js. Why: Cheap through the MP seam (a story or module registers a page); dear for a built-in page, which means editing drawPanel and the page twin; no data-driven table for built-ins.
- **add a new ephemeral effect**: cheap. inside a story: story calls HOST.collab.effect(type, data) and handles it in its collab.effect hook; no shared.js change, no FORMAT bump, no relay change. A shell-owned effect needs a new branch in the 06 dispatch chain and a handler. Why: The story-side path is one call and one hook (the effect key e.<station> is generic); only the quiet flag and shell-owned effects touch shared.js. Unknown types are dropped without error.

## Rules that stand in for structure

- AGENTS.md: 'Keep the shared hooks identical in every story and the studio' and 'sfx lines the same in every story' exist because the hook code is copied per story rather than coming from one source.
- AGENTS.md: 'Every pane exists twice, HTML (render*) and canvas (draw*): keep both in step', which in this file is drawPanel (08) kept equal to renderDialog (17) by hand.
- AGENTS.md: 'Bump FORMAT when the room's keys ... change shape' and 'Keep both audio engines', rules that only exist because key shapes are defined separately in client, relay and docs rather than from one table.

## What the decided choices cost here

- Pasting parts byte for byte into ONE shared.js closure means the 18 'parts' give file navigation but no isolation: 1,458 top-level names and one state object C (2,184 uses) cross all of them, so a split in modules is impossible without several output files. Allowing several pasted outputs (several small IIFEs, each pasted from its own part folder, all still plain JS with no run-time bundler) would keep the decision and give real boundaries; the cost is one more entry in sw.js SHELL, relay APP_FILES and the load order check.
- The 'built files committed and --check' rule doubles every change of a part: a one-line edit to shared.js produces a 1.3 MB diff of the built file, which makes review and merge conflicts on shared.js heavy; the relay and SHELL lists also have to be kept in step by hand.

## Questions that depend on what the owner wants

- Is a split of shared.js into several pasted files (room core, frame/anchors, menu, camera/phone AR, talk) acceptable if each is still plain JS pasted by node tools/paste.mjs? That decides whether rooms-1 and rooms-3 are L or XL.
- Do old-format rooms ever have to be carried across (a copy saved under networks-N)? If not, MIGRATE and the f-field handling can go (rooms-5).
- Should the relay's key rules come from the same generated table as the client (rooms-2), making the relay a build-time consumer of a shared file?

