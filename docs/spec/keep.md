# The keep list: behaviours learned the hard way

Part of the spec for the three.js move (plan row TJ; `docs/spec/README.md`). Each row is a behaviour the app has only
because a fault taught it: what it is, when and how the fault was found, where the fix lives now, which test pins it,
and what a change to that code must keep. Counted on 14 December 2026 against networks-v363 (`dev`), from the history,
the headset-run pages and the detail docs, every place checked in the code: **44 rows**.

**Pinned** says how far a test holds the behaviour:

- **T**: a named test fails if the behaviour goes (31 rows).
- **P**: a test holds the code path or the symptom, not the fault itself (8 rows).
- **H**: nothing but the code, the docs and bench runs hold it (5 rows).

The **13 rows not fully pinned** (P and H) are marked **not pinned** in the last column's first words. They are
where the faults came from: a three.js step or a shell change that touches their code is checked on a worn headset
(`docs/spec/worn.md`) or on the bench before it goes on.

Line numbers are those of v363; a later edit moves them, so the name next to each line is the thing to Grep for.
*First seen on a headset* means the owner wearing one or a bench Quest found it; 18 rows were.

## Headset session, eyes and input

| # | Behaviour | Found | Where the fix lives | Pinned | What a change must keep |
| --- | --- | --- | --- | --- | --- |
| 1 | A draw hook's `getWorldDirection` (or any call that recomposes the camera) on three.js's eye camera reset the eye to the room's origin: the exposome stuck to the head, rays low. The shell locks the eye cameras. | v212 to v226, the owner on a worn Quest, 26 and 27 November 2026; the lock in v228 | `index.html:951-963` (`makeRenderer`, `lockEye`) | T: smoke `eye lock` (5 steps), each story block's *draw hooks leave a headset's eye camera where it is*, `tools/packages/check.mjs` | The eye cameras' pose lives only in their matrix: whatever three.js gives as the XR camera must be locked the same way, and r187's `WebXRManager` builds its cameras differently, so the lock is the first thing to check on a new three.js. |
| 2 | After each session frame the renderer is put back onto the headset when a story left it drawing elsewhere, counted in `HOST.xrSettled`. | v228 and v229 (the eye-lock work) | `index.html:929-938` | T: smoke `eye lock`, last step | One warning a story, every mended frame counted; two property reads a frame, no more. |
| 3 | Listener bookkeeping: a story's listeners are removed at a change of story; three.js, the session and the rooms add theirs with `HOST.quiet` set so they survive. | the story-switch work (before v200) | `index.html:984-990` (`HOST_REC`), `index.html:4139` (removed at a change), `shared.js:168` (`quiet`) | P (**not pinned**): only the story-switch steps; no test names it | Every listener three.js adds for itself (XR session, `webglcontext*`) must be added under `HOST.quiet`, or the next story change removes it. A newer three.js adds listeners in other places. |
| 4 | Controllers after standby: a Quest may replace an input source without `inputsourceschange`; r128 then keeps moving the controller but drops its presses. The shell compares the sources each frame and mends it. | v124 (the owner, 8 November 2026), again v130 (10 November) | `index.html:3862-3900` (*Controllers after standby*) | P (**not pinned**): smoke `controllers after standby` swaps the source by hand; whether a Quest does it is untested | The mend leans on how r128 maps sources to controllers (by index each frame, presses through a map filled on the change event). r187 maps them differently: re-read this block against it before stage 1 ends. |
| 5 | The loading scene is drawn between build steps, and a story torn down mid-build leaves the controllers and the place alone. | the loading work (`LOAD`, `HOST.progress`) | `index.html:3704` (`HOST.loading`) | T: smoke `headset`, `switch while loading` | A load step never runs long; the headset draws the loading card only between steps. |
| 6 | Taking over a running session (`xrAdopt`) and the hand-over from the shell's own Stories screen. | v268 (the shell's Stories screen) | `tools/engine/e5_xr.js:1128-1130` (`xrAdopt`), `home.js:542` (`leave`) | T: smoke `home`, `start page headset` | A VR or AR session survives a change of story; the place and the controllers are handed over. |
| 7 | Sharp text's layers are dropped only after two VR sessions in a row that were granted them closed by themselves; the drop is never held for good or carried to AR. | v202, the owner on a worn Quest, 25 November 2026 | `index.html:1683-1720` (the ladder) | T: smoke `sharp text` | Two strikes, never one; AR keeps its own ladder. |
| 8 | Sharp text's per-frame layer write waited for the GPU process through `getParameter(UNPACK_ROW_LENGTH)`; the value is now put back, not read. | v348, traced on the owner's Quest 3 (q3u), 9 December 2026 | `index.html:3013-3031` | H (**not pinned**): the bench A/B switch `sharp.read`, `docs/headset-runs-2026-12-08.md` part 39 | No `gl.getParameter` in a per-frame path. r187 changes how it writes textures and layers: measure the sharp text on the bench before and after. |
| 9 | AR's ladder takes two strikes; leaving AR through the Meta menu counts nothing; a Quest's AR is never stepped down. | v327, the owner on a worn Quest, 8 December 2026 | `index.html:1694-1721` (`arHid`, the Quest reset at 1721), `index.html:1757` | T for the logic: three `sharp text` steps on a Pico user agent. The real Meta-menu exit only on a worn headset (`worn.md` W2) | A close the person made through the headset's menu changes nothing. |
| 10 | Automatic quality steps down only for a heavy scene, not for one hitch, and never for build steps or the session's own hold. | v340 (plan row AQ), measured on a bench Quest, 8 December 2026 | `index.html:1940`, `index.html:2073` (`aqFrame`) | P (**not pinned**): smoke `auto quality` (8 steps on frame times it is fed); the thresholds are untested on a headset (`shell.md`, "Automatic quality") | The thresholds are measured on a Quest 3 at 120 Hz; another three.js changes frame times, so read the steps' log on the bench after the move. |
| 11 | 72 Hz before a lower resolution (`requestViewportScale`); a Pico stops at L2. | v151, v166 | `index.html:1967`, `index.html:2185` (`vsApi`) | T: smoke `auto quality`, `frame rate` | The order of the steps. `requestViewportScale` is reached through three.js's views: check it is still there on r187. |
| 12 | Occlusion never pauses depth sensing in an AR session; depth is asked for with a ladder of requests. | v195, v196 | `occlusion.js:58` (`depthActive`), `occlusion.js:336` (`resumeDepthSensing`) | P (**not pinned**): smoke `occlusion` checks the request; depth quality and the people plane only on a headset | AGENTS.md's rule: never pause depth sensing in AR. r187 has a depth-sensing path of its own: ours stays in charge until its features are taken one by one (stage 2). |
| 13 | A free head: a close view is fitted to where the scene was placed (the rig's origin), never to the live head; nothing moves, shrinks or vanishes because a head comes close. | v280 to v282, the owner, 4 December 2026; the hides taken out on 14 December 2026 after the owner's note on cdk5 | `tools/engine/e5_xr.js:1412` (`XR_NEAR = 0.35`, the fit) | T: smoke `free head` (endo, nmd, exposome, dive, zoom; cdk5 unfitted). The eight stories whose hides went on 14 December have bench pictures only | 0.35 m from the rig's origin, in step with the view; the hands' moves are never taken back. |
| 14 | The hands' turn: a Quest grip lies along the controller, not up the arm; the mirror's and bodies' hands were a quarter turned. | v216, the owner on a worn Quest, 26 November 2026 | `bodies.js` (`grip`, header line 33) | T: `tools/studio/test-ik.mjs:504` | WebXR's grip space: -z ahead along the hand, +y up. |
| 15 | A headset lying on a table reports two emulated hands; the bench hides them during a job. | v305, on a bench Quest, 7 December 2026 | `bench.js:1634-1674` | H (**not pinned**): `docs/headset-runs-2026-12-07.md` part 5; outside bench mode nothing changed | Emulated poses at one point are not hands: no ray tip drawn mid-eye. |
| 16 | Stuck hands of unworn headsets: `stillIn` and `hlDeg` compared an unnormalised, rounded direction. | v329, v331, the owner in a room of seven headsets, 8 December 2026 | `shared.js:3550` (`hlDeg`), `shared.js:5577` (`stillIn`) | T: collab `--hands` (13 checks, now with non-unit directions) | Presences arrive rounded: compare unit directions. |

## Rooms and the relay

| # | Behaviour | Found | Where the fix lives | Pinned | What a change must keep |
| --- | --- | --- | --- | --- | --- |
| 17 | The studio's card at an All stories circle threw the headset out of the circle. | v329, the owner in a room, 8 December 2026 | `shared.js:2883` (the studio at that circle), `shared.js:2791` | T: collab `--all` (27 checks), `--hold` | The studio is the room's plain studio circle there, never one made for a scene. |
| 18 | The kept place rejoined by itself every 10 s, so every story fell back to the Stories cards. | v277 to v279, the owner on a worn Quest, 4 December 2026; bench mode had hidden it for weeks | `shared.js:783-790`, `shared.js:908`, `shared.js:2220` | T: collab `--autojoin` (6 checks) | A place the relay forgot is not joined again by itself. |
| 19 | Bench mode holds back every join a headset makes by itself (`benchBars`), except a rooms job's own bench room. | v239, v293 | `shared.js:716` (`benchBars`), `shared.js:2220`, `shared.js:11824` | P (**not pinned**): one collab reference | Which is also why the bench cannot show a worn headset's joins (CLAUDE.md, "What the bench cannot show"). |
| 20 | Standby with the shared space: the floor's reset carried over, the frame written again only once the space agrees with it (`wakeOK`). | the standby work (November 2026) | `shared.js:10704`, `shared.js:11077`, `shared.js:11286` (`wakeOK`) | P (**not pinned**): collab `--standby` and its steps use pretend headsets; what a Quest does only on a worn headset (`worn.md` W1, W3) | A frame taken from the space holds until the space agrees again. |
| 21 | Calibration lines vanished alone in a fresh AR room: a once-a-frame guard on `HOST.room`'s `update()` skipped the second call with the same XRFrame. | v218 to v225, the owner bisected it on a worn Quest; fixed in v226, 27 November 2026 (`docs/history.md:499-506`) | `shared.js:12109` (`update(f)`, no guard by frame) | P (**not pinned**): collab `--calib` repeats the steps and "guards those steps only, not the fault itself" | `update()` runs on every call (the story's `HOST.anchor.frame` and the shell's tick). No once-a-frame guard comes back. |
| 22 | Places, areas and at most 8 saved anchors in all (Meta documents 8 a site; one Quest 3 refused a 9th). | v130, v131 (10 November 2026) | `shared.js:10736-10737`, `shared.js:11604` (`placeCap`) | T: collab `--places` (21), `--areas` (20); the Quest's own limit only on a headset | Less one while `HOST.anchor` keeps a placement of its own. |
| 23 | One send per change: no re-send storms; echoes suppressed by value, also while our own write of the same value waits for its acknowledgement. | v221 | `shared.js:1201-1202` | T: collab main run and `--net` (*no echo*) | Echo suppression by value. |
| 24 | A peer-to-peer room is hosted on PeerJS's first `open` only (it says open again after a reconnect). | v227, 27 November 2026 | `shared.js:1669-1670` | T: collab `--reload --cases 5` | The hub and its links go on unchanged after a reconnect. |
| 25 | A reload order's grace: a room takes the version it names from its first newcomer within two minutes. | v136 | `relay/server.mjs:838` (`takeOver`), `relay/server.mjs:1758` | T: collab `--reload` (21 checks), `relay/test.mjs` | An older format is always refused; a newer one takes the room only by an order or when nobody old is left. |
| 26 | A `FORMAT` bump refuses another format in a room. | the rooms' versions (`docs/history.md`, the `FORMAT` history) | `shared.js:30`, `relay/server.mjs:811` | T: collab names round (*networks-46 refused by -47*), `relay/test.mjs`, `tools/spec/contract.mjs` `format` | Stage 1 keeps `networks-78`, so old and new shells share one room. |
| 27 | The relay's password is never in a log line, link, room key or file. | the relay's password work | `shared.js:382-391` (`relayTokens`) | T: `relay/test.mjs`, collab `--token` (13) | Kept per relay origin in `localStorage` `relayTokens`. |
| 28 | Moves carry `ts` and `h`; the last writer wins; echoes are suppressed by value. | the rooms' moves | `shared.js:328` (the held keys) | T: `relay/test.mjs` (writes; effects not echoed), collab `datanet` and `--net` | Every comparison leaves `ts` and `h` out. |
| 29 | The boot race: a page following a circle in its first seconds stays with it. | v324, 8 December 2026 | `shared.js:265`, `shared.js:16184` (`booting`) | T: collab `--follow` | |
| 30 | A pick's clock is held until the presser has loaded. | v329 | `shared.js:2902` (`hold`) | T: collab `--hold` | |
| 31 | Others' moves are drawn smoothly, a new move starting from where the thing is shown. | the rooms' moves | `shared.js:4408` | T: collab `--smooth` (14) | |
| 32 | Names: forty gender-neutral handles, three digits after a name once all are taken. | v332, v334 | `shared.js:8226` (`freeName`) | T: collab (one reference) | |

## Loading, updates and versions

| # | Behaviour | Found | Where the fix lives | Pinned | What a change must keep |
| --- | --- | --- | --- | --- | --- |
| 33 | A story that needs a newer shell is asked about, never taken (the stale shell). | the package work, v276 on | `index.html:3460` (`entry`'s refusal), `index.html:5341` (`waits`), `index.html:5402` | T: `tools/update.mjs` (17 reports), `tools/live.mjs`, `tools/spec/contract.mjs` `storyjson` and `format` (no story needs more than the stamped shell) | The shell's number only goes up (v364 and on): a numbering restarted below 360 refuses most stories. |
| 34 | A swap in place only at a quiet moment; a reload that ended a headset session leaves one *Enter VR to continue* button. | the live updates | `index.html:5308` (the quiet moment), `index.html:895` (`#xrgo`), `index.html:5490` | T: `tools/live.mjs` | Never swap during a headset frame. |
| 35 | Page and story files never from different versions; a story's own narration kept through an update. | v325 (`oldNarr`, `narrKeep`) | `index.html:1369-1413` | T: `tools/update.mjs` | A story needing a newer shell is never swapped in. |
| 36 | Modules run only when their fingerprint is stamped (`MODS_FP`); a file of another release is refused for the page's life. | the modules work | `index.html:3599-3617` | T: smoke `engine`, `release.mjs --check` | After editing a module, `node tools/release.mjs`. |
| 37 | The Stories cards are warmed in the background, and no address or title is written inside a headset frame (it cost a slow second frame at every Stories opening). | v271 to v274, measured on a bench Quest, 4 December 2026 | `index.html:4528-4538` (`urlLater`: the address waits for the session's end), `home.js:556-565` (the warming) | H (**not pinned**): `docs/headset-runs-2026-12-03.md` parts 8 and 9; smoke `home` tests only the warm path | No `history` or `document.title` write in a session frame. |
| 38 | The frame-time rules: whole-card uploads, the tip's 100 ms, per-frame picks and walks, draw calls, fill close up, garbage. | v234 to v237 and after, measured on bench Quests | `docs/agents/stories.md:1903` on (*Frame time in a headset*) | H (**not pinned**): the bench plans (`bench/plans/`) and `tools/bench/budgets/quest-3.json` (73 jobs, 25 stories, counts not times); only the engine's drawing parts have `tools/engine/test-draw.mjs` | The budgets are the pass mark (`docs/spec/README.md`); r187 draws, uploads and compiles differently, so every story is measured whole on q3x before and after. |
| 39 | AudioParam events piled up on a context whose clock stands still (an unworn headset): the drone is changed only where it changed. | v299, on a bench Quest, 6 December 2026 | `sfx.js:575-580` | H (**not pinned**): `docs/headset-runs-2026-12-06.md` parts 4 and 5 | Few automation events; not three.js's, but the bench is where it shows. |
| 40 | The Sound button shown on the start page. | v227 | `index.html` `#btnSound` (the top bar) | T: `tools/audio.mjs` (47 checks) | |
| 41 | A developer note's voice lost without a word when the microphone does not answer: the note now says so. | plan row M1, the owner, 8 December 2026 | `notes.js:102` (`sentT`, `micWhy`) | P (**not pinned**) | A note sent without voice says why. |
| 42 | What is new kept only 200 releases (Older stopped at v127 from v327); now 5000. | plan row M1, 8 December 2026 | `index.html:5128` | T: smoke `developer mode` (Older and Newer) | |
| 43 | Bench mode ends twelve hours after it was put on. | the bench (v232 on) | `bench.js:337` | T: `tools/bench/test.mjs` | |
| 44 | The studio's floor in the bench's fixed view (it read 3.59 to 4.24 m under the head). | v346, on a bench Quest, 9 December 2026 | `tools/engine/e5_xr.js:1150-1160` (`xrFloorRead`) | T: `node tools/bench/test.mjs --only floor` (15 checks); the real floor only on a headset | |

## Counts

- 44 rows: T 31 (1, 2, 5, 6, 7, 9, 11, 13, 14, 16, 17, 18, 22 to 36, 40, 42, 43, 44), P 8 (3, 4, 10, 12, 19, 20,
  21, 41), H 5 (8, 15, 37, 38, 39). The 13 not fully pinned: 3, 4, 8, 10, 12, 15, 19, 20, 21, 37, 38, 39, 41.
- First seen on a headset or in real use (18): 1, 4, 7, 8, 9, 10, 13, 14, 15, 16, 17, 18, 21, 37, 38, 39, 41, 44.
- Rows that lean on three.js itself and so come first in stage 1: 1 and 2 (the XR cameras and the renderer's target),
  3 (its listeners), 4 (its input-source mapping), 8 and 38 (how it uploads and draws), 11 (its views), 12 (depth).
- The contract test (`tools/spec/contract.mjs`) adds its own pins to rows 26 and 33; it pins names, not behaviour, so
  it changes no row's letter.

## Changing this list

A fault that a test could not have caught goes in as a new row the day it is fixed (where it was found, the fix's
`file:line`, the test that pins it or *none*), and the counts above are done again. A row leaves only when the code it
protects is gone, saying so in the commit.
