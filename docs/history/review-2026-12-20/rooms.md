## Shared rooms: how story state and the room client depend on each other today

Score 6 of 10. Stories and the room are now loosely joined at run time. shared.js names no story: all 23 quoted 'pass' in its parts are the relay-password page, test results or an error code. A story's state version works without a shell release and is tested with a real second copy. The joint is weak where tools guard it. Only 9 of 32 stories have their state shape recorded, effects carry no version, and the code a story talks to is outside every written unit. The contract also sees only 4 of the 10 hooks the room calls.

**What is good**

- A story's state version needs no shell release, and a real second copy proves it. svOf/svCmp/svStep in tools/shell/shared/06-moving-hooks-and-overlay.js:615-670: another copy's state is never applied or merged, an older copy sends nothing. A view carries sv. tools/collab/17-storyv.mjs:107-115 rewrites airports' main.js to COLLAB_V 2 and checks a pretend headset. The round runs in the main run (main: true, line 163).
- The headset hook lines are one shared part, checked by a tool. node tools/engine/hooks.mjs: 167 hooks filled, 0 TODO, 0 OWN, 0 NEW across 32 stories. xrRoomOnly, xrAway, xrCards, xrAllHere, xrWalking, xrIdle, xrRecenterAsk and xrCaption each appear once, in tools/engine/e5_xr.js:117-238. hooks --check is a row of tools/checks.mjs.
- shared.js knows no story by name. Every quoted story key in tools/shell/shared/ was counted: 0 apart from 'studio' (2), a page. The 23 'pass' are PNL.page 'pass' (relay password, 09:11), e.code 'pass' and check results (10:49, 10:360). The studio's busy test is now a hook: 03:667 pageBusy via HOST.cur.busy().
- With XDEF, a story's state, apply and shape check come free. 9 stories declare XDEF and have src/shape.json (airports, hello, soil, six starters). tools/engine/story.mjs:889-890 refuses a changed shape under the same COLLAB_V. Starters keep a draft record until listed. tools/packages/check.mjs:560 checks that apply(state()) gives the same state, in a browser.
- A story needs only a small room surface. Story code outside the engine parts uses 17 HOST.collab names, in 10 packages. The six starters use none directly. tools/spec/surface.json puts 31 members in the story group (6 open to every story, 14 for the studio only). contract --only groups is a cheap-check row.
- The wrapped units do not write the room's state. units.mjs --table: talk, trackers, camera and phone-ar have C written 0. units --check reports 'no crossing' and is a row of tools/checks.mjs.

**Numbers**

- stories with XDEF and a shape record: 9 of 32
- stories with hand-written collabState/collabApply: 23 (15 at version 0, 8 with COLLAB_V)
- stories with COLLAB_V: 16 (STATE_V0 lists the other 16)
- headset hook replacements still to share (hooks.mjs TODO): 0 TODO, 0 OWN, 0 NEW; 167 hooks filled
- stories taking the storyReturn part: 20 of 32; 12 own copies (8 collab blocks byte-identical)
- stories that use effects: 4 (flock, pass, robots, tutorial), all version 0
- HOST.collab names used by story code outside the engine: 17 names in 10 packages; starters 0
- HOST.collab story group: 31 (6 open to every story, 14 studio-only); shell 32, tools 192, unused 41
- shared.js lines inside a written unit: 7,070 of 16,867 (42%); wrapped 2,707 (16%)
- hook names the room calls on a story vs names the contract scan sees: 10 vs 4
- story keys quoted in tools/shell/shared/: 0 stories ('studio' page 2; 23 'pass' = password/test result)
- HOST.room members / used by stories and engine: about 59 / 12
- stories with a per-story collab round: 19 of 32
- drawPanel length / page-name comparisons: 757 lines / 51

**Rows of the 17 December review, checked in the code**

- 6 small faults (studio busy hook, extras error log, COLLAB_V check): yes. 03:667 pageBusy via HOST.cur.busy(); 04:605-606 extraFailed logs; check.mjs:303 fails without COLLAB_V (but outside checks.mjs)
- 7 declared hook (info, openStories), contract for all 32: partly. storyReturn carries info and openStories in 20 stories; 12 on the legacyInfo seam (INFO_TODO); contract.mjs:41 still checks 4 stories
- 8 HOST and HOST.collab written down in groups: partly. surface.json groups HOST.collab (31/32/192/41 unused), contract --only groups runs in checks; HOST.room's members not grouped; collab hook reads via C.hook not seen
- 11 shared.js as units with written surfaces: partly. 6 units, units --check reports no crossing; 42% of lines (16% wrapped); story hooks and core in no unit; menu pages not data (drawPanel 757 lines)
- 13 the studio as a page with a contract: partly. 'studio' quoted twice in shared parts and the busy check is a hook, but 'studio' still appears 92 times in shared parts (mostly comments)
- 15 the room test as rounds: yes. tools/collab/ holds 49 .mjs files; storyv round def'd with main: true (17-storyv.mjs:163); collab --check-docs in checks

