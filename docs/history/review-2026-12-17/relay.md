# The modularity and code review of 17 December 2026: the relay, the shared rooms' server

A print-out of the review's own output for this area, not hand-written (the ranked list and the owner's answers:
`docs/plan.md`, the review's row). Read only, at commit `fb3646e` on `dev`: one Sonnet reader, then one Sonnet checker
who tried to refute each finding against the code. Counts are as read that day and drift. A finding's severity is the
cost to the project if it is left (high, medium, low); its effort S is hours, M a day or two for one builder, L several
days, XL a project of its own. Where the checker corrects the reader, the checker's word stands.

## The area as read

relay/server.mjs (4,599 lines, 180 top-level functions) is the whole relay: options and startup guards (28-410), WebSocket framing (427), rooms and members (573), the bench's crowd (704), --keep persistence (964), a PeerJS introduction server (1110), HTTP with rate limits, password and origin checks (1223-1417; api() at 1381 is an if-chain of ~22 routes), OSC/live sound/Talk (1437-1795), logs, --watch, --build, scenes, uploads, prefabs, video conversion, R2 (2036-3260), notes/nets/run logs (3269-3500), headset bench and groups (3507-3900), then the http(s) server and process handlers (4496-4599). Helper files: bench.mjs 785, notes.mjs 466, trackers.mjs 245, s3fake.mjs 240, scenes.mjs 238, osc.mjs 205, r2.mjs 345, overlay.mjs 165, crowd.mjs 147, nets.mjs 145, load.mjs 142; they hold constants, parsers, stores and factories, not the route handlers. Tests: test.mjs 6,417 lines (one script with flags), test-r2.mjs 167. Client side of the protocol: tools/shell/shared/01-head-and-session.js and 02-relay-and-joining.js (PROTO, FORMAT, close codes).

## Measurements

- server.mjs lines: 4599
- top-level functions: 180 (grep -nE '^(async )?function')
- top-level const/let: 224
- OPT keys: 47
- empty catch blocks: 16 in server.mjs (+3 notes, +1 bench); 16 .catch(() => {}); 29 comment-only catches
- TODO/FIXME/HACK: 0
- longest functions: benchApi 280 lines, benchGroups 113, corkFlush region 105, request 104, SCENES iife 102
- routes in api() chain: ~22 plus 8 sub-APIs
- test.mjs: 6417 lines, 1550 ok() calls

## What is good here

- Hand-rolled WebSocket (RFC 6455) and PeerJS server with no packages: small and testable on the wire.
- Limits are named at the top (MAX_MSG, MAX_VALUE, MAX_ROOM, MAX_KEYS, FX_RATE) and per helper (nets.mjs, notes.mjs, bench.mjs export MAX_*); body limits and reqLimit() timeouts exist for every request.
- Helper modules with a factory (makeTrackers, makeOsc, makeOverlay) and store pairs (folderStore/r2Store) are the pattern to extend to the other families.
- Generic KEY regex and size limits: a new room key needs no server change.
- Real end-to-end test (6,417 lines, 1,550 checks) that spawns the actual server, including raw sockets for malformed frames; test checks that SHELL files are served.

## Findings

### relay-1: server.mjs is eight servers in one file sharing top-level state

- **The reader**: high, boundary, effort L, confidence high.
- **The checker**: confirmed, severity medium. Counts verified: server.mjs 4599 lines, 180 top-level functions, 224 top-level const/let. Handlers benchApi (3912), benchGroups (3713), logsApi (3433), notesApi (3278), netsApi (3354) are in server.mjs while bench.mjs, notes.mjs and nets.mjs hold constants, parsers and stores (imports at lines 44-53). The split pattern (makeTrackers, makeOsc, makeOverlay) already exists, so the better shape breaks no rule. Rated high by the reader; I rate it medium because it is a reading and clash tax, not a source of faults, and the relay is a leaf with a wire test. The reader's claim of 'eight servers' sharing state is partly rhetorical: much of the state is in module-level consts.
- **Evidence**: relay/server.mjs 4,599 lines, 180 top-level functions, ~224 top-level const/let, 47 OPT flags read from anywhere. Sections by '// ----' banners: WebSocket framing (427), rooms (573), crowd (704), --keep (964), PeerJS (1110), HTTP/limits/token/origin (1223-1417), OSC/sound/Talk (1437-1795), scenes/uploads/video/R2 (2288-3260), notes/nets/logs (3269-3500), bench (3507-3900).
- **Why it matters**: A change to one family (e.g. bench) is read among 4,000 lines of unrelated ones; every section sees every global (rooms, TOKEN, OPT, LIM, KEEP, SAVE). Helpers already exist (bench.mjs, notes.mjs, nets.mjs, scenes.mjs) but hold only constants/parsers/stores; the handlers (benchApi 280 lines, benchGroups 113, logsApi 84, notesApi 75, netsApi 61) stay in server.mjs.
- **A better shape**: Move each family's handler into its helper as makeXApi(ctx) where ctx = { OPT, json, plain, authOk, rooms, log } passed explicitly (the pattern makeTrackers/makeOverlay/makeOsc already use). Order: bench, scenes+uploads+video, notes/nets/logs, then WebSocket framing as ws.mjs. Leaves server.mjs as options, rooms, limits and the router (~1,500 lines).
- **Risk**: Relay behaviour is covered by relay/test.mjs (6,417 lines), but the moves touch shared closure state; test.mjs --video/--notes subsets must run. No headset needed.

