## Code quality today of the shell (its parts and units), the shell modules, the extras and the relay

Score 6 of 10. The shell is much cleaner than on 17 December. index.html's 28 parts are each one closure that registers a HOST.<module>, with only HOST_REC and legacyInfo left at top level. Settings, loaders, the relay's router and static serving are sound, and there is no eval, no var and no TODO. Three gaps remain. Silent catches hide story faults (22 sit around story hooks). Only 16% of shared.js is inside language-enforced units, and 58% is still the unnamed rest. The developer extras are named about 100 times in the shell and read story internals through 46 eval'd peeks. One new public-server issue: the password travels in WebSocket and SSE URLs.

**What is good**

- Index parts are real module closures. Each of the 28 parts sets one HOST.<module> from an IIFE (for example 04-sound.js:17 and :98, 14-starting-and-swapping-stories.js:79). Column-0 declarations outside HOST: only HOST_REC (03:90) and legacyInfo (14:124). HOST.xr is cut by concern into 05, 05a, 05b, 06 and 07, each with its own Object.assign closure.
- units.mjs is a serious, tool-checked seam. 'units.mjs --check' runs green in 178 ms. It refuses crossings (cases a to d) and stale tables, and test-units.mjs has fixtures for each case. Its counts were checked once by hand against TypeScript's checker (14,960 uses agree). Four units (talk, trackers, camera, phone AR) are now inner closures with frozen give tables.
- Relay router, limits and static serving are well made. http.mjs:100 makeRouter does open routes, then auth, then 405/404 once, and body max is per route (smallBody 413). server.mjs:406-411 caps messages at 1 MB, fx at 64 KB, a room at 4 MB and 5,000 keys, with rates. files.mjs:113-132 refuses dot segments and NUL, uses an allowlist and a realpath check. Password compares are constant-time with a 20-a-minute fail limit (934-961).
- Password kept out of the relay's own logs by construction. server.mjs:416-421: every log line goes through clean() and scrub() (966), covering strings, arrays, objects and error stacks. Uncaught exceptions and unhandled rejections are logged (1440-1444).
- Extras contract is strict and the game extra truly independent. scan.mjs:174-176 refuses unknown extra.json fields. Ships appear in the shell only in comments. Each extra hook call is wrapped in try with a one-time console line (extras/README.md hooks table; 11-modules:294 and :297).
- Settings in one table. 29 HOST.settings.def calls with 47 distinct store keys. Only 9 localStorage keys are still written directly in the shell parts. test-settings.mjs runs in the cheap checks.
- No dynamic code or legacy syntax in the shell. Across the index and shared parts, home, sw.js, sfx.js and occlusion.js: 0 eval, 0 new Function, 0 var, 0 TODO/FIXME/HACK. The only window-level message handler is the service worker's own (26-boot:293, sw.js:196).

**Numbers**