**Findings**

### The state version is enforced for 9 of 32 stories; 23 change their shape unwatched (high, effort S) `rooms-coupling-1`

New. The shape record and its 'raise COLLAB_V' failure exist only for stories with XDEF. 23 stories write collabState/collabApply by hand: 15 at version 0 and 8 with a COLLAB_V. They can change their state's shape and no tool notices.

- Why it matters: An author or AI agent who forgets COLLAB_V puts two copies in one room. Both read as the same version. The older copy applies a state it half understands and sends its own back. svCmp cannot tell them apart.
- Suggested: In the build, record a fingerprint of collabState and collabApply (hooks.mjs norm) in src/shape.json for every story. When the fingerprint changes under the same COLLAB_V, warn, and fail once the story is listed. Record a reviewed change with --seen, as copies.mjs does.
- Kept today by: prose only (AUTHORING.md 6) for 23 stories; build for 9
- Where: `tools/engine/story.mjs:763` ('A story with no XDEF is not checked'); `tools/packages/check.mjs:107` (STATE_V0: 16 stories exempt from the COLLAB_V rule); `tools/packages/AUTHORING.md:1125` ('A story without XDEF is not checked: its shape is yours to keep'); `packages/ppicell/src/engine/e4_explore.js:1` (COLLAB_V 6, hand-written state, no shape.json (cdk5, cellstress, crowds, dive, drawlab, exposome and zoom likewise))
- First check: **partly**. Counts hold: 9 XDEF stories with 9 shape.json, 32 packages, 16 in STATE_V0 (soil is XDEF, so 15 hand-written at v0). The check.mjs COLLAB_V rule covers only 'has none'. High seems too strong: v0 is by design since v371. Corrected: 23 stories have no shape check; the build checks 9 and check.mjs only that a COLLAB_V exists. Severity medium.

### Effects carry no version: another copy's effect is played as-is (medium, effort S) `rooms-coupling-2`

New. The state and the view are version-gated, but effects are not. The e.<station> branch hands any effect to C.hook.effect whatever the copy. All four stories that use effects (flock, pass, robots, tutorial) are at version 0 and run their live simulations through effects.

- Why it matters: A package update that changes an effect's data fields reaches devices still on the old copy with no release. The old copies run the new data through their old handler. A falcon or shark fault like this would show only on worn headsets.
- Suggested: Send sv in the effect envelope, as views already do (svHere). Drop an incoming effect whose sv differs from this copy's and log it once. Add one line to AUTHORING 6: change an effect's data only together with COLLAB_V.
- Kept today by: nothing
- Where: `tools/shell/shared/04-nearby-rooms-and-stations.js:624` (effect delivered if L.story === HOST.curKey; no svCmp or STV check); `tools/shell/shared/04-nearby-rooms-and-stations.js:635` (effect out: { type, data }, no sv); `packages/pass/src/engine/e4_explore.js:314` ('steered' effect with an object of fields, sent quietly); `tools/packages/AUTHORING.md:1130` (effects section says nothing about copies or versions)
- First check: **confirmed**. The e.<station> branch (04:624-628) checks only L.story and C.ready. No svCmp or sv in the effect envelope (04:635). AUTHORING 1130-1132 says nothing about versions. Effects are ephemeral, so medium is fair.

### The code a story talks to sits outside every written unit (medium, effort M) `rooms-coupling-3`

Sharpens built row 11. The six units cover 7,070 of 16,867 lines (42%), and only 2,707 (16%) are wrapped closures. The story hooks (attach, wrap, clock, state, sv*, effect, placeSync) and HOST.collab itself are in the unwritten core. No unit boundary separates the room from what a story needs of it.