### relay-2: Protocol constants and close codes defined twice, kept in step by hand

- **The reader**: medium, coupling, effort M, confidence medium.
- **The checker**: partly, severity low. PROTO = 1 is in both server.mjs:56 and client 01-head-and-session.js:29. FORMAT is client-only (line 34) and the server only parses 'networks-<n>' (comment at 597). Test constants MAX_VALUE/MAX_ROOM in test.mjs:21 are copies ('as in server.mjs'). I did not open the close-code sites. PROTO is a constant that has not changed; a shared proto.mjs would need the paste step and a VERSION bump for little gain. A --check that greps the numbers would be enough.
- **Evidence**: PROTO = 1 at server.mjs:56 and tools/shell/shared/01-head-and-session.js:29; FORMAT = 'networks-80' only in the client (01-head-and-session.js:34) while the server parses it by regex ('networks-<n>', fmtN); close codes 4000/4004/4005/4006/4009/4029 used as bare numbers in both (client: 02-relay-and-joining.js, server 9 sites with 1011/4001/4004/4006); MAX_VALUE/MAX_ROOM copied into relay/test.mjs:21 ('as in server.mjs').
- **Why it matters**: A new close code or a changed limit has to be edited on both sides and in the test; nothing compares them. FORMAT bumps are policed by an AGENTS.md rule, not by code.
- **A better shape**: One tiny file relay/proto.mjs (PROTO, close-code names, limits) that is also readable by the client through the paste step (tools/shell/shared/ already pastes parts) and imported by server.mjs and test.mjs; or at least a --check in tools/ that greps the numbers from both.
- **Risk**: A FORMAT/limit mismatch shows only between a real relay and a real page; client edits mean a VERSION bump and a rebuild of shared.js and index.html.

### relay-3: Routing is a hand-written if-chain per family, with each family repeating method, id, body and limit handling

- **The reader**: medium, cleanliness, effort M, confidence high.
- **The checker**: confirmed, severity medium. api() at 1381 is an if-chain and request() is at 4495. I did not recount the ~22 routes, and I did not open the 405 line at 1413 or the repeated guard blocks. A route table is plausible, but an error-word-compatible rewrite costs more than a medium tax suggests.
- **Evidence**: api() (1381-1416) is a chain of ~22 if/startsWith lines; benchApi 280 lines, notesApi 75, netsApi 61, logsApi 84 each repeat 'if (id) return no(404...); if (req.method !== X) return no(405, ..., {Allow})' (benchApi hello branch, line ~3949); the final 405 line (1413) re-lists the routes by hand; request() (4496) wraps each branch in its own try/catch.
- **Why it matters**: A new endpoint means adding the route line, the 405 list entry and copying the guard block; forgetting the 405 list gives a 404 instead of a 405. No place lists all endpoints (README has to).
- **A better shape**: A small route table: [method, pattern, handler, {auth, maxBody}] with one dispatcher that answers 404/405/CORS/auth/body-limit once; each family exports its table. The 405 list falls out of it, and the table can be printed by a doc tool.
- **Risk**: Behaviour must stay byte-compatible (error words, Allow headers); relay/test.mjs checks many. No headset needed.

### relay-4: Three file lists a new served file must enter; only one is checked