- shared.js lines in recorded units / wrapped units: 7,070 (42%) / 2,707 (16%) of 16,867
- shared.js top-level names and uses: 1,384 names, 14,960 uses; 7 let
- menu unit takes / alignment gives: 260 names at 1,391 sites / 99 names used at 728 sites
- index parts' cross-part HOST uses: 208 (part, other part's HOST name) pairs; part 26 reaches 17 parts, 22 reaches 11
- Empty or comment-only catches: index 108, shared 151, extras 121, relay 34, sw/sfx/occlusion/home 38 = 452 (+94 swallowing .catch)
- Silent catches around story hooks: 22
- Comment share of bytes: index parts 33.3%, shared parts 33.2%, extras 26.3%, relay 25.9%
- Version tags (v###) in comments and code: index 245, shared 442, extras 165, relay 83, modules 117 = 1,052
- Developer-extra names in shell sources: HOST.bench 46, HOST.notes 34, HOST.perfRun 16, HOST.takes 8
- peek (eval in story) call sites: shell 1, bench 25, notebook 10, perfrun 8, takes 3
- Longest functions (brace estimate): drawPanel 758, renderDialog 229, boot 209, bench edit 148, runJob 133
- Relay size: server.mjs 1,460 lines (112 KB); api/ 8 families 2,680 lines; scenes 1,053, bench 743
- Relay test: 6,854 lines, 692 KB, 1,565 ok() sites (+15 same())
- r128 twins cached on every device: 303,013 bytes (studio-convert.js + studio-edit.js); three-r128 603,445 and three-r187 749,437 served uncached
- var / TODO / eval in the shell: 0 / 0 / 0

Recounted differently by the checker: Developer-extra names in shell sources: Counts are lines. HOST.bench 46, perfRun 16 and takes 8 hold, but HOST.notes is 40 lines, not 34. Silent catches around story hooks: My regex found 18, not 22. The regex is narrow, so 22 is plausible.

**Rows of the 17 December review, checked in the code**

- 5 shell parts cut by module: yes. 28 parts, each one HOST.<module> per the README table; for example 09 holds only HOST.load*, 10 holds HOST.packages
- 6 small faults in waiting: yes. relay log scrubs in clean()/say (server.mjs:416-421); uncaught handlers at 1440-1444; extras' fx path logs via extraFailed (04:606); no peek left in shared
- 7 declared hook instead of strings: partly. shell has 1 peek left (legacyInfo, 14:124, older stories only); the extras still have 46 peeks into story internals
- 9 one table of settings: yes. 29 settings.def calls with 47 stores; 9 direct localStorage keys left; test-settings is in the cheap checks
- 10 one loader, developer tools as folders: partly. HOST.mods loads flight and bodies (11:120, shared 07:476); dev tools are folders and uncached at install, but the shell names them about 100 times
- 11 shared.js units with written surfaces: partly. units.mjs --check green; 4 of 6 units wrapped; 58% of lines are in no unit
- 14 relay by family: yes. server.mjs 1,460 lines, 8 families in relay/api/ through makeRouter (http.mjs:100); contexts are wide (up to 29 names)
- 16 session code by concern: yes. 05, 05a, 05b, 06 and 07 are each a separate Object.assign(HOST.xr, IIFE); no shared closure lets left
- 1 one list of app files: yes. sw.js:16-17 SHELL and relay/api/files.mjs:21-24 are stamped from tools/app-files.mjs

**Findings**

### A story's hook faults are swallowed silently (high, effort S) `quality-shell-relay-1`

New. 22 catches around story hook calls have empty bodies, among them state(), view(), place(), panels() and hover(). A story whose state() throws never syncs its room, and its author sees nothing. Extras get a console line; stories do not.

- Why it matters: A scientist with an AI agent learns of a broken hook only from a room that quietly does not follow. It is the most expensive kind of fault to find.
- Suggested: Add one storyFault(hook, e) in index part 14: a console.warn once per hook per story (the notebook already captures console.warn). Route the 22 sites through it, and have contract.mjs call every hook once per story.
- Kept today by: nothing (prose 'story not ready' comments)
- Where: `tools/shell/shared/04-nearby-rooms-and-stations.js:697` (C.hook.state() in try, catch /* story not ready */); `tools/shell/shared/06-moving-hooks-and-overlay.js:907` (hook.panel/place throw swallowed); `tools/shell/shared/08-headset-menu.js:151` (HOST.cur.panels() throw swallowed); `tools/shell/index/14-starting-and-swapping-stories.js:240` (state()/view() on rerun swallowed)
- First check: **confirmed**. All four cited sites are empty catches with 'not ready' comments. My rough regex found 18 silent catches around story hooks, the reviewer 22, so the count is of the right size. Severity high is arguable but the claim holds.

### Most of shared.js is still the unnamed rest (medium, effort M) `quality-shell-relay-2`

Sharpens row 11. Of 16,867 lines, 7,070 (42%) are in recorded units and 2,707 (16%) in wrapped ones. The rest, about 9,800 lines (parts 01-07, 10, 12, the head of 11, the rest of 17: the room core), has no recorded surface. The menu takes 260 names at 1,391 sites.

- Why it matters: The check proves no crossings only for the units it knows. The room core, which every story's collab rides on, can still be read and written from anywhere.
- Suggested: Record the room core as units next (connection 02-03, stations/presence 04+06, presenter 05), with measured takes. Set a numeric takes target for the menu (for example under 120) before wrapping it.
- Kept today by: tool (units.mjs --check) for recorded units only
- Where: `tools/shell/units.json:1` (six units only; alignment and menu unwrapped); `tools/shell/units.mjs:674` (--table: 1,384 top-level names, menu takes 260 names at 1,391 sites, alignment gives 99 names used at 728 sites); `tools/shell/shared/06-moving-hooks-and-overlay.js:1141` (room core (presence, sync) in no unit)
- First check: **unverifiable**. Line-share figures come from units.mjs --table, which I did not run. units.json and the cited area exist. The reading that the room core sits in no unit is plausible.
- Second check: **confirmed**. Ran node tools/shell/units.mjs --table in a scratch copy, read tools/shell/units.json (lines and wrapped fields) and ran wc -l on the 18 files in tools/shell/shared/. Observed: shared.js has 16,867 lines. The table gives six units: talk 18:1-798, trackers 11:483-976, camera 16:1-1221, phone-ar 17:1-194, alignment 13:1-15:741, menu 08:1-09:1136. Their lines sum to 7,070, which is 41.9%. The four units with a `wrapped` field (talk, trackers, camera, phone-ar) sum to 798+494+1221+194 = 2,707, which is 16.0%. alignment and menu are not wrapped. The menu row reads `takes 260 (1391)`. Parts 01 to 07 lie in no unit. Corrected: Two small corrections. There are 18 parts in tools/shell/shared/ (the table says 18 parts), not 19. The room core is parts 01 to 07, plus the first 482 lines of 11 and 10, 12, 14 and parts of 11 outside the units.

### Shell names developer extras about 100 times by duck-typed calls (medium, effort M) `quality-shell-relay-3`

New. 'Nothing outside its folder names it' holds for ships, not for the developer tools. Shell sources name HOST.bench 46 times, HOST.notes 34, perfRun 16 and takes 8, mostly as HOST.bench && HOST.bench.hold && HOST.bench.hold(). The boot part also keeps the bench's own start state (benchSoon, benchRoomSoon).

- Why it matters: Removing works only because each call is guarded. Adding a developer tool means editing shell parts, and the hold, hush and bar vocabulary is unwritten.
- Suggested: Give the slot generic asks such as HOST.extras.any('hold'|'hush'|'bars'|'allows', ...), filled from each extra's declared hooks. Replace the named calls, then let contract.mjs refuse HOST.bench or HOST.perfRun in shell parts.
- Kept today by: prose (extras/README.md)
- Where: `tools/shell/index/22-live-updates.js:393` (held() names perfRun.hold, bench.hold, bench.roomHold); `tools/shell/index/04-sound.js:133` (muted() asks perfRun.hush and bench.hush); `tools/shell/index/26-boot-and-offline.html:99` (HOST.benchSoon and the bench boot inside the shell's boot); `tools/shell/shared/02-relay-and-joining.js:338` (benchOk reads HOST.bench.allows)
- First check: **partly**. Counts are of lines, not occurrences: bench 46, perfRun 16, takes 8 match, but notes is 40 lines, not 34 (88 and 67 occurrences for bench and notes). The point holds: the shell names the extras by duck-typed calls. Corrected: Shell sources name HOST.bench on 46 lines, HOST.notes on 40, perfRun on 16 and takes on 8, by guarded calls.

### Developer extras read story internals by eval'd strings (medium, effort M) `quality-shell-relay-4`

Sharpens row 7. The shell is down to 1 peek (legacyInfo), but the extras have 46: bench 25, notes 10, perfrun 8, takes 3. They name a story's private GL, XR, CH, STUDIO, showTab, setCtl and X.scene through peek: src => eval(src), and G() defaults hide a broken name.

- Why it matters: A story, or a new template, that renames an engine-private name breaks the bench silently. The measurements then read defaults, not faults.
- Suggested: Add the bench's needs to the declared info hook (tabs/showTab, controls list/set, rig and world matrices, build state). Count peeks in contract.mjs and allow none outside the console.
- Kept today by: nothing (the contract test checks the shell's info, not extras' peeks)
- Where: `tools/engine/e7_app.js:965` (peek: src => eval(src)); `extras/bench/bench.js:1074` (peek('showTab(' + JSON.stringify(tab) + ')')); `extras/bench/bench.js:2076` (peek('setCtl(X.scene, ...)') writes story state); `extras/bench/bench.js:1528` (peek('Array.from(GL.rig.matrixWorld.elements)'))
- First check: **partly**. Peek counts are about right (bench 25 by my grep, 27 with other matches; notes 10 or 11; perfrun 8; takes 3). The 'enforced_by nothing' claim is wrong: tools/spec/contract.mjs scans peeks in extras (test-contract.mjs:83) and checks roots and members against the four stories. Corrected: Extras' peeks are checked by contract.mjs against four reference stories (roots and members), but not through a declared info hook, so a renamed private name in another story is still not caught.

### Relay password travels in socket and stream URLs (medium, effort M) `quality-shell-relay-5`

New. The page puts the password in ?token= on the room's WebSocket and on /api/watch's EventSource, and the bench does the same. The relay scrubs its own logs, but a reverse proxy in front of it (Coolify's) logs request lines, which can carry the password.

- Why it matters: AGENTS.md says the password never goes into a log line, link or address. A public relay's proxy log is exactly that.
- Suggested: Send the socket's password as a Sec-WebSocket-Protocol entry or as the first message. Swap the stream's for a short-lived ticket from a Bearer POST. Refuse ?token= on plain HTTP.
- Kept today by: relay log scrub only (relay/test.mjs); proxy logs unguarded
- Where: `tools/shell/shared/02-relay-and-joining.js:454` (new WebSocket(... /api/ws?room=..&token)); `tools/shell/index/22-live-updates.js:387` (EventSource(api/watch?token=...)); `relay/server.mjs:940` (givenToken accepts ?token= on any HTTP request)
- First check: **partly**. The ?token= on WebSocket and EventSource is real (02:454, 22:387, server.mjs:940). It is not new or unknown: the relay's help text (server.mjs:183) and shared-rooms.md:3243 document it as design, since browsers cannot set headers there. The proxy-log risk is a fair addition. Corrected: A documented design choice, not a new finding: ?token= is the intended path for sockets and streams. The open question is proxy logging of query strings, which depends on the deployment.

### One error style missing: about 550 swallowed catches, three ways to report (medium, effort M) `quality-shell-relay-6`

New in detail. Empty or comment-only catches: index 108, shared 151, extras 121, relay 34, modules 38 (452), plus 94 swallowing .catch. The index parts report with console.warn (36), shared.js with log() and notice() (0 console.warn), extras with a console line. The notebook catches console only when loaded.

- Why it matters: Most swallows are right (storage blocked, socket gone). Mixed with real faults, they make a device's log unreliable as a diagnosis.
- Suggested: Name the swallow kinds once in a small helper (quietly(kind, fn)) so a check can count unnamed empty catches. Give shared.js a console.warn bridge from log('error').
- Kept today by: nothing
- Where: `tools/shell/shared/02-relay-and-joining.js:504` (shared.js logs via log()/rline(), not console); `tools/shell/index/11-modules-extras-and-miniatures.js:294` (index reports by console.warn); `extras/notebook/notes.js:1070` (console.warn/error captured only by this dev extra)
- First check: **unverifiable**. Counts of about 550 swallowed catches come from the reviewer's regex. They are plausible given the 18 hook catches I found alone. I did not recount all of them.
- Second check: **partly**. Wrote a script that counts, per area, with this regex: catch\s*(\(\s*\w*\s*\))?\s*\{(\s|/\*...\*/|//...\n)*\} (empty or comment-only catch). For swallowing promise catches: \.catch\(\s*(\(\s*\w*\s*\)|\w+)\s*=>\s*(\{(ws|comments)*\}|null|undefined|0|void 0)\s*\). Also counted console.warn and \blog\( per area. The script is /tmp/claude-0/s/917691863726/scratchpad/review3/recount-b/cnt.mjs. Observed: Empty or comment-only catch: index parts (tools/shell/index, 24 .js and 4 .html) 108; shared parts (tools/shell/shared) 151; extras (extras/*/ .js) 121; relay 43 over all of relay/*.mjs and relay/api/*.mjs, or 36 without relay/test.mjs (7); shell modules sw.js 4, sfx.js 13, occlusion.js 13, home.js 8 = 38 exactly. Counting flight.js 13, output.js 12, ik.js 0 and bodies.js 0 as well gives 63. Swallowing .catch: index 17, shared 12, extras 22, relay 27, shell modules (the eight listed) 11, total 89. console.warn: index 36, extras 9, modules 6, shared 0, relay 0. log( occurs 442 times in the shared parts. Corrected: Index 108, shared 151, extras 121 and the four named modules 38 are exact. Relay is 36 excluding relay/test.mjs, or 43 with it (the 34 claimed is a bit low). Swallowing .catch is 89 by my narrower regex, close to the claimed 94. The claim that console.warn is used in the index parts and log()/notice() in shared.js holds: shared has 0 console.warn and 442 log( calls, index has 36 console.warn.

### Very long functions and dense lines in the menu and dialog (medium, effort M) `quality-shell-relay-7`

New. drawPanel is about 758 lines (brace estimate), renderDialog 229, bindDialog 144 as an if-chain of about 40 actions, and HOST.arrange's closure 845. State lives in one-letter objects (A, C, N, S, J, B, PNL, OV), and statements are packed into 200+ character lines.

- Why it matters: Comments explain why well, but a reader (or an agent) must hold hundreds of lines and terse names to change one tab or button safely.
- Suggested: Turn drawPanel into a table of tab functions (limitedPage and keyPage already show the shape). Make bindDialog an action table {act: fn}. Cut HOST.arrange into copy and editor closures.
- Kept today by: nothing
- Where: `tools/shell/shared/09-headset-menu-pages.js:80` (drawPanel, all tabs in one function); `tools/shell/shared/17-phone-ar-and-dialog.js:217` (bindDialog if/else chain on data-sh); `tools/shell/index/24-story-copy-and-editor.js:11` (HOST.arrange closure 845 lines)
- First check: **unverifiable**. Function lengths come from brace estimates. I did not measure drawPanel or HOST.arrange. The cited files exist.
- Second check: **confirmed**. Parsed each part with acorn (/opt/node-tools/node_modules/acorn), found the function node starting on the declaration line and took its start and end lines (script /tmp/claude-0/s/917691863726/scratchpad/review3/recount-b/fn.mjs). Observed: drawPanel: tools/shell/shared/09-headset-menu-pages.js:80-837, 758 lines. bindDialog: 17-phone-ar-and-dialog.js:217-360, 144 lines. renderDialog: 17-phone-ar-and-dialog.js:380-608, 229 lines. The HOST.arrange closure: tools/shell/index/24-story-copy-and-editor.js:11-855, 845 lines. All four equal the claim.

### Relay families take wide injected contexts; one huge test file (low, effort M) `quality-shell-relay-8`

Sharpens row 14. server.mjs is down to 1,460 lines (from 4,599). Each family is handed 5 to 29 loose names (rooms 29, bench 27, scenes 22, upgrade 18). relay/test.mjs is one 6,854-line, 692 KB file with 1,565 ok() sites, and it is not in the cheap checks.

- Why it matters: Wide contexts make each family's real dependencies hard to see. One file makes a family's tests hard to run and read alone.
- Suggested: Group the injected names into a few named contexts (auth, limits, stores, rooms). Split test.mjs into per-family files under relay/test/ run by one runner, as tools/collab/ was.
- Kept today by: tool for behaviour (relay/test.mjs before main), nothing for the seam width
- Where: `relay/server.mjs:1303` (makeRoomsApi({ ...29 names })); `relay/server.mjs:1333` (makeBenchApi 27 names); `relay/test.mjs:23` (one ok() counter for the whole suite)
- First check: **confirmed**. relay/test.mjs is 6,854 lines with 1,565 ok( lines, as stated. server.mjs is 1,459 lines by wc (the reviewer said 1,460). The claim holds.

### Open rows 20 and 21 today: r128 twins and history in comments (low, effort S) `quality-shell-relay-9`

Open rows, today's counts. Row 20: studio-convert.js (259,670 bytes) and studio-edit.js (43,343) are r128 twins cached on every device (303 KB). three-r128.min.js (603,445) and three-r187.min.js (749,437, the same bytes as three.min.js) are served but not cached. Row 21: comments are about 33% of shell part bytes (estimate), with 1,052 version tags across this area.

- Why it matters: The 303 KB costs every install. The comment history costs every reader and cache. Neither blocks independence.
- Suggested: Row 20's first step: mark the r128 studio twins cache: false (as three-r128 already is). Row 21: only move version tags out of comments when a part is touched for other reasons. Keep both at low priority.
- Kept today by: tool (app-files.mjs lists cache flags)
- Where: `tools/app-files.mjs:57` (studio-convert.js cache: true, 'on r128'); `tools/app-files.mjs:71` (three-r187.min.js the same bytes as three.min.js); `tools/shell/index/02-body.html:197` (document.write chooser for three copies)
- First check: **confirmed**. app-files.mjs lines 57 and 58 mark studio-convert.js and studio-edit.js as cache: true and 'on r128'. The cache claim holds. I did not recheck the byte sizes.

### Escaping relies on key rules in two places (low, effort S) `quality-shell-relay-10`

New. No exploitable injection found. Room-supplied station ids go into innerHTML attributes unescaped (data-sh="follow:${s.id}"), safe only because the relay's KEY rule and the peer host's LKEY copy limit ids to [\w-]. story.json brand and sub go into innerHTML unescaped. The bench's script jobs compile relay code (AsyncFunction), behind --bench-scripts and the password.

- Why it matters: A widened key rule on either side would turn these into injection without any test noticing.
- Suggested: Pass every interpolated value through esc(), the ids too, and add a lint in tools/packages/lint.mjs style for innerHTML templates in the shell parts.
- Kept today by: relay KEY regex and relay/test.mjs; esc() by convention
- Where: `tools/shell/shared/17-phone-ar-and-dialog.js:470` (data-sh="follow:${s.id}" not escaped); `tools/shell/shared/03-device-hub-and-peer-to-peer.js:13` (LKEY 'as the relay's KEY' copy); `tools/shell/index/16-menu-and-address.js:143` (meta.brand into innerHTML); `extras/bench/bench.js:2172` (AsyncFn compiles a script job's code)
- First check: **partly**. Citations check out: data-sh="follow:${s.id}" unescaped (17:470), meta.brand into innerHTML (16:143), the AsyncFunction comment (bench.js:2172). 'No exploitable injection' is hedged correctly; I did not trace the KEY rule.

Open questions of the reviewer: Does tools/spec/contract.mjs call each story's state(), view() and apply() at least once, so that a throwing hook fails a test? Not opened. Which reverse proxy fronts the test relay, and does it log query strings for WebSocket upgrades? That decides how urgent quality-shell-relay-5 is. The comment-share and function-length figures come from regexes and brace matching. TypeScript's AST would give exact numbers if they are wanted in a summary. The index parts have no check of which HOST members each part may use among themselves (surface.json binds stories, not parts). Is that wanted, or is HOST as a namespace enough for the shell?