- Why it matters: This is where stories and the shell meet, and it can be read and changed only through the whole 1.3 MB closure with 140 C fields. A change to the room core can alter story behaviour, and no surface would say so.
- Suggested: Make the next unit 'story hooks'. It covers part 06 lines 491-900 plus effect() from part 04. Its gives are the 10 hook names the room calls and the HOST.collab story group; its takes are written down by units.mjs --fit. Wrap it before the menu.
- Kept today by: units.mjs --check for the six units only
- Where: `tools/shell/units.json:1` (units: talk, trackers, camera, phone-ar, alignment, menu; none for parts 01-07); `tools/shell/shared/06-moving-hooks-and-overlay.js:491` (attachCheck ... statePoll (701), placeSync (891): story hooks in no unit); `tools/shell/shared/18-talk-and-live-sound.js:801` (HOST.collab = { after the talk unit's lines 1-798)
- First check: **confirmed**. units.json has six units: talk, trackers, camera, phone-ar, alignment, menu. None covers parts 01-07, and HOST.collab is at 18:801. The 42% and 16% figures were not recounted exactly but fit the unit line ranges.

### The contract scan sees 4 of the 10 hooks the room calls on a story (medium, effort S) `rooms-coupling-4`

Sharpens built row 7. scan.mjs reads only literal HOST.cur.collab.x, but shared.js calls the hooks through the alias C.hook. host.json therefore lists APP, apply, scene and state, and misses effect, view, setView, hover, panel and place. The collab keys are pinned for 4 stories, not the 32 that row 7 promised.

- Why it matters: Suppose a story, or an edit of the storyReturn part, drops view, setView, panel or place. No contract fails, and the loss shows only in a room on a headset.
- Suggested: Write the 10 hook names as one list in tools/spec/surface.json. Have contract.mjs (or a build-time check from each program's returned object) check every built story's collab keys against it, not four stories in a browser.
- Kept today by: contract test for 4 stories; collab rounds
- Where: `tools/spec/scan.mjs:62` (regex (HOST|this).cur.collab.<y> only); `tools/shell/shared/06-moving-hooks-and-overlay.js:493` (C.hook = cur.collab; then C.hook.view, setView, effect ... (10 names, grep)); `tools/spec/contract.mjs:41` (STORIES = airports, ppicell, hello, studio)
- First check: **confirmed**. scan.mjs curReads takes only HOST|this.cur.collab.x. The room calls C.hook.APP, apply, effect, hover, panel, place, scene, setView, state and view: 10 names. contract.mjs:41 STORIES lists 4. Plan row 7 promised all 32.

### 12 stories keep their own returned object, collab block included, unchecked (medium, effort M) `rooms-coupling-5`

Sharpens open row 17. 12 stories (INFO_TODO) do not take the storyReturn part. In 8 of them the collab block is byte-identical to the part's; in the other 4 it differs only by effect. hooks.mjs looks only at e5_xr and e6_panels, so no tool notices when these copies drift from tools/engine/e7_app.js:936.

- Why it matters: A change to the shared collab object reaches 20 stories and silently misses 12. 'Keep the hooks identical' stays a rule kept by hand for them.
- Suggested: Split storyReturn so that collab is a part of its own, with a stated optional collabEffect (typeof rule). Move the 8 identical copies first: a mechanical change of one line each. Then flock, pass, robots and tutorial state their effect. Add e7_app to hooks.mjs AREAS.
- Kept today by: nothing for e7_app copies
- Where: `tools/packages/check.mjs:111` (INFO_TODO: crowds dive drawlab exposome flock pass ppicell proteins robots spatial tutorial zoom); `tools/engine/hooks.mjs:34` (AREAS = ['e5_xr', 'e6_panels']: e7_app not compared); `tools/engine/e7_app.js:936` (the shared collab block; md5 equal in 8 package copies)
- First check: **partly**. INFO_TODO lists 12 stories (check.mjs:111) and hooks.mjs AREAS is only e5_xr and e6_panels, so e7_app is not compared. The md5 claim of 8 identical copies was not rechecked. The 12 are held as a shrink-only list, so it is not 'nothing'.

### HOST.room's members, which stories use, are not written down (medium, effort S) `rooms-coupling-6`

New. surface.json lists HOST.room as one 'story' name, but not its about 59 members. The engine parts and packages use 12 of them (inRoom 16 uses, placing 13, sticksLocked 6, gripHint 5, away 5, recenter 3 ...). They live in the alignment unit, which is not wrapped.

- Why it matters: A rename of a HOST.room member breaks story behaviour, guarded only by typeof checks that fall back silently. contract --only groups cannot refuse it.
- Suggested: Add HOST.room's members to surface.json with story, shell and tools groups, as HOST.collab has them. Let contract --only groups check them and surface.mjs print the table in shared-rooms.md.
- Kept today by: nothing (typeof guards hide a missing member)
- Where: `tools/shell/shared/15-room-setup-guide.js:668` (HOST.room = { about 59 members, 71 lines); `tools/spec/surface.json:1` (groups: host and collab only; 'room': {g: 'story'}); `tools/engine/e5_xr.js:164` (xrRoomOnly reads HOST.room.away and inRoom)
- First check: **confirmed**. surface.json:116 has only 'room':{g:story}. HOST.room is a large literal at 15:668 with about 50 or more members, inside the alignment unit, which is not wrapped. The exact 59 and 12 figures were not recounted.

### The COLLAB_V failure runs only at publish, not in the cheap checks (low, effort S) `rooms-coupling-7`

Sharpens built row 6. check.mjs fails a story that shares state with no COLLAB_V. check.mjs is not among the 46 rows of tools/checks.mjs, which the manifest notes as needing a browser, although its state-version part is static. A commit to dev without publish.mjs skips it.

- Why it matters: Agents commit to dev directly. The guard a new author relies on runs only on one path.
- Suggested: Add a checks.mjs row that runs check.mjs's static checks (no --load) over every package. Make the 'draft' line in shape.json fail there for a listed story.
- Kept today by: publish.mjs only
- Where: `tools/packages/check.mjs:303` (fail: shares state with no COLLAB_V); `tools/lib/manifest.mjs:191` (check.mjs listed as 'needs a package and opens it in a browser'); `tools/packages/publish.mjs:178` (the only automatic caller)
- First check: **confirmed**. manifest.mjs:191 lists check.mjs as 'needs a package and opens it in a browser'. checks.mjs has no row for it. The COLLAB_V fail is at check.mjs:303 and is static.

### Per-story room rounds miss 13 stories, and new.mjs adds no entry (low, effort M) `rooms-coupling-8`

New. tools/collab/stories.mjs has 19 entries. cellstress, crowds, dive, drawlab, hello, ppicell (COLLAB_V 6) and the six starters get only a printed note. check.mjs --load tests apply(state()) on one device, not two in a room.

- Why it matters: A new story's state is never exercised between two devices before main moves. The template gives no XDEF-driven change/back strings that would make an entry free.
- Suggested: For an XDEF story, derive change and back from XDEF (each field's setter with two allowed values), so every XDEF story gets a round with no entry. Make a listed story without an entry fail collab --check-docs.
- Kept today by: a printed note
- Where: `tools/collab/stories.mjs:226` ('no STORIES entry ... for' printed, not failed); `tools/collab/stories.mjs:1` (entry needs hand-written change/back strings)
- First check: **partly**. stories.mjs prints only 'note: no STORIES entry' (line 228), as claimed. The count of 19 entries is plausible but not exactly recounted, and the list of unlisted stories was not verified. The 'new.mjs adds no entry' part was not checked.

### The guide for the room hooks still describes hand-kept copies (low, effort S) `rooms-coupling-9`

New. shared-rooms.md 'The hooks every story keeps' and 'The pointer, grab, begin and update lines' still read as lines to keep 'the same in all sixteen' by hand. The code has one part in e5_xr.js and 0 replacements. The guide does not point at hooks.mjs's HOOKS list, which is what an author may fill.

- Why it matters: It overstates an author's burden. An AI agent reading it may copy lines into a story and replace a part, which hooks.mjs would then report as NEW.
- Suggested: Rewrite the two sections as 'what the parts give you' plus 'what you may fill or state' (HOOKS, STATED), generated from hooks.mjs. Keep the line-by-line text in docs/history/.
- Kept today by: prose; hooks.mjs warns on NEW
- Where: `docs/agents/shared-rooms.md:3432` ('every story, "all sixteen" ... the same lines'); `docs/agents/shared-rooms.md:3481` ('The smoke test checks the lines are in all sixteen stories'); `tools/engine/hooks.mjs:41` (HOOKS: the names a story fills by design)
- First check: **partly**. The guide still says 'all sixteen' at 3432, 3449 and 3481 and never names hooks.mjs. But 3432 already marks sixteen as 'the count of v187', so it is flagged as historic. The claim that an agent may be misled is a judgement.

Open questions of the reviewer: When a version-0 story's state changes shape, do the two copies keep overwriting each other's state at a station (the old copy's statePoll publishing its shape back)? This is inferred from statePoll and stateApply; no run checked it. Do agents commit story changes to dev without publish.mjs, so that check.mjs's COLLAB_V failure never runs? The workflow suggests so, but it was not counted from git history. Does tools/shell/test-pages.mjs's shrink-only list cover the 92 'studio' mentions in the shared parts, or only quoted keys? Not read. The brief's measured fact 'pass 24 times in tools/shell/shared/' counts the relay-password page and test results, not the pass story. The other quoted-key counts in the brief may contain the same false positives.