- **The reader**: medium, coupling, effort S, confidence high.
- **The checker**: partly, severity low. APP_FILES (1911), APP_DIRS/APP_DEEP (1930) and appFile (1931) exist. test.mjs mentions SHELL 4 times, so SHELL files are checked. tools/release.mjs has no APP_FILES reference, so there is no generator. The rule in AGENTS.md does cover it, and a miss shows on a relay-served copy only. The proposed fix (a JSON file generated by release.mjs) is reasonable but low value.
- **Evidence**: APP_FILES (server.mjs:1911, ~45 names), APP_DIRS/APP_DEEP (1930), sw.js SHELL; test.mjs ~3953-3967 reads SHELL (regex over sw.js source) and requests each; logbook/headsets/architecture pages and three-r128 sit in APP_FILES by hand with comments saying 'not in sw.js'.
- **Why it matters**: A file added to the app but not to APP_FILES 404s on a relay-served copy only; the test catches it only if the file is in SHELL. AGENTS.md carries this as a rule ('goes into sw.js SHELL and into relay/server.mjs APP_FILES') instead of one source.
- **A better shape**: Move APP_FILES/APP_DIRS to a data file (relay/app-files.json) next to the SHELL generator, written or checked by tools/release.mjs; relay/test.mjs also checks that every top-level non-dot file git tracks is either listed or in an explicit ignore list.
- **Risk**: Low; a miss shows as a 404 on the test or deployed relay, not in a headset.

### relay-5: Empty catches and swallowed errors are numerous

- **The reader**: medium, cleanliness, effort S, confidence high.
- **The checker**: confirmed, severity medium. Re-ran the reader's regex: 16 empty catches and 16 '.catch(() => {})' in server.mjs. My own narrower regex gave 0 empty catches, so the count depends on the pattern. process.on appears 2 times (unhandledRejection at 4585 and the signal loop at 4587), with no uncaughtException handler. The comment-only catch count (29) I did not recheck. Many are right as best-effort socket close; I would rate it low to medium.
- **Evidence**: grep -oE 'catch[^{]*\{ *\}' counts 16 in server.mjs, 3 in notes.mjs, 1 in bench.mjs; 16 more '.catch(() => {})' in server.mjs; 29 catch blocks holding only a comment; 148 'catch' lines in all. Only process-level handler is unhandledRejection (4585): no uncaughtException handler.
- **Why it matters**: A failed disk write, R2 call or stream close leaves no trace; the only visible sign is a later wrong state. Some are right (best-effort socket close, ENOENT on delete), but they are not told apart, so a real fault hides among them.
- **A better shape**: A helper quiet(why) that logs once per reason at debug level, or a comment in each saying what is expected; add an uncaughtException handler that logs and exits so the container restarts cleanly.
- **Risk**: Low; logging more must stay clear of request data (see relay-7).

### relay-6: Global mutable state shared by every section, with few seams to test it

- **The reader**: medium, testability, effort L, confidence medium.
- **The checker**: unverified, severity medium. I did not open test.mjs beyond lines 15-25 and a few greps. The 6,417-line size and the 'as in server.mjs' copies at line 21 are confirmed. The claim that rooms could be pulled out as a pure module was not checked against the closure state. The 1,550 ok() count was not rerun.
- **Evidence**: rooms (Map, 573), stored, benchGone, LOGGED, CORKED, KEEP, DIRECT, plus 224 top-level consts; test.mjs (6,417 lines, 1,550 ok() calls) spawns the real server for every case (start(args, env)) and checks over sockets; test-r2.mjs and s3fake.mjs are the only unit-level pieces. Helper modules (crowd.mjs, nets.mjs, osc.mjs, trackers.mjs) have no tests of their own beyond test.mjs.
- **Why it matters**: Room logic (set(), takeOver, welcome, rate limits) cannot be run without a process and a socket; each case costs a server start, so the file grew by appending steps (one script with flags --video/--notes/--nets) rather than separate cases. Test constants are copies ('as in server.mjs').
- **A better shape**: Pull rooms into relay/rooms.mjs as a pure state object (makeRooms({limits, now}) returning set/join/leave/welcome with no sockets), then unit-test it with plain asserts; keep test.mjs for the wire. Split test.mjs into relay/test/<family>.mjs run by a small runner.
- **Risk**: Needs care with ordering of broadcasts; no headset.

### relay-7: Password handling is centred on scrub() but log calls rely on discipline

- **The reader**: medium, coupling, effort S, confidence medium.
- **The checker**: partly, severity low. scrub( appears 3 times in server.mjs, not 4. log at 422 is a plain say() wrapper, with no scrub. The risk is real in principle, but the reader's claim that ~100 log calls take request data is unchecked, and the leak scenario needs a ?token= client. Making log scrub its strings is a cheap hardening.
- **Evidence**: scrub() at server.mjs:1318 strips ?token=/key= and the /peerjs/<id> segment; used at 4499 (fail) and 4585 and 2857; the token is read by givenToken(req,url) (query, header, bearer) and one authOk; log('...') call sites that take request data must call scrub by hand (grep: scrub used in 4 places while log() is called ~100+ times).
- **Why it matters**: The rule 'never in a log line' depends on each caller remembering. A new log of req.url without scrub leaks the token for ?token= clients (the app puts it in a header, but older tools do not).
- **A better shape**: Make log() itself run strings through scrub (one place), and let givenToken drop the query form behind a flag so URL tokens are explicit and rare.
- **Risk**: Low; only a log-format change.

### relay-8: Legacy and version-note comments in code (v136, v137, v373, owner quotes)

- **The reader**: low, legacy, effort S, confidence medium.
- **The checker**: confirmed, severity low. The 'Origin: null' / 'only an older studio' text is at 4466-4479, and the v136 comment is at 597. The version-history comment at 1905-1910 was not opened.
- **Evidence**: APP_FILES comment (1905-1910) is a paragraph of version history (v137, v151, v213, v373); room-version comment (597) explains v136 behaviour; 'since v136' guards and 'older studio' (R2 CORS: 'only an older studio needs that') in the code paths.
- **Why it matters**: Rationale lives in the code as history; the reader must filter it to find the rule, and it cannot be told which parts are still live.
- **A better shape**: Keep one line of why in the code and move the version story to docs/history.md; delete the Origin: null path once no older studio exists.
- **Risk**: Low.

### relay-9: Options parsed into a loose OPT bag with startup checks spread over 150 lines

- **The reader**: low, cleanliness, effort M, confidence medium.
- **The checker**: unverified, severity low. The 47 OPT keys and the guards at 236-354 were not recounted.
- **Evidence**: 47 distinct OPT keys (OPT.x or OPT['x-y']); the 'needs a password' guards at lines 236-354 are one console.log + process.exit each (10+), interleaved with option-dependent consts.
- **Why it matters**: Adding a flag means finding where its guard goes; guards are repeated by shape (public/bench/OSC/scenes need a token).
- **A better shape**: A declarative table of flags (name, type, default, needs: ['token' when public]) in relay/options.mjs, with one checker that produces the messages.
- **Risk**: Low.

## What the reader missed (the checker)

- (low) **Tests spawn the real server and copy limits; helpers and the HTTP wire have no unit tests**. Evidence: relay/test.mjs:21 hard-codes MAX_VALUE/MAX_ROOM 'as in server.mjs'. relay/ holds only test.mjs and test-r2.mjs as tests, so crowd.mjs, nets.mjs, osc.mjs and trackers.mjs are covered only through the whole server. Better: Export the limits from a small module that both server.mjs and test.mjs import.

## The reader's figures the checker corrected

- scrub( is used 3 times in server.mjs, not 4.
- PROTO in the client is at tools/shell/shared/01-head-and-session.js:29 (FORMAT at 34); the reader's line numbers for them are right.
- relay-1 severity: high is too strong, medium fits.
- Empty-catch count: 16 and 16 match the reader's regex only; a plain 'catch {}' regex gives 0, so say which pattern was used.

## Change cost

- **add an HTTP endpoint**: fair. relay/server.mjs api() chain (line ~1381) plus a MAX_* and handler in the same file; a helper module only if it is a store; README.md; test.mjs; the client call Why: One chain line and a handler, but it lands in a 4,599-line file with 224 top-level consts, so a name clash or an order slip is easy; an endpoint with its own family (bench, notes) copies a 60-280 line hand-rolled method/id/body/limit chain.
- **add a room key the server validates**: cheap. server.mjs set() (~872) and KEY/MAX_* constants (~409-415); client side only if it sends it; test.mjs; docs Why: Keys are validated generically by the KEY regex and size limits, so a new key name needs no server change; special validation means one branch in set(). Limits are mirrored by hand in test.mjs line 21.
- **add a new app file to the served set**: fair. APP_FILES in server.mjs (1911) + sw.js SHELL + (if a folder) APP_DIRS/APP_DEEP + tools/release.mjs fingerprints + the built-file list in docs Why: Three hand lists (APP_FILES, APP_DIRS, SHELL) with a test (test.mjs ~3953 reads sw.js SHELL and requests each) that catches a miss only for SHELL files; non-SHELL pages (logbook, headsets, architecture) are in APP_FILES by hand with no check against the files on disk.

## Rules that stand in for structure

- AGENTS.md: a new app file goes into sw.js SHELL and relay/server.mjs APP_FILES or APP_DIRS (three lists, one test).
- AGENTS.md: bump FORMAT in shared.js when room keys change shape (a hand rule; the server only parses it).

## What the decided choices cost here

- No build step for the relay, plus single-file ESM with no package: the relay has grown to one 4,599-line server.mjs because splitting means more files in Dockerfile/APP_FILES-style lists; but Node ESM imports already work (eight helper modules exist), so the constraint does not force the single file.

## Questions that depend on what the owner wants

- Does the owner want the relay split before the next big feature, or left as one file (the single file is easy to deploy but costs every reader 4,599 lines)?
- Is the relay expected to grow more endpoint families (bench, notes, nets style)? If yes, the route table is worth doing first.

