# Shared rooms and the PC's Vive trackers

<!-- toc (tools/docs/toc.mjs) -->
- 114: Shared rooms (`shared.js`, `relay/`) (13.0 KB)
  - 179: The units of shared.js (3.8 KB)
- 212: The All stories circle and Back to the lobby (59.3 KB)
  - 237: The room's arc (4.0 KB)
  - 276: Walking into it, picking and the switch (4.6 KB)
  - 320: Back to the lobby, pages and Add (1.7 KB)
  - 338: Everyone into one story (developer mode) (7.3 KB)
  - 406: Presenter mode (developer mode) (10.9 KB)
  - 505: Stories switched off at the circles (developer mode) (8.8 KB)
  - 581: Everyone's settings back to the defaults (developer mode) (9.9 KB)
  - 671: The join and leave sounds (developer mode) (2.2 KB)
  - 695: Record every device (developer mode) (4.1 KB)
  - 733: A pick waits for the presser's copy (3.2 KB)
- 764: Joining a room: the client, peer to peer, rooms on this network (23.9 KB)
  - 786: Peer to peer (4.6 KB)
  - 833: A room on this device (1.8 KB)
  - 853: Room names (2.4 KB)
  - 880: Rooms on this network (7.4 KB)
  - 951: Bench rooms (v293, `tools/bench/SPEC.md` 32) (3.5 KB)
  - 988: A fresh shared space (1.4 KB)
  - 1008: Re-align (0.6 KB)
- 1019: The room setup guide and Touch the spot (21.9 KB)
  - 1063: The startup flow (2.3 KB)
  - 1089: The check by eye (4.5 KB)
  - 1134: Asking a headset from the laptop (5.4 KB)
  - 1188: A check on its own (1.3 KB)
  - 1203: Touch the spot (1.8 KB)
  - 1222: Presence carries `lu` (2.2 KB)
- 1246: Walking into circles, rings, cards and icons (14.8 KB)
  - 1277: Circles asked first (5.7 KB)
  - 1331: A station in a headset: ring and card (3.0 KB)
  - 1363: In a circle, icons only (1.4 KB)
  - 1380: Follow a person (pages only) (1.5 KB)
- 1398: Cameras for people outside the headsets (26.7 KB)
  - 1480: The desktop preview camera (18.1 KB)
    - 1502: The pretend session and its place in the room (4.2 KB)
    - 1544: Placing and fine-tuning on a computer (2.6 KB)
    - 1570: Keys and the mouse (5.2 KB)
    - 1620: From a headset, stopping, tests (4.0 KB)
- 1658: The output page (MIDI and OSC) (9.1 KB)
  - 1696: The page, its sends and its limits (5.4 KB)
- 1747: Arranging stations and station icons (5.9 KB)
  - 1759: Station icons and halos (0.7 KB)
  - 1768: Station icons (`makeIcon`, `iconDef`, `miniDef`) (4.2 KB)
- 1809: Pages that are not stories, in a room (7.6 KB)
  - 1823: The studio in a room (6.2 KB)
- 1884: Moving a station by hand, and the two locks (5.2 KB)
  - 1903: Two locks (3.6 KB)
- 1945: The headset's menu (35.7 KB)
  - 1953: Getting around: how the menu opens, floats and is grabbed (8.3 KB)
  - 2033: The menu: Story tab (1.2 KB)
  - 2047: The menu: Settings tab (4.3 KB)
  - 2087: The menu: Circles tab and the keypad (3.4 KB)
  - 2120: The menu: Debug tab (6.6 KB)
  - 2179: The menu: pages a story adds (3.0 KB)
  - 2208: Limited and full menus (8.2 KB)
- 2288: Drawing people, and the room's running costs (18.1 KB)
  - 2306: A room's running costs cut (v222) (7.9 KB)
  - 2381: The headset tick and its profile (v252) (1.5 KB)
  - 2398: The menu's hover (0.8 KB)
  - 2408: People's names (1.3 KB)
  - 2421: Other people in a headset (5.0 KB)
- 2472: People's bodies (13.1 KB)
  - 2566: A story's own figures (3.2 KB)
- 2598: At a station: the scene, the panel and the first question (6.0 KB)
  - 2643: No Stories screen in a shared room (1.2 KB)
  - 2659: The question the menu asks in VR (0.3 KB)
- 2665: The room's floor, the shared space and calibration (35.1 KB)
  - 2692: Floor spots (4.1 KB)
  - 2736: The shared space (3.3 KB)
  - 2771: Standby with the shared space in use (2.0 KB)
  - 2791: Off and on again (2.6 KB)
  - 2819: The browser's store of saved anchors can be full (0.9 KB)
  - 2834: Calibrating (1.5 KB)
  - 2852: Areas: more tape crosses in one room (7.2 KB)
  - 2920: Places: a calibration kept per room (11.1 KB)
- 3027: The explore view and others' moves (4.1 KB)
  - 3038: Others' moves, smooth (3.1 KB)
- 3071: The relay (30.1 KB)
  - 3116: Updating a room (13.1 KB)
  - 3239: The relay's password (2.8 KB)
  - 3269: The studio's scenes on the relay (4.7 KB)
  - 3316: The studio's scenes in R2 (5.2 KB)
- 3367: How a story hooks into the room (25.7 KB)
  - 3389: A story's state version (3.1 KB)
  - 3421: Effects and their version (2.5 KB)
  - 3450: Which `HOST.collab` members a story may use (4.8 KB)
  - 3470: The hooks every story keeps (6.6 KB)
  - 3541: The pointer, grab, begin and update lines (2.3 KB)
  - 3573: The lines that changed in v145, and the idle frame (4.6 KB)
- 3622: What stories share (17.4 KB)
  - 3627: What each story shares (12.6 KB)
  - 3657: The cell story's shared networks (1.7 KB)
  - 3675: Rules that matter most (1.6 KB)
  - 3703: Testing and what is not confirmed on headsets (1.3 KB)
- 3718: Live sound (v162, `shared.js` "live sound: hearing"; `tools/output/SPEC.md` "v162") (3.7 KB)
- 3755: Talk (v178, `shared.js` "talk: shared", "talk: sending", "talk: hearing") (15.3 KB)
  - 3771: The wire and who hears whom (3.3 KB)
  - 3805: Sending, hearing and voices (4.9 KB)
  - 3854: The rows, the API, tests and the departures from the plan (5.6 KB)
- 3910: Vive trackers (`tools/trackers/`, `relay/trackers.mjs`) (12.7 KB)
  - 3918: The bridge and the relay (v126) (3.6 KB)
  - 3953: The shell (v126, `shared.js`: "the PC's trackers") (8.6 KB)
- 4035: From CLAUDE.md (2.0 KB)
<!-- /toc -->

Read on demand; the rules every agent needs are in AGENTS.md. History (old versions, the owner's dated words) is kept apart; this file says what is true now.
The history that stood inside the rules is in `docs/history/shared-rooms.md`, under the same headings.
Start from the table of contents below (written by `node tools/docs/toc.mjs`: run it after editing this file), then read one section by its line range.

## Shared rooms (`shared.js`, `relay/`)

The relay also serves the developer logbook: `logbook.html`, `logbook.js` and `logbook.css` (`APP_FILES`) and the scene folder `logbook` behind its password, with a narrower content policy for the page (`LOGBOOK_HEAD`); see `relay/README.md`, "The developer logbook", and `tools/logbook/README.md`.

Several headsets and desktop pages join a room on the relay (`#s=XYZ` in the address while joined, the same on every
headset; `&relay=wss://...` when the relay is not the page's own origin). A room holds **stations**: `st.<id>` = `{
story, x, z, yaw }` in room coordinates (metres, floor y = 0, yaw 0 faces -z; the content floats 1.4 m ahead of the
spot), with `st.<id>.play` (the clock: `{ mode, t, playing, at }`, `at` in relay time), `st.<id>.x` (the story's
`collab.state()`), `st.<id>.panel` (the story panel: `{ x, y, z, yaw }` from the spot, y over the floor) and
`st.<id>.place` (the scene: `{ x, y, z }` moved from where the story puts it, and `s` its size, a factor on the
story's own; FORMAT networks-8; both gain `q`, `[x, y, z, w]` to 4 decimals, the scene's turn and the panel's tilt
left by a free grip, absent when there is none; FORMAT networks-22), `st.<id>.view` (the explore view there, `{ v,
story }`, `v` the story's `collab.view()`; FORMAT networks-26; a write of any of these, or of `st.<id>` itself, that
carries a move by hand also has `ts`, the relay's time when it was written in whole ms, and `h: 1` while it is still
held: "Others' moves, smooth" below), `st.<id>.arr` (the copy of its story the station runs, `{ v, story, by, at }`:
`v` a copy's name on the relay, an arrangement of the story's timing and places; written by whoever opens a copy at
that station or saves one there, `at` moving on so every device reads it again; `null` (or absent) the story as its
own; gone with the station's other keys when it shows another story; never refused by the circles lock; the
arrangement itself is never in the room; FORMAT networks-54; "A story's copy" in `docs/agents/shell.md`), `st.<id>.ui`
(the station's panels and its story's lock, `{ panels, lock, story, by, at }`: `'shown'`, `'controls'` or `'hidden'`,
and `lock` true for *Lock this story*, for every headset at that circle; set from a headset's menu there or a page's
Shared dialog, never refused by the circles lock; a write keeps the other field; absent: shown, not locked; gone with
the station's other keys when it shows another story; FORMAT networks-25), `lock` (the circles lock, `{ on, by, at }`,
below; FORMAT networks-6), `look` (the headsets' three room settings, the room's default for subtitles, the two sound
switches and the circles walked into or asked first, `{ labels, cards, free, subs, sfx, voice, ask, vg, by, at }`;
`subs` since v215, FORMAT networks-61, is the default every headset shows until it chooses its own there, never sent
(`docs/agents/shell.md`, "Four headset settings"): set by anyone, from a page's Shared dialog or a headset's menu,
never refused by the circles lock; a room without it gives labels on top, cards in 3D, no subtitles at the start and
circles asked first, and leaves a sound switch it never wrote to each device; free moving turned off takes every `q`
out of the stations' places and panels in the same write; `ask`: "Circles asked first" below, FORMAT networks-33,
asked first by default since networks-35; `vg`: a number every press of Narration for everyone moves on, so each
headset's own narration in the room goes, kept by every write of `look`: "The narration" under "Sound effects", FORMAT
networks-36), and per area `rp.<id>` (an area's tape crosses: "Areas" below; FORMAT networks-41), and per shared space
`rf.<space id>` (the room's frame in it) and `rs.<space id>` (found split; FORMAT networks-9), `sg` (the room's
shared-space generation, `{ n, by, at }`), `near` (*Show on this network*, `{ on, by, at }`: absent or on, the room is
listed under *Rooms on this network*; set by anyone in the room, never refused by the circles lock) and `rid` (the
room's own id, ten letters written once by the page that made or holds it: a room joined again by itself can be told
from another room under the same code), `trk` (the PC's trackers in this room, `{ on, m: { a, b } | null, names, by,
at }`: "Vive trackers" below; set by anyone, never refused by either lock; FORMAT networks-38), `name` (a label for
the room, `{ v, by, at }`: "Room names" below), and `pcam` (the desktop preview camera's place, `{ p: [x, y, z], q:
[x, y, z, w], fov, ts, by }` in room coordinates: "The desktop preview camera" below; set by anyone, never refused by
either lock; FORMAT networks-48), `menus` (the headsets' menus, `{ full, by, at }`: absent or `full: false`, limited,
the default; `full: true`, every headset's full menu: "Limited and full menus" under "The headset's menu" below; set
by anyone from a page's Shared dialog or a full menu's Circles tab, never refused by either lock; FORMAT networks-60),
`same` (Everyone into one story, `{ on, st, story, by, at }`: every headset at the All stories circle `st` with `story`
until released; written only from a device in developer mode, never refused by either lock; FORMAT networks-69:
"Everyone into one story" below), `reset` (a one-shot stamp, `{ at, by }`: every other device in the room but the output
page back to the app's defaults once) and `fresh` (Defaults on joining, `{ on, by, at }`: every device that joins starts from the defaults),
both written only from a device in developer mode (FORMAT networks-70: "Everyone's settings back to the defaults" below),
`hush` (the room's join and leave sounds off, `{ on, by, at }`: no device in the room plays them; written only from a device
in developer mode; FORMAT networks-71: "The join and leave sounds" below), `rec` (Record every device, `{ on, by, at }`:
every device in the room records a run log while it is on; written only from a device in developer mode; FORMAT
networks-72: "Record every device" below), `storylock` (the room's story lock, `{ mode, by, at }`, `mode` `'all'`,
`'panels'` or `'scenes'`; `''` (written: the relay keeps such keys, never deletes them) or absent: off; set by anyone
from a page's Shared dialog or a full menu's Circles tab, never refused by either lock; FORMAT networks-79: "Two locks"
below). A station's clock `st.<id>.play` may carry `hold`
(`{ by, at }`, FORMAT networks-71: a pick held at 0, paused, until the presser's own copy has loaded, "A pick waits for the
presser's copy" below).
The current `FORMAT` is networks-80 (`shared.js`, 17 December 2026, v373, XM, extras as modules: a presence carries `x`, an extra's effects go on `x.<key>`, "Extras" in `docs/agents/shell.md`); before it networks-79 (16 December 2026, RL: the room's key `storylock`, "Two locks" below; SF: a station's view gains `sv`, and the shell compares each story's state version itself, "A story's state version" below: the last bump a story's state needs; networks-78, 12 December 2026, PR and AC: the room's keys `pres` and `storiesoff`); before that networks-77 (9 December 2026, v359, HB: the hidden-balls scene's cut a+b1, drawlab's `COLLAB_V` 3; networks-76, the same day, HB: the Draw lab's state gains its Hidden balls scene's controls, verdicts and pick in `ctl.hidden`, `COLLAB_V` 2); before it networks-75 (8 December 2026, V2: the studio's data network record `w.<id>` gains `grab` and `view` (`'edit'` when only editing may move it or change its view; absent, the default: anyone, a visitor too) and `card` (its node card's shared place, `{ p, q, ts, h }`), below; before it networks-74, P5: the studio's group record `g.<id>` gains `pf`, a placed prefab's link to its prefab, below; before it networks-73, NA: the studio's data network record `w.<id>` gains `nodeK`, `nodeB`, `picK`, `linkW`, `linkB` and `nameK`, its look, each when not 1, below; before it networks-72, v330: the room's key `rec`, below; before it networks-71, v329: the room's key `hush` and a clock's `hold`, below; before it networks-70, the room's keys `reset` and `fresh`, below; before it networks-69, the room's key `same`, Everyone into one story, below; before it networks-68, airports on the template, its `state()` the shared `XDEF` form, `{ v: 1, tab, scene, ctl, closeMode, closeK, closed, sel, pathEnds, hubsBy, color, pillars, routes, iso }`, airports by index; before it networks-67, step 17: a data network's record gains `kinds`, `hide`, `layers` and `marks`; networks-66, slice N2: the studio's data networks, `w.<id>` and their selection `wr.<id>`; networks-65, v297: the studio's link cards, `k.<id>`; networks-64, v259: the studio's networks, `n.<id>` and `nr.<id>`); bump it whenever the room's own keys or the studio's records change shape, or the state of a story with no `COLLAB_V` (since networks-79 a story's `state()` with a `COLLAB_V` is not in it: "A story's state version" below)
(every bump but networks-68 only added fields and keys; networks-68 changed airports' state; their history is in `docs/history/shared-rooms.md` and `docs/history.md`). The shell's own circles: an All
stories circle `st.<id>` = `{ story: 'all' | <a story's key>, kind: 'all', sync, arc, x, z, yaw }`, a lobby circle `{
story: 'lobby', kind: 'lobby', x, z, yaw }`, with the room's key `allp` (`{ by, at }`, `pg: 1` while the arc is a
page's); a studio circle made for a scene `{ story: 'studio', sc: true, x, z, yaw }`. The plan is
`docs/history/plans/shared-space-plan.md`.

### The units of shared.js

`shared.js` is one closure pasted from its 18 parts (`tools/shell/shared/`). Since the modularity and code review's row
11, step 0 (plan row MR, 18 December 2026), six of its units have written surfaces in `tools/shell/units.json`: what
each gives (its top-level names that code outside it names), what it takes (the closure's names declared outside it
that it names), and which fields of the room's state `C` it reads and writes. `node tools/shell/units.mjs --check` (one
of the cheap checks) refuses a crossing: code outside a unit naming one of its names not in its gives, a unit naming a
name or a field of `C` not in its takes, a `let` among its gives, and a const read while the closure loads before its
declaration has run. A unit reaches another only through what that unit gives and its own takes name; the takes only
shrink. Each unit is found by two anchors (its first and last top-level name, or a part's edge), so an edit elsewhere
in its part moves only its lines: `--check` says so and `node tools/shell/units.mjs --fit` fits them again, dropping a
name no longer used and refusing a new one with its line. The plan wraps talk, then the trackers, then camera mode and
phone AR each in an inner closure, one shell release each (`HOST.collab` and `HOST.room` keep every member); alignment
and the menu are written down only, until their takes fall. `CAM`, `PC` and `PCP` stay in part 01 because the saved places read `CAM.on` while `shared.js` loads (`tools/shell/README.md`, the recipe, step 1). Talk is wrapped since step 1 (`TALK`, "Talk" below), the
trackers since step 2 (`TRACKERS`, "Vive trackers" below), camera mode and the preview camera since step 3
(`CAMERA`, "Cameras for people outside the headsets" below), and phone AR (`PHONE`, `docs/agents/shell.md`, "Phones
and tablets"); for a
wrapped unit the check also holds its table, its alias line and its gives to one set of names. How the tool works and the TypeScript comparison run at
every wrap: `tools/shell/README.md`. The table (`--write-doc`; the names are in `units.json`):

<!-- units (tools/shell/units.mjs: written from tools/shell/units.json, never by hand) -->
| Unit | Lines (part:line) | Gives | Takes | C read | C written | Why a unit |
| --- | --- | --- | --- | --- | --- | --- |
| talk (inner closure `TALK`) | 18:1-798 | 40 | 14 | `code`, `id`, `snd`, `status`, `talk`, `via`, `welcomed`, `ws` | none | talk and live sound: the cleanest unit, its own state and wire; the first wrapped, an inner closure since step 1 |
| trackers (inner closure `TRACKERS`) | 11:483-976 | 25 | 53 | `code`, `id`, `local`, `pres`, `relay`, `via`, `welcomed` | none | the PC's trackers: their effect, their lining up and their drawing; an inner closure since step 2 |
| camera (inner closure `CAMERA`) | 16:1-1221 | 29 | 57 | 14 | none | camera mode and the preview camera: an inner closure since step 3; its state CAM, PC and PCP stays in part 01 (the room's places read CAM.on while shared.js loads) |
| phone-ar (inner closure `PHONE`) | 17:1-194 | `PH`, `phAR`, `phAsk`, `phSession`, `phShown`, `phState`, `phStep`, `phoneDev` | 33 | `code`, `rays` | none | a phone's AR session and its round menu: an inner closure since step 3 |
| alignment | 13:1-15:741 | 99 | 118 | 22 | 12 | the room's frame, areas, anchors and calibration, with HOST.room: written down, wrapped only once its gives fall (step 4) |
| menu | 08:1-09:1136 | 34 | 260 | 29 | `listing`, `rm` | the headset menu and its pages: written down, wrapped only once its takes fall (step 4) |

A unit marked as an inner closure keeps its own names inside it: the language, not this check, refuses code outside that names one. The check holds its table (`return Object.freeze({ ... })`), its alias line (`const { ... } = <its const>;`) and its gives to the same names, none a `let`.
<!-- /units -->

## The All stories circle and Back to the lobby

- All stories and Back to the lobby (the owner: a circle with all stories, like the single-player story menu, the default for new shared rooms; and a Back to the lobby circle). Two kinds of circle that are the shell's own, not stories: never in `stories/list.js`, never started
  (`HOST.start('all')` would refuse); `KINDS` in `shared.js` gives their look wherever a station's is taken (cards, rings,
  icons, the dialog and its map, the menu's lists, people and Follow lines): All stories (`'all'`, kicker *Every
  story*, a pale cyan-white `#cfeeff`, icon `all.stories`) and Back to the lobby (`'lobby'`, kicker *The lobby*, a soft
  green `#9fe5bf` (the design room has the gold), icon `all.lobby`); a key whose miniature's file is not here yet shows the glowing fallback. `lookKey(s)` is a
  station's kind, else its story; `runs(s)` the story it runs ('' for an All stories circle's cards and the lobby);
  `stTitle(s)` "All stories" (": <the story picked>"), "Back to the lobby" or the story's title.
  - The first headset adds one (`allFirst`, from the shell's tick): a headset in the room with the others (AR, or VR
    answered "in this room"; never one elsewhere), aligned, in its session, the circles not locked, in a room that has
    never had one put there by itself (`allp`, written in the same batch, so once per room: a removed one does not
    come back) and that has none (one added by hand on a page is enough), the conditions holding 1.5 s (a room
    refilled after a relay restart comes back empty first), once per page and room: an All stories circle 1.2 m ahead
    of its head along the floor (just outside the 1.1 m walk-in: one step and you are in it), facing away from it (its
    cards float ahead, as on the Stories screen), Own stories, always under one id (`all01`), so two headsets that
    place it at the same moment place one circle (the last writer's).
    - It is the room's arc (`arc: true`, below) when the room has no other circle, standing where the headset stands
      (not 1.2 m ahead: its cards then float about 1.25 m in front of it, as on the single-player Stories screen),
      else an ordinary circle 1.2 m ahead (`arc: false`); and a room a page started already has the page's arc, which
      the first headset moves to where it stands instead, as long as it stands where the page put it (`allp` with
      `pg`; `allp` is then rewritten as the headset's). Tests turn both off (`HOST.collab.autoAll(false)`, or
      `localStorage` `collabAutoAll` = `off` before the page loads: every device in `tools/collab.mjs` starts so, and
      its pretend headsets keep it off, unless the All stories round asks).

### The room's arc

- The room's arc (the owner: the room behaves as a shared single-player room, its arc dragged by anyone, a circle once another circle is placed or Arrange all runs; anyone may move it, the circles lock stops that). A room starts as a
  shared version of the single-player Stories screen: one All stories circle, `st.all01` with `arc: true` (`arcSt()`,
  `HOST.collab.arc()`), made by the first headset (`allFirst`) or by a page that starts a room or joins one with no
  stations (`pageArc`, from the pump: at the room's origin facing -z, once per page and room, after the room has been
  empty for 1.5 s, with `allp` `{ by, at, pg: 1 }` written in the same batch, so the first headset moves it in front of
  itself and a removed one does not come back).
  - Everyone is at it without walking in (`arcStep`, from the pump and every headset frame): every aligned headset in
    the room with the others (AR, or VR answered "in this room"; one elsewhere walks into it as into any circle) has it
    as its live station (`choose(id, 'arc')`: `C.live`, `C.mine`, so `cards()` is true, `away()` false and `place()`
    puts the rig at its spot: everyone sees the same arc of cards at one place in the room; presence says `st` is the
    arc), and every page follows it (`C.follow`) and shows its Stories screen (`pageCards`), no Follow needed, unless
    it left it by hand (Stop following, or a story of its own: `C.arcOff`, per room). A pick there plays for everyone
    at it (`allPickAt`, in front of the arc), and the story panel's Stories button goes back (`allBack`). `zoneStep`
    never walks into it (it is live anyway). In a headset at it nothing of it is drawn (`drawPreviews`: no ring, card or
    icon; its cards are the circle). Stories the host switched off in the room show no card there, nor at any All stories
    circle (plan row AC: "Stories switched off at the circles (developer mode)" below).
  - Dragging it: the grip on its cards (the story's own panels: the ray's `near` from `HOST.collab.ray`; since v362 also
    a card of the shell's Stories screen, whose hover is kind `home`: before, a grip on one grabbed nothing) or in an
    unseen volume round them (`arcHit`, `ARC`: 0.7 to 3.1 m from its spot along the floor, within 1.35 rad of its
    facing, 0.95 m below to 0.75 m above the eyes; generous, for one arc or two rows of cards), only while its cards
    show, carries it for everyone as a station is carried (`grabStation`, `carryStation`, `sendStation` with `ts` and
    `h`; the others' cards glide, `SHOWN`): the point held stays under the ray (`MV.off`, `offAt`), swinging round
    the hand as you point, pushed away as you raise the controller, turned as you twist. The trigger still picks
    cards (the shell claims no hover for the volume). Refused while the circles are locked (`refused`, its notice).
    Move here (the menu) and the page's room map move it too; every write of it carries `arc` (`stVal`).
  - Turning it into a circle: the first other circle placed (`add`: the page's Add, the headset's Add here, Studio
    here, the lobby, another All stories circle) or Arrange all (`arrange`) writes `st.all01` with `arc: false` in the
    same batch (`arcEnd`): an ordinary All stories circle where it stands (ring, card, icon; walk-in from then on;
    Arrange all leaves it where it is). Headsets and pages at it stay with it (a station is left only by walking into
    another one); a headset that took it as the arc (`C.arcd`, never walked into it) sees its ring, faint as your own
    station's, while it stands outside it (more than 1.1 m from its spot), so it knows where the circle is. Removing
    every other circle leaves it a circle. An arc beside another circle (two writes crossing) is turned into a circle
    by whoever sees it.
  - Older rooms: a room kept on a device or a relay (revived from a copy) whose only station is `all01`
    (kind all) without `arc` becomes the arc as it is joined (`arcStep` writes `arc: true`); one with other circles keeps
    it a circle. A room of another `FORMAT` is refused as ever (devices update).

### Walking into it, picking and the switch

- Walked into (as any circle), it is the headset's live station. Showing its cards (`HOST.room.cards()`), the story
  loaded hosts the single-player Stories screen there (since v294, R2, a headset that entered from the start page in the
  room has no story loaded until its first circle: the shell's own Stories screen, `HOST.home` *bare*, shows its cards
  there instead) (the stories open it while `cards()` is true, below; the
  shell's `place()` puts their rig at the circle's spot, so the cards float ahead of it), the scene hidden, the story
  paused, nothing synced (no story there: `synced` is false, nothing goes out), not away (`away()` is false, so the
  cards are pointable). `HOST.room.allHere()` is true while the live station is an All stories circle, cards or a story;
  `HOST.room.allBack()` sends it back to its cards, for everyone there.
- Picking (`allPick`, which `HOST.start` and the page's Stories screen ask first; `allPickAt(id, key)`): at an All
  stories circle a person's story (a card on the headset, the page's Stories screen while following it, the dialog's
  picker) never leaves the station: it is the circle's pick, written for everyone there, `st.<id>` with that story
  and, on its own keys, `st.<id>.play` `{ mode: 'story', t: 0, playing: true, at }` in the same batch (the relay drops
  the circle's other keys first: the epoch rule), so every headset and page at the circle switches to it from its
  start, playing, as a station given another story does. Since v329 the presser's own pick (it stands at or follows
  that circle and has not loaded the story yet) is written held, `{ mode: 'story', t: 0, playing: false, at: 0, hold: { by,
  at } }`, and starts once its own copy has loaded ("A pick waits for the presser's copy" below). The studio (a page that is
  not a story, `STORY_EXTRA`) is picked there too since v329 (`pickable`): the Studio card (among the earlier experiments since v404) opens the
  studio at that circle, its clock the studio's start (`startClock`: explore, nothing playing), the person still at the
  circle; before, `allPick` let `HOST.start` go on with a key outside `HOST.stories()`, `starting` took it for the person's
  own story and the headset left the circle (the owner, 8 December 2026, headset Barbara, main v327, room FJV: "it throws me
  out of the all-stories circle even"). With the switch on it joins the room's plain studio circle (`pageOne`), never a
  circle made for a scene; it opens as at a plain studio circle (no scene named: the studio's own scene list). The story panel's Stories button there (and *Back to all
  stories* in the menu's Circles tab, and *Choosing a story* in the dialog's picker) writes `story: 'all'` again: its
  keys go. Repeat does not run at a station (a story's end opens explore mode there, as at any circle).
- The switch (`sync`; *Own stories*, the default, or *With the room's circles*; `setAllSync`): the menu's Circles tab
  at that circle (a row under the two locks, beside *Back to all stories*) and the circle's row in the page's dialog;
  never refused by either lock.
  - With it on and a circle of the picked story in the room (not an All stories one; the first by id), the All stories
    circle joins that circle's session (`sessOf(s)`, `sesSt()`: the station whose keys hold the clock, explore state,
    view, scene place, panel, panels and lock (`st.<other>.*`) and its effects (`e.<other>`); `liveSt()` stays the
    circle you stand in, for the rig, the sound zone, the cards, the people drawn and your presence's `st`), so people
    at both circles see the same moment and what one changes the other sees; the panel and scene are placed relative
    to each circle's own spot. A pick in sync mode writes only the circle's story (never the other circle's clock);
    with no such circle it runs on its own keys.
  - Turned off with a story running in a linked session, its own keys are seeded from where that session is (its
    clock, explore state, scene place, panel, view, panels and lock; own ones that session does not have go), so the
    story goes on and nothing jumps. A linked circle that goes (removed, or given another story) leaves the circle on
    its own keys: the people at it write its clock and explore state from where the story is with them, so they stay
    together. Moving an All stories circle (the grip, the map) writes its story and switch as the room has them at
    that moment (`stVal`), never an older pick back. When the live station's story or session changes with the story
    already loaded, the room's clock and state apply at once (`C.liveSig`).

### Back to the lobby, pages and Add

- Back to the lobby: walking into it ends the headset's live station (no story: away, the story hidden, paused and
  silent, nothing of it goes out), and the room shows as before any circle (every ring, card and icon, everyone
  drawn); it is never a live station itself, its own ring, card and icon stay, and walking into a story circle after
  enters it as usual. No automatic lobby circle (the owner: "no automatic placement for now"). It is walked into with
  the circles asked first too, its ring hidden then (the owner: in the lobby the headsets go to the lobby automatically: "Circles asked first" below). Going to it,
  by walking in or *Go in*, in either mode, calls the story loaded's optional `lobby` hook (`HOST.cur.lobby()`, in its
  returned object; the studio's forgets what this headset has seen there, its cubes starting afresh).
- Pages: a page following an All stories circle shows its Stories screen while the cards show (`pageCards`; a pick
  there is the circle's) and follows the story picked as any station (in sync mode, the linked session); the room's
  arc is followed without Follow (above). The dialog's row of an All stories circle has a picker (*Choosing a story* or
  a story) and its switch (the arc's says it is for everyone in the room until another circle is added); the lobby's row has no
  Follow, Panels or Lock (only Remove), and a click on its dot follows nothing.
- Add (the dialog's picker and the headset's *Add here* page) offers *All stories* and *Back to the lobby* after the
  studio; moving, turning, removing, the circles lock and the map work on them as on any circle (a move keeps
  `kind`, `sync` and `arc`: `stVal`). Arrange all leaves both where they are (and turns the room's arc into a circle).

### Everyone into one story (developer mode)

- Everyone into one story (the owner, 7 December 2026: "i have for example 20 headsets in one physical room and i want to
  put them all in the same story as if they clicked the card and entered it, should be not a lot of effort", "put in
  developer menu so not everyone can access it easily"; asked how: one shared scene at the room's All stories circle,
  "locked until i release and the other rooms cards are not even visible during that"). The room's key `same`, `{ on,
  st, story, by, at }` (FORMAT networks-69; never in a story's `collab.state()`), written only from a device in
  developer mode (`devOn()`, `docs/agents/shell.md` "Developer mode") and never refused by either lock (`sameSet(key)`,
  `sameRelease()`, `sameKey()`, `sameNow()` in `shared.js`).
  - The controls: the full headset menu's Debug tab, in developer mode, has *Everyone into one story* beside *Bench mode*
    (one row, so the tab stays as tall as it was; greyed outside a room; *One story: on*, lit, while it holds), which
    opens a page in place of the tab (`sameOpen`, `samePage`, `PNL.page` `same`, as Notes and the Test list): a line on
    what it does, while it holds *On: <story>, set by <name>* and *Release*, the stories two to a row (the one picked lit;
    at first the story on, else the story here), *Everyone into this story* and *Back*; since v404 one set at a time (`same:set:exp`, `same:set:main`; at first the picked
    story's: with every experiment on it the page ran off its canvas); its buttons `same`, `same:pick:<key>`,
    `same:go`, `same:release`, `same:back`. The page's Shared dialog has a row of its own (`.sh-same`, under the menus'
    switch; shown only in developer mode, its `hidden` made to hold by `#shared .row[hidden]`, since `#shared .row`'s flex
    beat the browser's own rule until 8 December 2026): a story picker (`#shSame`), *Everyone into this story* (`data-sh="same"`), *Release*
    while it holds (`data-sh="samerelease"`) and a line saying who set it. A device without developer mode has neither, and
    its `sameSet` is refused.
  - On (`sameSet(key)`, one batch): the room's All stories circle (the arc, else `all01`, else the first one) gets the story,
    with its switch off (Own stories: so the story always runs on its own keys from the start, never joining another
    circle's session), and `st.<id>.play` `{ mode: 'story', t: 0, playing: true, at }`, as a pick there (`allPickAt`, the
    relay's epoch rule); pressed again for the story it runs, the story starts again. A room with no All stories circle
    gets one where a page makes the room's arc (`all01` at the room's origin facing -z, `pageArc`'s place; the arc itself
    when the room has no circle, `allp` `{ pg: 1 }` with it so the first headset moves it in front of itself as ever;
    otherwise an ordinary circle beside the others, `allp` written if the room never had one).
  - Everyone into it (`sameStep`, from the pump and every headset frame): every headset in a session in the room takes that
    circle as its live station at once and keeps it, wherever it is (another circle, the lobby, no circle yet, the shell's
    Stories screen, a VR headset elsewhere), as the room's arc is taken (`choose(id, 'same')`: `C.arcd`, so its ring shows
    while you stand outside it); so do late joiners, a headset whose session starts while it holds, a reload and a room
    refilled after a relay restart (the key is one of the room's). A page (and a camera) follows it once for every write
    (`HERD.took`, the write's `at`): it may follow another station by hand after, and a page that follows a person stops.
  - Locked until released: walking into any circle does nothing, the lobby's neither (`zoneStep`; a circle you stand in
    meanwhile goes into `C.stood`, so after the release it waits until you have stepped out of it, as after *Go in*); in a
    headset *Go in* and the question (`askOpen`, `askGo`), Back to the lobby and *Leave the circle* (`toLobby`) and a story
    started by hand (`allPick`, which `HOST.start` asks first: any story but the one that circle runs; a request of the
    room's, `C.going`, for a story the circle no longer runs is dropped quietly) are refused; on any
    device another story picked at that circle (the story panel's Stories button, *Back to all stories*, the dialog's
    picker: `allPickAt`) and removing the circle (`remove`) are refused, and a page at that circle picks no story of its own
    there. Each says so (`sameSay`): the notice *Everyone is in one story* (*Everyone is in this story until the host
    releases it.*) in a headset, the page's toast on a page. The story's own play, pause, Start again and explore work as
    ever, with the room's usual rules (the circles lock, the story's lock).
  - Its circle's story kept: every path that changes a circle's story goes through `allPickAt`, which refuses it there (the
    dialog's per-circle picker too; Arrange all touches no All stories circle, and `allFirst` and `pageArc` make one only in
    a room with none). Should the record change anyway (written from another device by some other way), the device that set
    the key puts the story back, from its start, once for each change (`sameFix`, from `sameStep`, `HERD.fix`); while that
    device is away the circle's story is followed as it is.
  - Nothing of the other circles in a headset while it holds (`hidingOthers`, as the studio's `hideOthers`): their rings,
    cards and icons, the lobby's too, are neither drawn nor pointable (`r.hid`); that circle's own as ever; people stay
    drawn. Pages are as ever (their dialog and map show every circle).
  - Release (`sameRelease`): `same` written with `on: false`; everything as before, everyone staying at that circle with its
    story, free to leave as usual. A circle removed while it holds (an older device) leaves it without effect (`sameNow` is
    null): the page and the dialog say so, and Release clears it.
  - Tests: `tools/collab.mjs --same` (`sameRound`, also in the main run: about a minute and a half): a page in developer
    mode and two pretend headsets at their seats, one in a story's circle and one in none; a page without developer mode has
    no row and its `sameSet` is refused; on from the dialog with the circles locked, both headsets are live at the circle
    made at the room's origin with the story from its start, playing, the page following; nothing of the other circles
    drawn or pointable; walking into a
    circle and the lobby does nothing; the Stories button, Back to the lobby and another pick there are refused with the
    notice; a headset in developer mode has the Debug tab's row and page; a late page follows at once and, as its headset
    session starts, is live there; a relay restart keeps it (the key refilled, every headset still held, the other circles
    still hidden); the circle's record written with another story from another device is put back by the page that set it,
    every headset in the story again; a reload is a late joiner (a page opened with the room's link), so not run apart;
    Release from the headset's page gives everything back (everyone still at the circle,
    the other circles' icons back), and a headset that steps out of the circle it stood in and back walks into it. How it
    feels with twenty real headsets, the notices and the page in a headset are untested on a device.

### Presenter mode (developer mode)

- Presenter mode (plan row PR, for the event of 14 December 2026; the owner, 12 December 2026: "A switch for presenter mode
  (where everyone can be put into one story by the host) where noone can use their hands or has beams but the presenter";
  asked: whoever switches it on presents, the same page hands it to anyone in the room; everyone else keeps their own menu,
  its ray inside it only; the staff hold stays the way out). The room's key `pres`, `{ on, id, nm, by, at }` (FORMAT
  networks-78; never in a story's `collab.state()`): `id` the presenter's device id (`C.id`, as `same.by`), `nm` its name
  as written (said while that device is away), `by` who wrote it, `at` when. Written only from a device in developer mode
  (`devOn()`), never refused by either lock (`presSet(on, id)`, `presWho(id)`, `sameSet(key, { pres })` in one batch with
  `same`), and by a presenter's own page back after a reload (`presBack`). It holds only while Everyone into one story
  holds (`presNow()` needs `sameNow()`; it stays on across story changes while that holds), and Release (`sameRelease`)
  writes it off in the same batch; Everyone into this story pressed afresh (one story not on yet) without the switch
  writes a leftover one off. A device of networks-77 is refused by the room (FORMAT), so no headset ignores it.
  - The controls: on the headset's one-story page (Debug tab, *Everyone into one story*, developer mode) under Release a
    row *Presenter mode: on / off* (`same:pres`) and, while on, *Presenter: <name>* (`same:presenter`, *(away)* while
    that device is not in the room), which opens *Who presents* (`presPage`, `PNL.page` `pres`, Back to the one-story
    page): a line on what it does, an amber line while the presenter has left, is not heard from or is a page (no headset
    points then), everyone in the room but cameras and the output page two to a row, headsets first (`pres:<id>`, the
    presenter lit, *(you)*, *(page)* for a laptop or a phone outside AR, *(elsewhere)* for a headset not in the real room
    marked: `presPeople`, `presLabel`) and Back (`pres:back`). The *Presenter:* button says *(away)*, *(not heard)* or
    *(page)* likewise. The page's Shared dialog has a row of its own under
    the one-story row (`.sh-pres`, shown only in developer mode): *Presenter mode: on / off* (`data-sh="pres"`), a picker
    of who presents (`#shPres`, shown while on, headsets first, labelled as on the headset's page, the presenter marked *:
    presenting* or *: presenting, not heard from*, an away presenter listed as *: presenting, has left*) and a line saying
    who presents: a page presenting says that no headset points in the scene until it is handed to a headset; one not
    heard from says so (a reload or a dropped connection). Before one story is on, the switch only says whether
    *Everyone into this story* switches it on with it (`HERD.pres`, this device's, not the room's), presenting from this
    device; while one story holds, it switches at once. The dialog's people list marks the presenter.
  - Who presents: by default the device that switched it on (a page too: then nobody in a headset points until it is
    handed on; the headsets are told *The host is presenting*, `presOnPage`). Handed to anyone in the room (headset, phone
    or page) from either list. The presenter leaving or reloading keeps presenter mode on and gives nobody else their
    hands: both lists say it has left, and the host picks another, or the presenter's own page takes its place back after
    its reload (`presBack`: `sessionStorage` `collabPresMine` keeps the room and the id it presented as, since `C.id` is
    made per page load; once for each write of the key, while that old id is not in the room, or is still listed but not
    heard from: `presQuiet`, its presence lapsed (3 s for a headset, 8 s for a page) and 4 s more, `PRS.q`. A reload
    closes its socket and leaves at once; a dropped device the relay keeps listed until its socket times out, up to 40 s,
    and a page whose sends stopped while its browser still answers the relay's pings for good: never while the old id is
    heard, so two pages never both take it). While the presenter is listed but silent, the dialog and the headset's pages
    say *not heard from* (log `presenter: quiet`). Late joiners, reloads and a room refilled after a relay restart read the
    key as any of the room's.
  - On every headset in a session that is not the presenter (`presBlocked()`: not a camera, not a page; from the two keys
    alone, `same` and `pres`, so a headset that joins or reloads is held as soon as it reads them, before its stations are
    shown; nothing allocated, as the ray, the rays drawn and the sticks ask it every frame; a phone in AR counts as a
    headset, as for Everyone into one story, and a phone's page outside AR as a page): `ray()` takes
    everything but its own menu and questions (`PRS_OWN`: the menu `panel`, `ask`, `eye`, `wel`, `perf`, calibration's
    `mark`, `check`, `area`, `pcam`) as the shell's at the controller (`presRay`: no ray drawn, nothing pressed, as a
    spaceship's controller; a short 0.6 m ray to nothing while its menu is open, so the menu can be found; one answer kept
    per controller and filled again each frame, `presRay`, `presMirror`), so the
    story's panels and scene, the Stories cards (`home.js` asks `HOST.collab.ray` first), the circles and the arc and the
    studio's items get no ray and no press; the Story tab's copies of the story's panels take the ray as kind `mirror`
    and press nothing; `press()` refuses with the notice *The presenter is pointing* (*Only the presenter can press
    things now. Your menu still works.*, at most every 6 s, never for a tracked hand's pinch); the panel pinch and the
    phone's tap on a story panel do nothing; the grip is locked (`HOST.room.gripLocked()`, so `HOST.anchor.locked` and
    every story's and the studio's grip carry nothing, its own panel neither; `gripHint` says why); no circle is carried
    (`grabStation`; one carried as it begins is put down where it is); the limited menu's Play and Start again are greyed,
    Recenter refused; its sticks turn no story's view (`HOST.room.sticksLocked()`, asked by the engine's `xrPoint` before
    an explore view's spin and zoom and by the dive's own stick, as while the sticks move you; `viewSync` puts the room's
    view back all the same); its story's state goes out to nobody, and a copy changed by any other way is put back to the
    room's at most once a second (`statePoll`, log `presenter: put back`; never again for nothing while it reads as just
    after the last put back of the same value; `stateApply` keeps none of its own fields); no extra starts (the
    spaceship, the cat: the stick's click refused with the notice, its menu row greyed, saying why; one that is out stops).
    Walking
    and turning with the sticks are the shell's and stay. The staff hold (both sticks 2 s) still
    gives the full menu: its hands stay held, but its Debug tab (developer mode) can take presenting, hand it on, switch it
    off or Release.
  - Notices (`presStep`, from `sameStep`): once as it reaches a headset, *The presenter is pointing* (*Your menu still
    works.*), or *The host is presenting* (*Hands are off in the scene while the host presents from a page. Your menu still
    works.*) while a page presents, again as it turns from one to the other; to the presenter, *You are presenting* (*Only
    your ray and presses act in the scene now.*); as it ends, *Presenter mode is off*. A refused press says the same title
    (`presTitle`). Log lines: `presenter` (each write), `presenter: here` (as it reaches or leaves a device, `as`: `me`,
    `other`, `host` or `off`), `presenter: refused`, `presenter: back`, `presenter: quiet`, `presenter: put back`.
  - Rays: every device draws nobody's ray or dot but the presenter's (`drawPeople`, its count `HOST.collab.peopleDrawn()
    .presHid`; a page's map `drawMap`; both from the keys alone, `presId`); heads, hands and bodies as ever, and every headset still sends its hands, so the
    presenter is free to hand it on at once. Pages and cameras keep every control.
  - Hooks: `HOST.collab.pres()` (the key with `me`, `here`, `blocked`, or null), `presSet(on, id)`, `presWho(id)`,
    `presBlocked()`, `presOpen()`, `sameSet(key, { pres })`, `HOST.room.sticksLocked()`. Nearly everything goes through the
    shell's `HOST.collab.ray`, `press` and `HOST.room.gripLocked`, which every story, the studio and `home.js` already ask;
    the one engine change is `sticksLocked` in `xrPoint` (`tools/engine/e5_xr.js`, so `engine.js`) and the dive's
    `diveSticks` (`packages/dive/src/engine/e2_scene.js`), both asking it only where the shell has it.
  - Tests: `tools/collab.mjs --presenter` (`presRound`, also in the main run, about 20 s): a page without developer mode
    has no row and is refused; from the page's dialog (developer mode) the switch and Everyone into this story at once, the
    key naming the page, two pretend headsets aligned, pulled in, held and told; the page reloads and takes its place back;
    handed to the first headset from the dialog's list; both walk into the circle; the second headset's ray is not drawn,
    its press on the story's panel changes nothing (with the notice), its grip carries nothing, its limited menu greys Play
    and Start again, opens with its ray on it (a short one off it) and a press there works; the presenter's press works for
    everyone, its grip carries, and it sees the other's presence without its ray; handed to the second headset from the
    first one's Debug page, they swap; a third headset joining while it holds is held as soon as it reads the keys, told
    and pulled in, its menu's Spaceship button greyed and its explore stick spin locked (the presenter's neither); the
    presenter's page closed: it stays on, the headsets held, the dialog and the one-story page say it has left; handed to
    the page, the headsets told the host presents; the presenting page stalls (it sends nothing, the relay keeps it
    listed) and a new page with its `sessionStorage` takes its place back while the old one is still listed; Release from
    that page ends it and gives everyone's hands back (about 60 s; `--shots`: `pres-1-page.png`, `pres-2-people.png`,
    `pres-3-dialog.png`). Not in the round: a relay restart (the key is refilled as every key is), the studio, phones in
    AR (treated as headsets), the stick's click for an extra (the same `presBlocked`), a story's state put back (no story
    changes its state by itself under the round's hands). `home.js`'s cards are not on show while one story holds (Back
    to all stories is refused), and `ray()` never asks `home.js` for a held headset. How it feels with real headsets, the
    notices and pinch with tracked hands are untested on a device. On bench headsets (by hand only): `node tools/bench/bench.mjs run presenter
    --hs q3x,q2s` (`bench/plans/presenter.json`, `tools/bench/SPEC.md` 43, with stories switched off below).

### Stories switched off at the circles (developer mode)

- Stories switched off at the circles (plan row AC, for the event of 14 December 2026; the owner, 12 December 2026: "The
  ability to deactivate things from the all story arc in shared rooms, list with tickboxes"; asked: developer mode, as
  Everyone into one story, the whole list in the page's Shared dialog and a page of the headset's Debug tab with the same
  list, the room's and kept with it; every All stories circle and the arc in that room, on headsets and pages alike; a story
  already playing keeps playing; single player and other rooms never change). The room's key `storiesoff`, `{ off, by, at }`
  (FORMAT networks-78; never in a story's `collab.state()`): `off` the keys of the stories switched off (a story package's
  key, or `studio`), sorted, `by` the device that wrote it, `at` when. Written whole and at once (no Apply button: a tick
  is one write, so two hosts ticking at the same moment can cross, the last writer's list standing, and both lists show
  it), only from a device in developer mode (`devOn()`), never refused by either lock (`soffSet(key, off)` for one story,
  `soffSet([keys])` for the whole list, Show all `soffSet([])`, in `shared.js`). Read with every field checked (`soffKey()`:
  an object with an array `off`, a string `by` and a number `at`, else no key; each entry a lower-case key of at most 48
  characters, at most 200, any other entry dropped); a key this device does not know (a newer device's story) is kept as written in its next write
  and leaves no card out. Late joiners, reloads and a room refilled after a relay restart read it as any of the room's keys.
  - What it does (`soffStep`, from the pump, also outside a room): the Stories screens of the room's circles leave the
    switched-off stories' cards out: a headset's in that room (in a session, not a camera) everywhere, its arc of cards at
    any All stories circle or the arc (the shell's, `home.js`, and a story's own fallback, both from `HOST.menu.cards()`),
    and a page's only while it is at or follows an All stories circle (`soffAt`: the live station its own or the one it
    follows is of that kind; a page that unfollows, or is at a story's own circle, or outside any circle, shows every card,
    its own pick being its own) (`HOST.cards`, `pageCards`): `index.html`'s `HOST.menu.cards()` asks
    `HOST.collab.cardsOff()` (the Set this device leaves out now, `null` elsewhere) and filters the main set, the
    Experiments, the earlier ones and the studio's two link cards (Studio, Tracker guide: both open the studio in a room, listed while
    the Stories screen shows them, `HOST.meta`, as `index.html`'s own list); the page's developer mode's hidden cards
    (`HOST.cards`, not on the tick list) are filtered by the same Set; the Experiments card shows while its set has a card
    left. As the key changes, as the device joins a room with it and as it leaves (the room's code gone), and as a page
    comes to an All stories circle or leaves it, `HOST.listRev` counts up (the arcs of cards built again where they show:
    the stations' icons are not redone for it) and `HOST.cards()` runs; the log line `stories off: here` (the list, how
    many, who wrote it). Leaving the room shows every card again. Before the room's welcome no pick is a circle's (the
    stations and `storiesoff` come in the same welcome), so no card shows that should not.
  - Every story off: no card at all (`HOST.menu.none()`); the Stories screen's title says *No stories here*, the page's
    Stories screen shows the line *The host has switched every story off in this room for now.* in place of its cards, and
    the headset's shell Stories screen (`home.js`'s `drawHead`) the same line in place of the hint, until one is back.
  - A pick refused: a story switched off picked at an All stories circle (a stale card, two writes crossing, the address
    on a page following the circle) is refused, with the notice *Switched off here* (*The host has switched this story off
    in this room.*) in a headset or the page's toast (`soffSay`, log `stories off: refused`): `allPick` (what `HOST.start`
    asks first) answers that it took it, so the story never starts as the device's own instead, and `allPickAt` (the
    dialog's picker, the hooks) writes nothing. The dialog's per-circle picker of an All stories circle offers no story
    switched off (the one the circle runs stays listed). *Choosing a story* (back to the cards) is never refused.
  - Kept as they were (the host's tools): a story already playing at a circle keeps playing (nothing of its station
    changes; its people see the cards without it once they go back to them); Everyone into one story's list (the headset's
    page and the dialog's picker) and its `sameSet` keep every story, so the host can still put everyone into a story the
    circles do not show; Add and Add a station keep every story (a story's own circle is not an All stories circle); a
    page's own pick outside an All stories circle is its own.
  - The controls: the page's Shared dialog has a row of its own under the presenter row (`.sh-off`, shown only in developer
    mode, as `.sh-same`): *Show all* (`data-sh="offall"`, greyed while every story shows), a line saying what it does and who
    changed it, and every card a circle shows as a tick box (`data-shoff="<key>"`, ticked while shown), under *Stories* (the
    main set) and *Experiments* (every experiment, the earlier ones among them, then *Studio, Tracker guide*); a change is written at once
    (`soffList()` gives the list: `{ key, title, set }`). In a headset the Debug tab has no room for another row (about 1,890
    px of 1,920 at its tallest, above: "The menu: Debug tab"), so the page is entered from Everyone into one story's page:
    under the presenter row *Stories at the circles* (`same:off`, lit while some are off, its note beside it) opens it
    (`soffOpen`, `soffPage`, `PNL.page` `off`): a line on what it does, *Show all* (`off:all`) with a note beside it, the
    main stories or the Experiments set (one at a time, so the page stays short, about 1,100 px: `SOFF.pg`), their cards
    two to a row (`off:key:<key>`, lit while shown, *Off:* before the title and faint while switched off, so a long title
    cut at the button's edge still says it; a press switches it for the whole room), the other set (`off:set:exp`, `off:set:main`) and Back to the one-story page (`off:back`). Log lines: `stories
    off` (each write: the list, how many, how many before), `stories off page`.
  - Hooks: `HOST.collab.storiesOff()` (the room's key, or null), `storiesOffSet(key, off)` or `storiesOffSet([keys])` (false
    without developer mode or a room), `storiesOffAll()`, `storiesOffList()`, `storiesOffOpen()` (the headset's page, in a
    menu already open: opening the menu shows a tab's first page), `cardsOff()`.
  - Tests: `tools/collab.mjs --arcoff` (`arcoffRound`, also in the main run, about 30 s): a page in developer mode starts a
    room (its arc), a second page and a pretend headset aligned at the arc show its cards; a page without developer mode
    has no row and is refused; keys of a bad shape (a string, a bare array, `off` not an array, `by` not a string, no `at`,
    entries in capitals, numbers, paths, empty or null) switch nothing off; the arc plays a story for everyone; two stories unticked in the first page's dialog (one of
    each set, the one playing among them): the key written at once, every device leaving them out, the story still playing
    on the headset and both pages; back to the cards, the second page's Stories screen and the headset's arc (both sets)
    miss them; the headset's stale card and a page's pick are refused (the notice); the second page reloads and still misses
    them; the headset's Debug page (developer mode, from the one-story page, both pages within 1,920 px) lists every card,
    the two unlit, and switches one back on; every story off, the page's line and the headset's title; a page that
    unfollows the circle shows every card and follows it again to none; a page that leaves the room shows every card; Show all on the headset's page brings them back (`--shots`: `arcoff-1-dialog.png`,
    `arcoff-2-page.png`, `arcoff-3-headset-page.png`, `arcoff-4-none.png`). Not in the round: a relay restart (the key is
    refilled as every key is), several All stories circles at once (one filter for every Stories screen of the device), the
    studio's cards switched off alone, two hosts ticking at once (the last write stands), presenter mode with the Debug
    page, a real ray's press on a card. How the headset's page and the empty arc look and read in a real headset is untested
    on a device. On bench headsets (by hand only): `node tools/bench/bench.mjs run presenter --hs q3x,q2s`
    (`bench/plans/presenter.json`, `tools/bench/SPEC.md` 43, part B: the cards while a story plays, the arc, a pick refused).

### Everyone's settings back to the defaults (developer mode)

- The owner, 8 December 2026, after trying `main` with several headsets: "what i wanted was one toggle in the developer menu
  where i can reset all settings of all joined headsets to their defaults, like sometimes one is in developer mode etc, for
  some rooms i would even like it if joining them just sets everything to default"; asked, what resets: "All, dev mode
  off"; who: "Everyone but me"; on join: "Both" (a switch for a running room, and a word in the room's link); devices:
  "Headsets only". v328, FORMAT networks-70 (`shared.js`, `DEF`, `defStep`, `settingsDefaults`, `SETTINGS_DEFAULTS`).
- The controls (developer mode, in a room; greyed outside one): the Debug tab's row *Everyone into one story* | *Reset
  everyone's settings*, then *Defaults on joining: on/off* with its line beside it (buttons `resetall`, `freshjoin`); the
  page's Shared dialog has a row of its own under the one-story row (`.sh-defaults`, shown only in developer mode;
  `data-sh="resetall"`, `data-sh="freshjoin"`, its line `.sh-defsay`). A device without developer mode has neither, and its
  `resetAsk` and `freshSet` are refused (`false`).
- *Reset everyone's settings* asks once more: the first press arms it for 3 s (*Sure? Press again*, amber), the second
  writes the room's one-shot key `reset` `{ at, by }` (`resetAsk`, `resetAll`) and says so to the presser (*Everyone's
  settings reset*). Every other device the reset reaches (below) resets once for each new stamp it sees while it is in the room
  (`defStep`, from the pump): a stamp that was there when it joined (a later joiner, a reload, a page joined by hand) never
  acts, nor one older than 2 minutes met after a socket's reconnect (`DEF_STALE`); the presser (`by`) never. A socket's
  reconnect is no join (`C.joinN` moves only in `join()`), so a stamp written while a headset was away a moment, under 2
  minutes old, still acts. Each page remembers the newest stamp it has seen in each room (`DEF.top`): a stamp not newer
  than that (an older one, or the same brought back as pages publish again what a restarted relay lacks) never acts again.
- *Defaults on joining* writes `fresh` `{ on, by, at }` (`freshSet`), kept by the room while it lives (a relay restart
  refills it as every key). A device whose page joins the room while it is on resets once as it joins: once a page load and
  room (`DEF.joined`), so a socket's reconnect of a live page does not, but every page load into the room does (a reload, a
  new release, Update the room); the output page never. The device that switched it on is never reset by it, also after its own
  reloads: it keeps the rooms it switched on in `localStorage` `roomFreshMine` (at most 20, each `{ c, at }`: the code and
  its switch's stamp; never the relay's password). It is the switcher only while the room's `fresh.at` is that stamp: a
  code reused by a later room, or the switch written again by another device, is not its any more (and the entry goes),
  and the line beside the switch names whoever wrote it. Off again from any device in developer mode.
- The link's word: `#s=XYZ&fresh` (read in `boot` with the address's other words, `DEF.link`) makes the device that opens
  it start from the defaults as it joins that room, once a page load, the switch on or off. The page's own address never
  carries it (`hash()`: Quest shared spaces are per page URL, and a reload must not reset again by the link); the Shared
  dialog's *Copy link* (`link()`, `HOST.collab.roomLink()`) adds `&fresh` while the switch is on, and the dialog's line says
  so.
- Who is reached (`resetDev`; the owner, 17 December 2026: *Every true setting*, "on pages and preview cameras in the room
  too"; the modularity and code review, plan row MR, row 9): every device in the room but the output page: headsets,
  pages, phones, cameras and the desktop preview camera. Until then headsets only (`headsetDev`, still `defaultsState().headset`).
- What is reset (`SETTINGS_DEFAULTS`, one list, live through the setters the menu uses, no reload; `HOST.collab.defaultsList()`):
  every true setting, each a def of `HOST.settings` (`shell.md`, "Settings (`HOST.settings`)"), but the two in
  `SETTINGS_SKIP` (`HOST.collab.defaultsSkip()`, each with its reason): anchors (`xrAnchor`: the scene stays where this
  headset placed it) and the copy of three.js (`threeRev`: taken only at a reload, and the default anyway with developer
  mode off). `node tools/shell/test-settings.mjs` checks that every def's store key is in exactly one row or the skip list,
  so a new setting needs its row. The rows:
  labels on top, cards in 3D, moving free, subtitles off, sound effects on, narration off in a headset (this headset's own:
  `xrLabels2`, `xrCards`, `xrFree`, `xrSubs`, `sfxOn`, `narrationOn2`, `xrNarration2`, its narration and subtitles chosen for a
  room, `xrNarrRoom`; `HOST.xr.ownDefaults`); sound on in a headset session, off on a page until turned on there, the sound
  engine automatic (`xrMuted`, `HOST.audio.xrDefault`; `narrationMuted3`, `soundEngine`, since row 9); the
  effects' volume 75 % (`sfxVolume`); the frame-rate read-out off (`xrFps`); My body off (`xrBody`); Sharp text as the
  browser has it by default, its size too (`xrSharp2`, `xrSharpSize`, `HOST.xr.sharpDefaults`); moving with the sticks off,
  turning smooth (`xrWalk`, `xrTurn`); Real world hides at its default and Smooth edges on (`xrOccl`, `xrOcclSmooth`,
  `HOST.occlusion.defaults`, or the keys dropped while `occlusion.js` is not loaded); panels shown in every story (this
  device's own `xrPanels`, `HOST.panels.defaults`); Slideshow off and Repeat off (`slideshow`, `slideshowStories`,
  `storyRepeat`); My menu: only me (`xrMenuShare`); the room's live sound auto (`liveSound`); Talk off, its microphone on for
  the next time (`talkOn`, `talkMic`, `talkRoom`); a staff unlock of the full menu ends (the room's limited menu again);
  People: same circle, Bodies on, Trackers hidden, All rings shown off (`collabPeople`, `collabBodies`, `xrTrackers`,
  `collabRings` since row 9); focus mode as the device has it by default (`pageFocus`, since row 9); the preview camera's
  speed normal, keys smooth, the mouse caught by a click, its labels and cards shown (`collabPcam*`, since row 9); the refresh rate 90 Hz
  (`xrHz`); foveation auto, resolution auto, automatic quality on with its rate step *first* (`xrFov`, `xrScale`, `xrAuto`,
  `xrRateStep`), and the next session's 0.9 that automatic quality learned forgotten (`xrAqScale`,
  `HOST.xr.scaleNextForget`); developer mode off (`devMode`). A room's own values stay the room's and keep showing there (look's labels,
  cards, free moving and sound effects, the subtitles' default, a station's panels, the room's narration).
- Never reset: the relay's password (`relayTokens`), the bench (`benchOn`, `benchRoom`, `benchJob`, `benchBorrow`, `perfRun`:
  a bench headset stays in bench mode), the packages' caches (`pkgMains`, `pkgAll`), the person's name and colour, the room
  kept and its places, anchors and placement (`xrAnchor`, `xrPlace`), the copy of three.js (`threeRev`), the room's
  alignment and calibration (marks, `roomFrame`, the shared space's switch), the menu's place and its tab, Record a run,
  the test switches (`collabAuto*`, `collabAskDefault`, `collabMenus`, `tutorialHold`, `runAuto` ...), and the output
  page.
- A headset in bench mode (also while it comes on, `HOST.benchSoon`, or a job holds it) or on a performance run is never
  reset at all (`defHeld`): bench mode needs developer mode and ends without it (`extras/bench/bench.js`), and a performance run sends
  its results only in developer mode. It logs `settings defaults: not on this headset` `{ why, held }`
  (`defaultsState().held`).
- Each device reset says so: the notice *Settings back to the defaults* in a headset session (the page's toast on a
  Quest's flat page), naming why (the room's reset, the room's Defaults on joining, the room's link); logged as `settings
  defaults` `{ why, n }`. `HOST.collab.defaults(why)` resets this device now (tests), `defaultsState()` says `{ headset,
  reached, last, due, base, armed, mine, link, held, top, now }`. On the Debug tab in developer mode a room's note (`C.note`) is one
  line, so the tab with every developer row fits its 1,920 px (the page's Shared dialog shows the note whole).
- Tests: `tools/collab.mjs --reset` (`resetRound`, also in the main run): a page, a pretend headset in a VR session and a
  Quest's page (a headset by its user agent), each in developer mode with one value in every row of `defaultsList()` changed
  (the round knows the rows' count, so a new row needs its line there) and a few kept keys written (the bench's among
  them); a stamp older than 2 minutes resets nobody; the pretend headset's Debug tab has the new rows (Places and areas a
  page of its own) and fits its 1,920 px (`S.need`), a three-line room note adding one line; its first press of Reset asks again, the second writes the stamp; the Quest's page comes back
  to the defaults, developer mode off, its kept keys untouched, and so does the page (since row 9: every def but anchors,
  which stay); the presser keeps its own; a headset that joins
  after the stamp is not reset by it; Defaults on joining from a headset's Shared dialog (Copy link with `&fresh`; a page
  without developer mode has no row and is refused); the switcher's reload is not reset; a headset that joins then is; with
  the switch written again by another device is no longer the first switcher's; with the switch off, a headset opening
  `#s=XYZ&fresh` is; a headset in bench mode (`HOST.benchSoon`) is not reset by a page's press while another is; a stamp
  older than the newest seen, then that one again, acts on nobody; with the switch on, a headset's socket reconnect resets
  nothing and a page joining by `&fresh` starts from the defaults; the first press's question ends after 3 s, nothing written. Untested on a device: real headsets in a room reset by it, and the
  notice and the menu's new rows in a headset.

### The join and leave sounds (developer mode)

- The owner, 8 December 2026, headset Barbara, main v327: "Sometimes I hear a beep when I or someone else joins a new room,
  give me an option to turn off this beep per room." v329, FORMAT networks-71 (`shared.js`, `hushKey`, `hushOn`, `hushSet`,
  `hushSay`).
- The control (developer mode, in a room; greyed outside one): the Debug tab's *Defaults on joining* | *Join and leave
  sounds: on/off* (button `hush`), with one line under the two for both (`defSay()`'s short words and `hushSay()`'s); the
  page's Shared dialog has a row of its own under the defaults row (`.sh-hush`, shown only in developer mode;
  `data-sh="hush"`, its line `.sh-hushsay`). It writes the room's key `hush` `{ on, by, at }` (`on: true` means the sounds
  are off), kept by the room while it lives; any device in developer mode turns it back. A device without developer mode has
  neither, and its `hushSet` is refused (`false`).
- What it covers on every device in the room: the two soft notes for someone joining (`join`) and leaving (`leave`,
  `comeGo`, checked again as each note is due; logged once a change as `join and leave sounds: off`), and this device's own
  chime as the welcome card (*Getting around*) first comes up in that room and as the notice *Joined by place* shows
  (`placeTold`, after the room's welcome: `notice`'s `quiet`). What it leaves: walking into a circle (`enter`,
  a swell that is the circle's, not the room's), the circles' question and the other notices, and *Back in room* (a rejoin
  by itself: its chime comes before the room's keys have, so the room's switch cannot be known yet). No sound is played for
  this device's own join (`comeGo` skips it), so the owner's "when I join" is the welcome card's chime or another device's
  note for a member who came back at that moment.
- `HOST.collab.hush()` (the key while the sounds are off, else null), `hushSet(on)`, `hushed()` (whether this device plays
  none now). Tests: `tools/collab.mjs --hush` (`hushRound`): a page hears both notes, none while off (from the dialog's row),
  both again once a pretend headset in developer mode switches them on from its Debug tab, which fits its canvas (1,446 px of
  1,920 in that case). Unheard on a device.

### Record every device (developer mode)

- The owner, 8 December 2026, after testing `main` v329 with several Quest 3 headsets in one room: "everything looks good
  but there are still stray hands in mid air ... from what i see here its just stuck hands of headsets that are still in the
  room but noone is waering them or moving their controllers"; asked how to get evidence: "add hand logs and a switch so
  that i can set logging for every device at once from the developer menu". v330, FORMAT networks-72 (`shared.js`, `recKey`,
  `recSet`, `recStep`, `recSay`, `RECD`; `notes.js`, `roomRun`, `recEnd`, `handTick`).
- The control (developer mode, in a room; greyed outside one): the Debug tab's *Record a run* | *Record every device: on/off*
  (button `recall`), its state in the developer rows' one line (`recSay()`); the page's Shared dialog has a row of its own
  under the join sounds' row (`.sh-rec`, shown only in developer mode; `data-sh="recall"`, its line `.sh-recsay`). It writes
  the room's key `rec` `{ on, by, at }`, kept by the room while it lives; any device in developer mode turns it off. A device
  without developer mode has neither, and its `recSet` is refused (`false`).
- While it is on, every device in the room records a run log as *Record a run* does (`docs/agents/shell.md`, "Run logs"),
  headsets and pages alike, developer mode or not: `recStep` (the pump, in a room or not) sees a new stamp (or a room joined
  with it on), loads `notes.js` where it is not loaded yet (`HOST.mods.load('notes')`) and calls `HOST.notes.roomRun(true, {
  code, by, mine, at, pos, gap })`; once a stamp and room (a reload is a new page: it starts again). Never a camera, the
  desktop preview camera or the output page (`recCan`), a device on a performance run or in bench mode (`roomRun` says why;
  `recState().why`). A run already recording here (developer mode's run by itself, or one by hand) goes on as the room's
  (an event `rec` `{ on, code, by, pos, adopted }` in it). Each device says so in a notice (*Recording for the room*, or
  *Recording on every device* on the switcher's).
- Off (any device in developer mode), this device out of that room (`C.code` changed; a socket's reconnect is no leave), or
  30 minutes after it began here (`RUNT.recMax` in `notes.js`): the run ends, and its last part is sent `pos x gap` later
  (`pos` its place in the members list, at most 29; `gap` 1 s, `RECD.gap`), its parts every 30 s likewise offset from the
  first device's, so twenty headsets do not send at once. Then a notice: *Recording ended (m:ss)*, *Sent to the relay as
  run <id>* or *Kept on this device: <why>* (kept in memory and sent again every 30 s while the page is open, as a run by hand
  is, also after a new run began: `R.keep`; a reload loses it). A page or session hidden or closed while the last part waits
  sends it at once. A run ended by the cap is not started again for the same switch.
- Uploads reach the relay as every run log does (`POST /api/logs`, `/api/logs/<id>`, `tools/notes/SPEC.md`): through
  `relayFind`, with this device's password for that relay. A device in a relay's room always has it (the relay's socket
  refuses a device without it), so every member can send; a room peer to peer or on this device with no relay that takes
  logs keeps its log here and says so. No password prompt for a room's run (a 401 is said in the notice, as for a run by
  itself). The relay marks such a run `why: 'room'` (its start's `why`, or an event `rec` in a part) and never prunes it as
  an automatic run, but keeps the newest 200 room runs (30 days at most, `ROOM_KEEP`), so the relay's 500 never fill; `node tools/notes/notes.mjs list` shows *room (Record every device)*.
- The hand lines every 10 s in each such run (and in every run log): `docs/agents/shell.md`, "Hand logs".
- `HOST.collab.rec()` (the key while on, or null), `recSet(on)`, `recState()` (`{ on, code, at, why, pos, gap }`),
  `recGap(ms)` for tests; `HOST.notes.runTest({ recMax, hands })` shortens the cap and the hand lines' interval. Tests:
  `tools/collab.mjs --recall` (`recallRound`). Untested on a device: a room of real headsets recording and sending at once.

### A pick waits for the presser's copy

- The owner, 8 December 2026, headset Emmy, dev v326, AR, room CWB, at the All stories circle, the dive: "It looks like
  stories start before they actually load it in the current version, which means this story was actually at 0.11 instead of
  0.0 when I actually loaded into it." The station's clock started when the card was pressed, so the presser's own load
  (eleven seconds of the dive in a headset) landed that far into the story. v329, FORMAT networks-71 (`shared.js`,
  `pickPlay`, `holdStep`, `PKH`).
- A pick that the presser opens itself writes the clock held: `{ mode: 'story', t: 0, playing: false, at: 0, hold: { by, at
  } }` (`pickPlay`): at an All stories circle (`allPickAt`, the presser at or following it), Everyone into one story
  (`sameSet`, `sameFix`: the device that set it follows the circle too) and so the room's arc. A presser that has the story
  loaded already, a pick from the dialog's picker for a circle this page does not follow, a pick in sync mode (it joins
  the other circle's running clock) and the studio (nothing plays) are not held.
- Meanwhile every device there loads the story and waits at 0, paused (`clockApply`: the five-a-second check stops a story
  that plays by itself). The presser's `holdStep` (the pump) starts it, `{ t: 0, playing: true, at: now }`, once its own
  copy has loaded: `HOST.curKey` is the story, nothing loading, its hooks attached (`C.ready`: the story's scene, which a
  built story gives only once its load steps are done) and its frame loop given (`HOST.loading.built()`), and applies it to
  itself at once. Everyone plays from 0 then; a device that loads later than the start joins at the room's time, as ever.
- Never held for ever: the presser starts it 30 s after the pick whatever its load does (`PKH.ms`, why *time*); if it left or
  fell silent, the others in id order (cameras and the output page left out: they write nothing) after 30 s and 3 s more for
  each place in that order (`PKH.any`, why *time, the presser silent*), so one write ends it, two at most, never twenty.
  A camera never holds a pick (`pickPlay`: it writes nothing, and its `holdStep` starts nothing).
  Each start is logged as `clock held: start` `{ st, why, ms }`.
- `HOST.collab.held(id)` (a station's hold or null), `holdMs(ms, any)` for tests. Tests: `tools/collab.mjs --hold`
  (`holdRound`): the Studio card pressed on the arch of earlier experiments at an All stories circle (a pretend headset, AR, lined up,
  off its origin) opens the studio there, its clock never held, the headset stays at the circle, and a page following the
  circle opens the studio too and still follows it; Back to all stories; a pick by the headset whose load is made 8 s slow: the
  clock held at 0 and a following page loaded and waiting at 0, paused; started from 0 once the headset has loaded, both
  playing; a page loading 6 s late joins at the room's time; with the timeout shortened to 4 s, a pick whose load never ends
  starts at the timeout, and a hold whose presser is gone is started once, by the first of the others by id. `--all` and
  `--same` take the held pick. Untested on a device: twenty headsets in one room, the dive's real load.

## Joining a room: the client, peer to peer, rooms on this network

- `HOST.collab` keeps the room's keys (echo suppression by value, optimistic
  writes acknowledged by the relay, apply order stations > clock > state >
  panel; a moving thing's value compared without its `ts` and `h`; each write carries a `cid` and stays in `C.pending`
  until the relay's broadcast with that `cid` comes back or a refusal names its keys; since v221 a value equal to the one
  still pending is not sent again: on one socket every set is acknowledged or refused, and a new socket's welcome clears
  `C.pending`, so a re-send could deliver nothing new, and on a slow page re-sends with fresh `cid`s never ended and a
  late copy started a merge war over a station's explore state), members, the relay's clock (ping/pong), presence
  (`p.<member>` at 15 Hz, with `ts`) and effects (`e.<station>`); since v373 (`FORMAT` networks-80) a presence also
  carries `x: { <key>: ... }`, each extra's part (`HOST.extras.out()`: the spaceships' ship and shared set, until then the
  field `sh`), and an extra's effects go on its own room-wide key `x.<key>` (until then the spaceships' `ships`), handed to
  `HOST.extras.presIn` and `fxIn`, never to a story's hook (`docs/agents/shell.md`, "Extras"; `extras/README.md`; a throw
  there, in an extra's own hook or in `HOST.extras`, goes into the log as `extra hook failed` (`hook`, `key`, `e`), once
  for each key and hook, at most 64); it reconnects with backoff and brings the room back after a relay restart; its pump
  runs from a timer and from
  animation frames (long frames starve timers). Log: `window.__collabLog` (and
  `#debug`). Each line is `{ t, n, ev, ... }`: `t` its moment, `n` its number (only rising), `ev` what; `log()` writes
  those three itself, and a caller's field of one of those names is kept as `_t`, `_n` or `_ev` (v383). A headset in a
  room sends the lines past the last number sent to the relay every 10 s and as its session ends (`upload()`); until
  v383 a line whose data carried its own `n` (the update order's id, a count) lost its number and never went.

### Peer to peer

- Peer to peer (no relay; so the copy on GitHub Pages has rooms too). A room runs on the relay when the page knows one
  (or is served by one); when no relay is known, or the relay cannot be reached as the room is joined (no answer
  within 6 s), it runs peer to peer (`C.via`: `'relay'`, `'peer'` or `'local'`; `C.local` still means this device
  only).
  - PeerJS (`peerjs.min.js`, loaded on demand from `appRoot()`) and its introduction server (PeerJS's public one,
    `0.peerjs.com`, by default; `&peer=host[:port][/path]` in a link, or `peer:host...` typed in the Shared dialog's
    relay field, picks another, such as the relay's `/peerjs`; `&peer=off` turns peer to peer off; kept as
    `collabPeer` in `localStorage`, and a room's link carries it) introduce the devices, which then talk directly over
    WebRTC data channels (Cloudflare's STUN server, `stun:stun.cloudflare.com:3478`, is the only ICE server; no TURN,
    so the devices need a network that allows direct links). The room's id there is `lbinet-<FORMAT>-<code>` (devices
    of another version never meet).
  - Whoever holds the id hosts: a new room takes a free code whose id is free; a link or a kept room takes the id when
    nobody holds it (hosting this device's kept copy) or links to its holder.
  - The host runs a `Hub` (the relay's rules, as for a room on this device: the welcome, a batch as one seq, the epoch
    and stale rules, refusals, members on hello and leave, `fx` passed on with `by`, pong with the room's time, the
    relay's limits on sizes and rates; keys kept in `localStorage` as a room on this device) with its own page through
    an in-page socket (`LocalSocket`) and each guest through its link; a guest's `PeerSocket` has the WebSocket face
    the shell uses and carries the relay's JSON (long texts in pieces), so join, connect and recv barely changed.
    Guests ping every 2 s.
  - The host goes (Leave, `pagehide`): it destroys its PeerJS peer, freeing the id at once; the guests' links close
    and the one longest in the room (members' `since`; the others 1.5 s later each) takes the id over with its own
    copy (`C.keys`, seq from the highest seen) and its measure of the old host's clock as the hub's (`Hub.off`), so
    stations play on without a jump; the others find the id taken and link to it. A host not heard from for 6 s (a
    headset taken off): each guest keeps its link and tries now and then (in that order, then backing off) to take the
    id or link to whoever holds it, and a new link that opens replaces the old one.
  - Known limit: a host that vanishes without letting go (asleep, out of Wi-Fi) holds the id until the introduction
    server times it out (PeerJS's public server: up to about a minute; the relay's: `--timeout`, 40 s), so the room
    waits that long. Meanwhile the room stays as it is on every page and the menu and dialog say "The host has gone:
    taking over"; writes made meanwhile give way to the room's when it is back, as with a relay that was away.
  - A headset that hosts hands the room to the first screen (a laptop or desktop page, `dev` in its hello) that joins:
    it tells everyone who is next (`host`), lets go of the id, that screen takes it at once and the headset links back
    as a guest. A host whose id lapsed while its server link was away and was taken by someone else steps down (its
    guests link to the new one; writes made on the old host meanwhile are lost). The host hosts once (v227): a host
    that loses the introduction server keeps its links and asks again every 3 s (`lost()`, `p.reconnect()`), and the
    `open` PeerJS emits when it is back only logs *peer server back*: the hub, its guests and the room are unchanged
    (until v227 it built a second, empty hub, and the host's writes reached nobody). Off peer to peer: Fresh shared space
    (`canFresh`) and the headsets' logs (`POST /api/log`). A room that runs peer to peer stays so until everyone has
    left (no move to a relay found later: every member would have to move at once); a room on this device that fell
    back because peer to peer failed asks again (probe, with the relay).
  - When PeerJS cannot be loaded or its introduction server does not answer within 8 s (counting only time the page
    was awake), the room is on this device only, as below; when the server answered but no link to the host opens (15
    s), it keeps trying. Recommended (and said in the dialog): start a peer-to-peer room on a laptop or desktop page
    that stays awake. The shell's listener bookkeeping must not take PeerJS's: `shared.js` makes `RTCPeerConnection`
    and `RTCDataChannel` add their listeners with `HOST.quiet` set. Test page for a network: `p2p/`.

### A room on this device

- A room on this device: when no relay is known and peer to peer cannot be had (no introduction server, or
  `&peer=off`), or the relay cannot be reached as a room is joined and peer to peer cannot be had, the room works on
  the device alone (starting a room first asks whether the page's own server is a relay, 5 s at most: a room started
  before that was known stayed on the device until the next probe, and links to it were refused). A `Hub` with an
  in-page `LocalSocket` in `shared.js` plays the relay's part in the page (the same messages and the same rules for
  keys, a station's epoch and stale writes; presence and effects go nowhere, no log is sent).
  - Its keys are kept in `localStorage` (`collabRoom.<code>`, the last 8 rooms), and a room joined through a relay is
    kept there too as last seen, so its layout is still there on a day the relay is not; a relay that forgot a room
    (expired overnight, or restarted) gets it back from any page that keeps a copy. The headset's menu has its shared
    room section without a relay too (*Start a room here*, the rooms kept on the headset). A headset alone is never
    asked about the others, and without marks or a shared space its stations stand on its floor where the session
    began (`'floor'`, for the session; calibrating keeps them in place).
  - The room goes to a relay once one answers (asked every 15 s, and at once when an address is entered): made there
    from the device's copy when the relay has no such room or one with no stations, else joined as the relay has it
    (changes made meanwhile give way; a room there of another version is left alone, and the panel says so). The
    placement stays as it moves; a `'floor'` frame then gives way once the shared space gives a frame. Another tab's
    writes to a room on this device are taken (the `storage` event).

### Room names

- Room names (v146; a room gets a name as a label; the three-letter code stays the address for links, `#s=XYZ`, join
  by code, peer-to-peer ids and kept copies). The room's key `name` = `{ v, by, at }` (FORMAT networks-47): set by
  anyone in the room, never refused by the circles lock or a story's lock (as `look`, `near` and `trk`), allowed in a
  room on this device, refused with no room and in camera mode. `roomNameClean(s)` cleans it everywhere (NFC, control,
  zero-width and bidi characters out, spaces collapsed, at most 40 characters by code point); anything a relay or a
  peer sends is cleaned on read, and a value of another shape reads as no name.
  - `HOST.collab.roomName()`, `setRoomName(v)` (true when written; `''` clears it, written as `{ v: '', ... }` since
    `null` deletes only `st.*` and `pose.*`), `roomSay(code, name)` (*Lab (room ABC)*). The log says only `room name`
    with a length, never the name (headset logs go to the relay).
  - Where it shows: the Shared dialog's room row (the name large, the code small beside it) and a *Name this room*
    field with *Set name* / *Clear name*; its status line; the headset menu's Circles heading and a *Name: Lab* row
    (`room:name`) that opens the keypad; every list of rooms (the dialog's and the menu's *On this network*, *Open
    rooms* and the kept rooms, the offer *Join Lab again*); and the notices about a room (*Back in Lab (room ABC)*,
    places, a room not joined).
  - The relay (`titleOf`) gives `GET /api/near` and `GET /api/rooms` rows a `title` only when the room has one (also
    with `--unlisted` and `--public`: the label is the room's own and no member's name; a public relay shows a room's
    name to devices on the same network, and *Show on this network: off* hides the row), peer to peer a slot's answer
    carries `title` too; the first member's name stays `name`. The room's copy on a device (`collabRoom.<code>`) keeps
    the name, so a revived room gets it back.
  - The keypad (`HOST.collab.keypad`) has two options for it: `caps` (a Shift key, word capitals by default as on a
    phone; the keys' ids stay lower case, only their labels change) and `empty` (OK pressable with nothing typed,
    giving `''`); the room name and the area name use `caps`. Tests: `node relay/test.mjs` (the step *a room's name*)
    and `node tools/collab.mjs --names`. Untested on a headset: the keypad's Shift and how the heading and two-line
    rows read there.

### Rooms on this network

- Rooms on this network (the owner's rule: "Rejoin by itself, never join something new by itself"). Browsers
  cannot search the local network, so devices meet through the address they share on the internet.
  - The network's id (`C.net`): a short hash, never the address itself (kept only on the device, with its rooms, and
    never logged by the page or the relay): the first 24 bits of SHA-256 of a fixed salt (`networks-near-1`) and the
    network's name (one id stands for about 256 public addresses).
    - With a relay, the relay's (`/api/ping` and `/api/near` say it): it hashes the address it sees, a private one by
      its /24 (a relay on the LAN sees the headsets' own addresses), IPv6 by its /64; behind a reverse proxy such as
      Coolify's it takes the last address in `X-Forwarded-For`, only when started with `--proxy` (behind `n` proxies,
      `--proxy n`, the `n`-th from the right: `--proxy 2` with a CDN such as Cloudflare in front; the Dockerfile
      leaves it off, Coolify's start command sets it, see `relay/README.md`).
    - Without a relay (or one that does not answer), the public IPv4 address Cloudflare's STUN server reports (the
      srflx candidate of a throwaway `RTCPeerConnection`, its listener added with `HOST.quiet`), hashed in the page
      (`netName`, `netHash`: the relay's rules and salt, so both agree). For tests `#net=<word>` pretends one (no
      relay; kept for the tab in `sessionStorage`, `collabNet`; `off` drops it). None found: nothing listed and
      nothing joined by itself, and the dialog says so. It is asked only when the dialog or the menu lists rooms, when
      a room is joined (kept with it), or at load when a room was used in the last week.
  - *Rooms on this network* (the Shared dialog above *Open rooms*, the headset's menu as *On this network*; one press
    joins; looked for again every 15 s while either is open): the relay lists the rooms with someone on the asker's
    network (an empty room: on its last members' networks) unless their `near` is off (`GET /api/near`: code, the first
    member's name, people, stations; never an address). Peer to peer, a room's host holds the first free of eight slots
    named after the network on the introduction server (`lbinet-near-<FORMAT>-<net>-<0..7>`, `slotStep`, in the pump;
    let go when it no longer hosts, the room is hidden or left, or the page goes) and answers whoever links to it there
    with its code, its name, people and stations; a seeker (`seek`) links to all eight at once through a throwaway
    peer (a free slot answers after the introduction server's 5 s).
  - Rejoin (`rejoin`, `netAgain`): each room kept on the device (`collabRoom.<code>`, the last 8, as before) also
    keeps when it was last used (`at`), the network (`net`) and relay (`relay`, '' none) it was used through, and
    `left` (left on purpose) or `gone` (its code is another room's now).
    - A device in no room joins again by itself the room it used last on the current network through the same relay
      (or none), within a week of its last use, when its copy holds the room's own id (`rid`; a copy without one, as
      when the page went before the id came back, is only offered, since another room under the code could not be told
      from it), at page load (no `#s=` in the link) and when the network or the relay becomes known (also on `online`,
      and when the page shows again a minute after the network was last found), with a notice (`#shToast` on a page,
      with *Shared*, *Leave* and a close button, gone by itself after 20 s: shown and hidden by its `display`, which
      outranks the `hidden` attribute; the shell's notice in a headset session) and *joined again by itself* in the
      dialog's status.
    - With a relay: the room there is looked at first (`GET /api/rooms/<code>`): another room under the code (its
      `rid` differs: the relay forgot ours and gave the code again) is never joined (`notMine`: marked `gone`, a note
      says so); none there: joined by its code, and the relay gets it back from this device's copy (`revive`). Peer to
      peer: joined by its id, which is unique, so linked to whoever holds it, else hosted here from this device's copy
      (the existing rule for a kept room), so the others find it; two at once never split it (the second links to the
      first); a headset that ends up hosting hands the room to the first laptop page as before. A welcome from another
      room under the code (its `rid`) is left at once, and nothing of it is kept.
    - Never: a room left on purpose (*Leave* in the dialog, the menu or the notice, and `HOST.collab.leave()`), until
      it is joined again by hand; a room the device was never in; one last used more than a week ago. Used last on
      another network, through another relay, or with no network found: nothing by itself, but one button, *Start room
      XYZ again* (*Join room XYZ again* with a relay; `offer`), in the dialog and the menu. In a headset the join is
      any join: the room's frame comes back as on any join, a calibration from last time is found by its anchors.
    - A join by itself that never arrives (v279; a rejoin or a place's, `byItself()`): not on the relay with no copy here
      to bring it back from (4004), another room under its code (`notMine`), or refused before its welcome (4000, 4005,
      another version: `autoGiveUp`) is left (not on purpose) and put in the page's list `AJ.failed` (`autoFailed`, the
      log's `auto join failed` { code, why }): on this page `rejoinable` and `placeBarred` pass it by, so it is offered
      (*Join room XYZ again*, the Debug tab's *Join*) and joined only by hand; a welcome takes it off the list. Until a room
      joined by itself has taken this device in it is no room to the stories (`roomOn()`: `HOST.room.inRoom()` and
      `away()` false), so the story is neither hidden nor paused, and leaving it restarts nothing; a join by hand, a
      link, and a real leave (back to the Stories screen) are as before. *Taken in* is `C.took` (v280), not
      `C.welcomed`: `welcome()` sets it only past its check for another room under the code (so a headset frame run
      before `notMine` leaves such a room never counts it), `join()` and `leave()` clear it, and a move between the relay
      and peer to peer (`toRelay`, `toPeer`, which clear `C.welcomed` until the next welcome) leaves it as it is, so a
      room joined by itself that went on this device while the relay was away (a push to `dev` restarts it) does not
      send the story back to its Stories cards when the relay comes back. Everything else still reads `C.welcomed`.
      Collab `--autojoin` covers both (v280). The fault (4 December 2026, the worn Quest,
      networks-v278, bench mode off for the first time in weeks): the headset kept a place for a room the relay had
      forgotten and whose copy (`collabRoom.<code>`, the last 8) it no longer kept; every 10 s the survey (`placesStep`,
      whose 10 s schedule began again each time the room's code changed) joined it, the relay answered 4004, the room
      was left, and each time the story was hidden, paused and then sent back to its start on the Stories cards
      (`xrBegin`: `XR.inRoom` true, then false, `xrFreshStart`). Bench mode had held it back (`benchBars`), so no bench
      job saw it. (Since v293 a bench job may take the headset into a bench room of its own, `tools/bench/SPEC.md` 32,
      but never through a kept place: what a worn headset's places do is still not seen on the bench.)

### Bench rooms (v293, `tools/bench/SPEC.md` 32)

A room made for a bench job on the test place's relay (`POST /api/bench/rooms`, only with `--bench`, never on the main
site's). On the relay it is an ordinary room with a mark, `r.bench`: left out of `GET /api/rooms`, `/api/near` and the
health count, at most four alive, gone `--bench-expire` seconds (600) after it empties or `--bench-life` (7200) after it
was made, and then its code is remembered 24 hours: a read or a create of it answers 410 `bench`, a socket 4004 `bench`.
It is never revived: with `--keep` a restart brings it back as a bench room (or not at all past its times), without
`--keep` its code is unknown, and a join says `&bench=1` that only a bench room takes. A device keeps no copy of it, no
place and no `collabHere` entry; the one copy `room keep` writes (`bench: 1`) goes once the rejoin is welcomed, and the
boot's sweep forgets any other. Bench rooms changed no `FORMAT` (it stayed `networks-64` in v293): the mark and the marker
are the relay's and the device's storage, not room keys, and no `state()` changed.

Since v295 a bench room's calibration (`room calibrate`: the pretend hand's two marks, or `HOST.collab.bench.marks`,
only in the job's own bench room) lives in memory only: `markAt` lists, fits and stores no place and asks for no anchor,
`update` makes none, `placeTake` gives a bench room no place, `storeSaved` and `areaWrite` write none (each a
`benchIs(code)` line in `shared.js`); `R.saved` goes when the room is left, and the room key `rm` goes with the room
(`tools/bench/SPEC.md` 32.10).

Since v296 a bench room may hold a crowd (`tools/bench/SPEC.md` 33): its peer asks the relay (`{ t: 'crowd', n, ... }`,
only the bench room's own peer, only on a relay with `--bench`) and the relay plays up to 64 pretend people itself
(`relay/crowd.mjs`): `crowd-01` and on in the members list, each one's presence 15 times a second, never to the peer. To
the page they are people like any (drawn, bodies, signs, `persons()`); they send nothing else, carry no `bv`, `lu`, `sp`
or `al`, and stand at the headset's live circle or at `crowd-a` to `crowd-c`, circles nobody has. `FORMAT` stays: no
key or `state()` changed. For the bench, `HOST.collab.peopleDrawn()` says what the last frame drew of the others (shown,
heads, hands, dots, rays, signs, bodies, unsigned; `PPL.n`), and `prf()` gains `rx` (the relay's messages handled
outside the frame while the profile runs: how many, their ms and KB, each a second).

Since v342 (plan row L4, rooms with several real headsets on the bench, `tools/bench/SPEC.md` 37) one bench room may hold two
to four real bench headsets: `node tools/bench/bench.mjs run together --hs a,b[,c,d]` queues one job per headset as a group
(`POST /api/bench/groups`), and once every member reaches the sync point `room` the relay makes one bench room for the group
(its code only in that answer and one log line). The first headset acts; the others are compared with it at named sync
points (who is present, heard and drawn, story, circle, mode, play and time, `collab.state()` and the studio item's record,
by value). The relay breaks the group for everyone when a member ends, is cancelled or is silent 30 s. `FORMAT` stays: no
key or `state()` changed. Since v345 the studio part opens the relay's own scene, scrolls the Scene pane to the Edit row and
reports the rate each headset ran at (`bench/plans/together.json`, `show <gid>`, `cancel <gid>`; the Quest 2s' frame times
are shown, not judged). The first real run is `docs/headset-runs-2026-12-08.md`, part 32.

### A fresh shared space

- A fresh shared space (*Fresh shared space* in the headset's menu and in
  the page's Shared dialog, two presses, only where the relay serves the page):
  Quest Browser keeps one shared space per page address, and two Quest 3s each
  kept their own copy of one, session after session (2.6 to 3.4 m apart by the
  tape). The relay also serves the app under `s/<n>/` (`serve`; `/s/<n>`
  without the slash is moved there), so the room's generation goes up by one
  (key `sg`) and every page in it moves to `s/<n>/` (`spaceMove`: only when that
  address answers, keeping the query and the room in the hash; a page opened at
  an older address later moves too; a room with no `sg`, as after a relay
  restart, moves nobody, and a page at `s/<n>/` gives it its generation). `SG` is the page's own generation and
  `appRoot()` the app's address, where the relay is (`detect`). The headsets
  leave AR as their pages move; the page and then the headset say to start AR on
  one headset first and the others after "Room ready". Every headset's
  log says its whole address (`search`, `sg` in `session`).
  From code: `HOST.collab.freshSpace()`, two calls (`fresh()` until v362: v328's `fresh()`, the room's *Defaults on
  joining* key, took the name in the same object, so from v328 to v361 a script's presses only read that key; the
  buttons call `freshAsk` and were never touched).

### Re-align

- Re-align (a button in the headset's menu, `HOST.room.realignNow()`):
  this headset lines up again from the start without leaving the session or
  forgetting its marks. The shared space is asked for again, what was held
  since waking is dropped, its own marks are looked for again by their anchors,
  and otherwise it asks whoever wrote the room's frame to write it into the
  space again (`q.frame`, passed on like presence) and takes it (waiting up to
  3 s). The frame held so far stays until another is found ("Re-aligned", or
  "Nothing to re-align to"). Once re-aligned, in AR in a room with spots, the check by eye asks (below).

## The room setup guide and Touch the spot

- The room setup guide, its startup flow and Touch the spot (the owner: a guided room setup and an alignment check, so
  a group can start a shared room from zero and know whether the headsets line up; two fixed spots, tape crosses on
  the floor that also set the room's floor, are more accurate than two people touching controllers: "The room's floor
  is under the marks" below).
  - It changes nothing in how alignment works: `lineUp()` (in `shared.js`, after `status()`) only says in plain words
    what the frame rests on: *Room ready* (this headset's shared space's origin is the room's, `R.src` `'shared'`; the
    notice of that name), *Lined up through the shared space* (`'adopted'`; *Lined up from the room's spots (shared
    space)* when that frame was made from spots, `R.mk`), *Lined up from the two spots you touched* (`'marks'`) or
    *from the room's spots, found again* (`'anchor'`), *Lining up with the room...*, or *Not lined up yet* with why
    (`LU_WHY`: no shared space, not in the others' shared space (`R.notJoined`), the space split (`splitHere`), no
    room scan (`R.noScan`, for a frame taken through the space), another Quest Browser version (the frame's writer's,
    `otherVersion`; `versionNote` before it lines up), the shared space switched off, or nothing after 20 s; its own
    spots' anchors not found again after waking, `R.reenter`, do not count: the check by eye asks instead).
  - The user-facing words say *spot A* and *spot B* (the code still says marks: `mark()`, `R.saved`, `R.mk`, key
    `rm`).
  - The room's spots (`roomMk()`): `[height of A, A to B, height of B]` in room coordinates, as this headset puts them: a
    frame from spots has its origin at spot A and its x axis towards B, so A is at `(0, hA, 0)` and B at `(d, hB, 0)`.
    This headset's own (`R.mk`, `own()`), or those of the frame it took through the shared space (`R.mk` from its `m`),
    else the room's key `rm` (A's height over the room's floor, `FLOOR_TIP` for floor spots, and the distance; B as high
    as A); null while the room has none. `byMarks()`: this headset's frame rests on them; `roomSpots()`: the room has them (`rm`) or `byMarks()`.
  - The guide (`guidePage`, `PNL.page` `'guide'`, `PNL.gs` its page, in place of the rest of the Circles tab as the
    code page is): five pages, *Before you start* (the room scan, the same browser version, address and Wi-Fi, two
    tape crosses on the floor, A and B, about 2 m apart and 1 m at least, touched with the controller's tip on the
    floor, which set the room and its floor, drawn: `drawTape`), *Line up*, *Check that you line up* *Not lined up?*
    (Re-align and Check again, Calibrate, Fresh shared space where the relay serves the page) and *Areas* (v131: *Add
    spots for another area*, then each area's letters and name with *Check at C*, *Check at D* and *Calibrate here*:
    "Areas" under "Shared rooms"; Line up has *Calibrate on: <area>* while the room has areas), with Back, Next (Done
    on the last) and Close (*Skip for now* while the flow shows it), and over them a live status (`guideStatus`: the
    room, `lineUp()` in its colour, *Headsets lined up: n of m, k checked*, an amber note for another version or no
    room scan).
    - *Line up* says what to do now (`lineCase()`): `'calib'` (calibrating: touch spot A, then B; Stop calibrating),
      `'check'` (lined up by the room's spots: Check, or Calibrate again), `'room'` (the room has its spots and this
      headset is not lined up by them, or its last check was out: *Calibrate on them*, the reason in red above; spots
      gone, new ones become the room's), `'first'` (no spots yet and this headset is the room's first, nobody else
      here or its origin: *Put two tape crosses on the floor, at least 1 m apart ... its tip on spot A, ... then spot
      B*, which sets the room and its floor for everyone: `claimFloor` and `publishOwn` as ever) or `'none'` (no spots
      yet, another headset is first: *Check with someone*, or Calibrate).
    - *Check* has, once the room has its spots (`roomMk()`), *Check at A* and *Check at B* (a check on its own,
      `selfCheck`) and below them *Check here* with someone; without spots only Touch the spot. *Room setup* on the
      Circles tab (with `lineUp()`'s words beside it) opens it at the page last shown; only a headset in a room with
      the others or as its first (not one elsewhere, not a room on this device: `guideOn`).

### The startup flow

- The startup flow (`GD`, `guideStep` from the shell's tick, `guideOpen`, `guideClose`, `guideCal`, `guideGo`): every
  time a headset enters AR (or VR answered *In this room*) in a shared room, the guide opens by itself 1.5 s in
  (`FLOW.wait`), at *Check* when it is lined up by the room's spots already (in AR, since v119, the check by eye's
  question instead: `eyeInstead`, below), else at *Line up* (`GD.fl`: 0 not yet, 1 on show, 2 done, 3 skipped, 4 asked
  by eye).
  - On *Line up*, before any press there (`GD.touched`), it turns to *Check* by itself (in AR: closes, and the check
    by eye asks) once this headset is lined up by the spots (its own found again, or through the shared space from
    them); a calibration started from the guide or the Debug tab (`guideCal`, `GD.cal` the marks' generation then)
    goes on to *Check* once it is made (opening the guide again there if the menu was closed meanwhile, not after Skip
    for now; the menu's own opening by itself, `autoGuide`, allowing).
  - A check that stands (green or amber, on its own or with someone, or Yes by eye: `checkDone`) ends the flow for the
    session (`GD.ok`, `{ how: 'a' | 'b' | 'p' | 'e', d, at }`, until the frame it was made in changes: `setFrame`, a
    calibration, Re-align, Forget) and closes the guide, and the menu with it when the flow opened it (`GD.menu`). A
    red one (`checkRed`, `GD.red`) opens it again: at *Line up* once the room has its spots (calibrate on them), else
    at *Not lined up?*.
  - *Skip for now* (or closing it any way: the menu closed, another tab) leaves it for the session, until a red check,
    being late (not lined up 20 s after entering with another headset there and the flow not on show: *Not lined up?*,
    `CK.late`) or the room getting its spots later with no check of this headset's standing (`GD.spots`: once, at
    *Check* (by eye in AR) or *Line up*). Never for a headset elsewhere or in a room on this device, never while
    calibrating or checking, never over the once-per-room question (it waits for the answer), and not while the menu
    is in use for something else (it waits). Opened by itself it stays open until used (`PNL.self`).
  - Tests that do not look at it turn its opening by itself off (`HOST.collab.autoGuide(false)`). `roomGuide` in
    `localStorage` (an old once-per-device key) is removed.

### The check by eye

- The check by eye (the owner: it shows the two marks where the headset thinks they are and asks to align again when
  they are not there, anytime there could be misalignment; `EYEQ`, `eyeWant`, `eyeStep`, `drawEye`, `OV.eye`).
  - In AR, in a room whose two spots are known (`roomMk()`), lined up, whenever the alignment may have slipped
    (`eyeWant(why)`: the session's start once lined up by the spots, in place of the flow's opening at *Check*;
    waking, the session visible again after hidden; a reset of `local-floor`, with or without a transform; Re-align;
    the spots' anchors lost (`lostMarks`) or found again (`restore`); the room's frame jumping by more than 5 cm or 2
    degrees, or taken from another source, in `setFrame`, but not the session's first frame nor spots just touched by
    hand, `'marks'`; the room getting its spots, `GD.spots`), the orange crosses show where this headset puts spot A
    and spot B (`drawMarks` from `roomMk()`; since v119 the crosses are drawn over everything, `depthTest` off,
    `renderOrder` 53, so neither the scene nor the room's own depth hides one a little under a table's surface) and a
    small panel in front of you (720 x 290 px, 0.42 m wide, 0.85 m ahead along the floor and 2 cm above the eyes,
    turned to you, `renderOrder` 55, the ray's first target, put in front again once the head turns more than 0.9 rad
    from it or walks 1.6 m off; amber, *CHECK BY EYE*) asks *Are both crosses on your spots?*, with why (*A new
    session.*, *The headset was off or asleep.*, *The headset moved its floor.*, *Re-aligned.*, the anchors lost or
    found again, *The room moved in this headset.*, *The room has its spots now.*), *Yes* and *No, calibrate again*
    (the ray or the right index fingertip, as the circles' question: `pokeSheet`).
  - Yes stands as a check (`checkDone('e')`, `GD.ok.how` `'e'`: the flow done; presence's `lu.ck` `'e'`, the pages'
    list *checked by eye*; an older distance, `CK.res`, cleared). No (`GD.red` `{ spot: 'e' }`) opens the guide at
    *Line up*, case `'room'`, with *You said the orange crosses are not on your spots.* in red; `lineUp()` says not
    lined up meanwhile (`w` `'eye'`: *its crosses off the spots, by eye* in the pages' list). A burst of reasons asks
    once, 3 s after the last (`EYEQ.quiet`) and at most 10 s after the first (`EYEQ.most`); the first reason says why,
    a new session's over any other.
  - It waits, and comes back, while calibrating or checking (`tipMode()`), re-aligning (`R.again`), the menu is open
    or the circles' question shows; a check that stands made since answers it; a room without spots drops it. Its
    opening by itself follows the guide's (`GD.auto`, `HOST.collab.autoGuide`). A headset elsewhere, in VR, in a room
    on this device or one without spots: nothing. After waking, with it on its way, the old *Check the spots* notice
    is not shown.
  - Where the crosses are (the crosses highlighted with arrows towards them, the owner's wish; `EH`, `eyeHintBuild`,
    `eyeSpots` from `drawMarks`, `eyeArrows` from `drawEye`): only while the question shows, each cross is lit (1.6 to
    1.95 times its size and brighter, a slow pulse of 1.6 s), a thin beam of light 1.2 m straight up from it (fading
    upwards) and its letter, *A* or *B* on an amber disc, over the beam, all in the room and over everything as the
    crosses are (`renderOrder` 53); under the question an arrow per spot (the one further to your left on the left),
    pointing at its cross from where the arrow floats, with its letter and its distance along the floor from your head
    under it (*A 2.3 m*; *A here* within 0.3 m); a cross behind you (more than 110 degrees from where you face, in
    front again within 95) gets a U-turn arrow to the side to turn to and *, behind you* in its words.
  - The panel says *Follow the arrows to the two orange crosses* (its words in three lines of 20 px, the buttons a
    little lower). Built once, the first time the question shows; each frame only places them (a label is drawn again
    when its words change); gone with the question, the crosses as they were. For tests: `HOST.collab.eye()` (`{ ask,
    shown, why, due, can }`), `eyeTimes({ quiet, most })` and `eyeHint()` (the crosses, beams, letters and arrows in
    the story's scene). How the crosses and the panel read on a real Quest, how the lit crosses, beams, letters and
    arrows read there (over a real room, from across it), whether the reasons come at the right moments there (a real
    wake's resets) and how often it asks are untested.

### Asking a headset from the laptop

- Asking a headset from the laptop (L1 and L2 of `docs/plan-2026-12-08.md`, for the event on 14 December 2026): a page
  in developer mode asks one headset in the room to check its crosses by eye, or to line up again, and reads the answer
  in its *Setting up a room* list. It is a one-off message (`fx` `q.ask`, `{ to, how, n, at }`, `how` `'check'` or
  `'realign'`, as `q.check` is): nothing stored, no `FORMAT` change.
  - The headset's side (`askIn`, `staffStep`, `staffEnd`, `staffEye`, `staffRealign`, `staffSheet`, `SQ`): only a
    headset in its session takes an ask (`askable`); a page, a phone, a camera, the output page, a headset in bench mode
    or on a performance run (`defHeld`) ignore it, and say so in their log (*asked: not here*). At most one ask per 10 s
    (`SQ.gap`; one sooner is ignored, *asked: too soon*); a newer ask replaces an older one not yet answered. Only the
    page's buttons need developer mode: any member of the room could send `q.ask` by hand, as `q.frame` and `q.check`
    (the room is trusted; `SQ.gap` bounds how often a wearer is asked).
  - *Ask to check* shows the check by eye with the why *The room's staff asked you to check.* (`EYEQ.why` `'staff'`; it
    shows even where the check's opening by itself is off, `GD.auto`). Where the check by eye cannot be asked (in VR, not
    lined up yet, a room without spots: `eyeCan()`), the room setup guide opens in its place at the page that fits
    (*Check* where it is lined up by the spots, *Line up*, or *Not lined up?*) with a notice why (*In VR there are no
    crosses to check by eye: check as this page says.*), and the answer is *guide*.
  - *Re-align* never re-aligns a worn headset by itself: the check by eye's panel asks first (cyan, *THE ROOM'S STAFF*,
    *The staff would like to line you up again*, *Re-align* and *Later*; `drawEye` in mode `'staff'`). Re-align runs the
    menu's `realignNow()`, which then asks by eye (*Re-aligned.*); that Yes or No becomes the ask's answer. Later answers
    *later*.
  - A question that cannot show yet (the menu or keypad open, calibrating, checking, re-aligning, the circles' question)
    waits; 60 s after it came (`SQ.wait`) without showing, it is dropped and the page says so. A new session or room
    forgets the last ask.
  - The answer rides on presence (`lu`, `staffOut`): `qn` the last ask's number (0: none yet) and `qt` when it was sent
    (the relay's time), `qh` (`'c'` or `'r'`) while it is open, then `qa` (`yes`, `no`, `later`, `realigned`, `guide`,
    `dropped`), `qw` (why: `vr`, `lined`, `spots`, `waited`, `session`, `away`, `held`, `replaced`) and `qe` (when it
    ended, the relay's time); `cm` and `cb`: how
    far the shared space puts another headset's calibration from this one's (`R.cmp`), in cm, and whose. An older app
    sends none of these, and an older page ignores them.
  - The page's side (`staffAsk`, `uncheckedIds`, `askUnchecked`, `askPump`, `askLine`, `SAP`; `guideList`): in developer
    mode only, each headset whose presence carries `qn` gets *Ask to check* and *Re-align* (greyed for 10 s after this
    page asked it, `SAP.every`), and its row says what became of the ask: *asked 20 s ago, no answer yet* (after 60 s
    *asked 75 s ago: no answer*, amber), *asked: checked by eye*, *asked: its crosses off the spots, by eye* (amber),
    *asked: later*, *asked: re-aligned*, *asked: its room setup guide opened (in VR, no crosses to check by eye)*,
    *could not ask (its question waited 60 s)*, each with how long ago (*just now*, *40 s ago*, *3 min ago*: `qe`); and
    *12 cm from Anna's calibration* where the shared space measures one (amber over 10 cm). Two pages asking one headset
    within 10 s: it takes one and ignores the other; the page whose ask it ignored sees the headset's last ask is
    another's (its `qt` within 10 s before its own, or after it) and says what became of that one, never *no answer*
    for its own. Under the list *Ask the unchecked* asks each headset in AR, in the room and lined up (`lu.k` `ok`: one
    not lined up yet, calibrating or whose crosses were off by eye has its guide on, or needs someone, and is never
    interrupted by a sweep), with no check this session, none asked in the last 10 s and none that said *Later* or
    opened its guide in the last 5 minutes (`SAP.rest`), to check by eye, one a second (`SAP.gap`, from the pump); its
    row's buttons still ask any of them. A headset that said *No* is not lined up, so a sweep leaves it to a person; one
    that said Later more than 5 minutes ago, or whose ask was dropped, is asked again. A page without
    developer mode, and an older app's headset, read as before: no buttons, no new words. The list is not written again
    for half a second after a press on it begins (`DLG.luDown`).
  - For tests: `HOST.collab.staff()` (the headset's open ask, last answer, follow and `lu`, its presence's line-up), `asks()` (`{ sent, queue,
    unchecked }`), `askSend(id, how, force)`, `askUnchecked()` and `askTimes({ gap, wait, every, stagger })`; collab `--staff`
    (`staffRound`). How a wearer takes a question nobody near them asked, how a remote Re-align lands on a real Quest,
    the chime and the panel's place there, bench mode and a performance run holding asks back on a real Quest, and the
    distance from a real comparison (two headsets each calibrated on the spots; the round sets `R.cmp` and the
    presence's `cm` by hand) are untested.

### A check on its own

- A check on its own (`selfCheck`, `CK.self` `'a'` or `'b'` while armed): *Check at A* arms it; the next trigger off
  the menu takes the controller's tip where it was held still (`steady`) in room coordinates and measures it against
  where this headset puts that spot (`roomMk()`); nothing is sent. The orange crosses hide while any check or a
  calibration is armed (`drawMarks`, `tipMode()`), so the tip goes to the spot itself. The same limits and words as
  Touch the spot, with the spot: *Lined up: 3 cm at spot A*, *14 cm out at spot A: fine for walking about; calibrate
  on the spots for close work*, *40 cm out at spot A: not lined up*. Since v122 (floor spots) both kinds of check say
  the height part when it is 2 cm or more (`hPart`, `CK.res.h`: *Lined up: 3 cm at spot A (2 cm in height)*, *14 cm out
  at spot A (12 cm in height): ...*, in the menu's line and the notice's title): the spots are on the floor, so it is
  mostly how this headset's floor differs from the room's, which tells a headset lined up through the shared space
  (that keeps its own floor) that its floor is off. It checks this headset against the spots; Touch
  the spot checks two headsets against each other (it alone catches two headsets that calibrated on the spots in
  opposite orders).

### Touch the spot

- Touch the spot (`CK`): *Check here* (the guide's check page, and the Debug tab beside Re-align) arms it; the next
  trigger off the menu takes the controller's tip where it was held still (`steady`, the point a calibration mark
  takes; the bright rings show, as while calibrating, `tipMode()`) in room coordinates with the relay's time, and
  sends it to the room as a one-off message (`fx` `q.check`, `{ p, at, n }`, as `q.frame` is: nothing stored).
  - Each headset pairs its last check with another person's within 20 s (`CK.win`; the nearest in time; each pair
    once, so a new check waits for a new partner) and shows the distance between the two points: up to 10 cm green
    (*Lined up: 4 cm*), 10 to 25 cm amber (*14 cm out: fine for walking about; calibrate on the spots for close
    work*), over 25 cm red (*60 cm out: not lined up*, which opens the guide again); a notice says it too. Alone:
    *Waiting for someone else to press Check here (20 s)*, then *Nobody else pressed Check here within 20 s*; someone
    else's check waiting: *Anna pressed Check here: touch the same spot and press it too*.
  - The result (`CK.res`, either kind of check) stands until the next check, Re-align, a calibration, a frame that
    moves (another source, or 5 cm or 2 degrees: `setFrame`), five minutes (`CK.keep`) or a reason found since (the
    space split, another space, spots lost, another version, no scan), and `lineUp()` takes it as the better word
    (green or amber: lined up; red: not). An armed check takes the trigger everywhere but the menu, so it stops by
    itself after 30 s (`CK.armFor`), when the menu closes or once it cannot be made (its notice going with it). While
    a headset's own spots are still being found it is *Lining up* (not *no shared space*) until it is late.

### Presence carries `lu`

- Presence carries `lu` (`{ k, h, w, c, ck }`: `'ok'`, `'wait'`, `'no'`, `'away'` or `'alone'`, how, why, the check in
  cm, and this session's check that stood: `'a'` or `'b'` at that spot, `'p'` with someone, `''` none yet), and a
  headset in a room that is not lined up yet, or has lost its head pose, sends a presence without a head once a second
  (`statusOut`, with `al` as the full presence has it), so the pages hear it (older pages keep it as they keep a
  page's; nothing new is stored, no `FORMAT` change).
  - The page's Shared dialog has *Setting up a room* under the room map (below it, so the map does not move as it
    changes): each headset in the room and how it lines up (`guideList`, `luLine`: *Anna: lined up (the room's spots,
    checked 3 cm at spot A)*, *lined up (shared space, checked 4 cm)*, *room ready (the room's origin, not checked
    yet)*, *not lined up (no room scan)*, *not lined up (checked 60 cm out at spot A)*, *elsewhere: nothing to line
    up*; an older app's headset by its `al`, and never *not checked yet* without its `ck`), *n of m headsets in the
    room lined up, k checked*, and the steps as text (a `<details>`, open, in `index.html`).
  - For tests: `HOST.collab.guide()` (`{ open, step, status, check, lined: [lined up, headsets, checked], flow, case,
    ok, red, spots, menu }`), `guideOpen(k)` (by hand: the flow as it is), `checkArm(on, spot)`, `guideTimes({ win,
    late })` and `autoGuide(on)` (its opening by itself; the pretend headsets in `tools/collab.mjs` turn it off unless
    asked, `guide: true` in `installXR`, as they do `autoAll`). How it works on real Quests (how accurately a tip
    finds a tape cross on the floor, the points' accuracy, the guide's timing and whether it feels light, the notices)
    is untested.
- The room's arc waits for that first calibration: the room's first headset becomes the room's origin through its
  shared space within about 8 s, and a calibration on the spots then moves the origin to spot A, so `allFirst` places
  nothing while the flow is on show asking it to calibrate (`guideShown()` with `R.calib` or `lineCase() === 'first'`);
  once calibrated, or on Skip for now, the arc stands where the headset stands.

## Walking into circles, rings, cards and icons

- A headset runs live the station whose circle it walked into last (within 1.1 m of its spot for 1 s; with the circles
  asked first, the default, the one it last went into by *Go in* instead, the lobby still walked into: "Circles asked
  first" below): stations are walk-in only (the owner's rules: stories only by going to their circle; a story is left
  only by walking into a new circle, not by moving away from it). Walked out of its circle, the headset keeps the
  station live (`C.mine`, `C.live`; `zoneStep`): its story shows where the station has it, plays on the station's
  clock and goes on syncing both ways (state, view, place, panel, the clock), and the narration fades with distance
  (the sound zone).
  - Leaving the room, Leave, a new session (walk-in only: a session that starts drops a station the page followed or a
    session had) and a station removed end it; a station given another story takes the headset there. The trigger or a
    pinch on another station's card or ring runs nothing (a notice says to walk into its circle); the grip there still
    moves the station. `HOST.go` switches story (in a room `HOST.start` queues a request made while a story loads, and
    the pump retries a lost one).
  - Away from every station (`HOST.room.away()`: a headset in a room that has walked into no circle yet this session,
    its story not yet loaded there, the room not yet aligned, or its station removed) no story shows: the stories hide
    their scene (`GL.world`, with the life-size holders in it), their story panels and labels, leave nothing of them
    to point at, and pause the story, silent (`xrAway`); only the shell's things show (the stations' rings, cards and
    icons, people, the menu, calibration marks), and nothing of a story goes out to the room. A desktop page follows
    one from the Shared dialog (a page cannot walk). A story the person starts themselves leaves the station (no
    longer following, not pulled back). The first story a page's boot starts under a room's address that names no story
    (`#s=XYZ`: airports, behind the Stories screen) is no one's (`HOST.collab.booting`, `C.boot`, let go once that start is over, however it ends): a station or the arc
    followed while it loads stays followed, the arc is not picked for everyone, and once the room has given the page a
    station (or a person to follow) it is not started at all and the boot opens no Stories screen over that station's
    story. Until 8 December 2026 it counted as the person's own (`own story` in the log): a page that followed within its
    first second or two, or took the arc then, stayed unfollowed (collab's late joiner, `--all`'s page B, `--datanet`'s
    fourth page). Nor does a story whose load was under way when the room asked for another (a page's first story still
    loading as it follows a circle; `starting` in `shared.js`: the room's story waits behind it in `HOST.queued`, one in
    `C.going`): the station stays and the room's story runs next (8 December 2026; before, the page ended in the circle's
    story without the circle, collab `--smallworld`'s and `--datanet`'s late page; `--follow` checks it first).

### Circles asked first

- Circles asked first (v118; the owner: circles reached only by pressing a card or icon and answering a question, for tight rooms). The room's (`look`'s `ask`, FORMAT networks-33:
  set by anyone, never refused by either lock; `askFirst()`, `setAsk(on)`, `HOST.collab.askFirst()` and `setAsk(on)`):
  the headset menu's Circles tab has *Circles: walk in* / *Circles: ask first* (with a note that it is for everyone here)
  and the page's Shared dialog the same button in its row of the headsets' settings (`data-sh="ask"`). **On by default**
  (the owner: "Circles should be ask first by default for everyone"; FORMAT networks-35): a
  room that never wrote `ask` asks first (`LOOK0.ask`), and the switch turned to walk in writes `ask: false` for the room. Tests that walk into circles start as before: a
  device with `localStorage` `collabAskDefault` = `walk` before the page loads (read once, as `collabAutoAll`; every page
  `tools/collab.mjs` opens has it but the round of the circles asked first) takes a room that never wrote `ask` as walked
  into, and `HOST.collab.askDefault(on)` sets the same (without an argument it says which). With it on:
  - Walking in does nothing (`zoneStep`: no dwell, no swell; `C.zone` is kept at the live station, so walking about with
    it on enters nothing and, turned off again, walking in starts from where you are), except into Back to the lobby
    (the owner: "in that one the headsets shall go to the lobby automatically"): the same dwell as
    walking in (within 1.1 m of its spot for 1 s) ends your live station there, once you have stood outside every lobby
    since *Go in* last took you somewhere (`C.lobbyArm`, so *Go in* pressed while standing in the lobby holds).
  - No ring is drawn at all (the owner: no rings when circles are entered by pressing a card and accepting): not the lobby's, not your own, not
    within 2 m, and nothing to point at where one was (`r.noRing` keeps a fading ring out of `OV.hit`), unless *Show
    all rings* is on (then as ever). The cards and icons stay as they are: they are what you press.
  - The trigger or a pinch on another station's card, ring or icon (not your own live one, nor the room's arc, which
    everyone here is at) opens a small panel in front of you instead of the notice (`askOpen`, `ASK`, `drawAsk`;
    `OV.ask`, a sheet of 720 x 300 px, 0.42 m wide, put 0.9 m ahead along the floor and 6 cm below the eyes as it opens,
    turned to you, then fixed; `renderOrder` 55, drawn over everything, the ray's first target, `kind: 'ask'`): the
    circle's kicker in its colour, its title (`stTitle`: "Back to the lobby", "All stories", "Studio: <scene>"), a line
    (the lobby: *Leave your story and see every circle again?*), *Go in* and *Not now*, and *Closes by itself in n s*.
    Pointed at by the ray (the hover tick, a click) or pressed by the right index fingertip (`pokeAsk`, as the menu's
    `poke`; a pinch and a poke at once count once). The station asked about keeps its card shown while it asks.
  - It goes after 10 s (`ASK.ms`; `HOST.collab.askMs(ms)` for tests), on *Not now*, when the menu opens, when the circle
    goes or is your live one, when the switch goes off and when the session ends (`askClose`).
  - *Go in* does what walking in does (`askGo`: `C.zone` set, `choose(id, 'walk')`, the *enter* swell; your presence's
    `st` then says so), for a story's circle, an All stories circle (its cards) and Back to the lobby (which ends your
    live station). The story stays at its circle: the rig at its spot as ever, wherever you stand (a person who goes in
    from across the room sees it there, small, and hears it faintly until they walk over). Nothing is written to the
    room but `look` (asking, Not now and the time running out write nothing).
  - The menu's Stations line says *Point at a circle and press to go in* (its note:
    *press a card or icon to go in; no rings*), and the lobby's line *Walk in or press: back to every circle* (the station
    cards have no tips). Pages are unchanged (they follow a station from the dialog). With it off, the trigger on a station
    shows the notice as before. `HOST.collab.asking()` (`{ id, left }` or null) is for tests. How the panel reads, where
    it stands and how the fingertip presses it on a real headset is untested.
  - Per circle (v172, FORMAT networks-55; the owner, 20 November 2026: "an option to set circles to walk in or click
    in per circle"): a circle's record may carry `ask: 'walk'` or `ask: 'ask'`, which beats the room's switch for that
    circle alone; without it the circle follows the room's (the switch is the default, not an override). Never the
    lobby's (it is walked into either way). `askFor(s)` is what every check above reads (walking in in `zoneStep`, the
    rings' `r.noRing`, the trigger's question, `drawAsk`'s closing); `circlesMode()` (`ask`, `walk` or `mixed`) words
    the menu's Stations line and the welcome (mixed: *Walk into a circle, or point at the card or icon of one that
    asks and press*).
    - Set by anyone, never refused by either lock (`setStAsk(id, mode)`, `stVal` keeps it as a circle moves): the
      headset menu's Circles tab has *This circle: ...* under the room's switch, for the circle you are at (*As the
      room: walk in*, then the other way, then the room's again; `askNext`), and the page's Shared dialog a button in
      each circle's row (`data-sh="stask:<id>"`). In a room that asks first, a circle walked into is walked into as
      ever; *Go in* while you stand in such a circle does not take you back into it until you have stepped out
      (`C.stood`, as `C.lobbyArm` for the lobby). For tests `HOST.collab.stAsk(id[, mode])`, `askFor(id)`,
      `circlesMode()`; `tools/collab.mjs --ask` checks a circle set to walk in, in a room that asks first.

### A station in a headset: ring and card

- A station in a headset (`ringFor`, `cardFor`, `drawPreviews`): a ring in its story's colour (0.44 to 0.52 m across
  its middle, a triangle at the front for its facing) floating 0.5 m over the room's floor (`RING.y`; the owner:
  circles about 50 cm in the air: a headset that finds the floor a little wrong sank a ring on the floor into it or
  lifted it off it), its card standing over the ring's middle (its middle at 1.45 m, `CARD_Y`, its top edge at 1.6 m;
  the owner: the card centred over the circle), turned to you and fading as your head comes within 0.8 m of the middle
  (gone within 0.45 m, `CARD_NEAR`: walking in, it would be in your face), and its icon above both (2.1 m).
  - The card says only what does not change while its station stands (the owner: only how many people are in, drawn
    again only when it changes; `cardText`): its kicker and title (`stTitle`: a studio circle's scene, *Studio:
    <scene>*; an All stories circle its own title, never the story picked there) and how many people are at it
    (*Nobody here*, *1 person here*, *3 people here*: the count `whoAt` gives, pages and a camera among them, never
    their names). No play state, no names, no tips, nothing about moving it or the locks; the page's Shared dialog
    keeps its own lines (the time, the names).
  - Its signature (`cardSig`) is that content alone (its look, kicker, title and count), so it is drawn again only
    when its title or its count changes; pointed at or carried, its edge lights (`o.edge`: a band round the card in
    the story's colour, a mesh shown and hidden, never pointable; nothing drawn or sent to the GPU). A card whose
    content changed waits in a queue (`DIRTY`), and at most one card is drawn a frame, the one pointed at or carried
    first, then the nearest (a card never drawn yet is not shown until its turn, so nothing blank goes to the GPU;
    `o.drawn` counts its drawings, for tests); mipmaps kept.
  - Its back face (`o.back`, for reading it from behind) shows, and is pointable, only while there is no head pose and
    the card stands at its station's yaw; turned to you it would face away, a draw of nothing twice a frame for every
    card. Walking in still goes by where you stand on the floor (within 1.1 m of its spot). With the circles asked
    first no ring is drawn (above).
  - At a studio station the studio can hide every other station (`HOST.collab.hideOthers(on)`, v119, the studio's
    switch; `HIDE`, `hidingOthers`): while on and this headset's live station runs the studio, the other stations'
    rings, cards and icons are neither drawn nor pointable (`r.hid`; people as ever) nor walked into (`zoneStep`: a
    circle you cannot see would switch your story as you walk about a life-size scene), but the lobby, where the
    headsets charge, is still walked into (its ring, card and icon hidden too); it lapses when the live station or its
    story changes (it holds what it was asked for, `HIDE.sig`), and `hideOthers()` without an argument says whether
    they are hidden now. Pages are as ever.

### In a circle, icons only

- In a circle, icons only (the owner's wish): while a headset has a live station, every other station shows its icon
  only, its card and ring hidden; another station's ring fades in within 2 m of its spot and out beyond 2.2 m (`RING`
  in `drawPreviews`, the ring's `near`), so you see where to step in. Your own station shows nothing (the owner:
  hidden once inside, unless *Show all rings* is on): no card, no icon and no ring, wherever you walk while it is
  yours, and nothing of it to point at.
  - *Show all rings* (the menu's Circles tab; this headset's own, kept as `collabRings`, never in the room;
    `HOST.collab.allRings(on)`) shows every ring at any distance, yours too (faint), to find the circles or grab your
    own (and is the only way to see a ring while the circles are asked first). The icons stand for their stations:
    pointable through an unseen ball round each (`ICON.ball`, 0.2 m), grabbable, and the trigger there says to walk
    into its circle, as on a ring.
  - Pointing at an icon, a ring or the card it brought up (a controller's ray or a hand's pinch ray resting on it)
    shows that station's card for as long as it points; it stays 2 s after and fades (`PEEK`: the ring's `seenAt` and
    `peek`, the card's opacity), so you can tell which story it is without walking over. Before any circle everything
    shows as before (rings, icons and cards).

### Follow a person (pages only)

- Follow a person (pages only; the owner's wish: a laptop for people who do not want to wear a headset follows along):
  in the Shared dialog's people list each person in a headset (`kind` `ar` or `vr`) has *Follow*
  (`HOST.collab.followPerson(id)`, `followingWho()`; `C.who`; refused for anyone not in a headset). The page then
  follows whichever station that person's headset runs, as their presence says (`st`: the circle they walked into
  last, which stays theirs when they walk out of it), switching as they walk into the next circle (`whoStep` in the
  pump; `choose(id, 'person')`); with their presence quiet (a headset taken off), or one that says no station, it
  stays on the last one.
  - It stops when they leave the room (gone from the members for 15 s while this page is connected, `WHO_GONE`, so a
    socket of theirs back within it, as after a relay restart, keeps them; the page stays at their last station,
    following it as by hand), or when this page follows a station by hand (a station's Follow, the map), picks a story
    by hand, presses Stop following, leaves the room or starts a headset session. The dialog says "Following <name>
    (at <story>)", "(last at <story>; in no circle now)" or "(not at a station yet)"; Follow on someone not at a
    station yet keeps the dialog open. Nothing is written to the room (each page's presence already says where it is),
    so no `FORMAT` change.
  - A reload in place (`HOST.place`, `who`) follows them again.

## Cameras for people outside the headsets

- Camera mode (v124; the owner: an Android phone in AR lined up with the room acts as a camera, combined with Follow, so people outside see what the headsets see; Android's own
  screen recorder records Chrome's AR session with the camera image, so nothing is recorded in the page). The camera mode
  section of `shared.js` (`CAM`, `camStart`, `camSession`, `camStep`, `camMark`, `camRender`), with small hooks
  elsewhere; no `FORMAT` change (nothing stored changes shape).
  - Offered on a device whose browser offers `immersive-ar` (`isSessionSupported`, asked once) and that is not a
    headset's browser (`IS_HEADSET`), in a room that is not on this device only (`camOffered`): *Camera mode* in the
    Shared dialog's room row, with a line saying what it is; and a link with `&camera` (`#s=XYZ&camera`): its own page
    (`#camera` before the session, `.cam-pre`) with one big button, *Start the camera* (a tap must start a session), the
    dialog not opened. A headset's browser, or a device without AR, gets a sentence instead of the button (since v153 a
    computer's page, `DEV` `'screen'`, opens the desktop preview camera's own page for `&camera` instead: below).
  - Starting (`camStart`, within the tap): `CAM.want` set, then the page's Enter AR button pressed (`btnAR.click()`), so
    the story on show starts its AR session as Enter AR does. `HOST.xr.request` (index.html) takes `extra` ({ features,
    init }), and `shared.js` wraps it: while `CAM.want`, AR also asks for `hit-test` and `dom-overlay` (`domOverlay: {
    root: #camera }`) on every rung of its ladder (depth sensing kept). A refusal shows on the camera's page; no request
    within 3 s (a story still loading) says to try again. The camera's session is only the one its own request gave
    (`CAM.sess`, noted as the request resolves, before the story makes it `HOST.session`; `camSession`, first in `watch`):
    `CAM.on`, `HOST.collab.cameraMode()` true (other parts of the shell guard on it). Any other session that starts
    meanwhile is not the camera's, and Start's wish (`CAM.want`) goes with it.
  - Lining up: no shared space and no controller tip on a phone. The overlay shows a crosshair in the middle of the
    screen; a hit test from the viewer space straight ahead (`requestHitTestSource`, `getHitTestResults` every frame,
    `camStep`) finds where the aim meets the floor (a ring there, `OV.camRet`); *Move the phone slowly so it finds the
    floor* until it does, then *Aim at spot A and tap Set spot A* and spot B. `camMark` hands that point, raised by
    `FLOOR_TIP` as a controller's tip held on the floor is, to the calibration (`markAt`, split out of `mark`), so the
    floor spots' rule (v122) gives the camera the headsets' room and floor (a test: within 1 cm and 0.5 degrees).
    - A camera calibrates on the spots afresh each session (Chrome has anchors but no persistent handles:
      `HOST.anchor.keep` gives no handle, and its anchors hold the room for the session): a camera keeps no places
      (`roomFrames`: `storePlaces` writes none, and its session drops any, `placesDropAll`), and its session starts
      with none (`R.saved` cleared, any handles let go), so nothing is looked for (`restore`) while it asks for spot
      A; and again by itself once the room is lost (a reset without anchors to follow); *Calibrate again* in the
      overlay. It never writes the room's floor (`claimFloor`). Without the DOM overlay (domOverlayState missing) a
      tap on the screen (the session's `select`) sets the spot.
    - The room setup guide, its startup flow and the check by eye never open (`guideOn`, `eyeRoom`), nor the menu
      (`menuOpen`); no notice, subtitle strip or frame rate is drawn in 3D (the overlay says what is needed:
      `camWords`).
  - What it shows: what a headset in the room at its circle sees. The station it follows is its live one: its story
    loaded, its rig at the station's spot (`place`, as a headset's), on the station's clock; the other circles' icons and
    cards as a headset sees them; everyone in a headset (`drawPeople`, as with People: everyone; rays, dots and name
    tags; as in a headset in AR a head and hands only for people elsewhere, since the camera sees the people in the room).
    Its narration plays as a page's (no sound zone).
  - Follow (the overlay's *Follow* list): a person in a headset (`followPerson`, `C.who`, `whoStep`: allowed during a
    camera's session, whichever circle their presence says), a circle (`choose(id, 'follow')`) or nobody; the room's arc
    as a page takes it (`arcStep`'s page branch). Walking with the phone never enters a circle (`zoneStep` and `allFirst`
    skipped), and the circles' question never opens. A session that starts keeps what the page followed.
  - An observer: it writes nothing to the room (`publish` refuses every key, `fx` every key but its presence;
    `camQuiet` logs each once, `camera().quiet` lists them). Its presence is `{ st, head, hands: [], kind: 'cam', ts }`
    (`statusOut`'s without the head while not lined up); its hello says kind `cam` and the name *Camera* (the relay's and
    the hub's kinds take `cam`; an older relay makes it `desktop`, which never counts as a headset either). Other devices
    mark it (`P.cam`): never drawn in a headset (no head, hands or tag), never in `heads()` (the studio's behaviours), never
    among the headsets that line up (`linedUp`, `othersIn`, the pages' guide list) or offered Follow (only kinds `ar` and
    `vr`); what a headset shows of its own (the welcome toast) guards on `cameraMode()`. The pages' people list and the
    headset menu's people rows say *camera (filming)* (never *here* or *elsewhere*), and the room map draws a small box
    for it. The page's Shared dialog names it *Camera* among the people at its circle, and a station card counts it among
    them (the cards give only a count, never names).
  - Taps on the camera image press nothing: the overlay root covers the screen and cancels every select
    (`beforexrselect`), and `ray()` takes a camera's rays as the shell's with nothing to press (a guard for a browser
    that does not honour it). Taps on the overlay's buttons are the overlay's. A double tap on the image (two within
    0.4 s and 60 px, `camTap`) brings a hidden overlay back.
  - The overlay (`#camera`, the DOM overlay's root; HTML, its CSS injected once, `CAM_CSS`; its listeners added with
    `HOST.quiet`): a small bar at the top with the lining-up status and *Follow*, *Calibrate again*, *Panels: shown /
    hidden* (this camera's own: `HOST.collab.panels` gives `hidden`, so the story hides its panels on this device only),
    *People: shown / hidden*, *Sound* (this device's mute), *Subtitles: on / off* (the narration's captions as a strip at
    the foot, `captionNow`, as focus mode shows them), *Hide* (the controls go until a double tap; the subtitles stay)
    and *Exit* (ends the session; the page then follows on as a page does, its kind `desktop` again). The crosshair, the
    step and *Set spot A* / *B* show while lining up. None of its settings is the room's.
  - For tests: `HOST.collab.cameraMode()`, `camera()` (`{ on, want, phase, ok, offered, lined, calib, hit, follow,
    station, story, hidden, panels, people, subs, list, words, quiet }`), `cameraOffered()`, `cameraStart(why)`.
  - Untested on a real phone: everything (the hit test on a tape cross and how close it lines up, a heavy story's frame
    rate on a phone, the DOM overlay on real Chrome, the recording with Android's screen recorder, sound in it).
- **An inner closure** (the modularity and code review, row 11, step 3; plan row MR). Camera mode and the desktop
  preview camera (all of part 16) are one closure inside `shared.js`'s, as talk and the trackers are: `const CAMERA =
  (() => { ... return Object.freeze({ ... }); })();` and one alias line `const { camDraw, camStep, pcStep, ... } =
  CAMERA;` (`CAM` was taken). Its 29 gives keep their names outside (25 were hoisted functions, now consts from the
  alias line on: none is called while `shared.js` loads; the calls from parts 02 to 15, `publish`, `fx`, the tick, the
  overlay, the menu, `watch`, are all made later); the rest (`camBuild`, `camFailed`, `pcRequest`, `pcamOf`, the
  overlay's and the keys' helpers) are its own. Its state, `CAM`, `PC` and `PCP`, stays declared in part 01 and is
  taken: the room's places read `CAM.on` while `shared.js` loads (`placesLoad` calls `storePlaces` when an older
  calibration is kept), so moving the three below would throw there (the check's case (d) said so). The per-frame
  calls (`camStep`, `pcStep`, `camDraw`, `pcamMark`, `pcShown`, `camOverlaid`) are the same functions, with no wrapper
  between.

### The desktop preview camera

- The desktop preview camera (v153; the owner, 16 November 2026: "A preview cam on desktop that shows what people are
  doing inside the virtual world and that i can move around so that i can place it in real space in the real position";
  asked what for, a screen for onlookers: a TV or a projector at an event showing what the people in headsets are doing,
  from a fixed spot in the real room; placed from a headset, fine-tuned on the desktop, its field of view settable so it
  could match a real camera later; then "build it but make it so that it can be placed on desktop too"). The preview
  camera section of `shared.js` (`PC`, `PCP`, `pcStart`, `pcSession`, `pcSessionMake`, `pcPatch`, `pcStep`, `pcRender`,
  `pcamWrite`, `pcamTake`, `pcamMark`, `pcamDraw`; v155: `pcKey`, `pcMotion`, `pcLook`, `pcHalt`), with small hooks elsewhere. Camera mode's sibling: `CAM.on` with
  `CAM.pc`, so every guard of camera mode applies (`HOST.collab.cameraMode()` true; kind `cam`).
  - Offered on a computer's page (`DEV` `'screen'`: not a phone or a tablet, which have Camera mode, nor a headset's
    browser) in a room that is not on this device only (`pcOffered`): *Preview camera* in the Shared dialog's room row,
    with a line saying what it is and where it stands (*Not placed yet...*, or *Placed by Ann: x, z, height*); and a link
    with `&camera` on such a page (`PC.link`): its own page (`#pcam`, `.pc-pre`), *Start the preview camera* (the dialog
    not opened; on a phone `&camera` is camera mode's link, as before).
  - Starting (`pcStart`): `PC.want` set, `pcPatch(true)`, then the page's Enter VR pressed (`btnVR.click()`), so the story
    on show starts its session as a headset's does (its own `xrStart`, `HOST.xr.request`, three.js's `setSession`,
    `xrAdopt` on a story change: the stories unchanged). `HOST.xr.request` (wrapped in camera mode's section) answers
    `immersive-vr` while `PC.want` with the shell's pretend session (`pcRequest`, `pcSessionMake`), never the browser's;
    `pcSession` (first in `camSession`) takes only that session as the camera's (another session: not the camera's,
    Start's wish dropped). No request within 3 s: *The story is still loading: try again in a moment.*

#### The pretend session and its place in the room

- The pretend session: an `EventTarget` with `mode` `immersive-vr` (a VR look: a computer has no camera image),
  `environmentBlendMode` `opaque`, no input sources, `enabledFeatures` viewer, local and local-floor (no shared space,
  no anchors: `createAnchor` refuses); its local and local-floor spaces are the room's frame itself (`align`: src
  `'pcam'`, state `pcam`; nothing to line up, nothing calibrated or kept), its viewer the camera's place; a frame on
  each of the page's animation frames (every callback asked since gets that frame, as a headset's do), with one view
  filling the canvas at the page's size (device pixel ratio at most 2, and at most `PCAM.px`, 1920 x 1080's pixels, in
  all: a 4K TV is drawn at about 1080p, enough across a room and smooth for a heavy story; `pcFrameStep` sets the
  canvas's size, since three.js refuses `setSize` while presenting, and `#gl` is made 100vw x 100vh), its projection
  the camera's vertical field of view at the canvas's aspect, near and far from `renderState`.
  - Listeners on it are added with `HOST.quiet` (as index.html keeps an `XRSession`'s), so a story change keeps
    three.js's. three.js r128's own WebXR path draws it: while it runs (`pcPatch`) `window.XRWebGLLayer` is a wrapper
    that gives the pretend session a layer drawing to the canvas itself (`framebuffer: null`, the canvas's size, one
    viewport) and any other session the browser's own layer, the context gets its own `makeXRCompatible` answering at
    once (a computer with no headset may refuse), and a browser without `navigator.xr` (Firefox, Safari) gets a
    stand-in offering nothing (the stories' `xrStart` asks for it); all put back as it ends, so a real headset on that
    computer afterwards is untouched, and nothing of it is ever offered to a headset or to camera mode.
- Its place in the room: the key `pcam` = `{ p: [x, y, z], q: [x, y, z, w], fov, ts, by }` in room coordinates (FORMAT
  networks-48): `p` to the millimetre, `q` to 4 decimals (made unit as it is read), `fov` the vertical field of view
  in degrees to 0.1 (20 to 110, default 60), `ts` the relay's time of the write, `by` the writer. One camera for the
  room (two screens at once would want a key per camera, `pcam.<id>`, each with its glyph on the map and the headset's
  row asking which: not built).
  - Read by `pcamOf` (a value of another shape reads as none); compared without `ts` and `h` (`sig`); set by anyone in
    the room, never refused by either lock (as `look`, `near`, `trk` and `name`), never by a phone in camera mode; the
    relay and the room on a device (peer to peer, this device only) store it by their usual key rules (nothing changed
    there). With no `pcam`, the camera starts 3 m behind the station it follows (or the first), 1.6 m up, looking at
    it (`pcamDefault`; with no station, 3 m behind spot A looking towards spot B), not written until someone moves it.
  - Every change is written once, when a drag or a run of keys ends, numbers are typed, a map drag is let go or a
    headset's trigger is pulled, and while it moves smoothly at most every 0.5 s and once as it stops (never a frame);
    the camera shows a change made on its page at once (`PC.edit`) and the room's again once written; one written
    elsewhere it jumps to.
- What it shows (as camera mode): the station it follows at its spot as a headset in the room sees it (`place`, its
  story loaded, on the station's clock), the other circles' icons and cards, everyone in a headset with head and hands
  whatever circle they are at (`drawPeople` in VR: there is no camera image; rays, dots, name tags); no menu, notices,
  subtitle strip or frame rate in 3D, no sound zone (its narration a page's), never a 3D update panel (index.html's
  `xrTick`: not on a camera's picture, camera mode's either). Walking never enters a circle.
- Follow (the overlay's *Follow* list): *What it looks at* (`PC.auto`, the default unless the page followed someone or
  a circle before: the circle, not the lobby, nearest the middle of its view along the floor, within its view; another
  taken only once 5 degrees nearer the middle, never while it is being moved; `pcAuto`), a person in a headset, a circle
  or nobody (as camera mode's).

#### Placing and fine-tuning on a computer

- Placed and fine-tuned on a computer, no headset needed: on every page's room map (the Shared dialog's) the camera is a
  small cyan glyph with its view's wedge (16:9) and a handle at the wedge's middle (dim, *Preview camera (not placed)*,
  at the default while there is no key; the camera's own presence is not drawn there as a box): its glyph dragged moves
  it along the floor, its handle dragged aims it (tilt, roll and field of view kept); one write as it is let go, an
  interrupted drag writes nothing (`mapGrab`, `MAP.drag.pc`, `pcamMap`, `pcamDraw`). A circle's dot or square within
  reach wins over the camera, so a dim default lying on another circle never takes that circle's click or drag (drag the
  camera from a free spot of its glyph). So it can be set up on the map and
  then started, or a second laptop can place it for the TV's page. On the camera's page, its overlay's numbers can be
  typed (x, y, z in metres, aim and tilt in degrees, the field of view): Enter or leaving a field writes them (`pcTyped`).
  The room's origin: spot A on the floor, x along the line from spot A towards spot B, z to the right of that line, y up
  (the overlay says so); aim 0 looks from spot A towards spot B and grows to the right (towards +z), tilt looks up.
- Its overlay (`#pcam`, built once, its listeners the shell's, its CSS `PC_CSS`; the page's own UI hidden behind it,
  `body.pcam`): a bar with its status (*Not placed yet...* or *Placed by Ann.*), *Follow*, *Panels*, *People* (this
  camera's own, as camera mode's), *Labels* and *Cards* (below), *Sound* (this device's mute), *Subtitles* (the captions
  as a strip at the foot), *Full screen*, *Stop*, its numbers, *Level* (enabled with the roll it would take out),
  *Speed* and *Keys* (below), a line about the mouse (*Click the picture to look with the mouse; Esc lets the mouse go.
  Or drag the picture to turn and tilt it.*; once the browser refused to catch it, *Drag the picture...*) and a line of
  help that names the keys of the Keys setting. It hides itself and the mouse pointer after 3 s without the mouse moving
  (not while a field is typed in, the list is open or a drag runs; the pointer: `cursor: none` on `#pcam` and on the
  canvas `#gl`, `body.pcam-idle`) and both come back as the mouse moves or a key is pressed (while the mouse is caught,
  neither brings the bar back: the picture stays clear). On the picture: a drag turns (left, right) and tilts (up, down),
  0.2 degrees a pixel, Shift 0.02; a click (no drag) catches the mouse (below); the wheel the field of view (1 degree,
  Shift 0.1).

#### Keys and the mouse

- Keys (by their place on the keyboard, `ev.code`, so QWERTZ and other layouts work), with *Keys: smooth* (the
  default; v155; the owner, 16 November 2026: "Preview cam needs options for continuous movement with wasd/ijkl or
  mouse"): while a key is held the camera moves every frame of its session (`pcMotion`, from `pcFrameStep`, and as a
  key goes down or up, so how long a key is held counts exactly whatever the frame rate; a frame more than 0.2 s late
  moves it no further): W and S (or the up and down arrows) forward and back along the floor relative to its aim, A
  and D (or the left and right arrows) sideways, Q and E (or Page Down and Page Up) down and up, J and L turn it left
  and right, I and K tilt it up and down (tilt held within 89 degrees).
  - Each speed (forward, sideways, up, turn, tilt) goes towards the keys held at a steady rate, full speed in 0.25 s
    (`PCAM.ramp`) and to a stop as gently, so a TV's picture never jerks and a hold moves it speed x time. *Speed:
    slow / normal / fast* (the button cycles; `PC_SPEED`): 0.25, 0.75 or 2 m/s along the floor (height half that) and
    15, 45 or 90 degrees a second; Shift held, a quarter of all. The keyboard's repeats change nothing while a key is
    held (`PC.held`, code to move). *Keys: steps* is the earlier behaviour, a step a press (and the keyboard's
    repeats): along the floor 10 cm (Shift 1 cm), down and up 5 cm (Shift 1 cm), J, L, I and K 1 degree (Shift 0.1).
  - In both: the + and - keys zoom in and out (the field of view 1 degree, Shift 0.1; also by the character typed,
    always 1 degree, since a German keyboard's + and - are other keys and + needs Shift on a US one), R levels it
    (roll 0). A run of steps (and the wheel) is written once, 0.5 s after its last key (`pcEdit`, `pcRunEnd`). While
    it runs no other key reaches the story or the page, down or up (a window listener first, `pcKey` and `pcKeyUp`:
    the stories' Space and /, the shell's Escape), but the browser's own with Ctrl, Alt or Cmd, Tab and the F keys.
  - A key held whose keyup could be lost stops it all at once and writes once (`pcHalt`): the window losing the focus
    (`blur`), the tab hidden (`visibilitychange`), the mouse let go (`pointerlockchange` ending the lock), numbers
    typed, Keys changed, Stop; Cmd pressed lets every held key go (a Mac sends no keyup for a key let go while Cmd is
    down); a halt also forgets Shift (a Shift let go while the window was away would keep it slow).
- The mouse caught (pointer lock, the owner's "mouse catching and hiding"), with *Mouse: catch on click* (the default)
  or *Mouse: drag only* (`PC.opt.mouse`, `collabPcamMouse`: a click on the picture then never takes the mouse, for a TV
  someone may click to wake; choosing it lets a caught mouse go): a click on the picture (not on the bar's
  buttons or fields) asks for pointer lock on `#pcam` (`pcLockAsk`, as the click is let go; a drag stays a drag); while
  it is caught the browser hides the pointer, the bar hides and *Mouse caught: Esc lets it go* shows at the top until the
  overlay goes idle, and its movement (`movementX`, `movementY`) turns and tilts the camera (`pcLook`): the Speed's
  degrees a second / 450 a pixel (0.1 degree at normal, 0.033 slow, 0.2 fast), Shift a quarter, eased in over about 50 ms
  (`PCAM.look`) by the same frame step; a jump of more than 300 px in one event (a browser's own as the mouse is caught) is
  dropped. Esc (the browser's own) lets it go (`pcLockChange`: the overlay back, any held key stopped). Refused, or a
  browser without it (`pointerlockerror`, a rejected promise: `PC.lockNo`), the drag stays and the mouse line says so; a
  later click asks again. Works with the overlay idle and in full screen (`#pcam` is inside the element shown full screen).
- Its writes while it moves smoothly (keys held or the mouse caught): never a frame; at most one every 0.5 s
  (`PCAM.every`), so the headsets' marker and the room map follow it, and one as it stops, each with `ts` (by `pcamWrite`,
  with its rounding: the place to the millimetre, the turn to 4 decimals); what it shows while it moves is its own
  (`PC.edit`, unrounded), as for a run of keys.
- *Labels: shown / hidden* and *Cards: shown / hidden*: this camera's own (as camera mode's Panels and People; kept in
  `localStorage` with *Speed*, *Keys* and *Mouse*: `collabPcamLabels`, `collabPcamCards`, `collabPcamSpeed`, `collabPcamKeys`,
  `collabPcamMouse`;
  never in the room, a story's `state()` or `collab.state()`, no FORMAT change), the headsets' Labels and Cards settings
  and the room's `look` untouched. The headsets' Labels setting covers the scenes' small labels and their Cards setting
  the larger ones: the story panels, the station cards over the circles and people's name tags. On the camera:
  *Labels* takes away the scenes' small labels (`shared.js` wraps `HOST.xr.labels()`, which every story reads each frame,
  and `HOST.xr.sig()`, in their panels' signatures: `'hidden'` on the camera) and people's name tags (`tagMode`); *Cards*
  the cards over the circles (`stCardMode`); the story panels stay with *Panels*. Shown means as the room has them (on top
  or in 3D), or where the room hides them, labels on top and the cards and name tags in 3D (`pcShown`).

#### From a headset, stopping, tests

- From a headset: the menu's Circles tab has *Place the preview camera* beside *Back to the lobby* (always in a room,
  so a camera can be placed before its screen is started; greyed until lined up, in a room on this device only and in
  camera mode): pressed, the next trigger press away from the menu takes the controller's tip (its target ray's origin
  held still, `steady`) and the way its ray points, in room coordinates, level (roll 0), the field of view kept
  (`pcamTake`); the button again stops it, and so does losing the room meanwhile (the press then places nothing and says
  to line up first, rather than every trigger press staying the shell's while the row is greyed). That press is the shell's, never the story's (`tipMode`: the ray's hover is
  `pcam`, only the menu itself pointable meanwhile, the aim's ring at the tip, a notice saying what to do). While placing,
  and while the menu is open, headsets draw the camera as a small marker with the outline of its view 60 cm out and a
  little roof on its top edge (`OV.pcam`: cyan opaque lines over everything, nothing see-through), where a press would put
  it while placing (`pcamAimed`), else at its place.
- An observer: it writes nothing to the room but `pcam` (`publish` refuses everything else, `fx` everything but its
  presence; `camQuiet` logs each once), its presence is camera mode's with `pc: 1` (`{ st, head, hands: [], kind: 'cam',
  pc: 1, ts }`; others mark it `P.pc`), its hello names it *Preview camera*; the pages' people list and the headset menu's
  people rows say *preview camera*; never drawn in a headset or counted as one (camera mode's `P.cam`).
- Stop (or the session ending) ends the pretend session: a page again (kind `desktop`), following on, `pcPatch(false)`,
  full screen left. A reload while it runs (a release, *Update the room*, by hand) starts it again by itself in that
  room (v161: its address has `&camera` while it runs, `PC.link`; a reload of that address, `navReload()`, runs
  `pcResume`: once the room and the story are there, within a minute, else its own page; a link opened afresh shows its
  page with Start; the tab's sessionStorage no longer restarts it, so a plain `#s=XYZ` reloads as a plain page; index.html's `reload()` keeps no *Enter VR to continue* for it, `HOST.collab.previewOn()`); Stop clears it.
  A new release is not asked about on its picture: it takes it at its next reload.
  Started again by itself, its sound waits for a click or a key (the browser's rule; the shell's unlock runs first on
  either): the status line then ends *Sound starts at a click or a key.*
- For tests: `HOST.collab.previewOn()`, `previewOffered()`, `previewStart(why)`, `previewStop()`, `preview()` (`{ on,
  want, phase, offered, link, err, patched, pose, def, key, edit, idle, list, auto, follow, station, story, angles, cam:
  the three.js camera of its last frame { p, q, fov, vp }, canvas, src, aligned, quiet, moving, held: the codes held,
  speed: its five speeds while it moves, lock, lockNo, opt: { speed, keys, labels, cards }, labels: HOST.xr.labels() as
  the stories read it, tags, cards: the name tags' and the circles' cards' modes }`), `pcam()`, `setPcam(pose, why)`,
  `pcamPlace(on)`, `pcamPlacing()`, `mapCam()` (the map's glyph and handle in pixels).
- Tests: `node tools/collab.mjs --preview` (`docs/agents/testing.md`).
- Untested: everything on a real TV or projector and on a real computer's GPU (only headless Chromium in software here;
  Firefox and Safari, which have no WebXR, only by reading: the `navigator.xr` stand-in and the wrapper with no browser
  layer), a heavy story's frame rate on a computer, full screen, the sound; a real keyboard and mouse (how smooth moving
  and the mouse's turn look on a TV, the speeds, a real browser's pointer lock and its own Esc, in full screen and not,
  the pointer hidden, a Mac's Cmd); on a real headset the placing (the
  controller's tip and ray, how close it gets to a real camera's spot), the marker's look and the menu row.

## The output page (MIDI and OSC)

- The output page (MIDI and OSC; FORMAT networks-51). The contract between the shell, the studio and the relay is
  `tools/output/SPEC.md`; setting it up is `tools/output/README.md`. A computer's page in a room (Chrome or Edge, a
  laptop or the room's PC) that follows a studio circle and runs its scene itself, and sends what happens there as
  MIDI (the browser's Web MIDI, one output port) and as OSC (over its own room socket to the relay, which sends UDP
  only to its `--osc-out` targets), and takes MIDI (one input port) and OSC (the relay's `--osc-in`) back in as the
  room's actions.
  - Its code is `output.js` (`HOST.out`), loaded on demand the first time it starts, by `HOST.mods` (`out`: this
    release's file, from the app's root, `HOST.appRoot()`; in `sw.js` `SHELL` and the relay's `APP_FILES`). `shared.js` keeps only the shell's part ("the output page":
    `OUT`, `outOffered`, `outStart`, `outStop`, `outMark`, `outResume`, `osc`, `oscCfg`, `oscPing`, `persons`).
  - Started: the Shared dialog's *Output page (MIDI and OSC)* (a computer's page, `DEV` `'screen'`, in a room not on this
    device; `.sh-outp`; the same button stops it), a link with `&output` (a computer's page only: a phone or a headset
    ignores it; a room on this device too, MIDI only), or by itself after a reload while it ran (v161: its address has
    `&output` while it runs or its link waits, so a reload starts it again; stopped, the address is the room's plain one;
    the tab's sessionStorage no longer restarts it). The address (`hash()`, `pageFlag()`, kept in step by `urlSync()` in
    `changed()`): `&output` for the output page, `&camera` for camera mode and the preview camera; a headset never gets
    either. Never in a headset session, never with camera mode or the preview
    camera (each refuses the other).
  - It is not an observer: it follows a studio circle (the one followed, else the first studio circle by id; its
    *Follows* picker takes any circle: a story that is not the studio gives people and trackers only) and writes the
    studio's state as any page following it does, only through the studio's `HOST.cur.out.act()` (presses, sequences,
    `sw.<id>`, `bt`); nothing else of the room.
  - Its hello: `name: 'Output page'`, `kind: 'desktop'`, `here: false`, `out: 1` (sent again as it starts and stops: the
    relay keeps `m.out` and lists `out: 1` in its members; the peer-to-peer and on-device hubs keep it as `m.outp`, since
    a hub member's `out` is its link's send, and list `out: 1` too). Its presence, once a second (a page's is every 2 s):
    `{ st, kind: 'desktop', out: 1, ts }`, never a head: others mark it `P.out`; it is never drawn, never a person in a
    headset, never in `heads()` or `persons()`. The pages' people list and the headset menu's people rows say *output
    page*.
  - The relay's `@osc` (fx with `by: ''`: OSC in, and the relay's OSC status) is taken in `onFx` only from the relay
    itself and only while this page runs as the output page (`HOST.out.oscFx`); never passed to a story.
  - `HOST.collab`: `outOn()`, `outOffered()`, `outStart(why)` (a promise), `outStop(why)`, `outMark(on)` (output.js's own:
    its hello, presence, body class `outp`, sessionStorage), `osc(msgs)` (`{ t: 'osc', m }` in pieces of 128; false off a
    relay, not open, or not the output page), `oscCfg({ trk })` (`{ t: 'osc-cfg' }`), `oscPing()` (a promise of what the
    relay's `/api/ping` says of OSC, `{ out, in, trk }`, or null), `persons()` (`[{ id, name, color, kind, st, body }]`:
    every member in a headset with a head heard in the last 2 s; the spec named it `people()`, which stays the presence
    Map the tests read), and for tests `presIn(id, v)` (a presence as if heard from member `id`).

### The page, its sends and its limits

- The page (`output.js`; its overlay `#out`, a side panel at the right (v160; the studio's panel on the left stays usable), 420 px, scrolling, under the top bar, the story's
  picture visible at the left; its CSS `OUT_CSS`, injected once): Status (the room, how it runs, *Follows*, the scene;
  *Keep this tab in front* while the tab is hidden, since a hidden tab stops the scene's frames), MIDI (*MIDI: On/Off*,
  the output and input ports by name, *Test note*: 60 on channel 1, *MIDI clock to the room's beat*), OSC (what the
  relay says, *OSC*, *Trackers as OSC (the relay)*), Events (*Every press and sequence on the default addresses*, *Also
  what this page caused*: off, so what this page's own actions cause is not sent back; *Note length*), People (slots 1
  to 16, the lowest free one as first seen, freed 60 s after they leave; *People as OSC*, 15 a second at most each;
  *Everyone in the room* or *At this circle*), Items (*Items as OSC*: a pose as an item moves more than 1 mm or 0.2
  degrees or is shown or hidden, 30 a second at most each), Streams and Incoming (tables, an edit form each, *Learn*:
  the next MIDI or OSC message fills a row), the mapping's *Export* (`output-mapping.json`) and *Import* (a file or
  pasted), and the log (the last 200 messages in and out; streams and people are not logged one by one).
- The scene's sends: each `send` entry of an event (`HOST.cur.out.listen`) gives one OSC message (its own `osc` address
  or the default, `/studio/cube|item|seq/<id>/<ev>`, `ssssi`: who's name, colour, member id, the item's name, 1 or 0;
  `at` adds the marker's time) while OSC is on, and a note (on, then off after the note length or, held, at the paired
  end: enter/leave, on/off, hover/unhover, start/stop; per item, entry and person; a person gone, Stop or MIDI off ends
  every held note) or a CC while MIDI is on; channel 0 is the person's slot. An event without entries (every press and
  sequence start or stop) goes out only with *Every press and sequence*, on its default address, as OSC only.
- What the output page keeps is this machine's: localStorage `outMap` (`{ out: 1, opt, streams, incoming }`, validated
  as read, a bad row dropped and said); the scene's sends are the scene's (`layout.json`, `docs/agents/studio.md`).
- The cube rule's one exception (AGENTS.md): only for a cube opted in to send (its record has `send` entries), the fact
  that a person walked into it or out of it is sent as an ephemeral effect from that person's device; what the cube
  shows, hides, changes or starts for them stays their own and is never sent. Pointing at an item whose press has
  `hover`/`unhover` entries is likewise sent. Nothing goes into `state()` for either.
- Tests: `node tools/output/test-page.mjs` (MIDI and the studio's API stubbed; a room on this device and one on a plain
  relay), then the integrator's end-to-end round `node tools/collab.mjs --output`.
- Known races (seen in the end-to-end round, v157; neither is the output page's): in a studio circle made for a scene
  (`addScene`, "Studio: <scene>"), where every device writes the scene's layout itself, the room's state was seen to
  end as `{ scene, settings }` with no items, written by the pretend headset that walked in first, and every device
  then empty (five of eight runs with the pretend headset's frames stopped between steps); a plain circle whose scene
  is picked on a page did not show it. Fixed in v179: a device that had opened the scene but not read its layout yet
  sent the scene's name alone, which could reach the relay after another device's whole layout; now the studio's
  `state()` is `undefined` (the shell's `statePoll` sends nothing) while a scene opened *fresh* has neither its layout
  read here nor an item (`freshWait`), and a station's one scene opened by itself (`chooseScene`) is opened *fresh*
  too. The trackers round's `addScene` circle checks the items on all four devices. And a cube or an item whose only
  entry for a start holds a note (`hold`) now also sends its paired end (`leave`, `unhover`, `off`), so the note ends.
- v158 (FORMAT networks-52; the owner, 17 November 2026: values to send for objects, trails "for both and show to
  everyone at the circle", a loop recorder "movement for now, both clocks should be possible", then "also do the
  events"; the contract is `tools/output/SPEC.md`, "v158"): the room's beat has bars (`bt.bar`, `at` a downbeat); MIDI
  clock in takes Start as a downbeat and Song Position, *Beats a bar*, OSC `/studio/bar`; the room can lead (the page's
  *Tempo*: bpm, bar, Tap, Start, Stop) and *MIDI clock out* sends clock, Song Position, Start and Stop with Web MIDI
  timestamps from the room's beat; the scene's own streams (an item's card, `stream`) run on the output page beside its
  table (`list()`, `pose()` measured every frame: x y z, yaw pitch roll, speed, vx vy vz, acc, spin; `value()`: size,
  shown, clip, path, motion, near, count), as CC, 14-bit CC (`wide`), a threshold note (velocity fixed or from speed) or
  OSC (`/studio/item|cube/<id>/<v>`, `/gate`); the page's own table gains vx vy vz acc roll spin, 14-bit and notes. A
  card's stream *Try* is the effect `send` with `ev: 'stream'`, the page sweeping 0 to 1 to 0.
- Untested until tried: Web MIDI with real virtual ports (loopMIDI, the IAC Driver, ALSA) and Cardinal, real MIDI clock
  from a DAW, OSC to real apps, UDP through a firewall, the trackers' OSC rate on the PC, cubes and pointing from real
  headsets, how in time it feels.

## Arranging stations and station icons

- Arrange all: two rows in front of you, half the stories of the main set (`HOST.list`; rounded up: about eight)
  1.2 m ahead and the rest 2.6 m further on (behind them; in the gaps when the second row is shorter), 2.4 m apart, every
  station facing away from you (its content floats 1.4 m beyond its spot); it
  needs about 17 m x 4 m of floor from 1.2 m in front of you. It leaves the design room's table where it is (not a
  story), the All stories and lobby circles too (never moved, made or removed by it), and since v188 the Experiments
  set's stories (`HOST.menu`, `list: "experiments"`): never placed by it, a circle of one stays where it is. Add (the
  page's picker, the headset's Add page) lists them after the main set's (`HOST.stories()`); an All stories circle's
  arch can open the Experiments and the earlier ones (this device's own, never the room's) and its pick may be one (`allPick` takes any
  of `HOST.stories()`); a station of one starts in story mode; no `FORMAT` change (the keys and states are as before). Remove asks first ("Remove for everyone?", 3 s), on the page and in the headset.

### Station icons and halos

- Station icons and halos (v145): all stations' halos are one instanced billboard draw (`HALO`, `haloAdd` in `iconStep`; instanced
  quads in a small additive `ShaderMaterial`, not `Points`, whose size a GPU clamps; `I.halo` is only the colour holder); an
  icon's see-through mesh is hidden while its scale is under 0.3. Icon miniatures of a room's stations are built by `iconIdle`
  (a 40 ms timer, 2 ms slices, in a headset browser or session; kicked again when a miniatures file or the packages' index
  arrives, v222) and `iconStep` builds only the missing ones, one a frame and only
  on a frame that was not late (`ICON.okNow`).

### Station icons (`makeIcon`, `iconDef`, `miniDef`)

- Station icons (`makeIcon`, `iconDef`, `miniDef`, placed by `iconStep` in `shared.js`; made from the miniatures):
  over each station's ring, its middle 2.1 m above the floor (over the heads of people in the circle and above the
  card's top edge at 1.6 m, so from across the room it covers neither), its story's main miniature: the `icon` of its
  entry in `stories/list.js` (a key of `LOWPOLY_MODELS`: the tour's interactome, the PET scanner, the airports' globe;
  the design room's own `design.table` (gone with the room, parked since v217), a small round table with props on
  plates in the stories' colours, which is only its icon, not a prop on the table; and the shell's two circles' own,
  `all.stories`, the Stories screen in miniature (sixteen cards in the stories' colours in two rows on an arc under
  its header, lit from within), and `all.lobby`, an open doorway with light in it, stepping stones up to it and a
  curved arrow turning back over it (the icons of All stories and Back to the lobby, `KINDS` in `shared.js`; not props
  either: story `all`, which the design room's build skips)), from the file that holds it (since v190 a story's own
  package's `minis.js`, the shell's four from `lowpoly.js`: `tools/packages/SPEC.md`, "Miniatures"), loaded once
  through `HOST.lowpoly(name)` the first time an icon wants one (again 30 s after a failure); a station of a story not
  on this device tries `packages/<key>/minis.js` and takes the miniature marked `icon` there, in the stand-in's grey.
  - Its parts are merged into one mesh (one draw call; its see-through parts, glass and haze, in a second, drawn after
    without writing depth), centred and sized as the first hand-made models were (its box in a ball of 0.6 units, its
    longest side at most 0.9: a globe about 0.2 m across, `ICON.size` 0.3 m a unit), with a soft additive glow behind
    it in the story's colour (`col` in `HOST.list`), and its own colours drawn towards the story's (`ICON.tint` 0.55:
    by lightness, from a dark tone of the colour through the colour to a lighter one, so white parts take it too), so
    people can tell from across the room which circle is which story.
  - It is turned to your head and leant back as far as you look up at it plus 0.2 rad (so its top shows), and turns
    about its own axis once in 12 s, each station in its own phase; the flat ones (lower than about 0.6 of their
    width: the slide, the room, the table) lie back further, by how flat they are, so their top always shows. Lit by
    its own shader in view space (a light over your shoulder, a rim in a paler tone; glowing parts nearly unlit), so
    it looks the same in every story's scene whatever its lights. It follows the rings, not the cards: shown in every
    labels and cards mode, opaque, depth-tested and writing depth in the room, since it is part of the station rather
    than a card, and with cards hidden it is what tells the circles apart.
  - At your own (live) station it shrinks away (your story is in front of you); in a circle the others' icons are what
    shows of their stations ("In a circle, icons only"). A child of its ring's group, so it eases with the station
    (`SHOWN`) and grows with it while carried; pointable through an unseen ball round it (`ICON.ball`), as its ring
    is. Built once per story, the first time a station of it shows, at most one a frame (a room's first view would
    build every one at once), and kept; until then, while its file loads (or if it cannot), and for a key whose entry
    names no miniature, a glowing dodecahedron with a ring in its colour stands there: a seventeenth story needs only
    its `icon`. 600 to 1,200 triangles each.
  - `tools/icons.html` (served next to the app) renders them all, every story's, then the design room's and the
    shell's two circles' (`HOST.collab.kinds()`, keys `all` and `lobby`), in a grid as a headset sees them
    (`?keys=a,b`, `&cols=`, `&t=` frozen, `&turns=4` four sides, `&fallback`), from the app in a hidden frame through
    `HOST.lowpoly('*')` and `HOST.collab.icon(key)` (its `model` says which miniature, '' the fallback). How they read
    from across a real room is untested on a headset.

## Pages that are not stories, in a room

- The design room in a room: parked since v217 (out of the app; its sources, `tools/design/`, deleted on 7 December 2026; no Add choice, no menu button: an old
  room's design station shows as *Not on this device*, `HOST.unknown`). Until then: not one of the stories, so never part of
  Arrange all (it neither places nor moves nor removes a station of it), but a station like any other once placed: the
  page's Shared dialog lists it after the stories in its station picker (Add), the headset's Add here page too, and the
  headset's menu has a *Design room* row (below the settings and Panels, above the shared room): outside a room it
  opens the design room (`HOST.go('design')`, the menu closing; greyed while you are there); in a room, *Design room
  here* puts the props table at your feet as a circle facing your way, or moves the room's one there when it has one
  (one table, not a pile of them; `pageHere`, `HOST.collab.design(b)`), refused while the circles are locked as Add
  is (greyed). A new station of a page that is not a story starts its clock at its table, in explore mode (a story's at
  its start, paused). Standing at it (it is at your feet) the headset takes it as its station and the table stands
  life size in front of you (its middle 1.55 m ahead of the spot), shared like a story at its station.

### The studio in a room

- How the shell knows (the modularity review's row 13): every fact below that the shell treats differently for the studio
  is the studio's `room` in `STORY_EXTRA` (`stories/list.js`), read through `HOST.page('studio')`; the shell and
  `shared.js` never name the studio by key (`shell.md`, "Pages that are not stories: the contract"). Its own Lock story
  (`lock: 'own'`: the room's lock does not hold at a studio circle), the other circles hidden at one (`hide`), its card at
  an All stories circle (`pick`), several circles and the `sc` mark (`many`), the scenes after it in Add and their
  titles (`scenes`, `title`), its line in the presenter's list (`present`). The room's records are as they were.
- The studio in a room (v111): a page that is not a story, placed and kept as the design room was. The page's Add and
  the headset's Add here list it after the stories (`STORY_EXTRA`'s order, then All stories and Back to the lobby);
  the menu's Settings tab has *Studio* (`PAGE_ROW`, `pageRow`; *Design room* beside it until v217): outside a room *Studio*
  opens the studio (`HOST.go('studio')`), in a room *Studio here* puts a plain studio circle at your feet facing your
  way, or moves the room's plain one there (one not made for a scene: no `sc` in its record, told by how it was made and
  never by its state, which names a scene as soon as one is picked there; the first by id when there are several,
  whatever circles of scenes stand beside it; `pageOne`, `pageHere`, `HOST.collab.studio(b)`; a room may
  hold several studio circles), refused while the circles are locked; never Arrange all. Its clock starts in explore
  mode.
  - At an All stories circle (v329): the Studio card there (among the earlier experiments since v404) is the circle's pick, as a story's card is
    (`pickable`, `allPickAt`): the studio opens at that circle for everyone there, with the studio's clock (explore,
    nothing playing), and Back to all stories gives the cards again; with the circle's switch on it joins the room's plain
    studio circle, never one made for a scene. Before v329 the card took the person out of the circle ("Walking into it,
    picking and the switch" above).
  - Scenes as circles (v118; the owner: "add scenes as possible circles"): the page's Add and the headset's Add here
    list after *Studio* one entry per scene of the studio's relay (*Studio: <scene>*; `SCN`, `scenesFetch`:
    `relayFind()`, then `GET /api/scenes` with the kept password through `api()`, asked again whenever the dialog or
    the Add here page opens, at most every 3 s; nothing listed without a relay, from a relay without `--scenes` or one
    that refuses; the headset's page shows at most 8, `SCN_ROWS`, and says how many more a page has).
    - Such an entry (the picker's value and the button's id `scene:<name>`, `addOne`) makes a studio circle for that
      scene in one batch (`addScene`): `st.<id>` = `{ story: 'studio', sc: true, x, z, yaw }` (`sc`, the shell's own
      mark that the circle was made for a scene, kept by every move, `stVal`; FORMAT networks-33), its clock, and its
      state `st.<id>.x` = `{ scene }` (the studio's own field and nothing else: the studio at a station whose state
      names a scene and holds no items opens it and writes its saved layout, every device alike; the shell changes no
      `state()` shape). Several studio circles may stand in a room.
    - Wherever the shell names a station (the cards, the dialog's rows and map, the menu's lists and Story tab, people
      and Follow lines, the question of circles asked first) a studio station whose state names a scene is *Studio:
      <scene>* (`sceneOf`, `stTitle`; a plain circle too, once a scene is picked there). `HOST.collab.scenes()`,
      `addScene(name, b)` and `sceneOf(id)` are for tests.
    - Its scene is life size on the room's frame (v125; the owner: everything aligned to the room marks, the circle
      only the entry): its origin and axes the room's (the floor at y = 0; on a room calibrated on its floor spots
      spot A, x towards spot B), so every item stands at one place in the real room whichever circle shows it and
      wherever that circle stands (two studio circles of one scene show it at the same place); the circle is only the
      way in (walked into, or *Go in*), its panels float at it, and moving or turning it (the grip, the map, Move
      here) moves nothing of the scene (*Move the scene to this circle*, "The studio" below, puts a layout made before
      v125, when the scene stood round the circle's spot, back round its circle; since v343, row SM, the move takes every kind: screens, link cards and data networks (with its node card) too, and
      refuses a locked one by name and while a carry or a recording is open on the device).
    - Everyone at the station sees one scene and one layout: `state()` is the scene's name and one field per item
      ("What each story shares" below; the studio came with no `FORMAT` change, an older device showing the station as
      *A newer story*; sounds that follow a model changed a sound's record, networks-30; cut-outs added a field per
      cut-out, networks-31; groups a field per group and Faces an object's `faces`, networks-32). What each person's
      place reveals (the trigger cubes), editing, the selection, Walk, the VR stick walk and sound are each device's
      own.
    - With exactly one scene in the relay's listing every device at a station with none picks it and writes its saved
      layout (every device writes the same records, so nothing doubles); else *Pick a scene*.
    - A circle made for one scene (v118: the shell's *Studio: <scene>*, written as `st.<id>` = `{ story: 'studio', x,
      z, yaw }` and in the same batch `st.<id>.x` = `{ scene }`): a station whose state names a scene and holds no
      item field at all is opened on every device there as `'fresh'` (`collabApply`), each writing the scene's saved
      layout alike (sending nothing before that, v179: `freshWait`, "Known races" below), so the circle shows the
      scene at once (a device with that scene open already, from another station or outside the room, opens it again
      there: `STU.stId`; items from the room that come first are the room's, `STU.fresh`). *Lock this story* refuses
      its editing for everyone at the circle ("The studio" below).

## Moving a station by hand, and the two locks

- Moving a station by hand: in a headset the grip on a station's ring, icon or card picks it up (the shell hears the
  session's own `squeezestart` and `squeezeend`, controller i being `session.inputSources[i]` in three.js r128, so the
  stories need nothing); it swings round your hand as you point, its distance from the hand grows as you raise the
  controller and shrinks as you lower it (`exp(2 x the pitch's change)`), and twisting your wrist turns it
  (`carryStation`).
  - It goes out to the room at most every 66 ms while it moves (with `ts` and `h: 1`), once more as it comes to rest
    and once more without `h` when let go (`MV`; a carry the circles lock stops lands where it was last sent), and the
    others draw it as it moved, a moment later (`SHOWN` from its samples: "Others' moves, smooth"); it is also put
    down when its controller goes, its grip is up or the headset is taken off (no `squeezeend` may come then). Your
    own station's ring can be grabbed too while *Show all rings* shows it (a trigger on it does nothing; else *Move
    here* in the menu moves it).
  - Every headset draws rings, cards and its live station's placement where `SHOWN` eases them to the room's value, so
    a moved station glides, and the people at a moved station keep it (a station is left only by walking into another
    circle). On a page the room map does the same: a station's dot dragged moves it, its square (where its content
    floats) dragged turns it; a click still follows it, the map keeps its scale while dragging, and an interrupted
    drag (`pointercancel`) puts it back.

### Two locks

- Two locks (the owner's wish: one for the circles' movement, globally, and one per story's circle for its panels and story):
  - The circles lock (key `lock`, `{ on, by, at }`, FORMAT networks-6): once the stations are in place anyone locks them
    (*Lock circles* in the headset's menu and the page's Shared dialog) and
    anyone unlocks them. While on, the grip on a station's ring or card, the
    room map's drag and turn, Arrange all, Add, Move here, Studio here
    and Remove are refused (`refused()`, `circlesLocked()`), a station being
    carried stops where it was last sent. It never
    locks a scene or a panel. A room whose old layout lock (v96) was on reads as circles
    locked only: its stories need locking once.
  - A story's lock (*Lock this story*; `lock` in `st.<id>.ui`, with its
    panels; `stLocked`, `setStLock`, `HOST.collab.stationLock(id)`,
    `setStationLock(id, on)`): the grip moving, turning or resizing the
    station's scene and moving or tilting its panel is refused for everyone
    at its circle (`HOST.room.gripLocked()` there, and the story panels'
    hint: "This story is locked"); a scene or panel held when it locks stops
    where it was last sent and glides back to the room's. Set in the clock
    menu at that station (beside *Lock circles*) and per station in the
    page's Shared dialog (*Lock story* / *Story locked* on each station's
    row); never refused by the circles lock, nor the other way round.
  - The room's story lock (plan row RL, 16 December 2026, FORMAT networks-79; the owner: "lock all story panels switch
    in shared rooms", either only the panels or only the scenes, and "one that only locks the story panels in place
    while the content can still move"): key `storylock`, `{ mode, by, at }`, one switch for every circle in the room,
    circles added later and every pick at an All stories circle too (it is no `st.<id>` key, so the relay's epoch rule
    leaves it). `everything` (`'all'`): the scene and panel grips and Recenter refused; `panels`: the panel grip
    refused, the scene still carried, sized and turned, and Recenter brings back the scene alone; `scenes`: the scene
    grip and Recenter refused, the panel still carried (a life-size story's grip only ever moves its panel). While it
    holds it wins over each circle's own lock, which is kept as written (`stLocked`, the raw reader every write and
    toggle uses) and comes back when the switch goes off; the effective reader `lockedAt(s, kind)` (and `recLocked`)
    serves `HOST.room.gripLocked(kind)`, Recenter, the hint, the pose a grip publishes (`placeSync`) and
    `HOST.collab.stationLock(id)` (`stationLockOwn(id)`: the circle's own; `storyLock(mode)`: read and set). The kind
    is `HOST.anchor.locked(kind)`'s, which passes it through: `'panel'` the panel, any other (`'globe'`, a story's own
    such as pass's `'sea'`) the scene; none: locked while either is, under every mode, so a story's grip always names
    its kind. Not at the studio's circles, which keep their own *Lock this story*
    (its editing, items, painting and sends are never the room lock's). Presenter mode: the presenter is held by it
    too; *Reset everyone's settings* leaves it alone. Set by anyone from a full menu's Circles tab (a row of four under
    the two locks: *Unlocked*, *Everything*, *Panels only*, *Scenes only*, `storylock:<off|all|panels|scenes>`) or the
    page's Shared dialog (the select beside *Lock circles*, `#shStoryLock`); while it holds a circle's own button reads
    *Room lock holds*, greyed. The panels' hint and Recenter's notice say what is locked; a limited menu is not told to
    unlock anything.

## The headset's menu

- The headset's menu (the shell's panel, `PNL`, `drawPanel`) is closed at the
  start of every session, and nothing of it shows then: no watch on the wrist (the owner: not needed, the menu opens by a stick click or a double pinch). The welcome, *Getting around* (v124, below), says how
  to open it; with the welcome off (tests) a notice titled *The menu*, 2.5 s into a session, says it as before
  (set as the session starts, in `watch`: *Click a stick to open the menu*, or with tracked hands *Pinch twice with your left hand, pointing at
  nothing*), unless it is open by then.

### Getting around: how the menu opens, floats and is grabbed

- Getting around (v124; the owner: a toast after alignment saying how to enter circles and what the trigger and grip
  do; `WEL`, `welStep`, `drawWelcome`, `OV.wel`): once a session in a headset, a small panel in front of you (its own
  sheet, not a notice, so `notes()` is unchanged: 760 x 360 px, 0.56 m wide, 1.05 m ahead and 2 cm under the eyes,
  eased with the head as the notices are and above where they show, over everything, `renderOrder` 54; since v182
  pointable: the trigger on it closes it at once, `welClose('pressed')`, the owner's note) for 14 s (`WEL.ms`, *Closes
  by itself in n s, or press it*), with a soft chime.
  - Its words: *Getting around*; in a room with circles (the room's arc aside), by the room's setting, *Point at a
    circle's card or icon and press the trigger to go in.* (asked first) or *Walk into a circle to go in.* (walked
    into); in a room with only the room's arc, *Point at a story's card in front of you and press the trigger to start
    it.*; then *Trigger (index finger): click.*, *Grip (middle finger): grab and move things.* and *Click a stick: the
    menu.*, beside a controller drawn from the side with its trigger in cyan and its grip in amber.
  - With tracked hands (the left input source a hand): *pinch* for the trigger in the circles' line, *Pinch: click.*
    and *Pinch twice with your left hand: the menu.* (a hand grabs nothing: the grip comes from squeeze events only).
    In a shared room it waits until this headset is lined up (`lineUp().k` `'ok'`, or `'away'` or `'alone'` where
    nothing lines up) and nothing else is in front of it: not while the startup flow is to come or shows (the room
    setup guide, the check by eye), nor while calibrating, checking or re-aligning, nor over the circles' question,
    the once-per-room question, the menu or its keypad; outside a room 2.5 s into the session (`WEL.wait`).
  - It closes early when the menu opens (or the circles' question, the check by eye or a calibration comes), and does
    not come again that session. Never in camera mode (`HOST.collab.cameraMode()`, where a version has it). Its
    opening by itself: `HOST.collab.autoWelcome(on)` (off also closes one on show), or `localStorage`
    `collabAutoWelcome` = `off` before the page loads (every page `tools/collab.mjs`, `tools/smoke.mjs` and
    `tools/audio.mjs` open has it, as `collabAutoAll`; `installXR`'s `welcome: true` turns it on);
    `HOST.collab.welcome()` (`{ shown, at, text, mode: 'ask' | 'walk' | 'arc' | '', hands, done }`) is for tests. How
    it reads and where it stands on a real headset, and its timing after a real alignment, are untested.
  - The menu opens and closes with a click of either stick (`sticks`: `buttons[3]`, rising edge, per input source; a
    stick held down as its controller appears is no click; no story uses it: they use the stick's axes; it opens or
    closes once 0.4 s have passed with no second click of that stick, `CLK`: the left stick clicked twice turns moving
    with the sticks on or off (the right stick clicked twice is kept for the extras, `HOST.extras.press('stick2')`: it
    launches or lands a spaceship where that extra is here, asks which to bring out where there are more (v405, "The
    chooser" in `docs/agents/shell.md`: its single click then chooses), and does nothing without one; while the controllers' holder
    steers with it, a press of the right stick pushed past 0.5 from its middle counts for nothing) and never the menu, the other stick clicked
    meanwhile counts as the same click, so both at once still toggle it once; "Moving with the sticks" under "Four
    headset settings"; `buttons[4]`, A and X, plays and pauses nothing), or with tracked hands two pinches of the left
    hand within 0.4 s while its ray points at none of the panels (`pinched`, from the session's `selectstart`: not at
    the menu, a station (the shell's hover) or a story panel (the `near` the story passes to `HOST.collab.ray`), so
    two pinches meant for a panel's button stay the button's; the scene counts as nothing, since in the flock, the
    robots and the pass story's sea the scene is everywhere the ray goes, and the story gets those two pinches too;
    not the right hand's, not while calibrating; the owner: "only left double pinch"), and by Close in its header.
  - Unused for 20 s (`IDLE`; no press, no ray resting on it, no fingertip at it, not held) it closes by itself, not
    while calibrating, not while it asks its once-per-room question, and when it opened by itself (`PNL.self`) not
    until it has been used (neither opens again by itself).
  - It floats in front of you (`floatMenu`, `FLOAT`; the owner: "Menu should be further away from the face by default,
    also should be movable with grabbing"): put there as it opens, level in the direction you face, its middle 0.8 m
    ahead along the floor and 12 cm under your eyes (`FLOAT.pos`, `{ d, h }`), at 1.05 of the panel's 0.42 m (about 44
    cm wide: too far for a fingertip, the ray reaches it), turned to you, hanging from its top edge, so the tabs stay
    put while the tab below them changes height.
  - It stays put while you use it and glides back in front once your head has turned more than 30 degrees from it,
    walked off (nearer than 0.35 m or further than 1.4 m along the floor) or moved 25 cm up or down, never while a ray
    or a fingertip is at it.
  - The grip on it (on its canvas or the Story tab's copies of the panels; `grabMenu`, before the shell looks for a
    station; `MG`) picks it up: it stays at that point of the controller's ray, as far along it as where it was taken,
    turned to you (`carryMenu`), and where you let go (`menuPut`) it stays for as long as it is open (`FLOAT.pinned`:
    no gliding back), and the distance and height you left it at are where it opens next time (`xrMenuAt` in
    `localStorage`, this headset's own; `d` 0.3 to 2 m, `h` -0.8 to +0.6 m). It is put down when its controller goes,
    its ray is stale or the menu closes.
  - Its header shows *Menu* and the time (hours and minutes, `timeNow`, redrawn when the minute changes), how it
    closes, Close, and four tabs (`TABS`, `PNL.tab`, `setTab`; it opens on the tab used last, kept as `xrMenuTab`,
    Story the first time, and on Circles when it opens by itself), each as tall as what it shows:

- The menu with no story on show (v268, the shell's own Stories screen, `HOST.home`; `docs/agents/shell.md`, "The start
  screen and the address"): `attachCheck` hangs the overlay in `HOST.stage()` (the home's scene) when no story is built
  and logs `'attach stage'` once per stage; `C.ready` stays false, so `synced()` and `storyApp()` stay false (`'attach'`
  stays story-only). The field `C.stage` holds that scene and `detach()` clears it; when the stage goes away without a
  `detach()` the overlay is taken out of it anyway. `ray` asks the home through a helper `homeRay`, only while
  `HOST.home.mode` is set and not `'off'` (so never with a story on show in this release; a throw is logged once as
  `'home ray failed'` and an answer with no point or a dist that is not finite is dropped), after the ships, the record and
  camera steps and never while calibrating; the home's hit wins before the "no overlay" early return, in the hits loop when
  the card is nearer than the menu (the ask, eye, welcome and perf cards still win first) and after the loop; a card
  farther than `near` loses to the story's panel. It sets target `{ kind: 'home' }` and returns `{ kind: 'shell', point,
  dist }` with `point` the object the home gave (the home tells a card's hover from a menu's by that identity); the hover
  tick plays only when the key changes and does not end in `':'` (a card's area with no region). `press` sends a `'home'`
  target to `HOST.home.press(i)`; poke is guarded by `!OV.panelG ||`. `menuOpen` refuses to open when `on && HOST.session &&
  !HOST.cur && !(OV.root && OV.root.parent)` (a session with no story and no hung overlay), so a story's own load and a page
  with no session behave as before. Recenter (`recenterRow`) calls `HOST.home.recenter()` in bare mode, greyed while
  `away()` in a room; the note hit report's scene falls back to `HOST.stage()`. The welcome and the once-per-room question
  now show on the bare home, as they did on the v267 landing. No `FORMAT` change: nothing of the home is a room key, a
  `state()` field or an effect.

### The menu: Story tab

- **Story** (the owner: a tab showing the current circle's story panels): the
  story on show's own two panels, its text panel over its foot bar, drawn by the menu as two planes over its canvas
  (`OV.mirror`, `renderOrder` 54, `mirrorStep` each frame where `drawPanel` left room for them, `PNL.mirror`) with the
  story's own canvas textures, so they are the story's panels exactly as they are now (its pane, its hover, its
  buttons lit), whatever the Cards and Panels settings and wherever the story's own panels are. They are used there
  as on the story: the ray on a copy is a shell hit of kind `storypanel` that `HOST.collab.ray` returns as
  `{ kind: 'shell', panel: 'main' | 'foot', u, v, point, dist }`, and the story turns it into a hit on its own panel
  at that point (`menu: true`), so hovering, pressing and its sounds are the story's own; the grip there moves the
  menu, never the story's panel (`xrGrab` ignores `h.menu`). Over them the story's title in its colour; with no story
  on show a line instead (in a room away from every station: walk into a circle; else pick one). The story gives
  its panels through the `panels` hook (below).

### The menu: Settings tab

- **Settings**: Exit (ends the session: neither the story panels nor the headset Stories screen have one), *Recenter*
  and *Anchor: on/off* side by side (Recenter: the story's own, `HOST.cur.recenter`, as the story panel's button: you
  in front of it again, *Place again* while anchored; at a station the station's scene and panel back where the story
  puts them, for everyone at its circle, greyed while its story is locked; greyed away from every station.
  - Anchor, `set:anchor`: `HOST.anchor.set`, anchored placement for every story; in a shared room it can be turned
    off, not on, as the room places everything), *Slideshow: on/off* (`HOST.slides.setGlobal`, for every story, shown
    when `HOST.slides` exists, a note beside it), *Repeat: off* / *all* / *one* (`set:repeat`, `HOST.setRepeat`, each
    press the next, this headset's own, a note beside it: what a story's end does, or in a room that it does not run
    there), *Labels* and *Cards* side by side, *Moving* and *Subtitles* side by side (the four headset settings,
    `HOST.xr`; in a room the first three the room's, *Subtitles* this headset's own choice over the room's default
    since v215), *Moving with the sticks: on/off* (v125, this headset's own, the whole width with a note under it,
    greyed with the reason in AR, in a shared room and in the studio: "Moving with the sticks" under "Four headset
    settings"), a row for each extra here with a menu entry (v373, `HOST.extras.rows()`, id `extra:<key>`: the spaceships'
    *Spaceship: launch* / *Spaceship: land*, v132, the whole width with a note under it that the right
    stick clicked twice does the same (or asks which, v405), greyed with the reason where no ship can fly; none without an extra: `docs/agents/shell.md`, "Extras"), *Frame rate:
    on/off* (the frame-rate read-out, this headset's own: "Four headset settings") and beside it *Take all stories* (v263,
    `takeall`, `takeRow`: the Stories screen's row on a page, `HOST.offline.take(true)`, every story's files and narration
    on this headset for use offline; the button carries the progress: *Taking all: n%* in steps of 5 (v264: `takeSig`
    holds only the label, whether it presses and a reason, so the menu is drawn again at most 20 times a take; the note's
    file counts are drawn only when it is redrawn anyway), then *All stories here*, *Take again: n left*, *Too little
    room* or *Offline: try again*; a take that could not start (no worker to ask) clears itself and says so; this
    device's own, never in `state()` or the room: `docs/agents/packages.md`, "Take all stories"; side by side because the
    tab has no room for another row, about 1915 px of 1920 at its tallest (a room, AR, at a station, a failed take's line; a tab drawn taller is logged, `menu too tall`, v265); beside *Frame rate*, greyed without a service
    worker its reason stands in the button's place, and a take that failed (too little room, offline, files left, could
    not start) has its reason on one line under the row (30 px, only then); alone, either keeps its note beside it), *Developer mode:
    on/off* (v125, this device's own, a note beside it: "Developer mode"), *My menu: only me* / *my circle* (this menu
    shown to the others at your circle, this headset's own, a note beside it: "Your menu shown to your circle" under
    "Four headset settings"), then *Panels* (the story on show's, `HOST.panels`, with a note beside it: in a room that
    the panels are for everyone at this circle and the rest for the room, else for that story only; with no story on
    show, in a room, a line that Labels, Cards, Moving and Sound effects are the room's takes its place); *Sound:
    on/off* (`set:sound`, this headset's mute in the session, `HOST.audio.mute`: on until turned off there, v124,
    saved as `xrMuted`; a press is a tap, so it starts the engines too; a note beside it); *Sound effects: on/off* and
    *Narration: on/off* side by side (Sound effects for every story, in a room the room's: "The two sound switches";
    Narration this headset's own, in a room until the lobby: "The narration"), then *Effects volume* (`HOST.sfx`, this
    headset's own, with a note saying so); *Studio* (outside a room it opens the studio; in a room *Studio here* puts
    its circle at your feet: "The studio in a room"), its note beside it (*Design room* stood on its left until v217,
    parked).

### The menu: Circles tab and the keypad

- **Circles**: the shared room (also *Back to the lobby* under the two locks, ending this headset's live station as
  walking into a lobby circle does, greyed at no station and at the room's arc) (its code and people as the heading,
  with *Another room* beside them in a room; in no room the rooms, then *Start a room*, *Join with a code* and
  *Refresh*; the question; stations (Move here, Add here; Arrange all, Remove; *Lock circles* and *Lock this story*
  side by side, the latter at a station only; at an All stories circle its switch, *Own stories* / *With the room's
  circles*, and *Back to all stories*; *Show all rings* and *On this network*; *Circles: walk in* / *Circles: ask
  first* with a note (the room's, "Circles asked first"); *Menus: limited* / *Menus: full* with a note (v214, the
  room's: "Limited and full menus" below); *Subtitles at the start: on / off* with a note (v215, the room's default;
  each headset can change its own); *Narration for everyone here*: *On for all* and *Off for all* (v124, "The
  narration" under "Sound effects"; since 19 December 2026 both in the left half with a note beside them, no label line of
  their own, so the people keep their rows: each headset can change its own until the lobby); above them, for a headset in the room with the others, *Room setup* and how it
  lines up), people (at most `PEOPLE_ROWS`, 6, and as many as leave room for You: the tab is drawn on a canvas of fixed height (720
  by 1920) and the list takes what is left above You; it was nearly full since v371's room lock row and, since v393
  (*Narration for everyone* on one row, the list's label counted once), in a room of three with no Name this room or
  Update the room the list has about 4 px to spare, so a new row above it, or a fourth person, leaves the last row as
  *and N more*; the room test's camera round holds it, `tools/collab/33-camera.mjs`; how to give the list more room is
  open, the owner's choice), You (name, colour, Leave).
  - *Join with a code* and *Another room* open a page in place of the rest of the tab (`codePage`, `PNL.code`): the
    code so far in three boxes, a keypad of the 26 letters (seven to a row; a fourth letter refused), Delete, Join
    (once there are three letters, and not the room you are in; a code with no room says so, as on a page) and Back.
    *Room setup* opens the room setup guide's five pages there likewise (`guidePage`: "The room setup guide, its
    startup flow and Touch the spot"), which also opens there by itself as a headset enters a room.
- A keypad for a word (v118, `HOST.collab.keypad({ title, hint, value, max })`: a promise of the text typed, or null;
  for pages that need a word in a headset, which cannot type, such as the studio's scene names): in place of the tab
  shown, whichever it is (`keyPage`, `PNL.kp`, the relay password's page as its model), the title, a hint, the text so
  far, the 26 lower-case letters and the ten digits nine to a row, *space*, `_`, `.` and `-`, Delete, OK (greyed while
  there is nothing but spaces; it gives the text as typed) and Back. The menu opens for it, and closes after OK or Back
  when it was closed before; it does not close by itself while the keypad waits. Back, another tab, the menu closing,
  another keypad and the session's end give null (`kpEnd`); with no headset session or no story scene to show the menu
  in, null at once. Its buttons' ids are `kp:<key>`, `kp:space`, `kp:del`, `kp:ok` and `kp:back`.

### The menu: Debug tab

- **Debug**: the room's alignment (in a room, once the question is answered: Calibrate, Re-align, *Check here* (Touch
  the spot) and what the check says, the shared space's lines, Forget calibration, Shared space: on/off, Fresh shared
  space, then *I am elsewhere* / *in the room*), *Places* (v130, in a room or in none: *Join ABC: you are standing in
  its place* when offered, each place kept with its *Forget*, the anchor budget's line, and since v131 the room's
  areas with *Forget area*: "Places" and "Areas" under "Shared rooms"; since v328 on a page of their own, *Places and areas*
  (`places`, its page `PNL.page` `places` with *Back*, `places:back`; the tab keeps *Join ABC* and the counts beside the
  button; `menuFind` and `menuIds` look on that page too, so the tests find each *Forget* as before)), *People: same circle* / *everyone* and *Sound
  check* (a page in place of the rest of the tab: the two beeps, the engine choice, Reset the sound and
  `HOST.audio.report()`, redrawn twice a second; *Try the sound effects*; Back), *Trackers: shown / hidden* (v126: the
  PC's trackers as small pucks, this headset's own, a line beside it: "Vive trackers"), *Refresh rate: 90 Hz* and
  *Foveation* and *Resolution* side by side (v136, this headset's own: "The refresh rate" under "Four headset
  settings"), *What is new* (v125: this release's lists, a page in place of the rest of the tab, with Got it and Back:
  "Developer mode") and beside it in developer mode *Notes* (v148: the developer notebook's notes from the relay, a
  page in place of the rest of the tab, read, played, marked and deleted there: "Reading notes in a headset" in
  `docs/agents/shell.md`), and with them *Performance run*, *Hands-on test* and *Bench mode*, and beside *Bench mode* (one
  row, so the tab grows no taller) *Everyone into one story* (in a room; a page in place of the tab: "Everyone into one
  story (developer mode)" above; since plan row AC that page also opens *Stories at the circles*, a page of its own: "Stories
  switched off at the circles (developer mode)" above); since v328 *Reset everyone's settings* and *Defaults on joining* ("Everyone's settings
  back to the defaults (developer mode)" above), since v329 *Join and leave sounds* beside *Defaults on joining* ("The join
  and leave sounds (developer mode)" above), since v330 *Record every device* beside *Record a run*, *Bench mode* beside
  *Performance run* and *Hands-on test* ("Record every device (developer mode)" above), then read-outs (`debugLines`: the release and `FORMAT`, the room's code, relay or peer to
  peer and its round trip, Quest Browser's version, the frame rate, `FPS`, once a second, with the session's refresh
  rate, and since v150 the GPU's textures (`gpuInfo`): a line *Textures: at most 16,384 px · compressed: ASTC, ETC2,
  ETC1* (`MAX_TEXTURE_SIZE` and the compressed formats in `getSupportedExtensions()`; *no compressed formats* without
  any, so every texture is raw pixels; *(WebGL 1)* on a WebGL 1 context) and the GPU's name on the Browser line
  (`WEBGL_debug_renderer_info`'s `UNMASKED_RENDERER_WEBGL`, else `RENDERER`, ANGLE's wrapper and *(TM)* taken off:
  *Qualcomm, Adreno 740, OpenGL ES 3.2*), one line more so the tab stays under the smoke test's 1,500 px; read once
  per WebGL context and logged once as `gpu` (ASTC's profiles too); `HOST.collab.gpuInfo()` for tests; the owner, 16
  November 2026, before deciding on compressed (KTX2) textures: "add the debug lines so i can check").
  - The tab within its canvas (v328): main v327 logged *menu too tall* `{ tab: 'debug', y: 2096, h: 1920 }` on a headset in a
    room, in AR, at a circle, in developer mode, so its last read-outs were lost. Since v328: the places and areas are a page
    of their own (above: up to eight places, three dropped and every area had drawn on the tab); *Trackers* and *Refresh
    rate* share a row, their two notes one line under it; the foveation and resolution note is one line; the developer rows
    go two to a row with one line under them for whichever runs (*Performance run* | *Hands-on test*, *Record a run* |
    *Bench mode*, *Everyone into one story* | *Reset everyone's settings*, *Defaults on joining* with its line), where each
    had a two-line note before. The tallest case (a room, AR, at a circle, the room setup's check and the shared space's
    lines shown, *Join ABC* offered, developer mode with every row, eight read-outs) adds up to about 1,860 px of 1,920,
    counted from the rows; `tools/collab.mjs --reset` measures 1,410 px in its case (a room, VR, the question not answered
    yet, developer mode, seven read-outs). v329: *Defaults on joining* | *Join and leave sounds* share a row, their two
    notes one line under it (66 + 36 px where the row with its note beside it took 72): 30 px more, so the tallest case is
    about 1,890 px of 1,920, counted from the rows; `tools/collab.mjs --hush` measures 1,446 px in its case (a room, VR,
    developer mode). A row more there would not fit: the next one has to share a row or go to a page of its own. v330:
    *Performance run* | *Hands-on test* | *Bench mode* go three to a row (each a third, 19 px), and *Record every device*
    takes Bench mode's place beside *Record a run*: no row more, so the tallest case stays about 1,890 px of 1,920, counted
    from the rows; `tools/collab.mjs --recall` measures its case (a room, AR, developer mode). `S.need` (`HOST.collab.overlay().panel.need`) is the height the tab drawn last wanted, for tests.
  - The read-outs are drawn on their own as they change (v136; `stripStep`, `stripRow`, `sheetPatch`): the frame rate
    and the round trip are out of the menu's signature (`panelSig`), so the whole canvas (720 x 1920, 5.5 MB with its
    mipmaps) is no longer drawn and sent to the GPU each time they change; at most every 200 ms (`STRIP.ms`) a line
    that changed is drawn again on a small canvas of its own (its row: the menu's background, then the line), put on
    the menu's canvas in its place (so the picture shown to your circle, `menuShot`, has it; `cver` does not move for
    it) and sent to the menu's texture alone (`texSubImage2D` of that row, 652 x 30, then its mipmaps; a texture still
    to be sent whole carries it; without WebGL2 the whole texture), another number of lines drawing the tab again.
  - Likewise (v136) the members are in the signature only on Circles and Debug (which name them) and the people's
    stations only on Circles (its people rows): someone walking between circles drew the whole menu again whatever tab
    it showed. `HOST.collab.strip()` (`{ rows, patched, lines, at, x, w, lh, ver }`), `stripMs(ms)` and `fpsTest(v)`
    (the frame rate as a second's count would set it) are for tests.

### The menu: pages a story adds

- **`HOST.menuPage({ id, label, draw, sig, press })`** (`shared.js`, V2, 8 December 2026; `docs/plan-2026-12-08.md`, V2:
  the network viewer's card of your own its first user): a page of the headset's menu that a story or a shared part
  adds. `id`: letters, digits, `-` and `_`, at most 24 (another is refused, nothing added); `label`: its tab's word (24
  characters at most); `draw(K)` draws it from `K.y` down and returns the `y` it ended at, with the kit `K` (`ctx`, `x`,
  `y`, `w`, `h` the room left, `bw` half a row, `button(id, x, y, w, h, label, { on, primary, dis, px })`, `wrap(s, x, y,
  w, lh, max)` its height, `fit(s, w)`, `font(px, weight)`, `ink`, `muted`, `faint`, `cyan`, `limited` in a room's limited
  menu), within save and restore; `sig()` what it shows now, read with the menu's own signature (`panelSig`, at most ten
  times a second: another, and the menu is drawn again; nothing that changes every frame); `press(id)` a button it drew
  pressed (no press hook: its buttons greyed). The same id again takes its place. It returns a function that takes it away,
  as `HOST.menuPage(id, null)` does (its tab shown then: the Story tab again).
- On the full menu each page is a tab after the four (`tab:pg:<id>`; the tabs' words at 20 px once there are more than
  four), its buttons' regions `pg:<id>:<button id>`; a page's tab is never kept in `xrMenuTab` (its page may not be there
  at the next start). In a room's limited menu a row opens it ("Limited and full menus" below): the rows, two pages a
  row, stand in the page's flow after the story's, sound, subtitles and language rows and before the circle's and Close,
  so nothing overlaps; the tallest limited menu with one page's row (the relay's password, a question, the language and
  calibrating rows too) comes to about 1,450 of the panel's 1,920 pixels, and a page drawn there is given `K.h` with
  room left for *Back* (a menu taller than the panel is logged `menu too tall`, as for any tab). A draw hook that throws
  shows *This page could not be drawn.* and a line `menu page failed` (`{ id, e }`, once a page); a press that throws, the
  same line. A page is this device's only: never in the room, a `state()`, Undo or a log line's values.
- The network viewer (`NETV`, `tools/engine/e2_scene.js`) adds the page `netcard` (*Card*) while a viewer that gives a card
  of your own is made, and takes it away with the last one (`tools/engine/SPEC.md`, "The network viewer").
- For tests (on `HOST.collab`): `menuPages()` the ids, `menuPageOpen(id)` its page in the limited menu (as its row's
  press), `menuLevel({ limited: true })` the limited menu with no room (`ML.lim`, a test's); `menuIds` and `menuFind` go
  over every tab, pages too. Smoke: the `studio datanet` block's pretend headset (the page `netcard`, its
  rows, the limited menu's row and Back, the limited menu and the page within the panel's height (`OV.panel.need`) with
  Close drawn, a test page drawn again on its `sig` and its press, a page that throws logged once, both taken away).

### Limited and full menus

- **Limited and full menus** (v214; the owner, 26 November 2026: "limited menu (which should be the default in shared
  rooms)"; `ML`, `menuLevel`, `menuLimited`, `limitedPage`): in a shared room a headset shows the limited menu unless
  the room's key `menus` says `full: true` (the page's Shared dialog, *Menus: limited / full* under the headsets'
  settings, with a line saying what it does; a full menu's Circles tab, *Menus: limited / full* under *Circles: ask
  first*; a headset showing the limited one has no row), a test page asks for full (`localStorage` `collabMenus` =
  `full` before the page loads, `ML.force`) or staff unlocked this headset.
  - Outside a room, in a phone's AR (its sheet's *The full menu*) and in camera mode it is always the full one, as
    before.
  - The limited menu is one page, no tabs (`limitedPage`, drawn by `drawPanel` in place of the tabs; Close at its foot
    instead of its header): the story here's title (or *No story here: walk into a circle*), *Play* / *Pause*
    (`lim:play`: the story's own play button, `APP.togglePlay`, the station's clock for everyone at the circle; greyed
    in explore mode or with no story on show) and *Start again* (`lim:again`: the story's timeline to its start,
    `APP.seek(0)`, or `APP.enterStory(0)` from explore mode, then play), *Sound: on/off* (`set:sound`) and *Effects
    volume* (`sfxvol`, each press the next step: there is no single volume, so the Settings tab's two rows),
    *Subtitles* (`subs`, this headset's own choice over the room's default since v215, as there), for a story that
    states two or more languages a button each, named in itself (`lim:lang:<code>`: the story's `langs` hook, since plan
    row PL, 16 December 2026; the pass story's *English* / *Deutsch*; `docs/agents/shell.md`, "The story's languages in
    the headset's menu"), *Leave the circle* (`tolobby`: Back to the lobby's), *Line up again* with *Things
    in the wrong place?* (`realign`: the Debug tab's Re-align, `realignNow`; greyed while calibrating or asking the
    question), and in a headset session in the room with the others (`here()`, not camera mode; v220, the owner, 26
    November 2026: "add calibrate to the limited menu too") how it lines up above it (`lineUp()`'s text in its colour,
    as the Circles tab's), then *Calibrate* (`lim:cal`: the Debug tab's row, `guideCal`; *Stop calibrating* while
    `R.calib` is set, which cancels it; greyed while the once-per-room question is unanswered) and *Room setup*
    (`lim:guide`: the guide by hand, `guideOpen(PNL.gs, 'hand')`, which leaves the flow as it is; only while
    `guideOn()`, else a note: on this headset alone; while the menu is limited the guide offers no room-wide row: no
    *Fresh shared space*, *Add spots for another area* and *Replace* greyed, the review of v220) and *Close*.
  - Pages a story or a shared part added (V2, 8 December 2026: `HOST.menuPage`, "The menu: pages a story adds" below)
    come as rows above *Close*, two a row (`lim:pg:<id>`, with *This headset only* beside a lone one), each opening its
    page in the limited menu (`PNL.page = 'pg:<id>'`, *Back* at its foot, `lim:back`); so a visitor whose menu is limited
    has the network viewer's card of your own too. A page taken away while open shows the limited page again.
  - In its place, as on the full menu, what comes by itself: a keypad (`PNL.kp`), the room setup guide's pages (its
    check, and Calibrate behind *Not lined up?*), the relay's password (its row and page) and the once-per-room
    question (`questionRows`, shared with the Circles tab); the check by eye, the circles' question and *Getting
    around* are panels of their own and come as ever. A full page left open as it locks goes back to the limited page.
    On a limited headset developer mode's *What is new* never opens by itself (`devStep`), and the first time in a
    room with no stations the menu does not open by itself (it has no Arrange all).
  - Everything else of the menu is as on the full one: the same canvas, so the sharp-text quad layer, menu sharing,
    the ray and the fingertip, the sound-effect lines and closing unused all work unchanged. Staff unlock (the owner:
    "the staff unlock with two sticks pressed for 2 seconds sounds good"): both sticks (`buttons[3]` on two input
    sources) held down together for 2 s (`HOLD`, in `sticks`; only in a room in a headset session, not a phone or a
    camera) switch this headset between limited and full (`menuHold`, a notice *Full menu* or *Limited menu*, the
    switch's sound; in a room whose switch says full, a notice saying so and nothing else).
  - The hold counts as nothing else: from the moment both are down (`HOLD.eat`) a click waiting is taken into it and
    no click counts until both are let go; both let go within 0.4 s of the first press (a brief click of both,
    together or the second within the 0.4 s) is the one click it always was (its first stick's, waiting as before: the
    menu once); a longer hold given up before 2 s does nothing. In a room a single click waits for its stick to be let
    go before it opens the menu (so a stick pressed first and held into the hold is no click; a click held past 0.4 s
    opens the menu as it is let go).
  - A gap of more than 0.5 s between frames with both down starts the hold again (`HOLD.gap`); a controller gone from
    the session's input sources drops its waiting click and its stick's state (`STKS`), as a new session does; outside
    a room and in `menuLock` the hold is cleared (`holdReset`), and the room counts as full only for `full: true`. No
    equivalent with tracked hands. The unlock (`ML.full`, `ML.code`, `ML.s`) is this headset's alone: never stored,
    never in a `state()` or key, and not developer mode.
  - It locks again (`menuLock`) on a second hold, joining a room (`join`), leaving one (`leave`), the session starting
    or ending (`watch`) and the session's `visibilitychange` to `hidden` (the headset taken off or asleep: the same
    event "Controllers after standby" uses); it is also tied to the session and the room's code it was made in.
    `HOST.collab.menuLevel(o)` (`{ level, why, room, unlocked, force, hold, last }`; `o.force` the test override,
    `o.holdMs` the hold's length) and `HOST.collab.setMenus(on)` are for tests. How the hold feels on real
    controllers, whether taking a Quest off is noticed, and how the page reads in a headset are untested.
  - With Sharp text (v177; `docs/agents/shell.md`, "Sharp text") the menu is also a WebXR quad layer in a headset:
    `HOST.collab.sharpMenu()` gives the shell its canvas, mesh, change count and the part shown.
  - The canvas is 1920 px tall, more than any tab needs (Circles in a room with six people is about 1230 px, the room
    setup guide's tallest page about 1090; Settings about 1700 with a ship flying outside a room (the smoke test's
    spaceship steps print it and fail past 1900), Debug about 870 (v136's three rows add about 210 px: 1384 px in a
    room on this device with 20 stations and no places; the smoke test's frame rate steps print it and fail past
    1500); What is new as tall as its lists, up to the canvas; Notes about 1400 at most (its views are of a fixed
    height); Story as tall as the story's two panels at the menu's width).
  - A right index fingertip also presses its buttons (`poke`: within 1.5 cm of the panel over one, again once pulled
    back 3 cm; a pinch on the ray at the same button within 0.7 s counts once with it, `twice`), not the Story tab's
    copies (the ray does). The once-per-room question still opens it by itself (on Circles), and so does the first
    time in a room with no stations (once per room: its Stations section says "None yet: Arrange all puts every story
    in front of you"; since v109 not while this headset is about to make the room's arc: automatic circles on, no
    `allp` yet, in the room with the others). The notices say how to open it and under which tab (`menuWhere`).
  - `HOST.collab.panelOpen(on)`, `HOST.collab.menu`, `menuTab(t)`, `menuIdle(ms)`, `menuFind(id)` (a button on
    whichever tab has it, that tab shown), `menuIds()` (every tab's buttons), `menuGrab` (held by the grip),
    `menuPos()` (`{ d, h, pinned }`) and `notes()` (the last eight notices shown, titles and texts, kept on the page
    only) are for tests.

## Drawing people, and the room's running costs

- People in 5 draws (v145, `PPL`, `peopleBuild`, `drawPeople`): heads with visors are one `InstancedMesh`, hands one,
  dots one, rays one `LineSegments` with vertex colours, name signs one `InstancedMesh` reading an atlas of name tags
  (v296: 8 x 8 slots of 256 x 64 in a 2048 x 512 canvas, each tag drawn at 256 x 56, two thirds of its pixels, the sign's
  size unchanged; until then 4 x 8 slots of 384 x 84; `o.slot`; capacity 64 people and 64 tags since v296, 48 and 32
  before, so a 40th person went unsigned; `gl_FrontFacing` mirrors the back); on-top names
  (Cards: on top) stay a sprite per person. `o` keeps a facade (`g`, `avatar`, empty `rays` and `dots` carrying poses,
  `tag`, `sign` with two face stand-ins) so the tests' reads still work. The visor now takes a little of the person's
  colour (a look change, approved).
  - `peopleWarm` links the overlay's programs ahead of time (`renderer.compile`, from the idle timer) so a first
    person appearing is no hitch. Shell allocations: `areaList` and `areasAll` memoised (`AREAS.rev`), `look()`
    memoised (`LKC`), people per station counted once a frame (`whoRefresh`), the ray history a 128-entry
    `Float64Array` ring read by `steady()`. Sheets fixed to the head (notice, ask, eye, welcome, fps read-out,
    subtitles, rec) have no mipmaps (`sheet(..., flat)`). The page's Shared dialog does no work during a headset
    session (`DLG.stale`; one render when it ends). `detach()` lets the Story tab's mirror textures go;
    `HOST.collab.mirroring()` is true while the menu shows them.

### A room's running costs cut (v222)

- A room's running costs cut (v222, audit row D; behaviour, keys, `state()` and `FORMAT` unchanged):
  - The copy of a relay's room kept on the device (`mirror`, `locSave`, `locFlush`): a batch of moves still held (every
    pair `h: 1`, `heldOnly`) only marks the copy out of date (`LOC.mirror`); any other change writes it 2 s later
    (`locSave(2000)`; a room on this device or a peer-to-peer host's hub: 0.4 s as before, and its held moves likewise wait
    for their release, marked `LOC.held`, so another tab's copy does not take this one's place mid-carry), and leaving
    the page (`pagehide`) or hiding it (`visibilitychange`, a headset taken off) writes a copy out of date at once. The
    kept rooms are read and parsed to push the
    oldest out (`localRooms().slice(LR_MAX)`) only when a room new on this device is first written (`LOC.kept`), not at
    every write (a tab with an old list can leave more than 8 for a while: the next new room prunes them). Measured with a page in a room while someone carries a circle: see `docs/history.md`, v222.
  - Carrying a circle (`stationsMoved`, called by `roomChanged` before `stationsChanged`): when every changed `st.<id>`
    record differs from its entry in `C.st` only in `x`, `z` and `yaw` (the entry made by `stEntry`, as the full build
    makes it), that entry is swapped for the new one in place in `C.st` and `C.stById`; anything else (a new, gone or
    re-storied station, a kind, sync, arc, sc or ask change, `roomChanged(null)`) builds the list again as before. The
    list's order depends only on the story list (`HOST.stories()`), kinds and ids, so the pump builds it again too when
    `HOST.listRev` changes.
  - `publish`: a pending write keeps its text (`C.pending` entries `{ cid, v, s }`), so the poll's check against it and
    the acknowledgement's compare (`onSet`, keys that are not moves) do not turn the value into text again: the studio's
    whole scene record was turned into text up to three times a poll (5 a second). The studio's own `state()` still builds
    and the poll still turns it into text once (row E of the audit).
  - v223 (row E): `statePoll` turns a story's `state()` into text only when it returns another object, or once a second
    (`SPOLL`; `publish`'s optional third pair element is that text). The same object means the same value, so a story
    that hands back one object (the studio's `roomState` memo) must replace what changes, never edit it in place: an
    in-place change goes out up to a second late. The cached text does not depend on the station's key (`sig` changes
    only `SM_RE` keys).
  - `member(id)`: a `Map` made again only when `C.members` is another array or another length (the relay's welcome and
    members messages replace it whole; the smoke test's bodies block pushes into it).
  - `drawPeople`: each person's smoothed pose is mixed into that person's own scratch (`personMixer`, `o.mix`: the same
    numbers as `MIX.person`, which `HOST.collab.body` keeps using since it hands arrays out); a dot's colour written in place.
  - `viewSync`: the room's view and this one turned into text once a frame each (`jr`, `jc`).
  - The menu (`drawPanel`): `panelSig` is built at most every 100 ms (`S.sigAt`) unless `S.sig` was cleared (a press, a poke,
    a page or tab change, the tests' `menuFind`/`menuRegions`), so something changed from outside shows up to 100 ms later;
    the hover light is still drawn every frame (`panelHover`).
  - Subtitles (`subText`): a cue's words are still re-read four times a second, but the walk over its text runs only when
    the cue's text (`textContent`, or its `data-say`) is not what it was (a live number); the same words otherwise.
  - The PC's trackers: `trkKeyNow()` keeps one read of the room's `trk` key while it is the same value (`trkPose`'s name,
    `trkUsed`); `trkKey()` still makes a fresh one for the callers that hand it on (`trkState`, `setTrk`); `drawTrackers`
    reuses one `Set`.
  - Presence in (`onFx`, `p.<id>`): `P.lu` is kept while it says the same. What a presence carries is unchanged: sending
    `bv`, `sp`, `al`, `lu` only on change was not done, since the relay skips presence when a socket is backed up (v220) and
    a skipped change would then be lost.
  - Station icons: `iconIdle` is kicked again when a miniatures file arrives (`iconAsk`'s `HOST.lowpoly(...)` resolving)
    and when the packages' index arrives or changes (`HOST.listRev`, checked by the pump in a room), so a station whose
    story or miniature was not known yet gets its icon then (before, only the next change of the room's keys built it).
  - People's bodies out of view (`eyeCones`, `bodySeen`, `EYEC`; `bodies.js` `I.unseen`): in a headset's own session,
    lined up, with this frame's viewer pose, each eye's view is its four sides: planes through the eye from the frame's
    own `views` (its pose in room coordinates through `R.mi`; each side's tangent from its projection, `(1 ± e[8]) / e[0]`
    and `(1 ± e[9]) / e[5]`, its angle widened by 5 degrees, `EYEC.margin`, which also covers a glow's spread on the screen,
    at most `0.055` of its distance, about 3 degrees). A person's body is a vertical capsule round their drawn head's
    vertical (`o.e.p`), radius 1.1 m (`EYEC.r`), from 5 cm under the floor to 0.3 m over the head (`EYEC.low`,
    `EYEC.top`); it is out of an eye's view when both its ends lie further than the radius outside one of that eye's sides
    (a convex capsule, so it is then wholly outside). v299, after the Quest's crowd (40 in a ring drew 28 bodies of which
    14 were in view): until then a cone round each eye's diagonal and a ball of 1.6 m round a point 0.7 m under the
    head, which at 2 m widened the view by about 50 degrees. Now 18 of 40 in the ring here (the investigation's count
    with the eyes' own matrices: 20 of 40, 14 really in view; 27 of 60, 18). The bound: every vertex of a posed body,
    every glow's middle and every corner of a pool of light at its boots lies inside the capsule with 0.1 m or more to
    spare over about 30,000 random poses (eyes 0.9 to 2.1 m, looking up and down to 60 degrees, grips anywhere within
    and beyond reach, rays, walking, gliding, jumps; the widest, 1.0 m from the head's vertical, a pool of light with the
    person looking at their feet; `tools/studio/test-ik.mjs` checks 5 cm on its own 200 poses with eyes from 0.3 m, a
    person crouching, kneeling or sitting on the floor too, and reads the numbers out of `shared.js` and `bodies.js`;
    the nearest there 15.9 cm inside, and 37 cm over 400 poses with eyes of 0.15 to 1 m alone, so the bound is proven
    for heads 0.3 m over the floor or more, not for someone lying flat), so a body cut is never one whose any part is
    in view, and a capsule round each hand added nearly nothing. A body in no eye's view is neither solved nor drawn: `addTo` only samples its standing
    height (`eyeStep`, so its size comes out as if drawn) and marks it `away`; the frame it is seen again is a jump (feet
    planted under it, hands where they are): with the tighter test that frame comes nearer the edge of the view (still
    outside it by the margin and the capsule's spare), so a walker or someone half turned may be seen standing at rest
    a moment sooner after you turn to them than before. Never culled: a camera (camera mode), a spaceship flying, the
    goggles on, an unusual projection (not a plain perspective, or a side whose widened half-angle reaches 89 degrees,
    `EYEC.max`), more than four views, your own body, a story's figures. The Statistics panel's triangles and draw
    calls and the debug hook's `HOST.bodies.stats()` count only the bodies drawn, so they fall while people are out of
    view. The smoke test's `bodies` block: a person behind and one 3 m to the side not drawn (the old cone drew the
    latter), one ahead drawn, one beside the view whose hand reaches into it drawn. Untested on a headset: whether a
    body ever pops in at the edge of the view on a real Quest.

### The headset tick and its profile (v252)

- `tick` (shared.js, every frame of a headset session, from its own `requestAnimationFrame` loop) is about 25 steps; with no
  room each one tests a field or two and returns. Cut in v252 (behaviour, keys, `state()` and `FORMAT` unchanged; nothing
  sampled every fourth frame, since a click, a hold, a grip or the menu must never wait): `leftHand` no longer asks the
  frame for the left wrist's pose (only `HAND.hand` was read); `leftHand`, `touch` and `sticks` walk `inputSources` by
  index into kept arrays (`STKS.buf`, `STKS.clicks`), and `sticks` reads each controller's buttons once; `drawOverlay`
  fills `HOV` with `C.hov.forEach` and kept functions, and makes its world matrices with `shownMatrices` (three.js's
  `updateMatrixWorld(true)`, but not into hidden objects: nothing hidden is in `OV.hit`, and whatever turns visible does
  so in the tick before the walk); `drawPerf`, `drawBench`, `mirrorStep` and `areaMarks` make nothing a frame. The head
  pose is still asked of the frame (`getViewerPose`): three.js's eyes are not the head, and the tick may run before
  three.js's own frame callback.
- `HOST.collab.prf(true)` times every step (`tpm` after each; `drawOverlay` splits its own), `prf(true, false)` only the
  whole tick, `prf()` reads `{ frames, sec, tick, marked, ms: { step: ms a frame } }`, `prf(false)` reads and stops. Off it
  costs one test a step. The marks cost about 30 `performance.now()` a frame: `tick` from `prf(true, false)` is the truer
  total.

### The menu's hover

- The menu's hover (v145): the light of what is pointed at is not in `panelSig`; `panelHover` redraws the old and new button
  rectangles (each region keeps a paint closure; 3 px pad) and sends them as `sheetPatch` patches with one mipmap pass, and a
  full redraw sends only rows 0 to H (`panelSend`) once the texture is on the GPU, so `tex.version` no longer moves on a redraw:
  tests count `OV.panel.draws` (full draws), `hv` (hover patches) and `full` (whole uploads). Measured: 5.3 MB per hover change
  down to about 0.16 MB. Untested on a headset: the patches' offsets, the instanced people and halos over a real passthrough,
  how the merged visor colour and the 0.3 haze cut read across a room, whether `peopleWarm`'s compile links what the first
  render needs.

### People's names

- A person's name until they pick one is a random handle from `NAMES` in `shared.js` (v332, the owner, 8 December 2026:
  "all genderneutral and cool hacker names"): forty short, gender-neutral handles (*Glitch*, *Nova*, *Cipher* ...), more
  than the headsets of an event. A name picked (the Shared dialog's field, *Another name* in the headset's menu) is kept
  in `localStorage` `collabName`; one of the old list (scientists' first names, until v331, `OLD_NAMES`) kept that way is
  let go once (`ownName`, marked `collabNames2`), so a headset that pressed *Another name* before gets a handle too.
- A name nobody picked that someone in the room longer already has (the relay's `since`; the same `since`: the lower id
  keeps it) gives way to one free in the room as the members list comes (`nameFree`, after `helloOk`; log `name free`);
  with all forty in the room, one of them with three digits after it, *Glitch427* (`freeName`, v334: the owner, "just in
  case we ever are more than 40 add random 3 numbers after the names"). A picked name never changes, and a camera and the output page are named by their kind. *Another name*
  takes one nobody in the room has (with digits too once all forty are in). `HOST.collab.nameAs(s)` sets a name without keeping it, `freeName(used, not)` gives the name a device would take (tests). collab `--recall`.

### Other people in a headset

- Other people in a headset (`drawPeople`: from their presence, in room
  coordinates: their rays and the dots at their ends, a name tag over the head,
  and in VR or for someone elsewhere a simple head and hands) are drawn only
  when they are at the same station as you (their presence's `st` is your live
  station; the owner's wish); before you have walked
  into any circle you see everyone. *People: same circle* / *everyone* in the
  clock menu draws everyone (this headset's own setting, `collabPeople` in
  `localStorage`, never in the room; default same circle; for debugging;
  `HOST.collab.seeAll(on)`). Pages' room maps still show everyone. Heads, hands and rays are drawn where the
  presence put them `SMOOTH.DELAY` ago, between its samples (`ts` in each); presence without `ts` eases to the latest
  (a 60 ms time constant), as before.
- When people's drawings go (v329; the note of 8 December 2026, "I see all these pretend hands in the air", and the owner:
  they "Hung still, nobody there"). A person who leaves the room is dropped from the presences (`C.pres`) as soon as the
  relay's `members` message no longer lists them (`presGone`, after `comeGo` has played the leave where they were last
  seen), and their head, rays, dots, hands and name go the next frame; a new socket's `welcome` drops everyone it does
  not list. A reload is a leave and a join under a new id (`C.id` is made per page), so the old id goes at once too.
  `C.presOff` keeps when each went: a presence of theirs that still comes afterwards (peer to peer, where the host's
  members list and the presences travel apart) draws nobody for `PRES_OFF` (10 s) while the members list does not have
  them (`onFx`); once it lists them again, they are drawn as anyone. Before, a presence went only 3 s after the last one
  came (`pump`: 3 s with a head, 8 s without), which stays as the net under it. A ray that hangs still is shrunk away:
  each presence's rays are compared on arrival (`stillIn`, per hand in the order sent) with where they were when they
  last moved; one whose origin stayed within `STILL.d` (5 mm) and whose direction within `STILL.deg` (1 degree) for
  `STILL.ms` (5 s) shrinks to nothing over `STILL.fade` (1 s: the line's length, its dot and its hand's ball scaled down,
  no material change) and stays away until it moves again, when it is drawn at once (`stillK`; `o.fade` per hand;
  `peopleDrawn().still` counts the hands held back). A ray on something (its hover length, the presence's `h[6]`, over
  5 cm: someone pointing at a node while explaining it) waits `STILL.aim` (30 s) instead. The count runs on the arrival
  clock (`stillK` holds the time at most `STILL.lag`, 250 ms, past the last presence heard), so a stall on the receiving
  side (a page in the background) freezes it rather than shrinking everyone's rays for a frame. The pages' room map
  (`drawMap`) leaves the same rays out. That is a controller put down on a table or sofa while its headset runs on (a
  headset set aside with its proximity sensor off, What is new or an update left open). That a held controller moves
  more than 5 mm or 1 degree within 5 s is a guess not yet measured on a Quest (a lying one jitters well under a
  millimetre, and presence rounds to 1 mm); a hand held very still for 5 s does lose its ray and gets it back the
  moment it moves. The directions are compared as unit ones (v331): presence rounds each component to 0.001
  (`presenceOut`'s `r3`) and nothing makes it unit length again, so an unchanged ray's dot with itself is its length
  squared, as low as cos 3.3 degrees, and four rays in ten never passed a raw `dot >= cos 1 degree`; their still clock
  started afresh at every presence and they never faded (the v330 logs of room FJV: every still hand whose logged `deg`
  was 1 or more stayed drawn, every one under 1 faded after 5 s). `stillIn` tests `dot >= STILL.cos x |d| x |ref|`
  (the reference's length kept as `s.n` when it is taken); a zero-length direction never counts as still. `qAng` (a
  menu's or a scene's turn, rounded to 4 decimals) divides by both lengths for the same reason. Heads, name tags and
  bodies are never faded, a body's own hands included (posed from the grips, `g`,
  in `bodies.js`): a VR member drawn as a body whose controller lies on a table keeps that hand where the controller
  lies, under a head that shows the person is there. A controller the headset no longer tracks sends no ray already
  (three.js hides its target ray, the story stops calling `HOST.collab.ray`, and presence skips a ray older than 2
  frames), and People's choice (same circle or everyone) decides as before who is drawn at all. Every sender's release
  alike: it is all on the receiving side, no key or `FORMAT` change (collab `--hands`). Whether still rays were the
  note's whole cause is open: her headset was lined up from the room's spots (`sid` empty, `sharedOK` false) while the
  four others shared one space by anchor, and an offset between the two would draw everyone's rays away from where they
  stood, which this does not touch; only her own log exists.

## People's bodies

- People's bodies (v164; the owner, 18 November 2026: "body with feet possible for everyone even just headset and
  controllers"; `bodies.js`, `HOST.bodies`; `shared.js`: `BODIES`, `BOD`, `bodiesBegin`, `bodyOf`, `drawSelf`). Wherever
  a head with its visor was drawn, a whole body is drawn in its place, its hands in place of the hand balls (rays, dots
  and name signs stay; the sign sits just over the helmet, 0.2 m over the eyes): in VR everyone at your circle (People:
  everyone shows all), in AR only people elsewhere (never over a real person in the room: `m.here`), in camera mode and
  on the desktop preview camera as they drew people before. *Bodies: on* / *off* (the menu's Debug tab, This headset,
  beside *People*; this headset's own, `collabBodies` in `localStorage`, on by default, never in the room or a state;
  `HOST.collab.bodies(on)`): off, heads and hands as before.
  - The mannequin, 'street armour' (the judge's pick of two designs, with ideas from the other, the light frame:
    `docs/history.md`): made in code once (2,470 triangles; its glows 840), opaque faceted plates over an undersuit, both a
    deep shade of the person's colour (pearl for the near-white), the colour in thick lights (a V visor with a white-hot
    core, a crest and a band round the helmet, ear pods, the collar, the chest's V, shoulder rims, gems at the elbows,
    circuit traces ending in pads on the bracers, thighs and back, knee rings, shin and calf strips, boot cuffs and
    soles), a network emblem on the chest and a spine of five nodes down the back; a scan climbs each body every 5 s, out
    of step person to person (its phase a hash of the member id); a soft pool of light under each boot, dimming as the
    foot lifts. Self-lit (a key light fixed to the viewer, the sky from world up, a sheen, a rim in the person's colour):
    the scene's lights are not used. 23 bones with Mixamo's names in a T-pose facing +z, every vertex bound to one bone;
    the knees a little bent at rest (2.5 cm of slack: longer steps, a stance).
  - Posed by `ik.js`'s `'head'` setup (the hips worked out below the head, the arms reaching for the grips, the feet
    planted and stepped by turns, gliding under the hips faster than 1 m/s: the sticks), calibrated once from the
    mannequin's own T-pose (the headset at its eyes and 8 cm ahead of them, the grips where Quest controllers are held
    in a T-pose, each pointing out along its arm, palms down: WebXR's grip axes, since v216 as a Quest really gives
    them, a controller held naturally with its grip's -z ahead along the hand and +y up; until v215 each hand came out
    a quarter turn off, pointing down for a controller held ahead: `tools/trackers/SPEC.md`, "Grip and wrist frames").
    - Hands from presence's `g` (the grips: a tracked hand's grip space, else its wrist made a grip, v216), smoothed
      as the head is (between the samples, else eased); where `g` is missing (an app before v126), from the ray's
      start and direction (which hand by where it starts, right or left of the head); else, and for a controller
      asleep, a relaxed hanging arm, eased in and out over 0.2 s. Each person's size follows their standing eye height
      (the 90th percentile of their head's height over the floor, a sample every 0.5 s over the last 30 s, 1.0 to 2.05
      m, 1.6 m until 3 s are in; eased over a second): sitting or crouching bends the legs instead of shrinking the
      body.
    - A jump (the head more than 1 m in a frame, or faster than 6 m/s over more than 15 cm, as a leap drawn between
      samples shows; a change of station; coming back into view) plants the feet again under them. Each person's
      figure (`o.body`: its skeleton, never drawn, the solver's state, the eye samples) lives with their overlay
      object and goes when they go; the facade keeps `o.avatar.visible` (the figure drawn, a body or a head),
      `o.hands[i].visible` (a hand drawn: a ball, or a body's own, both of them) and adds `o.asBody`.
  - One draw for every body: the mannequin's geometry instanced (`InstancedBufferGeometry`, a person an instance, at
    most 65 since v296: the overlay's 64 and your own; 49 before), each person's 23 bones solved on their own skeleton and written into a
    float `DataTexture` (69 x 65 texels of four floats since v299: a row a person, three texels a bone, the rows of its
    matrix with the room's frame and the bind pose folded in; 70 x 65 in v296 and 70 x 49 before, the row's last texel
    the figure's look, v173, an instance attribute since v299; sent each frame a body shows, since v296 only as many rows
    as are in use, a multiple of 16: 17 KB for up to 16 bodies, 70 KB for 49 to 65; before, the whole 54 KB every frame),
    an instance's row, colour, scan phase, self flag and floor height as attributes, and its look (`aLook`, v299). The design's
    SHADING and HALO blocks are kept as they were; only the TRANSFORM block is the app's (the bone's matrix read from
    the texture).
    - The glows (camera-facing soft spots along the lights and the floor pools, additive, no depth written) are the
      second draw; their blending adds the colour and keeps the layer's alpha (v194, as the ships' `ADD`: three.js's
      `AdditiveBlending` added alpha too, a black square round each glow over AR passthrough; `docs/history.md`,
      "People's bodies"). The two meshes hang in the overlay root (the reference space): others' bones go through the
      room's frame (`R.m`), yours not. Nothing is made a frame (V8 still boxes some numbers: about 1 to 2 KB a body a
      frame measured in Node); about 0.02 ms a person a frame to pose and write on the test machine.
    - What a crowd costs (v299; the Quest 3's first crowd, `tools/bench/SPEC.md` 33.9): drawing the others,
      `drawPeople` with their bodies (the tick's *overlay: room, people, bodies*), cost 3.08 ms a frame of script for 40
      in front and 4.50 ms for 60 on v296, and the GPU went from 46 % busy (40 as heads and hands) to 73 % (40 bodies, 144k
      triangles an eye). About three quarters of the script is the solve (`ik.js` `solve`, once a frame for each body in
      view, never once an eye). v299 cut what drew the same picture, bit for bit (the bones' texture compared over 4,800
      frames of 40 people in front, 3,600 of 60 and 3,600 of 40 in a ring, and the pixels of 40 and 60 people and of a
      story's set with every look: not a float and not a pixel apart):
      - `ik.js`: each bone's local turn worked out in a scratch quaternion and set once (each change of a three.js
        quaternion recomputed the bone's Euler `.rotation`, a quarter of a solve, three times a bone); the parts placed by
        `fk` and those carried at rest listed once on the rig (`fkParts`, `atRest`: no regular expression a part a frame);
        the parts' turns at rest in the world kept on the rig (`rig.rwq`), made again only when its frame turns (never for
        a body; the studio's puppet when moved).
      - `bodies.js`: a figure's bones' quaternions update no Euler angles (`_onChange` a no-op: the skeletons are never
        drawn and nothing reads their `.rotation`); the shoulders read from the matrices the solve has just made
        (`setFromMatrixPosition`, not `getWorldPosition`, which made both chains' matrices again); the look an instance
        attribute (one texture read fewer at each vertex of both draws and both eyes: 418,000 fewer a frame at 40).
      - `shared.js`: the view test above (bodies out of view in a ring: 26 to 18 of 40 here, 37 to 32 of 60).
      Headless (this machine, a pretend Quest, `relay/crowd.mjs`'s people fed each frame, the tick's profile, two runs
      each): *overlay* 0.94 to 1.08 ms a frame for 40 in front before, 0.75 to 0.86 after; 60 in front 1.43 to 1.50, then
      1.00 to 1.04; 40 in a ring 0.74 to 0.92, then 0.44 to 0.56; 60 in a ring 1.08 to 1.16, then 0.68 to 0.73. In Node
      the posing alone of 40 is 34 % cheaper (0.83 to 0.55 ms), of 60 17 % (1.24 to 1.03). The Quest's own figures are
      for the next crowd run (33.9). Not done: writing each row straight from the solver's world turns (skips the local
      quaternions, `updateMatrixWorld` and the row's multiply; about 1e-7 m off, not bit for bit); adding bodies nearest
      first (12 to 31 % fewer body fragments passing the depth test here, but a Quest's GPU may reject hidden ones by
      itself: one A/B round on the headset would decide); anything that changes the picture (posing at 60 Hz, simpler
      far bodies, no glows far off).
    - The renderer cannot read floats in a vertex shader (`capabilities.floatVertexTextures`, WebGL1 without
      `OES_texture_float` or vertex texture units): never loaded, heads and hands (the Debug tab's row says *Bodies:
      heads only*).
  - Loading: `bodies.js` and `ik.js` are loaded the first time a body is wanted (someone with a head in a room, or My
    body in VR), by `HOST.mods` (`bodies`, after `ik`), as `output.js` is; heads and hands meanwhile; its two programs compiled once as it arrives
    (`HOST.bodies.warm`); a failure logged (`bodies failed`) and tried again a minute later. Phones never load it unless a
    camera there draws someone.
  - My body (`HOST.xr.body()`, `setBody(on)` in `index.html`; `xrBody` in `localStorage`, off by default, `#body=on|off`;
    the owner: your own legs when you look down "off by default"): your own body drawn from your head and your controllers'
    grips (or a tracked hand's grip space, else its wrist made a grip) as this frame gives them (`selfGrips`, in the world's frame: in a room or not,
    `gripStep` running only in a room), the head and neck folded away (its neck scaled to nothing, its glows there
    dropped, its rim and glow toned down: the self flag), on the room's floor in a room, else the reference space's. In VR
    only (in AR you see your own), never in camera mode or on the preview camera, never sent. A row on the menu's Settings
    tab under *Frame rate*; the page's Shared dialog has none (it holds only the room's settings for the headsets).

### A story's own figures

- A story's own figures (v173, the tutorial's guide; `packages/tutorial/src/SPEC.md` section B). `HOST.needBodies()`
  (`shared.js`) loads `ik.js` and `bodies.js` on a page too: a promise of true once ready, false where bodies cannot
  be drawn or the load failed.
  - `HOST.bodies.set(cap)` (1 to 8) makes a draw set of the story's own, `{ cap, attach(parent), begin(t), add(B, I),
    end(), dispose(), stats(), meshes() }`: its own texture, instance attributes and two materials (the same
    programs), wrappers over the shared geometries; `begin(t)` its own clock in ms (story time: the scan stops when
    the story pauses); `dispose()` frees its texture and materials, never the geometries (a story that disposes its
    scene calls it first; the wrappers go to a pool the next set of that cap takes). The people's set (`begin`, `add`,
    `end`, `attach`, `stats`, `meshes`, `CAP` 65 since v296, 49 before) is unchanged and draws today's pixels exactly.
  - `add`'s `I` also takes `hide` and `dark` (bit masks over `HOST.bodies.PARTS`: 0 body, 1 chest emblem, 2 spine
    nodes, 3 visor, 4 helmet lights, 5 torso lights, 6 arm lights, 7 leg lights, 8 boots; 511 the whole figure),
    `power` (0 to 1: every light and glow, the rim at `mix(0.25, 1, power)` and the plates at `mix(0.45, 1, power)`),
    `flash` (`[part, a]`: that part's lights towards white by 0.6 a; part 0 never), `ease` (the hands' easing, s: 0.2,
    0 none) and `warm` (solve only: no row, not counted). They go into the instance's `aLook` (`[hide, dark, power,
    flash]`; until v299 the row's last texel, read by both shaders at every vertex); the part rides in `aMat` and `aKind`
    (+ 4 x part).
  - Helpers: `size(B, eye)` (a fixed size, never sampled), `grip(side, wrist, aim, out, k)` (the grip pose that puts a
    wrist there with the forearm along `aim`), `point(B, name, I, out)` (a rest point in the world after the last
    `add`: `emblem0` to `3`, `spine0` to `4`, `visor`, `chest`, `lfist`, `rfist`, `lboot`, `rboot`); `info(B).started`
    (the foot that began a step this frame, -1).
- For tests: `HOST.collab.bodyState()` (`{ on, my, ready, can, drawing, err, loading, stats, self, selfFloor }`),
  `HOST.bodies.info(o.body)` (its feet, which are planted, its steps, gliding, its eye height and size, its hips, its
  neck's scale, its hands' hold; v216 `aim` and `palm`: each hand's way and its palm's) and `stats()` (instances, renders of each mesh). The smoke test's `bodies` block.
- Untested on a headset: how the bodies, their lights, the scan and the glows read at 2 to 6 m on a Quest; the frame
  cost with ten or more people (the solver on a Quest's CPU, the bones' texture of up to 71 KB a frame, 2,470 triangles a person: since
  v296 the bench's crowd measures it with 20, 40 and 60 pretend people, `bench/plans/crowd.json`, `tools/bench/SPEC.md`
  33, untested until its first run on the Quest);
  real controllers' and tracked hands' grip poses sent as `g` (v216: the hands' turn checked only against the specs and
  Meta's controller model, and in the tests' pretend controllers); a real person's walking, crouching and sitting; the comfort of My body; whether the first body hitches.

## At a station: the scene, the panel and the first question

- At its station in a shared room a headset moves the scene and the panel for everyone: the grip on the scene moves it
  (`XR.globeOff`), both grips on it resize it (`xrResize`: the distance between the hands, a quarter to four times the
  story's own size, `XR.size`, in story and explore mode alike) and move it with their middle, the grip on the panel
  moves the panel; with free moving on (the room's setting) the grip turns the scene and tilts the panel too, and the
  turn is the station's, for everyone there whatever their own setting (`q` in the place and the panel; ignored while
  free moving is off, except, since v270, a `q` that is a pure yaw (|qx| and |qz| below 1e-6): with free moving off both
  sticks spin a carried scene about its own upright, `roomQ` in `shared.js` takes that yaw, and the spin stays and is shared;
  no new key and no `FORMAT` bump, the shape is the same. `setLook` still strips `q` when free moving goes off, so a yaw
  persists only from the next move. The sticks' size and push go through `s` and `x, y, z`, as the hands' do).
  With mixed Free moving settings in one room a Free-off device reads a station's yaw `q` about another axis than a Free-on
  device does (it spins the facing, which the Free-on device composes differently); both see a spin, not always the same one
  (at the home place 13 degrees apart at a quarter turn and 18.5 at a half turn, typically 20 to 50 once the scene has been
  carried sideways; a Free-on spin is
  never a pure yaw, so a Free-off device drops it whole). Free moving is the room's (`look.free`), so on one release such a
  mix never lasts: a lasting one needs an older release in the room. What everyone does see: when the room turns Free
  moving on, every headset's scene swings by the same angle (13 to 37 degrees in the cases simulated), because the room's
  `q` was written in the Free-off meaning. The fix, one meaning for `q` in both modes, needs a new `FORMAT` and was left
  for later (the owner, 7 December 2026: "do not change it for now"; `docs/plan-2026-12-07.md`, "A note on mixed Free
  moving").
  A v269 device in the room ignores a free-off `q` and shows the scene unspun, and moving it clears the v270 device's spin: short-lived,
  because after its next reload v269 refuses every v270 story.
  - `placeSync` (every frame, from the shell's tick) sends what is held out at most every 66 ms while it moves
    (`xrPose().held`; `ts` and `h: 1`), once more as it comes to rest (so the others see it stop, rather than carry it
    on) and once more without `h` when let go (also when the story's lock stops it: it lands where it was last sent);
    someone else's move it puts exactly where their samples say it was `SMOOTH.DELAY` ago, every frame ("Others'
    moves, smooth"); otherwise it glides each to the room's value (`collab.panel`, `collab.place`; a turn by slerp,
    sent when it changed by more than 0.004 rad, the panel's `yaw` worked out from its quaternion), and puts both
    there at once when a station is reached.
  - Both values carry the story they were written for, so a late one from before the station changed story is refused
    by the relay. `HOST.anchor.locked(kind)` is `HOST.room.gripLocked()` in a room: true away from any station and
    while the station's story is locked (*Lock this story*; then nothing moves, and the panels say so:
    `HOST.room.gripHint`, which `sigMain` includes, so the panel redraws); the circles lock does not lock it. The
    flock and the robots are life size (`life: true` in `HOST.list`): only their panel moves. Outside a room both
    grips resize the scene too, for this device only (kept with an anchored place, reset by Recenter).
  - Recenter at its station (the story panel's button and the menu's; the owner: panel and 3D model back to their
    starting position; `HOST.room.recenter`, `recenterStation` in `shared.js`) takes the station's place and panel
    keys out of the room (absent, they are where the story puts them), so its scene (offset, size, turn) and its panel
    glide back there for everyone at its circle; in explore mode the view goes back to where the story itself put it
    there (`VW.home`: the first view after none, that is explore mode begun or a flight of its own landed, never one
    glided to from the room or turned by hand) and goes out as a view after a flight does. Refused while its story is
    locked, as the grip is (a notice; the menu's Recenter greyed).
  - The life-size stories' own places (the pass story's `sea`) stay.

### No Stories screen in a shared room

- In a shared room a headset never shows the Stories screen (neither its
  header nor the story cards) and the story panel has no Stories button (each
  station keeps its story; another story is another station), except at an All stories circle (above: its cards are
  the Stories screen, and its story panel's Stories button goes back to them for everyone there): one open closes
  at once when a room is started or joined (from the page, the headset's menu
  or a `#s=` link; `xrBegin`), entering VR or AR from the start screen in a
  room does not show it (since v294, R2, that opens the shell's own Stories screen, `HOST.home` *bare*, with no story
  loaded, its cards hidden away from every station and shown at an All stories circle; until v293 the first story loaded
  hidden behind it, `xrEnterScene`; a circle walked into then loads its story, `goTo`), nor does a new wearer
  (`xrFreshStart`) or a story's end. Leaving the room in the headset brings it
  back, as for a new wearer (`xrBegin` sees `XR.inRoom` turn false and calls
  `xrFreshStart`), and a session ended away from a station opens the page's
  Stories screen (`xrEnded`). Sound check is in the headset's menu.

### The question the menu asks in VR

- In VR the headset's menu opens by itself and asks once per room "Are you in the same room as the
  others?" (In this room / Somewhere else, kept per room code in
  `localStorage` `collabHere`); passthrough counts as in the room.

## The room's floor, the shared space and calibration

- `HOST.room` (headsets) asks for its own `local-floor` and `shared` spaces and runs its own frame callback.
  - The room frame (an origin and a level x axis, kept in `local-floor` coordinates) comes from, first found first:
    (1) this headset's own calibration, which nothing overrides: two tape marks touched with a controller (`'marks'`),
    or last time's found again by the two anchors made at them (`'anchor'`; since v130 a calibration is this room's
    place, kept per room code in `localStorage` `roomFrames`, the marks and the anchors' handles, never coordinates
    alone: "Places" below); (1b) the PC's trackers, for the Index on the relay's PC only (`'trackers'`, v126: "Vive
    trackers"); (2) unless switched off (*Shared space: off* on the panel, for this page only: remembered, it left one
    headset unaligned in every room of an evening; on by default since two Quest 3s on one browser version lined up
    through it; the panel says when it is off) the frame published for its shared space (key `rf.<space id>`, `{ uuid,
    o, x, g, by, at, m }`, `g` `'marks'` or `'shared'`, `m` the marks for drawing) by a calibrated headset or the
    first one in the space (`'adopted'`, first on this headset's own floor, then held at that height in the shared
    space (`R.hS`), so a floor the headset estimates again does not move the room; followed when it moves more than 3
    cm, 1 degree or 2 cm in height), or (3) the space's own origin when nobody published for it (`'shared'`); (4) else
    calibrate.
  - A calibrated headset publishes its marks for its space anyway and reports how far the shared space puts another
    calibrated headset's marks from its own (`R.cmp`, a line on the panel). More than 10 cm or 3 degrees for 5 s, and
    it tells the room the space is split (`rs.<space id>` `{ uuid, bad, d, a, by, with, at }`, `splitCheck`; within 5
    cm and 2 degrees it says whole again): while both headsets that measured it are in the room (`splitHere`), nobody
    takes a frame through that space or publishes its own origin there; a headset without marks keeps a frame it
    holds, or asks to calibrate ("Shared space not usable").
  - Only the pair that measured it writes it again (every minute while it still finds it so) or says whole again;
    older than 3 minutes, it lapses. A headset whose session has plane or mesh detection and has found no plane or
    mesh 20 s in says it has no room scan (`scanCheck`, `R.noScan`: run Space Setup, Physical space features on),
    since the shared space and anchors rest on that scan. People elsewhere (VR) use their own floor.

### Floor spots

- The room's floor is under the marks, not under each headset.
  - Floor spots (v122; the owner: the floor set by the two calibration points, because headsets' floors were often
    off): the two spots are tape crosses on the floor, touched with the controller's tip on the floor, pointing down,
    so a calibration's floor is the floor under its spots: in local-floor coordinates mark A's touch height less
    `FLOOR_TIP` (0.02 m, the controller's target-ray origin over the floor with its tip on it, held pointing down: a
    guess until measured on a Quest), whatever this headset's own (Guardian) floor says (`floorUnder`, `fromMarks`,
    `marksMk` = `[FLOOR_TIP, d, FLOOR_TIP + B's height - A's]`, the same wherever the floor under the marks is worked
    out: a calibration, its anchors followed or found again, `refloor`, a reset, waking, Re-align), so every headset
    that calibrates on the spots gets the same floor.
  - Its saved marks say so (`f: 1` in its place, `R.saved`, `onFloor()`), and so does the room's key `rm`: `{ a:
    FLOOR_TIP, d, f: 1, by, at }` (`a` mark A's height over the room's floor, `d` the marks' distance: marks within 10
    cm of it, `SAME`, are the same marks). Older devices read `a` and `d` as before (their floor is their mark A less
    `a`: the same floor), so no `FORMAT` change.
  - A floor-spot calibration writes `rm` when the room has none, its `rm` lacks `f`, its distance differs by more than
    `SAME` or its writer has left (`claimFloor`, at a calibration, when its marks are found again, and twice a second
    while `rm` is missing, its writer gone or without `f`); two headsets on the same spots never write it in turn, and
    its own frame never waits for it (two sets of floor spots in one room: `rm`'s `d` is the last calibrator's, or the
    last to find theirs again, so the other headset's note says its marks are that much further apart than the room's;
    the floor is the same either way).
  - When the second spot is touched (`mark()`) spots more than 4 cm apart in height are refused (`SPOTS_DH`: *Spots at
    different heights*, back to spot A; the tip's height moves with how the controller is tilted; a guess until tuned
    from the headsets' logs). How high spot A stands over this headset's own floor is never limited (the owner's rule:
    a floor that is off, by however much, is what floor spots are for), so spots on a table are taken too, and the
    room's floor is then the table's.
  - The log says `floor spots` with A's and B's touch heights over this headset's floor and their difference (`dh`)
    and, when the session has plane detection and a plane labelled floor (`scanFloorAt`, the lowest, every 2 s), over
    the room scan's floor too, and `mark refused` with why (and `dh`, or A's height `h`): later logs measure
    `FLOOR_TIP`, the two limits and the headsets' floors.
  - A calibration from before v122 (no `f`: its spots may be table corners) keeps the old rule: `rm` is mark A's
    height over the floor of the first headset that calibrated (taken over by a newer calibration of the same headset,
    other marks, or a calibrated headset when its writer has left; never over the room's floor spots while their
    writer is here), and a headset whose floor differs puts the room's origin that far above its own floor; other
    marks (another distance): its own floor. Either way the origin's height comes from the anchors' heights, so a
    floor that jumps does not move the room, and the panel says how this headset's floor differs ("Your floor is 28 cm
    lower than the room's", `floorNote`).
  - Headsets lined up through the shared space keep their own floor (`reconcile`, `R.hS`, unchanged): Check at A says
    the difference as the height part. Untested on a headset: `FLOOR_TIP` (how high the target-ray origin really is
    with the tip on the floor, and how people hold the controller), the two refusals' limits, floors that differ
    between real headsets.
- Two anchors (positions only) keep the frame on the marks; without anchors a reset without a transform or a jump of
  the head asks to calibrate again.

### The shared space

- The shared space (Quest Browser's experiment, explainer github.com/cabanier/shared-spaces): a default space for a
  few seconds, then a reset and the real one; the first headset's origin is the space's; one space per page address;
  lost when a headset leaves VR or AR. Our reading of its pose (`floorFromShared`) is right: it keeps a headset's own
  marks in one place across its resets to 2 cm (the inverse is 80 cm out). In the logs the two Quest 3s had the same
  id but different spaces: the one with the older browser (149) had its own floor every session, the other (150) one
  frame that held to 2 cm over 71 minutes and three sessions; so the 0.9 m and 19 degrees (later 1.2 m and 28, 2.4 m
  and 84) were two spaces, not an inaccurate one.
  - Right after waking Quest gave the head's pose as the space's for up to 15 s: such a pose is not used
    (`sharedHead`), and nothing is published or compared through the space within 20 s of waking (`settled`). The
    panel names a space that is exactly this headset's own floor (`sharedOwn`: the default one, the first headset, or
    not joined) and shows the browser's version; the log has the page address. Every headset sends its Quest Browser
    version with its presence (`bv`): the people lists show it, and the panel warns when another headset here runs
    another version (`versionNote`; two versions never shared a space).
  - The page drops `index.html` from its address on load, so every headset has the same address for the same page (one
    shared space per page address). Such a space is the first headset's (its origin is the space's) or, when someone
    here had already published for its id, or another headset here was aligned through a space of that id
    (`alignedHere`: presence carries `sp`, the space id, and `al`, `'adopted'` or `'shared'`), as the id appeared
    (`R.firstHere` false), not joined: then nothing is taken or published through it (`notInIt`), not even this
    headset's own frame from before, a frame held so far stays, and after 2 s the panel says so ("Not in the others'
    shared space").
  - Both judgements are made once a session per space id (`R.firstFor`, `R.ownFor`): Re-align, the space asked for
    again after waking, or an id flicking to a default space and back never re-judge the first headset (its space is
    its own floor too, and the others are aligned through it by then). Presence says `al` only while a headset has
    joined. Once judged its own floor (within 2 cm and 1.5 degrees), a space stays so while within 15 cm and 2 degrees
    (such spaces drifted up to 8 cm; a judgement flapping at 2 cm let the room through).
  - Known limits: a headset judged not joined stays so for the session even when the others leave, and two headsets
    that both came back in spaces of their own are both not joined; restarting both browsers (one after the other) or
    calibrating both on tape is the way out, and the panel says so. A frame for the id from someone who has left may
    be last time's (the id stayed the same across sessions and days): every headset waits 8 s before taking it, and
    the first headset then replaces it with its own space. A frame someone here published for another space id means
    the others are elsewhere (`othersElsewhere`): this headset's own space then never becomes the room (not joined,
    calibrate).

### Standby with the shared space in use

- Do not add a hold after a floor reset with no wake, and do not count a headset in the room since earlier as someone here: both were tried after two Quest 3s could not align, and both were taken out again (a headset first in the shared space but later in the room then never became the room; `docs/history/shared-rooms.md`).
- Standby with the shared space in use (an adopted frame, or the space's own origin): one headset was offset after
  waking in a test, and one of two after a night's standby. The frame the floor's resets carried over holds
  (`R.wakeHold`, only after a wake the session reported) until the shared space agrees with it again (10 cm and 3
  degrees along the floor, not in the first 3 s while the resets come in; `wakeOK`): right after waking the space gave
  the head's pose, and after a night it may come back made again under the same id (around the headset that woke
  first).
  - A space that still disagrees once settled (20 s) and still for 5 s: this headset's own publication is written into
    it again as held (not into a space that is just its own floor: nobody else is known to be in it); someone else's
    is followed only when written since this headset fell asleep (`p` in the frame, FORMAT networks-7; its writer
    writes it again once settled after waking, `R.refresh`) or when the floor moved with no transform (`R.blind`),
    never through a space that is just this headset's own floor; a headset still held once settled asks the writer
    once to write it again (`q.frame`, answered only when the writer can write it now). A headset still outside the
    others' space 15 s after waking asks for it once more.
  - The height comes back from the space (`R.hS`; a jump of more than 30 cm keeps the room's height), since the floor
    came back 12 to 17 cm off after waking. A session that begins before the room's members are known (a socket not
    yet back after a night) waits up to 8 s before taking someone's frame.

### Off and on again

- Off and on again (the session hidden, then visible: sleep, the system menu) the origin moves under the frame (manual
  calibration lined two Quest 3s up, but switching one off and on left it "totally off"). Quest Browser says how with
  `reset` events of `local-floor` (two on waking) whose `transform` carries points from the old coordinates into the
  new ones (not the other way, as the spec reads: applied inverted it turned the room -126 instead of +126 degrees;
  applied this way it matched a fresh calibration on the same tape within 1 to 1.5 cm), and whose height is the head's
  change, not the floor's: `floorReset` uses only its turn about the vertical and its move along the floor.
  - Anchors made in the session were not tracked again after a sleep: a woken calibrated headset keeps its frame
    (moved by the reset), waits up to 5 s for its anchors (`afterWake`), then looks for them again by their saved
    handles (they put the frame back on the marks) and shows the orange crosses for 30 s ("Check the spots"; in AR in
    a room with spots, since v119, the check by eye's question instead, which every wake asks: "The room setup
    guide").
  - Not found (after 5 and 15 minutes asleep two Quest 3s did not find them, and did once AR was entered again), it
    looks again every 10 s for two minutes, then every minute up to ten (`restore`, `retryDue`; "Spots found again");
    a retry does not hold the room in 'restoring', and a calibration from last time not found at session start is
    looked for the same way. Waking never drops a calibration (asking to calibrate after every wake was worse).
  - Not found after waking (`lostMarks`, `R.reenter`, log `marks lost`; in a test after a standby twenty tries over
    ten minutes failed and a new AR session found them at once), and likewise after a reset without a transform or a
    jump of the origin while the anchors are not held but their handles are saved: the calibration is kept, its
    anchors are looked for again (at once, then on the retries' schedule; only a calibration with no saved handles
    asks to calibrate again), the headset still counts as lined up (`lineUp`), the Debug tab's line says *Your own
    marks (looking for their anchors again)*, and in AR in a room with spots the check by eye asks
    (`eyeWant('lost')`).
  - No message asks to leave AR and enter again (the owner: alignment is nearly always good and has a check now).
    Re-align that finds no spots says *Spots not found*: the headset keeps looking, and to calibrate again if the
    orange crosses are off the two spots.

### The browser's store of saved anchors can be full

- The browser's store of saved anchors can be full ("Maximum number of
  anchors reached!": one Quest 3 refused every handle with 9 listed for the
  site, another saved with 11, so the limit is not simply per site). At
  session start `HOST.anchor` deletes saved anchors nobody here knows
  (`session.persistentAnchors` minus the placement's and `HOST.room.handles()`)
  and the room logs what that did (`anchors tidied`); a handle refused as full
  is asked once more after deleting again (`handlesAgain`,
  `HOST.anchor.handle(a)`); if it is still refused the marks hold for this
  session only and the panel says a restart will ask to calibrate. Meta's
  docs: 8 persistent anchors per site, deleted with the site's browsing
  history; the browser's author: a limited set across all sites. Clearing the
  browser's data is the remedy (not confirmed on our headsets).

### Calibrating

- Calibrating: the two spots are tape crosses on the floor (v122), touched with the controller pointing down, its tip
  on the floor; a mark is where the controller's ray origin was held still 70 to 260 ms before the trigger (a bright
  ring shows that point), at least 50 cm apart; a second pull within 0.6 s is ignored; spots more than 4 cm apart in
  height go back to spot A (how high spot A is over this headset's floor is never limited) (above: "The room's floor
  is under the marks"). Orange crosses show the marks where this headset puts them (while the headset's menu is open,
  and 30 s after aligning).
  - The panel's room section also shows the shared space's id and *Forget calibration* (`HOST.room.forget()`, press
    twice: this room's place only, v130). Anchor requests carry the marks' generation (`R.mgen`), so ones that settle
    after Forget or new marks are thrown away; a handle the browser refuses is logged with its reason. Every 10 s a
    headset in a room sends its log (alignment samples every 5 s) to the relay (`POST /api/log`, kept in `relay/logs/`
    with `--lan` or `--logs`).
  - While aligned and at its station, `HOST.anchor.frame()` returns the station's rig pose (spot at 1.6 m over the
    room's floor, facing its way, `room: true`), `held()` is true and `locked(kind)` is true (in a room it is anyway);
    `HOST.audio.zone()` pans the narration from the station (full volume within 1.5 m, so at the station's spot;
    nothing changes outside a room).

### Areas: more tape crosses in one room

- Areas: more tape crosses in one room (v131, "areas" in `shared.js`, after `claimFloor`; the owner's wish: one room with several spots where things line up again, rather than a room per physical room; tape crosses in every area, measured once and shared by every headset). One shared room, one room frame, several pairs of crosses on
  its floor. Arrange all still lays its rows out in front of you, so in rooms side by side its rows may reach through a
  wall: place circles by hand there.
  - Spots A and B stay as ever (the room's key `rm`, the room's origin and floor). Each extra area is a key of its own,
    `rp.<id>` = `{ name, n, a, b, d, base: { d, at }, by, at }` (`AREA`, `areaIn`, `areaList`): `n` its number for its
    letters (`areaLetters`: 2 is C and D, 3 E and F...; the lowest free), `a` and `b` its two crosses in room coordinates
    as a lined-up headset took them: where the controller's target-ray origin was held still with its tip on each cross,
    so their `y` is the touch height over the room's floor (the area's floor as the room has it, plus `FLOOR_TIP`); `d`
    their distance along the floor; `base` spots A and B's `d` and taping time when it was measured (`rmBase`: `rm.t`,
    kept by `claimFloor` while the same spots are written again, else `rm.at`), so spots A and B taped again make the area
    stale (`areaStale`: the guide and the Debug tab say *measure again*, the map draws it dim). Forgotten by a tombstone
    `{ gone: true, by, at }` (the relay deletes only `st.*` and `pose.*`). At most 8 areas, spots A and B among them. Ids
    are 8 letters and digits (`AREA_ID`).
  - Adding one (`areaAdd`, `areaAsk`, `areaTake`, `areaWrite`; the room setup guide's fifth page, *Areas*, *Add spots
    for another area*): a headset lined up by its own spots (`own()`: its marks or their anchors; or the PC's
    trackers, `areaFrom`: one lined up through the shared space keeps its own floor, which would go into the new
    crosses' heights; the page says to calibrate first) names it (the shell's keypad, *Area 2*, *Area 3*...), then
    touches its two crosses with the controller's tip on the floor (`steady`, taken into room coordinates as a check
    is; the tip mode's target kind `area`); refused as a calibration's spots are (less than 50 cm apart, more than
    `SPOTS_DH` in height); a pair within 30 cm of spots A and B is refused (*These are spots A and B*), of an area's
    offers *Replace* (its tombstone and the new key in one batch; this headset's place at the old crosses goes at once
    with its anchors unless it lines up from it now, then at its next session).
    - That headset makes its own place there from the same touches at once (`areaAnchors`: its two anchors made in the
      next frame, measured for its `yb`, let go; the survey finds them by their handles). The log's `area added` says
      the area's floor over the room's (`floor`: how far the room's frame drifted over the walk there, or a real
      step).
  - Calibrating on area k (`calibrate(k)`, `R.calib.k`; the guide's Line up has *Calibrate on: Lab (C and D)* while
    the room has areas, cycling through them, the area found where you stand first, `guidePk`; the Areas page has
    *Calibrate here* per area): the touches are fitted to the area's room points (`fitFrame`: turned about the
    vertical so the area's A to B lies along the touches, its origin where that puts the room's when the area's first
    cross is at the first touch, the room's floor as far under it as the area's first cross is over the room's floor:
    both touch heights, so `FLOOR_TIP` cancels and this headset's own floor at the area does not count); a touched
    distance more than `SAME` (10 cm) from the area's is refused in words (*These crosses are 1.5 m apart; Lab's C and
    D are 2.0 m*).
    - `claimFloor` only for spots A and B. What a calibration puts in the room is `{ k, A, B }` (`mkA`, `mkOf`: the
      area's id, '' spots A and B, and its crosses in room coordinates), `R.mk`; `roomMk` gives the area this headset
      lines up from, else the room's area nearest its head; `spotsOf(k)` a given area's; the legacy `[height of A, A
      to B, height of B]` is kept for spots A and B wherever it is read (`HOST.room.marks`, `guide().spots`, a
      published frame's `m`); an area's goes as `{ k, a, b }` (`mkOut`, `mkIn`).
  - Checking an area: the guide's Check page checks the area this headset lines up from (*Check at C*, *Check at D*; the
    buttons keep their ids `guide:selfA` and `guide:selfB`), its Areas page every area's (`guide:acheck:<id>:a`, `b`), so a
    second headset lined up elsewhere confirms an area measured. A check's area rides on presence (`lu.pk`, beside `ck`
    `'a'` or `'b'` for older readers): the pages' list says *at spot C* and *Lab's spots*. (Until M1, 8 December 2026,
    the page's presence parser in `shared.js` dropped `pk`, so the list never said an area: it now keeps it as the sender
    writes it, an area id, `AREA_ID`, or nothing; the areas round of `tools/collab.mjs` checks the page's list for *Lab's
    spots, not checked yet* and, after a check by touch at spot C, *Lab's spots, checked 2 cm at spot C*.)
  - What is drawn: the crosses of the area this headset lines up from (or the nearest, lined up by another source) at
    their room points, a sign over them with the area's name and letters while the room has areas (`OV.markName`); the
    check by eye's beams and arrows say the area's letters (`MKL`, *C 1.3 m*); the pages' room map draws every area's
    crosses with their letters and names. A headset also draws every other area's crosses, spots A and B among them, each pair with its line and its sign
    (`areaMarks`, `OV.areaMarks`, `OV.areaPairs`, made as needed), whenever the crosses would show (the menu open, or for
    30 s after lining up or after adding an area, which now sets `R.showUntil`), in a lined-up headset, never while the
    check by eye asks (its question is about the crosses above) or while a tip is armed.
  - Two headsets lined up by different areas' crosses are never compared through the shared space (`compare`: their
    frames differ by the room's drift between the areas, not by the space): logged (`compare across areas`), no split.
  - The PC's trackers line up on any area (the dialog's area picker: `trk.m.k`, and that area's floor points `ra`, `rb`,
    which `relay/trackers.mjs`'s `frameOf` fits as `fitFrame` does), and camera mode too (its overlay's *Spots: C and D*
    button while it lines up, `CAM.pk`).
  - The Debug tab lists the room's areas (letters, name, who measured it, *stale: measure again*) with *Forget area* (two
    presses: its tombstone; every headset's places there go at its next session). `HOST.collab.areas()`, `areaAdd(name)`,
    `areaPick(id)`, `areaWrite()`, `areaForget(id)` and `areaStop()` are for tests.
  - Untested on a headset: the room's drift over the walk between areas (the log's `area added` floor, a later check at
    the area's crosses), whether a Quest finds an area's anchors as it walks in mid-session or only at a session's start,
    a multi-room Space Setup, whether an anchor's own turn is kept exactly across sessions (a place gone down to one
    anchor rests on it), adding an area and calibrating on one with real controllers.

### Places: a calibration kept per room

- Places: a calibration kept per room (v130, `PLC` and "places, kept" and "where this headset is" in `shared.js`). One shared room per physical room, each calibrated on its own spots.
  - A place is per area too ("Areas" above): `roomFrames` = `{ v: 4, places: [{ code, pair, rid, a, b, at, used,
    anchors, n, f, yb, ra, rb, base, an }] }` (`pair` the area's id, '' spots A and B; `ra` and `rb` a copy of the
    area's room points and `base` of its base, so a place survives the area changed meanwhile; `an` its name; `yb` B's
    turn from A in anchor A's own frame: anchor A is made turned towards B, and `yb` is measured from the anchors'
    live poses the first time both are tracked and fit, `ybLearn`, also for an older place, which had none, and for a
    place not in use by the survey finding both its anchors, their distance its marks' within 5 cm, `surveyMeasure`,
    log `place yb` with `by: 'survey'`; an older place made with one anchor has 0).
    - The places are read as the page loads (`placesLoad`, while `shared.js`'s closure runs), so every const `placeOk`
      reads, `AREA_ID` among them, is declared above that call: until 19 December 2026 `AREA_ID` was not, a stored
      area's place threw, and every place was dropped (the collab round `--placesload` holds it; the units check found it, the same kind of read at load that a wrapped unit has, "The units of shared.js" above).
    - A v3 place reads as spots A and B's. `placeOf(code, pair)`; `placeTake` takes this room's most recently used
      place (any area's). A place whose area has its tombstone, or whose `base` no longer matches `rm`, is stale:
      dropped at the next session in that room (`placesStale`, once the room's keys are in; the Debug tab says
      *Dropped: room ABC's Lab*). Places are kept most recently used first (`a` and `b` the marks in local-floor
      coordinates as touched, `code` the room's code, `at` when, `used` when it last lined this headset up, `anchors`
      the handles, `n` one or two, `f` floor spots, `rid` the room's own id, so a place never joins another room given
      its code).
    - A v3 place (`{ v: 3, one, places: [{ code, rid, a, b, at, used, anchors, n, f }] }`) reads as spots A and B's.
      `R.saved` is the place of the room joined now (`placeTake`, from `HOST.room.joined`; `placeLeave` as the room is
      left), so lining up, waking, Re-align, the floor spots, `claimFloor`, publishing for the shared space and the
      guide's cases work as before inside a room. A calibration in a room makes or replaces that room's place (its old
      anchors deleted); the others stay. A calibration whose anchors are not made (yet), or were refused, holds for
      the session and is not stored. Forget calibration forgets this room's place only.
    - An older `roomFrame` (v2: one calibration, no room) is kept as a place with no code, taken by the first room
      this headset lines up in with it (its anchors found there: `placeUsed`, log `place taken`); the key `roomFrame`
      goes. `HOST.room.handles()` gives every place's anchors, so `HOST.anchor`'s tidy-up keeps them. A camera keeps
      no places. Nothing new in the room's keys (`rm` stays per room): no `FORMAT` change.
  - The anchor budget (v131, `placesFit`; the owner's rule: two anchors a place until four, then the oldest go down to
    one, one by one): at most 8 saved anchors in all places together (every room's and area's), less one while
    `HOST.anchor` keeps a placement of its own (Anchor: on).
    - A new place gets two (positions only, at spot A and spot B: the most accurate); while the total would pass the
      cap, the places made first (by `at`, never the new one) go down to anchor A alone, one at a time (B's anchor
      deleted; its direction from then on from anchor A's turn plus `yb`, `spotB`), so with four places of two a fifth
      takes the first two down to one (1 + 1 + 2 + 2 + 2 = 8); one whose `yb` is not known yet is dropped instead;
      past that (every older place on one already) the place used least recently is dropped with its anchors. A notice
      names what changed (*Older places on one anchor*, *Older places dropped*; log `places fitted` with `down` and
      `dropped`). The Debug tab says the budget in a line.
    - A place on one anchor has it at spot A, made turned about the vertical so its x axis lies level towards spot B
      (`yawTo`): found again, the room's origin is the floor under its position (the floor spots' rule) and x its
      turn's x axis made level, spot B that far along it at the marks' height difference (`spotB`, in `anchorsAt`, so
      everything downstream sees two marks). A place keeps how it was made.
    - One anchor's turn is steadied (a wobble of its turn would turn the whole room about spot A, 2 degrees being 35
      cm at 10 m): `oneYaw` takes the mean of its readings over the last 3 s (`ONE`), a reading more than 2 degrees
      from that mean starting it afresh (a real turn: local-floor moved without a reset event), the window starting
      afresh with new anchors and after a reset; `followAnchors` turns the room for one anchor only past 0.57 degrees
      (two anchors: 0.29). The alignment samples log the window's size and spread (`one`: how much a Quest's anchor
      turn wobbles, for tuning). A new anchor whose turn the browser did not keep as asked fails its check (spot B
      more than 5 cm off: `anchorsFit`) and the calibration holds for that session only.
    - The cap (`placeCap`): Meta documents 8 persistent anchors per site; one Quest 3 refused a 9th.
  - Where this headset is (`placesStep`, from the shell's tick, in a headset session in a room or in none, AR or VR:
    an anchor found means the headset is there). Every place's spot A is looked for by its first anchor (never the
    room joined now's: `restore` does that), at the session's start, after a wake, while this headset is not lined up
    by its own place's anchors (every 10 s for two minutes, then every minute up to ten, then every 2 minutes) and
    every 2 minutes otherwise; each find waits 10 s at most (`SV.wait`: a promise that never settles must not pile
    up), the anchors found are measured over a few frames (tracked, with a pose, 3 s at most) and deleted.
    - Of the places found, the one whose spot A is nearest the head along the floor, within 10 m (`SV.near`), is where
      this headset is (`PLC.here`; the survey also looks for this room's other areas' places too, `PLC.hereArea` the
      area found: one found nearer by 2 m while this room's own is further than 4 m or not tracked is taken in its
      place, `areaSwitch`, no join, never while calibrating or adding an area: lined up from it, `src` `'anchor'`, the
      log's `area switch` with how far the room moved in cm and degrees, and the check by eye asks, why `area`; the
      cross-room offer shows only while this room has no area found where the headset stands).
    - Another room than the one joined now: in no room, or in one joined by itself (a rejoin, or a place before:
      `C.auto`, `C.byPlace`), it joins that room by itself (`join(code, 'place', rid)`, checked by the room's own id
      as a rejoin is; the room left is not marked left on purpose), answers *In this room* for it (unless *Somewhere
      else* was answered for that room: kept, the Debug tab changes it), says so once the room has taken it in (since
      v279 from `welcome`, `placeTold`: *Room ABC: You are in its place, so this headset joined it*; one that never
      arrives says nothing and is not joined by itself again on the page, above), lines up from its marks at once and
      the check by eye asks (why `place`), unless the
      room joined now holds (below); in a room joined by hand, or into a room left on purpose (or whose code is
      another room's now: such rooms' places are looked for all the same, in a room or in none; v218 left them out in
      no room and so never offered them, put back in v220), never by itself: the Debug tab offers *Join ABC: you are
      standing in its place* (a join by hand, which since v131 counts as joined by its place: `C.byPlace`, so a later
      move is by itself); no notice says so (removed in v237, the owner: "nobody will ever use them"; the log's
      `place here` stays).
    - Never while calibrating. The room joined now holds (`ownState`, `placeDecide`; the review of v130: never leave a
      room the headset may well be standing in because another room's anchor answered first), and the other room is
      then offered only:
    - while its own place's first answer since the join, the session's start or a wake is not in (20 s at most,
      `SV.grace`; `restore` finds it, `R.tries` counts its misses): the decision waits (`place wait`) and the places are
      looked for again once it is in;
    - while its own place's spot A is known (its anchors held and tracked within the last 3 s, checked or not yet) within
      10 m, or the other room's spot A is not nearer by 2 m (`SV.margin`): two rooms side by side never flip;
    - while its own place lined this headset up as it went off and is not found since the wake (`SV.wokeIn`,
      `placesWoke`, from the session's visibility: a Quest loses anchors after standby, which is no move; a headset
      carried to another room while asleep is offered that room);
    - while its own place is not found and the other room's spot A is further than 4 m (`SV.sure`: its not being found
      is no proof the headset is elsewhere);
    - while its marks were touched there this session, unless its spot A is further than 10 m.
    A room with no place of its own here holds nothing. Logs: `places looked for`, `places found`, `place wait`, `place
    held` (with why: `lost`, `gone`, `here`), `place here`, `place join`.
  - The Debug tab's *Places* rows: the offer; *Places on this headset: n*, each place's room (*in use* for this room's,
    *you are in it* for the one found where you stand), one or two anchors (or *this session only*) and when it was
    calibrated, with *Forget* (two presses; this room's is Forget calibration; an area's place by `placeforget:ABC|<id>`);
    the budget's line, the places dropped as stale, and the room's areas with
    *Forget area*. `HOST.room.places(o)` (`{ list, cap, anchors, here, hereArea, offer, current, pair, surveys, res, own,
    waiting, wokeIn, dropped }`; `o.reset`, `reload`, `out`, `forget`, `look`, `wait`, `near`, `join`) is for tests.
  - Untested on a headset: whether a Quest finds a room's anchors when it walks in during a session or only at a
    session's start; a multi-room Space Setup (one scan over several rooms, or one per room); whether a persistent
    anchor keeps its turn exactly from one session to the next (one anchor per room rests on it: a turn restored a
    degree or two off turns the room about spot A, which steadying cannot see; the check by eye asks at each session's
    start and after a wake, and two anchors per room stay the default); how much a Quest's anchor turn wobbles (the
    samples' `one` will say); how far apart two rooms' places must be for the nearest to win, and whether 4 m and the 2 m
    margin suit real rooms; the cost of looking for 8 anchors every 10 s on a Quest.

## The explore view and others' moves

- The explore view at a station (`st.<id>.view`, `{ v, story }`): headsets at the station share
  it (`viewSync`, every frame from the shell's tick: one turned here goes out while it changes frame by frame, at most
  every 66 ms with `ts` and `h: 1`, and once more without `h` when it rests; one that came at once here, after a flight
  (`collab.view()` is null while the camera flies), goes out plain; someone else's turn is put exactly where their
  samples say it was `SMOOTH.DELAY` ago, every frame, through `collab.setView(v, true)`, and nothing goes out
  meanwhile, so nothing applied from the room is written back; once it has landed where they let go and shows so here,
  turns made here go out again; a view from the room without `ts` glides in, the story's 0.25 s glide), so the scene
  stands turned and sized alike for everyone there; screens following the station keep their own camera.

### Others' moves, smooth

- Others' moves, smooth (the owner: others' moves, such as a colleague spinning a network you stand in, must be
  smooth). Snapshot interpolation, as games do it (`SMOOTH`, `BUF`, `RT`, `bufPush`, `bufAt`, `MIX`, `smoothIn` in
  `shared.js`). Now every write of a move by hand (a station's scene, panel and explore view, a station carried by the
  grip) and every presence carries `ts`, the relay's time (`now()`, whole ms) when it was written, and, while still
  held, `h: 1`; held writes go out at most every 66 ms (15 a second, `SMOOTH.SEND`).
  - Each device keeps the last 8 samples of every thing someone else moves (a gap of more than 1 s starts it again, as
    do a station reached, its story changed, a welcome, and a value without `ts`) and draws it where it was
    `SMOOTH.DELAY` (120 ms: two send intervals and a little, so the next sample is nearly always there already, even
    one 25 ms late) before the relay's time now, between the two samples around that moment: places in a straight
    line, sizes geometrically, turns by slerp (the shortest way), yaws by the shortest angle, a view component by
    component (its angles, in degrees in [-180, 180), unwrapped where they cross the seam). A new move starts from
    where the thing is shown (a sample there one send interval before its first).
  - Past the last sample a held thing carries on as it went for at most 100 ms (`CARRY`: a late sample), then holds; a
    sample without `h` is where it was let go, and it lands exactly there (stamped no later than the last held one, as
    by a clock measured again meanwhile, it takes that one's place rather than being dropped as late), and once landed
    its samples are done with (the room's value from then on). A grip here (on the scene, the panel, or a station
    carried) drops the samples of someone else's move of the same thing, so letting go never pulls it back to where
    they left it. A view landed is what the story shows here, never a turn made here, even if it reads a little
    differently (`VW.here`).
  - The render time (`RT`) runs on by each frame's own time and is eased towards the relay's clock less `DELAY` by at
    most 2 ms a frame, so a new measure of the relay's clock never jolts what moves. With nothing newer than 1 s
    (`LIVE`) plus `DELAY` the old behaviour returns: the glide to the room's value, a station just reached put at
    once, and a value from a write by hand (Arrange all, the map, a view after a flight) with no `ts` glides as
    before. Echo suppression and every "changed?" check compare a moving thing's value without `ts` and `h`; the rest
    and the letting go are forced writes (the same place again).
  - A held move is neither logged nor redraws the page's dialog (it changes nothing the dialog says; the room map
    follows it from the pump). Known limit: moves carried inside a story's `collab.state()` (the pass story's school,
    `sea`, and the design room's miniatures) are not smoothed: they still come with the five-a-second state poll and
    the story's own glide. How smooth it feels can only be judged on headsets (untested there); the test is `node
    tools/collab.mjs --smooth`.

## The relay

- The relay (`relay/server.mjs`) keeps per room a map key -> `{ v, seq, by }` (every stored write takes the next seq;
  the last writer wins), the members, and passes on ephemeral `fx` messages (presence, effects) without storing them.
  `null` deletes only `st.*` and `pose.*` keys; giving a station another story drops its `st.<id>.*` keys in the same
  seq. For now it runs on a machine on the same Wi-Fi as the headsets and serves the app itself (`node
  relay/server.mjs --lan`, see `relay/README.md`); GitHub Pages serves everything else, and a copy there can join a
  relay elsewhere with `&relay=`.
  - Its endpoints are cut into families, a file each in `relay/api/` (rooms, the headsets' logs, notes and run logs, shared
    networks, the bench, the scenes with video, the app's files; `--watch` in `relay/watch.mjs`; `relay/README.md`, "The
    relay's files"): a new endpoint is a row in its family's table of routes, and the router (`relay/http.mjs`
    `makeRouter`) answers the password, 404, 405 and the body's limit, in each family's own words (`node relay/test.mjs
    --routes` holds them);
    `server.mjs` keeps the rooms and the wiring; the WebSocket frames and upgrade are `relay/ws.mjs`, `--keep`
    `relay/keep.mjs`, the introduction server for peer to peer `relay/peer.mjs`.
  - The test place (`relay/README.md`, "The test place on Coolify"; the main site needs no hosted relay of its own and
    is a good place to test peer to peer): the main site is GitHub Pages from `main` at
    `https://stories.lbi-netmed.com/` (its `CNAME`); the owner's Coolify runs branch `dev` at
    `https://stories.lab.lbi-netmed.com/` (every name under `lab.lbi-netmed.com` points at the Coolify server with a
    wildcard certificate), served by its relay, with the studio's scenes in R2 and a webhook deploying every push to
    `dev`, and branch `main` as well, as the main site's relay at `https://main.lab.lbi-netmed.com/` (a clone of the
    test place's resource with its domain, branch and `R2_PREFIX` changed: `--proxy 1 --public --scenes r2` and a
    password), which the main site offers.
  - Work goes to `dev` first, then `main` once the owner has tried it.
  - A page can offer a relay of its own (`HOME_RELAY` in `shared.js`, keyed by the page's host, so never this machine,
    a LAN or the tests, where `HOST.collab.homeRelay(url)` offers one): while no relay is in use there (`homeOffer`),
    the Shared dialog has *The relay* (a password field, `homeTry`) and the headset menu's Circles tab a *Relay
    password* row opening the keypad page; the password accepted (there, or in *This relay needs its password* after a
    401 of the studio's, which asks the offered relay for its scenes through `relayFind`), the device keeps it and
    uses that relay from then on (`setRelay`, kept as one typed in); without it rooms run peer to peer; *Forget the
    password*, out of a room, takes both off the device and the offer is back.
  - The table has one entry, `'stories.lbi-netmed.com': 'https://main.lab.lbi-netmed.com'` (without the password the
    main site's rooms run peer to peer); `--public` allows `https://stories.lbi-netmed.com` (`APP_ORIGIN`), so the
    main relay needs no `--origin`; its test is `node tools/collab.mjs --home`.
  - On a public server (the owner's Coolify) it runs with `--public` (`RELAY_ARGS="--proxy 1 --public"` in its
    environment; `relay/README.md`, "Public hosting on Coolify"): only the app's pages and its own may open a socket
    or use the API (`--origin`), no list of open rooms and no member's name in any answer or log line (`GET
    /api/rooms` is `[]`, `/api/ping` says `unlisted: true`), per address at most 30 lookups of unknown codes a minute
    (then any code is refused: 429, or on a socket `error` `limit`, close 4429; the app also takes the older 4029), 10
    new rooms a minute and 64 sockets (`busy`, 4429), every room together 64 MB, and logs only with a token
    (`X-Log-Token`; the app sends none). Off unless asked: a laptop at an event runs as before.
  - A room's version (the app's `FORMAT`, given as it is made or by its first hello) moves on to a newer
    `networks-<n>` from a newcomer once nobody of its own version is connected, or while a reload order names it, and
    never back (`takeOver`; "Updating a room" below); `--keep <file>` keeps every room in a file across restarts.

### Updating a room

- Updating a room (v136; the owner: a switch that tells everyone to reload, as rooms got lost after updates;
  `relay/README.md`, "Rooms across updates"). Owner's decisions: anyone in the room may press, never refused by either
  lock, never a camera; the relay moves a room on by itself; pages take a format update by themselves in a room (the
  countdown under "Hot reload and live updates"); `--keep` implemented, off by default; after a reload a headset's
  check by eye asks as for any new session; peer to peer does not look for a host on the previous format's id (a gap).
  No `FORMAT` change: nothing stored changes shape.
  - The relay (`relay/server.mjs`): a newcomer of a newer `networks-<m>` takes a room of `networks-<n>` once no other
    connected member has said hello with the room's version, or while a reload order named that version (2 minutes);
    then the members still on the old one get the relay's own order and are refused (4006), so their own live updates
    ask them: an app that obeys orders (its hello says `reload: 1`, this release on) 12 s after it was first told
    (`ORDER_GRACE`: the order, else the move), at least 3 s after the move, so never before its turn (up to 8 s); an
    older app, which ignores the order, 3 s after the move; an older newcomer is refused (4006, its words naming the
    room's version: `the room runs version networks-42`); other versions only the same; the log `XYZ version
    networks-41 -> networks-42`.
    - `/api/ping` says `versions: 1` and `reload: true` (and `keep: true` with `--keep`, since v330 with `keepOk` and,
      when that is false, `keepErr`, the error's code only); a taken code's 409 names its
      `version`. `POST /api/rooms/<code>/reload { n, to, shell, from }`: the order `{ t: 'fx', k: 'q.reload', v: { n,
      to, shell, by: '', from, at }, by: '' }` to every member whatever its version, `room.next` = `to` for 2 minutes;
      200 `{ ok, members, version }`, 404, 400, 405, 429 within 10 s of the last order to the room; the password as
      every call; the log `XYZ reload to networks-42 (n members)`, no names.
    - `--keep <file>`: every room's code, app, version, seq, keys and when it was last occupied written atomically (a
      temporary file renamed) every 5 s when something changed and as the relay stops (SIGTERM), read back as it
      starts (expired rooms and keys a write would refuse left out; a file that cannot be read kept aside as `.bad`),
      and for 2 minutes after the start the file looked at every second, another relay's write taken (a rolling
      update: a room missing here, or one nobody changed here since it was read, its members reconnecting).
    - v330 (the owner, 8 December 2026: "last time i lost my room circles setup when upgrading, how can i best avoid
      that?"; neither Coolify relay ran with `--keep` until then): the file is written once as the relay starts (the rooms
      read back, or none, by the same temporary file and rename; `keepProbe`; a file there that could not be read nor
      put aside is never written over: `KP.stuck`, no write at all, not even as the relay stops, `keepErr` `BADFILE`),
      and the outcome kept (`KP.ok`, `KP.err`): the start line says `Rooms are kept in <file>` or `--keep: <file> cannot
      be written (<code>): rooms are NOT kept across restarts`, ping's `keepOk` follows every later write, and a failing
      write is logged when the outcome changes, not every 5 s (`keepSaid`). A failed write at the start marks the rooms
      changed, so the 5 s timer writes again and `keepOk` comes back once the folder can be written, rooms changed or
      not; a write the stop's own write overtook says nothing (only the stop's outcome counts). The image
      makes `/data` for `node` (`relay/Dockerfile`). Both Coolify relays have `--keep /data/rooms.json --expire 604800`
      and a volume at `/data` since 8 December 2026 (`relay/docs/operations.md`, step 6).
  - Waiting or reloading (`shared.js`, `versionRefused`, `movedOn`): the welcome's `version` is kept (`C.roomVer`,
    also from the refusal's words and a revive's 409). Refused (4006) by an older room: status `older`, the note *Room
    XYZ still runs version networks-41 on a device that has not updated: joining as soon as it has.*, tried again
    every 3 s (`C.want` kept; the welcome then keeps `older` until the relay takes it in, its members saying so, so
    the note does not flicker), given up after 2 minutes on a relay whose ping lacks `versions` (each try would keep
    the old room from expiring: `capsGet`).
    - Refused right after a welcome (v330): the relay sends the welcome before it checks the hello's version, so
      `welcome()` has already taken `C.refill` (published, but after the hello, so the relay drops it with the socket)
      and armed `mirror()` to write the refused room's keys over this device's copy (`collabRoom.<code>`) within 2 s.
      Until the relay has answered the hello (`C.helloOk`: a members list that names this device with its version; not
      the list the relay sends everyone, this device too, as it joins, before the hello), a 4006 calls that write off
      (`LOC.mirror` false: the copy is written, if at all, as it was) and gives the refill back (`C.welRefill`) for the
      next try, so a device of another version keeps its own copy of the room and fills in what the room lacks once it
      is taken in. Its `C.keys` are then the refused room's, so a `revive` while `C.helloOk` is false takes the kept
      refill, else this device's copy, never `C.keys`. A refusal later (the room moved on under a member: `takeOver`)
      leaves both alone. Collab `--reload --cases 7` checks both.
    - By a newer room: status `newer`, `HOST.live.roomNewer` (above); log `room newer`; but while a reload order
      counts down here (`RL.pend`) it reloads in its turn as it was going to, neither at once nor asked in a headset
      (log `room newer: reloading in turn`, the note *... this device reloads in its turn.*), falling back to
      `roomNewer` if that reload has not come 40 s after its turn (`room newer: no reload in turn`). Another version
      that is not `networks-<n>`: refused, *the devices need the same release*. The connection line says *waiting for
      a device on an older version* or *this device needs the update*.
    - Rooms on this network list rooms of other versions too, marked *older: it updates as you join* or *newer: this
      device needs the update* (peer to peer the slots name the format, so only the same). Kept copies
      (`collabRoom.<code>`) say their format, `f`, and `locLoad` and a welcome from an older room run `MIGRATE` (`{
      'networks-<n>': keys => keys }`, empty: every bump so far only added fields and keys).
  - The switch (*Update the room*; *Reload this device* in a room on this device): the page's Shared dialog under the
    room's code (`data-sh="reload"`, with a line saying what it does; also while `older`), the headset menu's Circles
    tab under the room's heading (`room:reload`, with the same line) and the update bar's and panel's *Reload every
    device*. Two presses (the first arms it for 3 s: *Reload every device? Press again*), anyone in the room, never
    refused by either lock (it moves nothing, as `look`, `near` and `trk`), never from a camera (`reloadCan`); one
    order a room every 20 s from here (a second press is dropped and logged).
    - The presser (`roomUpdate`): `version.json` (3 s at most) for `to` (its `format`) and `shell` (`{ n, id }`; else
      this device's), its own copy written (`locFlush`), then on a relay `GET /api/rooms/<code>` (404: the relay lost
      it, so `revive` first and its welcome waited for, 6 s at most) and the endpoint (an older relay: the order as
      the effect `q.reload` in the room; a 429: another order is out, nothing more); peer to peer the effect
      `q.reload`, which the host's hub passes to every member; a room on this device its other tabs (`localStorage`
      `collabReload`, the `storage` event). The order: `{ n: rid(8), to, shell, by, name, at }`, never stored, so no
      `FORMAT` change; an older app ignores the key.
    - The presser obeys its own last (its rank the number of other members).
  - The order's lines in the log (`room reload asked`, `room reload`, `room reload now`, `room reload skipped`, `room
    reload again`, `room reload back`, and `room newer: reloading in turn`) name the order's id as `order` (v383; until
    then as `n`, over the line's number, so they never reached the relay's copy of a device's log).
  - Obeying (`reloadIn`, `reloadGo`): skipped (logged `room reload skipped`) when its `n` was seen in this tab
    (`sessionStorage` `roomReloadSeen`, the last 8), one is under way, this device obeyed one in the last 30 s, its `at`
    is more than 2 minutes from the relay's time, or a camera follows nothing; this device's own as the relay sends it back
    (`RL.mine`). The order of reloading: the members by when they came into the room (the relay's `since`), then by id,
    the presser left out: 0.4 s, then 0.5 s more for each, at most 8 s, a headset session at least 3 s (about 1 MB
    gzipped a device: ten together on one router can pass the service worker's 4 s fallback). A headset says *This
    headset reloads in 3 s. Then press Enter VR to continue.* (a notice), a page the toast *Updating the room: reloading
    in n s.*. Then its copy written, `sessionStorage` `roomReload` = `{ code, n, to, shell, live, zone, from, at, tries,
    rank, wait }` and `HOST.live.reload('room')` (livePlace as ever: the story, mode, clock, explore state, view, the
    station or person followed, a headset's *Enter VR to continue*); a studio upload, conversion, save or recording under
    way first (30 s at most: the studio says so itself, `busy()` on the object it gives the shell, `HOST.cur.busy`, which no
    story has; until the small faults, plan row MR, row 6, a peek string of its variable names). It comes back by the room's code in its address.
  - Back (`reloadBack`, first in `HOST.collab.boot`, before anything joins): the shell checked against the order's (the
    same id, or a newer `n`); not (the service worker's old cache after 4 s or a network error): once more, its
    `livePlace` put back, twice at most (`room reload again`), then the bar's note *This device could not fetch the new
    version: reload it by hand.*; log `room reload back { order, from, to, ok, ms }`. A headset's next session in that room
    within 10 minutes keeps the station it was at (`reloadKeep`: `choose(live, 'reload')`, log `station kept after the
    reload`; the room not in yet: as its welcome comes; not the room's arc, which `arcStep` takes), instead of dropping it
    as every new session does; then `roomReload` goes. Alignment comes back as for any session (marks by their anchors,
    places, the check by eye).
  - A lost room (4004 on a socket, as after a relay restart without `--keep`): a device that was in it or keeps a copy
    brings it back (`revive`: `POST /api/rooms { code, version }`, 201, or 409 when another device was first, then its
    keys as `C.refill` for the welcome to fill in what the room lacks, stations first). The first device back defines
    the room; every device then mirrors the relay's keys over its own copy within 2 s (`mirror`, `locFlush`). A camera
    never brings a lost room back (v330): it writes nothing (camera mode), so a room it made again would be empty and
    others would only fill it in; it does not POST, says *Room XYZ is not on the relay just now: this camera waits for a
    device in the room to bring it back.* and tries again with the lost connection's back-off (1, 2, 4, 8, 15 s) until a
    device that can write has brought it back (`revive`; `relayBack` likewise makes no room for a camera). It waits with
    no end, as designed: a camera left filming takes its room back whenever it comes, at most one lookup every 15 s (4 a
    minute against a `--public` relay's 30 unknown codes a minute per address). The run log's
    room lines say each step (`docs/agents/shell.md`, "Room lines").
  - Peer to peer: each device that gets the order lets go of the old id as it reloads (`pagehide`) and claims the new
    version's; the first back hosts from its copy (written as it went), the rest link to it, so the room does not split
    as long as every device got the order. Not yet: a newer device finding no host on the new id does not look on the
    old id to send it the order; a straggler that missed it stays on the old id until its own live update reloads it.
  - For tests: `HOST.collab.roomReload` (`{ ask(why), now(why), armed(), label(), can() }`), `reloadIn(v, by)`,
    `reloadState()`, `reloadTest(fn)` (fn(order) in place of the reload), `reloadClear()` and `format`; `HOST.live.roomNewer(code)`,
    `HOST.live.times(...)`. Untested on real devices: *Enter VR to continue* after an order on a Quest, the timings over
    real Wi-Fi with ten headsets and the service worker's 4 s fallback there, `--keep` on Coolify's volume through a
    rolling deploy (both relays have it from the v330 deploy on: check the start line or ping's `keepOk`), a camera
    waiting for a lost room and a refused device keeping its copy on real devices, frozen tabs on Android.

### The relay's password

- The relay's password (v110; the owner: one word a client enters once to use the relay, as
  menchelab/asdf10k-collab-backend does, no other way in): `COLLAB_TOKEN` in the relay's environment (or `--token`,
  also in `RELAY_ARGS`; empty or unset: none, everything as before), asdf10k-collab-backend's scheme
  (`relay/README.md`, "The shared password" and "Compared with asdf10k-collab-backend", which lists what matches and
  what does not for a later merge; `COLLAB_PORT` and `COLLAB_HOST` set `--port` and `--host` too).
  - Needed for everything but `GET /api/health` (`{ ok, protocol, rooms }`) and the app's own files (a page must load
    to ask for it): the API as `Authorization: Bearer` or `?token=` (401 `{"error":"missing or wrong token"}`), the
    room's socket and `/api/watch` as `?token=` (the protocol's `error` `token`, then close 4401, before anything of a
    room), the introduction server as PeerJS's key (its default `peerjs` refused; `INVALID-KEY`, 4401).
  - Compared in constant time. 20 wrong passwords a minute from one address, then 429 or close 4429 (none at all,
    PeerJS's default key and an unknown room code asked with the password are refused or answered but not counted:
    pages ask before they know it, and after a relay restart every device behind one router brings its rooms back).
    Never in a log line or file.
  - In the app (`shared.js`, `AUTH`, `tokenFor`, `authSaw`, `authTry`, `authForget`): each device enters it once, kept
    per relay origin in `localStorage` `relayTokens` (`{ origin: password }`), never in a room's keys, a link, the
    address or a log (`log` strips any it knows, `?token=`, `key=` and `Bearer`); sent with every relay call (`api()`,
    `connect()`, `detect()`, the headsets' log, PeerJS's `key` when the introduction server is that relay's,
    `HOST.live`'s ping and `/api/watch`, the `p2p/` page).
  - A relay that wants it (a 401, a socket closed 4401) is not unreachable: the room meant for it waits (`C.status`
    `'auth'`), never peer to peer or on this device, nothing is joined by itself, and the relay is asked at most once
    a minute (`authWait`) until one is given. The page's Shared dialog shows *This relay needs its password* (a
    password field and Use; *That is not this relay's password*; a kept one the relay no longer takes is dropped and
    asked for again), *Forget the password* in its relay part; the headset menu's Circles tab a *Relay password* row
    (in a room and with none), which opens a keypad page as the code's (`passPage`, `PNL.pass`: the 26 lower-case
    letters and the ten digits, Delete, Use greyed while empty, Back).
  - It is case-sensitive, so the owner's word is lower-case letters and digits. Accepted once a call with it succeeds:
    the room that waited starts or joins. Untested on a headset and on Coolify.

### The studio's scenes on the relay

- The studio's scenes on the relay (v111; the relay serves the models and saves the layouts; the reference is
  `relay/README.md`, "Your own scenes (the studio)" and "Uploading (the upload page)").
  - `--scenes <dir>` (or `COLLAB_SCENES`, or inside `RELAY_ARGS`): each subfolder of `<dir>` is a scene (a name of up
    to 64 letters, digits, spaces and `_ . -`, not starting with a space, `.` or `-`, and not `watch`; others left out
    and said once in the log), its files up to 4 folders deep, at most 2,000 listed (dot files, `.history/`, temporary
    files and the scene's own `layout.json` and `files.json` left out; the rules in `relay/scenes.mjs`; v120: a
    model's picture for the studio's Add pane, `previews/<the model's path>.jpg`, listed and told with the kind
    `preview`, never `image`, anything else in `previews/` `other`, and `previews/` left out first past 2,000; an
    upload or copy there takes only such a `.jpg` of at most 200 KB, `.../put` signing its size, 413 *a picture in
    previews/ is at most 200 KB*, and `Previews/` in any other case is refused, 400: where case is ignored, Windows
    and macOS, it is that same folder; v125: a recorded path kept as a file, `recordings/<name>.json`, listed and told
    with the kind `recording`, served as JSON, at most 4 MB (and `--max-upload`), stored in R2 and signed as
    `application/json`; a `.json` anywhere else is refused, 400, and another kind in `recordings/` goes by its own
    rules; v144: a painting kept as a file, `paintings/<name>.json`, by the same rules, kind `painting`).
  - `GET /api/scenes` (the scenes, and `save`, `upload`, `ffmpeg`, `maxUpload`), `GET /api/scenes/<name>` (its files
    with their kinds, its parsed `layout` and `layoutAt`), `GET /scenes/<name>/<path>` (the file: `ETag`, `no-cache`,
    304, byte ranges, CORS; `..`, backslashes, NUL, dot files and links out of the scene refused), `POST
    /api/scenes/<name>/layout` (writes `layout.json` whole, the old one copied into `.history/layout-<time>.json`, the
    newest 20 kept), `GET /api/scenes/watch` (Server-Sent Events: `hello`, `scene`, `layout`, `scenes`; the folder
    looked at every 2 s while anyone listens, a change told once it has settled for 0.5 s), uploads (`POST
    /api/scenes` makes a scene, `POST /api/scenes/<name>/file?path=` stores a file, at most `--max-upload` MB (512)
    counted as it streams, never over a file without `replace=1`, written to a temporary dot file and moved into
    place, nothing left behind on a refusal; `POST /api/scenes/<name>/sound?path=` has `ffmpeg` make a long sound a
    mono MP3 at 96 kbit/s and 44.1 kHz, two at once, `--ffmpeg-limit` s each; v118: `POST /api/scenes/<name>/copy` `{
    from, path, as?, replace? }` copies one file of another scene in, by an upload's path and kind rules, 409 when
    taken unless `replace`, the source a file its scene lists and at most `--max-upload`, written to a temporary dot
    file and put in place, told on the watch; with R2 the bucket's CopyObject, its `x-amz-copy-source` signed, nothing
    through the relay) and `GET /upload` (302 to `/#studio&upload` when the relay serves the app, else to `--app
    <url>`, by default the `--origin`, else `https://stories.lbi-netmed.com/`, with `&relay=` its own `wss://`
    address; no password needed to be sent on, and the query never passed on).
  - `--scenes-readonly` writes nothing (no saving, no uploads: 403; the studio offers *Download layout.json*).
    `ffmpeg` is looked for once at the start (`ffmpeg -version` on the `PATH`; `--ffmpeg <path>` names one, which must
    run; `--no-ffmpeg` none), and the Docker image installs it (`apk add --no-cache ffmpeg`, about 133 MB); without it
    long sounds are kept as given. With a password every scene endpoint and file needs it, exactly as the API (wrong
    ones counted), and `--public` with `--scenes` refuses to start without one (the files are the owner's own work).
    `/api/ping` says `scenes: true`.
  - In the shell (`shared.js`): `HOST.collab.relayFind()` gives the studio its relay, `{ base, token }` (the relay
    this page knows, else the page's own server when `detect()` finds it a relay, asked at most 5 s; `token` the
    password kept for it, '' none) or null, and `HOST.collab.relaySaw(base, status, sent, json)` passes what a studio
    call answered to `authSaw`, so a 401 brings up the shell's own password prompts (the Shared dialog's field, the
    menu's *Relay password* row) and an answer with a new password keeps it; a link `#studio&upload&relay=wss://...`
    sets the relay as a link does before the studio reads its options.
  - Untested behind Coolify's proxy (`X-Forwarded-Proto` for `/upload`'s address, big uploads over slow links) and on
    Windows (finding `ffmpeg`, placing files by link and rename).

### The studio's scenes in R2

- The studio's scenes in R2 (v114; the owner's Coolify server on Hetzner with R2; the reference is `relay/README.md`,
  "Scenes in Cloudflare R2"). The relay keeps running on Coolify; with `--scenes r2` (or `COLLAB_SCENES=r2`, or in
  `RELAY_ARGS`) the scenes' files (models, textures, sounds, each `layout.json` and its `.history/`) live in a
  Cloudflare R2 bucket instead of a folder; the rooms never touch it.
  - The bucket and its keys come only from the environment (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`,
    `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`; optional `R2_PREFIX`, `R2_JURISDICTION` (`eu`: the endpoint
    `<account>.eu.r2.cloudflarestorage.com`), `R2_LINK_TTL` (12 h), `R2_POLL` (5 s), `R2_ENDPOINT` (tests)): missing
    or wrong ones stop the start with a sentence naming them (never a value), and the start lists the bucket (a
    sentence for refused keys, no bucket, an address that is no one's; a bucket that only does not answer now, a 5xx,
    408, 429 or no answer, does not stop it: the relay starts, its rooms never need the bucket, the scenes answer 502
    and it is asked again after 5 s and then every 30 s, `R2UP`), checks its CORS rule as a browser meets it
    (preflights) and tries an upload link as a page gets one (`r2PutCheck`: a PUT with its type, length and
    `If-None-Match` signed on a hidden `.put-check-*` object, removed again; refused, links sign only their type and
    `.../done` checks the size; both refused, `direct: false`; `If-None-Match` ignored is said); `--r2-check` does
    both and stops.
  - Every scene endpoint goes through one store with two backends (`KEPT` in `relay/api/scenes.mjs`: the folder's and
    R2's), so the rules (`relay/scenes.mjs`: `scenesOf` applies the listing rules to object keys) and answers are the same.
  - With R2: `GET /api/scenes` adds `store: 'r2'`, `direct` and `linkTtl`; a scene's listing gives each file a signed
    GET (`url`, dated from the hour or the file's own time, so it stays the same for an hour and a changed file gets a
    new one), which the studio fetches straight from the bucket, from its own origin (`fileUrl`), and reads again once
    half its life has passed by the wall clock (every minute, when the page shows again, before a fetch) and after the
    bucket refuses one (403 or no answer: `linksAgain` in `call`; a streamed sound's element that fails gets a new
    one); `GET /scenes/...` is a 302 to one (no-store, CORS); a save copies the old layout into `.history/` (none when
    the newest copy is it already), puts the new one, and only then deletes past 20 (a save the bucket refuses answers
    502 and costs no history); uploads go through the relay as before (received into its temporary folder, then put
    whole, `If-None-Match: *` unless `replace=1`; at most three at once, a fourth 429 with `Retry-After`) or straight
    into the bucket (`POST .../put` gives a signed PUT with its type, length and `If-None-Match` signed, or its type
    alone when the bucket refused the others at the start; `POST .../done` checks it and tells the watch, and removes
    an object past `--max-upload` only when a link of its own without its length signed brought it); the studio's
    Upload pane, Convert to GLB and texture buttons use them when `direct` (`tools/studio/engine/e7c_direct.js`), and
    send a file the bucket refuses (no answer, 400, 403, 501) through the relay, as every one after it on that page
    (`directOff`, `upVia` waiting on 429); `.../sound?from=<path>` makes the MP3 from a file already in the bucket
    (the studio sends a long sound's original straight there first); the watch lists the bucket every `R2_POLL` s
    while a page listens and tells a change at once (no settling: an object lands whole); a scene made empty keeps a
    hidden marker, `.scene`.
  - R2's unexpected answers become 502s of ours (one retry for a 5xx or no answer; a PUT refused as `If-None-Match`
    says, 412 or 409, on its second try is taken as its own when the object's MD5 is what was sent); no key or signed
    link in any log line. A file with a signed link needs no password; with a folder the studio sends the password as
    a header, but in the address (`?token=`) for the loaders and sound elements, as before, and for a file of an R2
    relay without a link (its redirect to another origin would drop a header).
  - `tools/studio/r2sync.mjs` pulls scenes onto a laptop before an event and pushes them back (only what differs; a
    file newer where it would go kept and said unless `--force`; a `layout.json` replaced on either side copied first
    into that side's `.history/`; `--dry`, `--delete`, `--history`). No `FORMAT` change.
  - Untested until tried with a real bucket: the signatures and CORS against R2 itself (`Origin: null` after the
    redirect from another origin, signed `If-None-Match` and `Content-Length` on PUTs: the start's check says, and
    both sides fall back; whether R2's 403s carry CORS headers), the EU endpoint, Quest Browser fetching and streaming
    signed links (and new ones after a night asleep), big uploads straight to R2, the costs in practice (a listing is
    a Class A operation per 1,000 objects: `R2_POLL=15` or more for a big bucket with a page left open).

## How a story hooks into the room

- The shell wraps the story's `APP.seek`, `togglePlay`, `enterExplore` and
  `enterStory` to publish the clock, polls `collab.state()` five times a second
  and publishes it when its value changed; a value from the room goes through
  `collab.apply()`, merged per top-level field with controls changed here
  that the room has not yet acknowledged (so two people changing different
  controls at once both keep theirs). A story never publishes anything itself
  except effects.
  A page following a station (Follow) leaves its Stories screen: while that
  shows, nothing syncs.
- The state described once (slice P1-7, step 13, v309; `tools/engine/SPEC.md`, "Panes and state described once"): a
  story may describe the fields of its explore state beyond the tab, the scene and the controls once, in `XDEF`
  (`engine/e4_explore.js`: each field's first value, kind, allowed values or test, and setter), and take `collabState`
  and `collabApply` as parts: the state is `{ v (where the story states COLLAB_V), tab, scene, ctl: every scene's
  controls, ...XDEF's fields in order }`; `apply()` takes the tab, the scene and each control where known, then each
  entry that passes its kind and check and differs, through its setter, ignores unknown, missing and bad fields, and never
  publishes; `apply(state())` gives the same state. The JSON is the same, key for key, as the moved stories' own (hello,
  soil), so no `FORMAT` change. The build keeps the shape (XDEF's fields and kinds, each scene's control keys, `v`) in
  `packages/<key>/src/shape.json` and fails a changed shape under the same `COLLAB_V` (*raise COLLAB_V*; *add one* for a
  story without, as soil); a story with no `XDEF` writes its own two functions and is not checked.

### A story's state version

Plan row SF (16 December 2026, FORMAT networks-79; why: `docs/history.md`, networks-79). Two devices in one room may hold two
copies of a story (a package changes without a release), so the room carries each story's state version and the shell
compares it (`shared.js`, "the story's hooks": `svOf`, `svCmp`, `svStep`, `svGone`).

- The version is the state's top-level `v`, the story's `COLLAB_V`, a whole number from 1; a state with no `v` (a story
  with no `COLLAB_V`, the studio) is 0. A story's `state()` never uses a top-level `v` for anything else:
  `tools/packages/check.mjs` warns on a `COLLAB_V` that is no whole number from 1 and on any other top-level `v` in
  `collabState`, and fails a story that shares its state (`collabState`) with no `COLLAB_V`, but for the 16 at version 0 by
  design since v371 (endo flock lbi micro mutation nmd ovary pass pet proteins qubits robots soil spatial topo tutorial:
  `STATE_V0` in `check.mjs`, a list that only shrinks; a listed story with a `COLLAB_V` now is said stale, a warning). A station's view (`st.<id>.view`) carries it as `sv` (none for 0).
- A state or view of another version at a station is never applied, merged or taken. This copy **older**: it sends no
  state and no view there, and `HOST.live.older(key)` reads the packages' index again (once a minute while it lasts): a
  newer copy on the site is swapped in at once; otherwise the question kind `story` says the room's copy is newer and this
  site does not have it yet (no Reload button: nothing newer to load). This copy **newer**: its state goes out over the
  older one. Presenter mode: a held headset on another copy sends nothing and puts nothing back.
- Versions equal again: the room's state at once, the question gone (`HOST.live.settle('story', key)`); leaving the
  station (another station or story, the lobby, the room) takes the question away too. The log: `story state: another
  copy` (`was`, `room`, `mine`), `story state: the same copy again`, `story state: left`.
- A story changes its state's shape with a new `COLLAB_V` alone (`tools/packages/AUTHORING.md`, "Shared rooms").
  `FORMAT` moves for the room's own keys, the studio's records, and the state of a story with no `COLLAB_V` (or it adds
  one first).
- Every story's state shape is recorded (the second modularity review's row 7, plan row MR2, 20 December 2026):
  `packages/<key>/src/state-shape.json` holds the keys and value types of its `state()` as the page reads it when the
  story opens and in explore mode, under its version; `node tools/spec/contract.mjs` (its check `stories`, in the push
  tier) fails a shape that changed under the same version, the 16 at version 0 included, so a change of shape without a
  new `COLLAB_V` cannot pass. `--write-states` writes a record that is missing or whose version rose
  (`tools/packages/SPEC.md`, "What a story returns"). It reads the default state only: a key that comes only once
  something is chosen is not seen (the build's `src/shape.json` covers the declared fields of the `XDEF` stories).
- Tested by `node tools/collab.mjs --storyv`. Untested on headsets: the question's panel and the urgent swap in a session.

### Effects and their version

The second modularity review's row 7, plan row MR2 (20 December 2026; the review's finding on effects). An effect
(`HOST.collab.effect(type, data, quiet)`, the room's ephemeral key `e.<station>`) is `{ type, data, q? }` and, from
networks-v398, `sv`: the sending copy's state version (`svHere`, as for a view), sent only above 0. A copy plays an
effect only when its `sv` (none is 0) is its own version; another, newer or older, is dropped, as a state of another
version is never applied, since an effect's data means the same on every device only within one version. A drop is said
once in the room's log for each station, story and pair of versions (`effects dropped`: `st`, `story`, `theirs`,
`mine`, `why` newer or older), never once an effect; the record of what was said lasts the page's life (at most 50
lines, then cleared), so the same mismatch after leaving the station and coming back is not said again.

A copy whose own version cannot be read (its `state()` threw) sends no effect: `effect()` returns false and says
`effects not sent` once (sent as 0, every copy at 1 or above would drop it and blame the version). One that hears an
effect then takes its own as 0. A `state()` that threw is not asked again for 2 s (`SV_RETRY`), so an effect heard twice
a second does not call a throwing `state()` each time (`HOST.storyFault` says the throw once a story and hook anyway).
The room test's round `storyv` checks an effect on one copy, the drops both ways between versions 1 and 2, and an
effect without `sv` (from a copy at version 0, as every copy of networks-v397 or older sends one): dropped at a copy at
version 1, said once, and played at a copy at version 0.

- No `FORMAT` change: `e.<station>` is ephemeral, the room's keys keep their shape, and the relay and the peer-to-peer
  hub pass the value on as it is.
- A device still on networks-v397 or v396 in the same room keeps working: everything that sends effects today (flock,
  pass, robots, tutorial and the studio) is at version 0, so the new shell sends the same bytes as before and the older
  shell plays them; an older shell sends no `sv`, which the new shell reads as 0, its own version for each of them.
- A story at version 1 or above that sends effects needs the shell that versions them: an older shell sends its effects
  with no `sv`, which a newer one reads as 0 and drops. `tools/packages/check.mjs` fails such a story whose
  `story.json` `needs` is below 398 (`EFFECT_SV_SHELL`).
- A story whose effects' data changes meaning raises `COLLAB_V`, as for its state.

### Which `HOST.collab` members a story may use

`HOST.collab` is one object of about three hundred members, made in `shared.js` (its talk and live sound part). Since
the modularity and code review's row 8 (plan row MR, 17 December 2026) `tools/spec/surface.json` puts each in a group, as
it does `HOST`'s own names (`docs/spec/README.md`, "HOST's groups"): story (a story's code and the engine's parts), shell,
tools; a story member with an `only` list is for those stories alone (the studio is `studio`). `node tools/spec/contract.mjs
--only groups` refuses a use its file may not make and a member in no group; a new member goes into a group when it is
first used. The members no code calls are listed as unused (reported, not refused). Grouping them on the page itself
(`HOST.collab.story` ...) was left: a shell release, ten packages renamed and the flat names kept beside them. A use
through an alias (`const Co = HOST.collab`, the studio's items) is read to the end of the alias's block.

<!-- surface (tools/spec/surface.mjs: written from tools/spec/surface.json, never by hand) -->
| Group | Members | Which |
| --- | --- | --- |
| story | 31 | `body` (studio), `cameraMode` (studio), `code` (ppicell), `color` (pass, studio), `effect`, `heads` (studio), `hideOthers` (studio), `id` (flock, pass, studio), `joined` (flock, pass, studio), `keypad` (cdk5, exposome, studio), `live`, `liveClaim` (studio), `liveNode` (studio), `liveRelease` (studio), `liveSound` (studio), `log` (drawlab, studio), `members` (studio), `menu` (tutorial), `mine`, `mirroring`, `name` (studio), `now` (dive, dive2, dive3, flock, pass, studio), `outOn` (studio), `persons` (studio), `press`, `ray`, `relayFind` (ppicell, studio), `relaySaw` (ppicell, studio), `stationLock` (studio), `trackers` (studio), `via` (ppicell) |
| shell | 32 | `__live`, `allPick`, `arrOf`, `autoAll`, `bench`, `boot`, `booting`, `caption`, `cardsOff`, `detach`, `dialog`, `follow`, `followPerson`, `hash`, `here`, `local`, `look`, `lookKept`, `notice`, `panels`, `previewOn`, `roomReload`, `setArr`, `setLook`, `setPanels`, `setSubsDefault`, `setSubsOwn`, `setVoiceAll`, `sharpMenu`, `station`, `stations`, `subsOwn` |
| tools | 192 | `add`, `addScene`, `allPickAt`, `allRings`, `arc`, `areaAdd`, `areaPick`, `areas`, `arrange`, `askDefault`, `askFirst`, `askFor`, `askSend`, `askTimes`, `asking`, `asks`, `auth`, `autoFailed`, `autoGuide`, `autoWelcome`, `bodies`, `bodyState`, `camera`, `cameraOffered`, `cameraStart`, `checkArm`, `checksView`, `circlesMode`, `create`, `defaults`, `defaultsList`, `defaultsSkip`, `defaultsState`, `detect`, `endWhy`, `eye`, `eyeHint`, `eyeTimes`, `findNear`, `following`, `followingWho`, `format`, `fpsTest`, `freeName`, `fresh`, `freshSet`, `freshSpace`, `gen`, `guide`, `guideOpen`, `guideTimes`, `handLog`, `holdMs`, `homeRelay`, `hush`, `hushSet`, `hushed`, `icon`, `internals`, `join`, `joinHow`, `joins`, `kept`, `keypadState`, `kinds`, `leave`, `liveFx`, `liveIn`, `liveMode`, `lock`, `locked`, `mapCam`, `mapTrackers`, `mapView`, `me`, `menuFind`, `menuGrab`, `menuIdle`, `menuIds`, `menuLevel`, `menuPageOpen`, `menuPages`, `menuPos`, `menuSent`, `menuShare`, `menuTab`, `menuTitle`, `menuVis`, `menus`, `move`, `nameAs`, `nearOn`, `nearby`, `net`, `netHash`, `notes`, `notesOpen`, `offer`, `osc`, `outOffered`, `overlay`, `panelOpen`, `pcamPlacing`, `people`, `peopleDrawn`, `phone`, `phoneSheet`, `pres`, `presBlocked`, `presIn`, `presSet`, `presWho`, `preview`, `previewOffered`, `previewStart`, `previewStop`, `publish`, `pucks`, `rec`, `recGap`, `recSet`, `recState`, `relay`, `reloadClear`, `reloadIn`, `reloadTest`, `resetAll`, `resetAsk`, `role`, `roomLink`, `roomName`, `same`, `sameRelease`, `sameSet`, `sceneOf`, `seeAll`, `session`, `setAsk`, `setHere`, `setLiveMode`, `setMenus`, `setNear`, `setPcam`, `setPeer`, `setRelay`, `setRoomName`, `setStationLock`, `setStationPanels`, `setTalk`, `setTalkMic`, `setTrk`, `smooth`, `sndCan`, `sndSend`, `sndStart`, `sndWhy`, `stAsk`, `staff`, `stationLockOwn`, `stationPanels`, `status`, `storiesOff`, `storiesOffAll`, `storiesOffList`, `storiesOffOpen`, `storiesOffSet`, `storyLock`, `strip`, `stripMs`, `studio`, `subtitles`, `talkFx`, `talkGate`, `talkIn`, `talkLacks`, `talkLine`, `talkMic`, `talkState`, `talkTest`, `tracker`, `trackersShown`, `trk`, `trkIn`, `trkName`, `trkPing`, `trkTime`, `unfollow`, `val`, `welcome`, `welcomeMs`, `welcomed`, `whatsNew` |
| no caller (unused) | 41 | `areaForget`, `areaStop`, `areaWrite`, `askMs`, `askUnchecked`, `authForget`, `authTry`, `checksOpen`, `debug`, `devOpen`, `fx`, `gpuInfo`, `held`, `list`, `menuShot`, `netAgain`, `notesView`, `oscCfg`, `oscPing`, `outMark`, `outStart`, `outStop`, `pcam`, `pcamPlace`, `peer`, `pick`, `presOpen`, `pretendNet`, `prf`, `rejoinable`, `reloadState`, `remove`, `roomNameClean`, `roomSay`, `sameOpen`, `scenes`, `setAllSync`, `sndStop`, `starting`, `subsDefault`, `talkSend` |
<!-- /surface -->

### The hooks every story keeps

The hooks every story keeps (every story, "all sixteen" below being the count of v187; the same lines; the flock is the
reference, `packages/flock/src/engine/`):

- `collab: { APP, scene: () => (LOAD.done ?
  - GL.scene : null), state, apply, view, setView, effect, hover, panel, place }` in its returned object (`scene()` is
    null until the story is all built, so the shell attaches to it, applies the room's clock and state and hangs its
    overlay only then): `APP` is its own clock object, `effect(type, data, by)` plays a one-shot effect another person
    caused (without sending it again; `by`, since v103, is their member id as the relay or the host says, which a
    story trusts over anything in the data), `hover(i)` is how far controller i's ray reaches now (or 0), `panel(p,
    yaw, q)` puts the story panel where another person moved it (upright at `yaw`, or held at the turn `q` while free
    moving is on), `place(o, s, q)` the scene (`XR.globeOff`, `XR.size` and, free moving on, its turn `XR.rot`, or, free moving off, the yaw part of `q` (v270, `xrSceneRot`); `q` an
    array or null, null meaning no turn); `xrPose()` also returns `s` (the size), `held` (what grips hold: `'globe'`,
    `'panel'`, joined by spaces), `rot` (the scene's turn, `XR.rot`), `pq` (the panel's quaternion) and `pr` worked
    out from it (`yawOf`); `xrAdopt` takes `rot` and `pq` across a story change.
  - `view()` is the scene's view in explore mode (`orbit.cur`, rounded; the longitude or azimuth normalised), which in
    a headset turns and sizes the scene in the room, or null (story mode, or while it flies somewhere); `setView(v,
    now)` glides there in 0.25 s (`orbit.fast`), or with `now` (someone else turning it, smoothed by the shell) puts
    `orbit.cur` there at once (its angle unwrapped as for the glide; `orbit.to` null), the same lines in all sixteen
    (the flock, the robots and the design room take the argument and set nothing). The flock and the robots are life
    size in a headset: their `view()` is always null. While a headset stands at its station the explore sway rests
    (`HOST.room.placing()`).
- Two helpers next to `xrSig`:
  `const xrRoomOnly = () => !!(HOST.room && HOST.room.away && HOST.room.inRoom());`
  (a headset in a shared room: no Stories screen) and
  `const xrAway = () => !!(HOST.room && HOST.room.away && HOST.room.away());`
  (away from any station: in no circle yet this session, the story hidden and
  paused; walked out of its circle a headset keeps its station, so it is not
  away); a shell without `HOST.room.away` gives the old behaviour.
- Moving with the sticks (v125), the line after `xrSig`:
  `const xrWalking = () => !!(HOST.xr && HOST.xr.walking && HOST.xr.walking());` (the shell moves this headset with the
  sticks in VR: "Moving with the sticks" under "Four headset settings"); in `xrPoint` the explore view's spin and zoom by
  the stick waits on it, and since v132 on a spaceship flying with that controller (since v373 on any holder of it, the
  shell's slot; since 24 December 2026 asked by kind, for the cat, which claims the stick alone: a spaceship flying, a
  cat out),
  `if (APP.mode === 'explore' && !c.press && !c.grab && !xrWalking() && !(HOST.extras && HOST.extras.claims && HOST.extras.claims(c.src, 'stick')))`, while a carried scene's
  reach by its stick in `carry` does not (its grip is held, so the shell leaves that stick to the story). The studio
  switches its own sticks with it and moves you itself while it is on (`sticks: { say(on), note }` in its returned
  object: "The studio's two stick modes"). No story reads A or X (`buttons[4]`) since v125, nor B or Y (`buttons[5]`), nor the right stick's double click: they are kept for the extras (v373; B since v405) and the shell.
- The All stories circle's lines (v104), after `xrAway`: `const xrCards = () => !!(HOST.room && HOST.room.cards &&
  HOST.room.cards());` and `const xrAllHere = () => !!(HOST.room && HOST.room.allHere && HOST.room.allHere());`;
  `xrSig` ends with `+ (xrAllHere() ? 'A' : '')` (the panel redraws with its Stories button); in `xrBegin`, before the
  room's line that closes the Stories screen, `if (xrCards() && !XR.stories) { XR.stories = true; XR.inStory = false;
  XR.kbd.open = false; APP.playing = false; }` and that line becomes `if (XR.stories && !xrCards() && (roomOnly ||
  (HOST.collab.mine() && HOST.room.placing()))) xrLandingClose();` (the cards close once a story is picked there or
  the headset walks into another circle); after the controllers `if (xrAway() || xrCards()) { APP.playing = false;
  SLIDE.tail = null; }`; the landing card's region `fn: () => (here && !xrCards() ? xrLandingClose() :
  HOST.go(s.key))` and the Stories pane's `if (here && !xrCards()) XR.stories = false; else HOST.go(k);` (the story on
  show's card picks it there, through `HOST.start` and `allPick`); the header's *Back to the story* and the pane's
  *Back* not drawn while `xrCards()`; and in `drawMain`, after the room's Stories line, `else if (xrAllHere() &&
  !XR.stories) hb('stories', 'Stories', () => HOST.room.allBack(), 130);`.
  - The smoke test checks the lines are in all sixteen stories and every page in `STORY_EXTRA` (the studio; the design
    room until v217).
- Recenter, next to `xrRecenter` (the story panel's Recenter button, and `recenter: xrRecenterAsk,` in the returned
  object after `caption`, for the menu's Recenter and Place again):
  `function xrRecenterAsk() { if (HOST.room && HOST.room.recenter && HOST.room.placing && HOST.room.placing()) return HOST.room.recenter(); if (HOST.anchor.on) HOST.anchor.again(); XR.needRecenter = true; return true; }`
  (at a station the station's scene and panel go back where the story puts them, for everyone at its circle; else you
  in front of it again; a shell without `HOST.room.recenter` gives the old behaviour).
- The caption hook for the shell's subtitles, next to `xrAway`:
  `const xrCaption = () => { ... }` (null in explore mode, on the Stories
  screen and away from a station; else `{ s, end, els, narrT }`: the story time
  now, the chapter on show's end, its cues as `ST.items` keeps them, each
  `{ el, at, out }` in story time, and `narrT` to the clock's time), and
  `caption: xrCaption,` in the returned object, after `inputs`. The shell does
  the reading, splitting, timing and drawing; a story without it (the design
  room) simply has no subtitles.
- The panels hook for the menu's Story tab, after `recenter` in the returned object:
  `panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),` (each panel with its `tex`, `w`
  and `h`; the shell draws their textures, the story keeps drawing them every frame whether they show or not).

### The pointer, grab, begin and update lines

- `xrPoint`: after raycasting its own panels (`hs`),
  `const sh = HOST.collab.ray(c.i, c.o, c.d, hs.length ? hs[0].distance : Infinity);`;
  a hit (`kind: 'shell'`: the shell's menu, the other stations' cards and
  rings, calibration marks) is nearer than the story's panels and is the hover
  instead of them and of the scene, except a hit on the menu's Story tab's copy
  of one of the story's panels (`sh.panel`, `'main'` or `'foot'`), which becomes
  a hit on that panel of the story's own at the same point:
  `if (sh && sh.panel && XR[sh.panel]) { const P = XR[sh.panel]; hit = { kind: 'panel', P, x: sh.u * P.w, y: (1 - sh.v) * P.h, point: sh.point, menu: true }; dist = sh.dist; }`
  before `else if (sh)`; then `else if (xrAway()) hit = null;`
  (nothing of the story to point at). `xrPress`:
  `if (h.kind === 'shell') { HOST.collab.press(c.i); return; }`.
- `xrGrab`: `if (XR.stories || h.menu || HOST.anchor.locked(h.kind)) return;` (in a
  shared room only at its station and unless its story is locked; the shell's
  own things never move the scene, the grip on a station's preview moves
  that station and the grip on the menu, its Story tab too, moves the menu, done by the shell); `carry` lets go when that turns locked, and
  a controller that disappears lets go too.
- `xrBegin`, after setting the rig from `HOST.anchor.frame()`:
  `const roomOnly = xrRoomOnly(); if (XR.inRoom && !roomOnly) xrFreshStart(); XR.inRoom = roomOnly;`
  and `if (XR.stories && (roomOnly || (HOST.collab.mine() && HOST.room.placing()))) xrLandingClose();`
  (no Stories screen in a room; at a station the story is the station's;
  leaving the room brings the Stories screen back); after the controllers,
  `if (xrAway()) { APP.playing = false; SLIDE.tail = null; }` (paused and
  silent away from its station; never published: the shell has no live
  station then). The scene's offset and size at a station come from the room
  (`placeSync`), not from before.
- `xrUpdate`: `const land = !!XR.stories, away = xrAway();`, the story panels
  `const pm = xrPanels(), pv = !land && !away && XR.cm !== 'hidden';` (`XR.main`
  `pv && pm === 'shown'`, `XR.foot` `pv && pm !== 'hidden'`: panels per story; the cards' mode, not the labels') and
  `GL.world.visible = !land && !away;`.

### The lines that changed in v145, and the idle frame

- The story lines that changed in v145 (the same in all sixteen, the design room and the studio, from `packages/lbi/src/engine/`):
  `sigFoot` (the foot panel's signature split from the main one, so a clock tick does not redraw the text panel); landing cards
  drawn at most two first draws a frame (`XR.landN`, `P.cap`) and drawn only while wanted (`P.want`; the menu's Story tab
  keeps the panels going while `HOST.collab.mirroring()`); text fades sending only the rows that moved (`panelFade`,
  `panelSend`, `FADE`: the part of a signature after `\u0001` is the fade, `P.fb` keeps each element's band; since v236
  those bands are also the only rows painted, clipped, and kept 26 rows clear of the card's rounded corners; and the foot's
  `sigFoot` puts its second after `\u0001`, so a tick sends only its band, `XR.foot.tick`, painted whole); hidden panels
  not ticked; labels redrawn only when their text changes; `xrWarm` compiling a label's sprite, a sign, a panel, a controller's
  dot and ray in the load. Behind the Stories screen the frame idles as away does (`XR.idleK` `'c'`, after a second): only the
  cards hover and draw; `xrIdle` calls `XR.onIdle()` as it goes idle and `XR.onWake()` as it wakes, where a story lets go of
  and takes back what it can (the studio's emitters and screens). Sets: the instance pools and `K.fade` materials send only
  what changed and count a faded model see-through only while its fade is under 1; nothing else changed in a set's contract.
- Away a second, the frame idles (v136; the lobby diagnosis: the story left loaded went on working out its hidden
  scene, 0.1 to 0.45 ms a frame here, the pass story's fish the most, and three.js walked the hidden `GL.world`'s
  matrices): `if (xrIdle(xr, dt)) return;` right after `if (xr) xrBegin(xrFrame, dt);` in `frame`, and `xrIdle` beside
  `xrAway` (with `_xrNoWalk`), the same lines in all sixteen, the design room and the studio.
  - While `xrAway()` holds it counts the time away (`XR.awayT`); after a second (the frames meanwhile are full ones,
    so `xrUpdate` has hidden the scene, the panels and the labels and every fade is done: the studio's emitters fade
    out over 0.4 s) the frame does only xrBegin (the rays at the shell's things, its presses), `audioSync()` (the
    narration kept quiet) and the render: no sets, no state or camera, no labels, no `panelTick`, no sound cues.
    Meanwhile `GL.world.updateMatrixWorld` is a no-op of its own (`_xrNoWalk`, deleted again on the first frame back,
    when the session ends or away no longer holds), so three.js does not walk the hidden world (it recurses into
    invisible groups).
  - Back at a station the first frame is a full one; a live simulation (the flock, the robots, the pass story's fish)
    goes on from where it was, a station's flock and school joining their leader as on any arrival. The smoke test's
    `away idle` steps check the lines in every story and page and drive a hand-written story, one built from sets and
    the flock through it.
- `xrEnterScene`: `XR.inRoom = xrRoomOnly(); const fromStart = (HOST.picking || HOST.landingVR) && !XR.inRoom;`.
- `xrEnded`: `const away = xrAway();` first, and
  `if (XR.stories || away) { XR.stories = false; HOST.openPicker(); }`.
- The panel footer: `if (!(HOST.room && HOST.room.placing()) && !xrRoomOnly()) hb('stories', ...)`;
  `xrResize` and the two-hand branch at the top of `carry`; `XR.size` in
  `xrPlace` (scene stories), `xrRecenter` and `xrAdopt`.
- The session asked for through the shell: `session = await (HOST.xr.request ? HOST.xr.request(mode) : navigator.xr.requestSession(mode, { optionalFeatures: HOST.xr.features(mode) }));` (v119; AR asks for `'shared'` and depth sensing; VR does not).
- `xrFreshStart`: `if (HOST.collab.mine() || xrRoomOnly()) { lastNow = 0; return; }`: a
  headset taken off in a room keeps its story and place (no Stories screen
  for a new wearer); at a station the room's clock and state go on applying.
- `xrLandingClose`: `if (!XR.inStory && !HOST.collab.mine() && !xrRoomOnly()) APP.enterStory(0);`
  and `if (APP.mode === 'story' && !xrRoomOnly()) APP.playing = true;`: closing
  a Stories screen in a room never restarts or plays the story (at a station
  it runs on the station's clock).
- The sound effects' lines (not a shared-room hook, but they keep a station's
  devices in step): the block after the slideshow block with `SLIDE.from`, the
  two lines in `frame()`, the click and hover lines in `xrRelease` and
  `xrPoint` (see "Sounds inside the stories" under "Sound effects"). Each
  device plays its own cues off the station's clock: nothing is sent.

## What stories share

- `HOST.collab.effect(type, data)` where the story itself causes a one-shot
  effect (it carries the story's state version: "Effects and their version").

### What each story shares

What each story shares:

| Story | `state()` | Effects |
| --- | --- | --- |
| airports | (networks-68, `XDEF`, `v` 1) tab, scene, ctl, closure mode and count, closed airports (a list), selection, the path's two ends (or null), hubs by, colour, pillars, routes, community shown (airports by their index) | none |
| proteins | tab, colour, pillars, routes (to 0.05), hubs by, community level, closure mode and count, closed items, selection, path (items by gene symbol) | none |
| spatial | tab, colour, cell, routes, selection and its copy, path, community level, moves (a 0/1 string), bait and its labelling radius | none |
| lbi | tab, scene, every control of that scene, selected protein, route | none |
| nmd | tab, scene, every scene's controls, group, gene, picked endotypes, layers knocked out, your genes, the walk (its start and result, the same on every device), walkers, colour, grid, z-scores | none |
| endo | tab, scene, every scene's controls (synapse, network, tree, motor unit), endotype, gene, k (the seed-group step), method step (standing in the gap stays per device) | none |
| pet | tab, scene, every scene's controls (scanner, body, organs, liver), the comparison (a Table 2 row), network, organ (life size stays per device) | none |
| micro | tab, scene, every scene's controls (body, section, atlas, network), organ, domain, age, method step | none |
| ovary | tab, scene, every scene's controls (ovary: view, show; section: view, with By kind, show; never their Age steps), the kind of object picked, the age (20 to 70), the method (`rf` or `seg`) | none |
| qubits | tab, scene, every scene's controls (pairs; cube: view, network, cut, bits, algebra; chart: view, example, angles), the brick shown (a Pauli string by name), how many strings are added up, the gallery (kinds or largest) | none |
| mutation | tab, scene, every scene's controls (letters: view, letter or mix; rule: view, rule, start and parent letters; tree: view, tree, how fast letters change, machines; stem: view, numbers (the authors' test or this example), method), the branch length (`time`, to the hundredth), the read-outs and their seed, the branch picked, the pair favour (`w`), the rebuild's seed (never the camera or how far the read-outs have played) | none |
| topo | tab, scene, every scene's controls (the liver: lifted out, in the body or a slice; the slide: tissue, look, one scale; the tower: view, what is lit; the cohort: view, pieces or loops; the map: show, 50 or 100 µm), the patch's radius (`r`, µm to the hundredth), a cell's network radius (`mr`), the slide picked (`slide`, -1 none), the window of radii (`from`, `to`, on the 0.5 µm grid; `to` 100.5 is "and above"), the cell picked (`cell`, -1 the poster's cell v) | none |
| soil | tab, scene, every scene's controls (the soil block: view, fertiliser, wheat, DCD; the field: view, date, measure, wheat line, regime; the microbes: view, colour, split by), the module picked (`mod`, -1 none), the threshold (`rho`, to the hundredth), the shuffle (`shuf`, 0 or 1), the kind picked (`kind`, a cloud index, -1 none), the group of plots picked (`plot`, line * 3 + regime, -1 none); no `v`; since v309 from `XDEF` (the same JSON) | none |
| pass | tab, scene, every scene's controls but the fish's view (the fish: neighbours watched, links, shark now and then; the globe: view, colour, pillars, outbreak on; the cell: view, organelles, colour, move), the school's size, the outbreak's start (an airport's code) and settings (incubation, infectious days, spread, flights cut), the city looked up, the protein picked, the school's place at a station (`sea`, moved with the grip there) (never the language, the outbreak's day, the steered shark or the sea moved outside a room) | `shark` (a passing one, as the flock's falcon, in the set's frame), `school` (quiet, twice a second, as the flock's `flock`), `fishes` (quiet, three times a second from the leader: every fish, as the flock's `birds`), `steered` (quiet, about 15 times a second while someone is the shark: their own shark, see the pass story's notes) |
| flock | birds, links, falcon | `falcon` (where it starts, its velocity and aim, in the set's frame; up to four in the air), `flock` (quiet, twice a second: where the flock is, see the flock's notes), `birds` (quiet, three times a second from the leader while anyone else is there: every bird, about 2.4 KB for 200) |
| robots | rule, robots, trails, links | `crumbs` (a pile: in room coordinates in a headset with an aligned frame, else in the station's frame), `dust` |
| ppicell (Back into the cell) | tab, scene, the cell's controls (show, sides, unknown sides, complexes, organelles, evidence, view), the protein, place or complex picked (`p`, `place`, `cx`), the Copies switch (`copies`), the Network tab's limits (`lim`: `top`, `sup`, `rel`, `pls`, `grp`, v207), the shared network on show (`net`: its id on the relay, absent for the built-in one, v208); never a network of one's own that is not shared | none |
| exposome (Invisible threads) | tab, scene, every scene's controls (the substances: view, arrangement, colour, threads, names; the cell; the interactome; Europe), the substance picked in the Substances tab and the group in the Groups tab (`b`: `sub`, `comm`), the disease, country and substance of the Diseases and Countries tabs (`c`: `dis`, `country`, `sub`), its own `v` 1; never a search typed. Adding it needed no `FORMAT` bump (a new story's state, as the others' since the sixteenth) | none |
| zoom (One thread) | tab, scene (the stop picked), every stop's controls, its own `v` 1 (`COLLAB_V`); never the walk between stops or the camera (each person's own). Adding it needed no `FORMAT` bump (a new story's state) | none |
| tutorial (an introduction, v173) | practice's network (`net`: `badge` or `grown`), the marker the guide stands at (`mk`, -1 at home), practice running (`run`, 0 or 1); never the ticks (each person's own, `sessionStorage`), practice's clock, the guide's reactions and glances, the narration hold or the copy: the guide is drawn by every device from the station's clock (a step apart after a pause or a marker change in practice; it nods at each person's own ticks) | `sig` (`{ n }`: a signal from node n, the same beads on every device, a pulse) |
| hello (the example package) | tab, scene, the ring's controls (rewired links, view), the two people picked (`a`, `b`, 0 to 59, null none, taken only together), its own `v` 1 (`COLLAB_V`); from `XDEF` since v309 (the same JSON) | none |
| design (not a story) | the prop on the stage (`pick`), and one field per miniature moved by hand (its key: `[x, y, z, qx, qy, qz, qw, s]` in the table's frame, mm, 3 decimals, 2 decimals) | none |
| studio (not a story) | the scene's name (`scene`, `''` none) and one field per item, `o.<id>` (an object), `c.<id>` (a trigger cube, with its texture changes `tex` when it has any, v124, what it starts, `plays`, when it has anything, v136, `all: true` when it works for everyone here, v137, and `key` when it reacts to an item, v140), `s.<id>` (a sound, with what it follows: `on`, `bone`, `o`, and, a voice recorded with a movement, `sync`, `skip`, `len`, v125) or `x.<id>` (a cut-out: the object it cuts, `on`, and its `p`, `q` and `size` in that object's frame) or `g.<id>` (a group: its `name` and `items`, its members' ids, and a placed prefab's `pf`, its link to its prefab, `{ scene, path, name, saved, kept?, at, yaw, s, pids, ids, off? }`, P5, FORMAT networks-74: "Prefabs" in `docs/agents/studio.md`) or `p.<id>` (a shape: `shape`, `p`, `q`, `size`, `colour`, `look`) or `e.<id>` (an empty: `p`, `q`) or `d.<id>` (a painting: its strokes or the file that keeps them, v144) or `q.<id>` (a sequence: its record, v146) with `qr.<id>` (its shared play state, `{ n, on, at, t, ts, by }`) and `pr.<id>` (an item's last press, `{ n, at, by }`), `n.<id>` (a network: its record, v259) with `nr.<id>` (its room outcome, `{ g, at, pn?, nodes, links, best? }`: the game's number and start, the nodes as `'@'` and a member id or an item id, never a name, the threads `[a, b, t, s]`, the room's best; written by one referee, the lowest member id among the headsets at the station, at most 4 times a second, Forget by anyone; cleared by the next game, Forget, another scene and the room; present only in a scene that holds a network, never in `layout.json` or Undo: "Networks" in `docs/agents/studio.md`, FORMAT networks-64), `k.<id>` (a link card: its record, `name`, `p`, `q`, `w`, `title`, `text`, `to` (only an address the shell's link gate takes, else `''`), `col`, `pic` when set, v297, FORMAT networks-65; never a press, its asking or what it opened: "Link cards" in `docs/agents/studio.md`), `w.<id>` (a data network: its record, `name`, `p`, `q`, `w`, `src`, `look`, and `links`, `size`, `color`, `label`, `lay`, `sync: 'own'` when set, slice N2, FORMAT networks-66; `kinds`, `hide`, `layers` and `marks: false` when set, step 17, networks-67; `nodeK`, `nodeB`, `picK`, `linkW`, `linkB` and `nameK` when not 1, its look, NA, networks-73; `grab: 'edit'` and `view: 'edit'` when only editing may move it or change its view, and `card`, its node card's shared place `{ p, q, ts, h }` in the items' frame, moved by hand with `ts` and `h: 1` while held, absent beside the network, never in Undo, V2, networks-75; the card of your own never in it) with `wr.<id>` (its selection at the circle, `{ fp, n, at }`: the pack's fingerprint, at most 12 node indices, the room's clock, `n: []` cleared; absent while its `sync` is `'own'`, then each device's own in memory, and one the room still has then is not taken; a device whose pack has another fingerprint ignores it and says the network changed; never in `layout.json`, Undo, the draft or a log line), `sw.<id>` (an outside switch of an item or a cube, `{ on: 1 | 0, at, by }`, written only by the output page through `HOST.cur.out.act()`) and `bt` (the room's beat, `{ bpm, at, bar, by }`, likewise; `bar` beats a bar and `at` a downbeat since v158); a cube's, a press's and a sequence's record carries its `send` entries when set, and a motion its `beat` ("The output page", FORMAT networks-51); an object's, a shape's, an empty's, a sound's and a cube's record its `stream` entries, an object's, a shape's, an empty's and a sound's its `trail`, a recorded path its `sync: 'beat'` and `beats`, a sequence its `beats` (v158, FORMAT networks-52), and `settings` its `hands` (hand trails); an object's and a shape's record carries its `press` `{ do, hover, who }` when set; an object's record carries its `faces` when set, and its `tint` and `bright` (v125) when set, an object's, a shape's and an empty's its `motion` (v120) when set, an object's, a shape's, an empty's and a sound's its recorded `path` (its keys, or a recording kept as a file: `src`, `len`, `n`, v125), and an object's, a shape's and an empty's its `behaviour` (v120; a `follow` one's `side` when not in front, v127; a `follow` or `item` one's `face` when set from its card, v128; the kind `wall`, `{ at, who, range, speed, gap }`, v137) when set, an object's, a shape's and an empty's the tracker it follows, `trk` `{ id, o, q }` (v126), and an object's who wears it, `puppet` `{ on, rig, by, map, cal, s, floor }` (v126), when set, an object's, a sound's, a shape's and an empty's `shows` (`'ar'` or `'vr'`, v137) when set, and any record its `locked` when locked: its record as in `layout.json`, without `id` (an item absent from a state applied is removed there; a bad record is ignored and the item kept; changing the scene clears the items and the device that changed it writes the new scene's saved layout); and `settings` (the scene's: `others`, `real`; absent: a new scene's); never which cubes are active for whom (an everyone cube's heads are each device's from presence), what a cube has started for whom, where an item stands on a wall (each headset's own walls), editing, the selection, a group's picking, Walk, the stick walk, sound, a cut-out's *Preview*, a recording under way, Pause or *Start again*, a sequence's preview or an own-sync sequence's play state, what is pointed at (hover) or a press made with `who: 'own'`, or what the lobby made this device forget | `beh` (quiet, about ten times a second from the headset a behaviour reacts to, which drives it: `{ at, b: [[id, tx, tz, d, since], ...] }`, each item's move along the floor and turn from its placed pose in the scene's frame, a last `1` when it stops; the others draw it 120 ms behind: "Behaviours" under "The studio"), `send` (from a person's device, never a camera, the preview camera or the output page: `{ id, ev, at, t?, try? }`, a person walking into or out of their own cube opted in to send, or pointing at an item whose press sends on `hover`/`unhover`, or a card's *Try*; at most 10 a second; taken only by the output page: "The output page") |

### The cell story's shared networks

The cell story's shared networks (v208; `packages/ppicell/src/SPEC.md`, "Stage 3"; `relay/README.md`, "Shared
networks"): a network a page read from its own file goes to the relay only on *Share with this room* (or *Put on the
relay* outside a room), kept by the relay's store `relay/nets.mjs` (`.nets/` beside the scenes, `<R2_PREFIX>.nets/` in
R2, or `--nets <dir>`; `--no-nets`; off on a public relay without a password; `/api/ping` says `nets: true`) under an id
made from its content. The station's `state()` then names it (`net`); every device there fetches it with the relay's
password as a header (the relay `HOST.collab.relayFind` gives; never in an address), builds it between frames and shows
it, `collab.state()` meanwhile giving the room's state as it came, so nothing is sent back. A device that cannot have it
(a peer-to-peer or on-device room, a relay without the store, a network removed) says why and shows the built-in
network without touching the room's state. R2's scenes' listing steps over `.nets/` as over `.notes/` (`R2.listAll`'s
`skip` takes a list), and `tools/studio/r2sync.mjs` leaves it alone. Since v209 (after a review): *Remove from the relay*
only in the browser that put the network there (its ids per relay origin in `localStorage` `ppicellNetsPut`), asked once
(it goes for everyone who uses it, other rooms too); every call to the relay gives up after its time (`netFetch`: 10 s
for the ping, 20 s and more for a large body, at most 3 minutes; *The relay did not answer*, *Try again*); the relay
takes a share's rate token before reading the body (given back only for `again`), puts one at a time, and caps the
store's total (`--nets-max`, 512 MB).

### Rules that matter most

Rules that matter most (from `docs/multiplayer.md`):

- Share outcomes, not events: `state()` is plain JSON of what another person
  must see alike (tab, controls, selection, search, route), and `apply()` sets
  it with the story's own setters so both panels (HTML and canvas) follow.
  Never share the camera, hover, open menus, text being typed, timers, page
  layout, or anything random or per device.
- `state()` must be the same on every device for the same view, and
  `apply(state())` must give the same `state()` back: echoes are suppressed by
  value, so a value that changes when applied goes back and forth for ever.
  `apply()` checks every field, ignores unknown ones and never publishes.
- One-shot effects are ephemeral (`e.<station>`), never stored; their data
  must mean the same on every device (the set's frame, room coordinates).
- Bump `FORMAT` in `shared.js` when the room's own keys or the studio's records
  change shape (a room refuses another format); a story's `state()` changes
  shape with a new `COLLAB_V` instead, and a story with none adds one first (or
  bumps `FORMAT`) ("A story's state version").
- `dispose()` clears the story's timers: rooms make quick story changes
  likely, and a late timer that wrote into shared element ids once crashed
  the next story.
- The live simulations run on each device. The robots are not synced (only
  their controls and effects); the flock and the pass story's school follow one
  device at the station, bird by bird and fish by fish (see the flock's notes).
  `HOST.collab.effect(type, data, true)` sends a quiet effect: one sent often,
  kept out of the log on both sides.

### Testing and what is not confirmed on headsets

Testing: `node relay/test.mjs` and `node tools/collab.mjs` (see Testing). A new
story gets the hooks, then an entry in `STORIES` in `tools/collab/stories.mjs`.
What was tried on headsets is in the history notes. Not confirmed on headsets yet: whether they line up again after
standby (and a night), whether asking for the shared space again (Re-align, or 15 s after waking) joins the others'
space, how a scene moved, resized or turned at a station looks for the others, people's name tags in each cards mode,
the story panels in 3D in the life-size and stand-inside views (labels and cards as two independent settings, labels
on top by default, are untested there), persistent anchors restored (the log says why a handle is refused), whether a
recentre fires a reset, sound zones heard, comfort and frame rate with presence drawn, whether the socket keeps running
inside an immersive session; peer to peer with headsets and phones in a room, links inside VR and AR, a host change and
a headset's hand-over at an event, and how long PeerJS's public server keeps a sleeping host's id; how a station's card
reads when its icon or ring is pointed at, the story and its narration heard from out of the circle, the locks and the
People toggle in use.

## Live sound (v162, `shared.js` "live sound: hearing"; `tools/output/SPEC.md` "v162")

The owner (17 November 2026, "go as described"): the output page streams one sound input of its computer to the room
(lane A: "live sound: sending", the relay, `output.js`), and devices elsewhere hear it. The hearing side:

- **The wire.** Binary WebSocket frames from the relay (`ws.binaryType = 'arraybuffer'` on the relay's socket; `wire()`
  passes a non-string message to `liveIn`, never to `JSON.parse`): a 16-byte big-endian header (`tag` 1, `ch`, `sid`,
  `seq`, `at` on the relay's clock) and one Opus packet. The relay's effect `@snd` (`by: ''`): `{ on: true, sid, cfg,
  kbps, by }` or `{ on: false, sid, why }` to subscribers (`liveFx`), `{ st }` to the output page (`HOST.out.sndFx`).
- **Who hears it** (`liveWant`): never the output page itself, never off a relay (peer to peer, on this device, an old
  relay without `welcome.snd`), never while this device's Sound button is off; per device (`localStorage` `liveSound`,
  `auto` by default): `on` always, `off` never, `auto` when this device is elsewhere (`!here()`: a computer's page, a
  headset elsewhere by its own setting; a camera is here). `liveStep` (from the pump) sends `{ t: 'snd-sub', on }` when
  that changes and again on each new socket (a reconnect starts unsubscribed); unsubscribing drops the decoder and node.
- **Playing.** WebCodecs' `AudioDecoder` (`isConfigSupported` first; none or refused: `why` says *This browser cannot play
  the room's live sound* and it stops asking), each decoded frame copied to an `AudioBuffer` on `HOST.audio.fx()` (no
  context: dropped, counted `skipped`) and scheduled 0.25 s behind, each next one at the end of the one before; one due
  under 0.03 s or over 0.6 s ahead moves the schedule back to 0.25 s (`late`); a gap in `seq` is counted `lost` and the
  decoder goes on. Everything goes into one `GainNode`, `LV.out` (made again on a new context, never a context of its
  own): to the destination at `LIVE_LEVEL` 0.8, or, claimed, to the claimer's nodes (`liveClaim(owner)` cuts the
  destination link, `liveRelease(owner)` puts it back; leaving the room, unsubscribing and another story let any claim
  go). It fades to 0 while the Sound button is off (not Sound effects, not Narration). Not a story's background: the
  owner asked for it, and it plays only while the output page streams.
- **API** (`HOST.collab`): `liveSound()` `{ mode, want, on, playing, level, lagMs, frames, lost, late, skipped, src, by,
  claimed, why, avail, sub }`, `liveMode()`, `setLiveMode(m)`, `liveNode()`, `liveClaim(owner)`, `liveRelease(owner)`,
  `liveIn(buf)`, `liveFx(v)` (for tests). The calls in `pump()` and `leave()` wait for `HOST.collab` (the pump runs while
  the file is still being read).
- **Settings rows.** The Shared dialog, in a room and not on the output page: `.sh-live`, a button `data-sh="live"`
  (*Room's live sound: auto / on / off*, each press the next) and what it means and its state (*Playing now*, *The output
  page is not streaming*, *Not available: rooms on a relay only*, or *this relay is too old*; the button disabled then).
  The headset menu's Settings tab, after *Effects volume*, in a room: the same button (`live`) and a short note; the phone
  AR sheet (`phRows`): the row `live` after Sound effects. Never in `state()` or `collab.state()`; FORMAT unchanged.
- **Tests.** `node tools/smoke.mjs <url> --only 'studio live'` (frames encoded in the test with `AudioEncoder`, fed to
  `liveFx`/`liveIn`). Untested here: a real relay stream end to end (lane A; `tools/collab.mjs --live` if written),
  latency and dropouts over real networks, how it sounds (unheard), positional live sound in a headset, and whether Quest
  Browser has `AudioDecoder`.

## Talk (v178, `shared.js` "talk: shared", "talk: sending", "talk: hearing")

People in one shared room who are **not** in the same physical room talk to each other through the relay: open mic
with a voice gate and a *Mic* row, never push to talk (no controller button is taken). The code points here; the
relay's side is also in `relay/README.md` "Talk (v178)". Modelled on live sound (v162), whose paths it reuses: binary
frames on the room's own socket, WebCodecs, the shell's one context. The name is **Talk** everywhere (`talk...`,
`TALK_...`, `TK`, `TKH`, `TKS`, `TH`), never `voice` (that is Narration).

- **This device's own.** `localStorage` `talkOn`, `talkMic`, `talkRoom`; off until turned on (no microphone before).
  Never in `state()` or `collab.state()`; FORMAT did not change for it (it was `networks-55` then; Talk is relay presence, as `snd`, not a room key).
  *Talk: on*: this device hears the others who talk, and its microphone is open unless muted; turning it on turns this
  device's **Sound** on too and the Mic on (a press). *Mic: muted* closes the microphone (listening only). A browser
  without `AudioDecoder` cannot turn Talk on; one without `getUserMedia`, `MediaStreamTrackProcessor` or `AudioEncoder`
  listens only. Relay rooms only (`talkAvail`: `C.code`, `C.via === 'relay'`, `C.talk` from the relay's `welcome`, not
  the output page, not camera mode); peer to peer, on this device and an old relay say why (`talkWhy`).

### The wire and who hears whom

- **The wire.** A Talk frame is a binary WebSocket frame, both ways (the relay changes only `sid`): 16 bytes
  big-endian, `tag` u8 2 (live sound's is 1), `fl` u8 (bit 0: the first frame of a spurt), `sid` u16 (the sender
  writes 0, the relay the talker's stream id), `seq` u32 (frames handed to the socket since this `talk-start`; a frame
  the gate held back takes no number, one the socket refused does, so a gap at a listener is a real loss), `at` f64
  (its first sample's capture on the relay's clock, `now()`), then one Opus packet of 1 to 1,000 bytes
  (`TALK_MAX_FRAME` 1,016 in all). 20 ms at 24 kbit/s is about 60 bytes: 50 frames a second while someone speaks, none
  while silent.
  - Text messages: `{ t: 'talk-sub', on }` (hear the room's talkers, or not; a new socket starts unsubscribed), `{ t:
    'talk-start', cfg }` (the encoder's `decoderConfig`: Opus, `sampleRate` in `TALK_RATES` 8, 12, 16, 24 or 48 kHz,
    one channel, `description` base64 of at most 512 characters or none), `{ t: 'talk-stop' }`. From the relay (`by:
    ''`): `@talk` `{ list: [{ sid, id, cfg, here }] }` to **every** member whenever it changes, and after a `welcome`
    only when it is not empty (no names: every member has them from `members`); `@talk` `{ st: { on, sid, subs,
    frames, bytes, dropped, bad, why, max } }` to a talker on its start and stop and every 2 s (`why` `''`, `stopped`,
    `gone`, `full`). `welcome` has `talk: 1` and `/api/ping` `talk: true`.
- **Who hears whom** (the relay routes, `talkHears`): talker *s* reaches member *l* iff *l* has `talk-sub` on, *l* is not
  *s*, and not both are `here` (the `here` of their `hello`s: the shell's `here()`, sent again whenever it changes). People
  in one place hear each other in the air, never through speakers. **Known limit:** two separate groups that are both
  `here` do not hear each other; a headset in AR counts as here until it says *I am elsewhere* (the Debug tab's `here`
  button), so two people in AR in two homes press that first. A VR headset that has not yet answered the menu's *Are you
  in the same room as the others?* (`askHere()`) neither talks nor hears until it does (its line says so). A screen
  always counts as elsewhere: next to the headsets, keep Talk off.
- **The relay's rules** (`relay/server.mjs` "Talk"): `TALK_MAX` 8 open microphones a room (the ninth `talk-start` gets
  `st` `why: 'full'`, `sid: 0`; listening still works; a restart does not count itself); a frame under 17 or over 1,016
  bytes counted `bad`; at most `TALK_RATE` 60 frames a second a talker (`quota`, the rest `dropped`); a listener whose
  socket is gone or backed up past `TALK_BACKLOG` 16 KB misses the frame (audio never queues); a tag-2 frame from a member
  with no stream is dropped and counted (`talkStray`), never a 1003 close (a plain member's tag-1 frame still is);
  `talk-start` from the output page or a camera is refused once a socket. A new sid at each `talk-start` (u16, never 0,
  never another talker's), so a late frame of a stopped stream never reaches a new decoder. A reconnect ends the old
  stream (`gone`) and the page starts again on the new socket; a talker's `here` changing sends the list again; a hello
  that says output page or camera ends the stream. Nothing stored; the log has started, stopped (why), refused (full) and
  changed counts, never bytes, a cfg, a name or an address.

### Sending, hearing and voices

- **Sending** ("talk: sending", lane A). A press (the user gesture) calls `getUserMedia` within its turn, voice
  settings (echo cancellation, noise suppression, gain control, mono, 48 kHz asked); `MediaStreamTrackProcessor` reads
  its `AudioData` (no `AudioContext` anywhere); WebCodecs `AudioEncoder`, Opus mono, 20 ms, 24 kbit/s, `voip` (without
  `voip` if refused). Every piece is encoded, gate open or not; the gate (`TALK_GATE` 0.01 RMS of the first channel,
  `TALK_HANG` 300 ms after the last loud piece) decides what is sent, the last `TALK_PRE` 2 packets (40 ms) sent first
  when it opens with `fl` 1. The stream starts (`talk-start`) on the first packet, before anyone speaks, and again on
  each new socket.
  - Dropped, never queued: a packet while `bufferedAmount > TALK_SEND_MAX` 8,192, a piece while `encodeQueueSize >
    TALK_QUEUE` 10. `talkFail` closes everything and sets `TK.phase = 'error'`, `TK.err` (the words below) and `TK.mic
    = false` (not saved: one press tries again; no loop of prompts); `full` likewise (`TK.full`). By itself (no press:
    a load, *Update the room*, a relay coming back) the microphone opens only in the room it was last opened in
    (`talkRoom`) and only when `navigator.permissions` says `granted`; otherwise the Mic waits (`TK.held` `'room'` or
    `'reload'`). Leaving the room or the room leaving the relay closes it.
- **Hearing** ("talk: hearing", lane B). `talkHearWant`: Talk on, a Talk room, the menu's question answered,
  `AudioDecoder` there and **the Sound button on** (hearing follows only the Sound button, never Sound effects or
  Narration). `talkStep` (the pump, 5 times a second) runs `TKH.step()`, sends `talk-sub` on each new socket, forgets
  a list from an older socket, keeps one record per talker heard (not this device, not here while this device is here)
  and the rows' signature `TH.sig`. One `AudioDecoder` a talker (`isConfigSupported` first; made again at most 3 times
  in 10 s, then `why` *cannot decode*).
  - **The jitter buffer**: each decoded frame an `AudioBuffer` on `HOST.audio.fx()`, the first scheduled `TALK_T0` 80
    ms behind, each next one at the end of the one before; a new spurt (`fl` 1) the target again; one that ran dry
    restarts the schedule (`late`); one more than the target plus `TALK_SLACK` 0.1 s ahead is dropped. The target
    follows the spread of the frames' lateness (`now() - at`, the last `TALK_JW` 50; every 25 frames 40 ms plus the
    90th percentile over the earliest, `TALK_TMIN` 60 to `TALK_TMAX` 300 ms). No Opus loss concealment (WebCodecs
    cannot be asked for it; over TCP frames are late, not lost).
  - A `GainNode` each on the shell's context (`TALK_LEVEL` 1, faded to 0 while the Sound button is off; made again on
    a new context; never a context of its own, never live sound's `LV.out`).
- **Positional voices.** In a headset (`talkPlace`, from the tick) a talker whose head is drawn (`OV.people`, room to
  reference space by `OV.room.matrix`) is heard through an HRTF `PannerNode` at that head (`inverse`, `refDistance` 1.5,
  `rolloffFactor` 0.5), never further than `TALK_FAR` 6 m (a remote voice never fades away: about 8 dB down at most); the
  context's listener at this head. A page, a phone, a talker with no head drawn here: flat. Back to flat when the session
  ends.
- **The hooks** ("talk: shared", both lanes' verbatim piece): `TK` (this device's side: `on`, `mic`, `room`, `held`,
  `phase` `'off'`/`'asking'`/`'live'`/`'error'`, `err`, `full`, `max`, `started`, `st`, `level`, `frames`, `drops`),
  `TKH` (`open`, `step`, `halt`, `st`: filled by "talk: sending"; "talk: hearing" calls only these), `talkLacks`,
  `talkAvail`, `talkWhy`, `setTalk`, `setTalkMic`, `talkMic`. `TH` is the hearing's (`sub`, `list`, `talkers`, `stray`,
  `sig`). Joined: `wire()` sends tag-2 frames to `talkIn` (others to `liveIn`), `onFx` passes `@talk` `st` to `TKH.st` and
  a list to `talkFx`, `pump()` calls `talkStep`, `leave()` `talkLeave`, `tick()` `talkPlace`, `welcome()` sets `C.talk`.
- **An inner closure** (the modularity and code review, row 11, step 1; plan row MR). Talk and live sound (part 18 up
  to `talkLine`) are one closure inside `shared.js`'s: `const TALK = (() => { ... return Object.freeze({ ... }); })();`
  and one alias line `const { talkIn, TK, ... } = TALK;` after it. Its other names (`talkAvail`, `talkWhy`, the sending
  and hearing lanes' own) are its own: code outside cannot name them. A name gets out only by going into the table, the
  alias line and its gives in `tools/shell/units.json` together (`node tools/shell/units.mjs --check` holds the three
  to one set). The alias names are consts from that line on: code that runs while `shared.js` loads, above part 18,
  must not call one (it was a hoisted function before; the check's case (d) refuses such a read). `Object.freeze` holds
  the table only: `TK`, `TH`, `TKH` and `LV` are the same objects inside and out, and change as before.

### The rows, the API, tests and the departures from the plan

- **The rows and their words.** The Shared dialog (`.sh-talk`, in a room, not on the output page): *Talk: on/off*
  (`data-sh="talk"`, its title `TALK_TITLE`), *Mic: on/muted* (`talkmic`) and the line. The headset menu's **Circles**
  tab, after *Narration for everyone here*, not in a room on this headset, and only when it fits above You. The phone
  AR sheet (`phRows`): `talk` (wide, the line as its note) and `talkmic`. Talk can always be turned off; the Mic only
  while Talk is on in a Talk room with a browser that can talk (`talkBtns`).
  - The line (`talkLine`) names what a browser lacks (*This browser cannot use Talk (no ...)*, *Listening only: this
    browser cannot talk (no ...)*), the reason it is not available, *Off: no microphone, nothing heard* or *N people
    are talking: turn Talk on to hear them*, *First answer the menu: ...*, then this device (*N people hear you*,
    *Nobody hears you yet*, *Waiting for the microphone*, *Allow the microphone for this site: the question may show
    outside VR* after 8 s in a session, *Mic muted: you only listen*, *Mic muted after the reload / in this new room:
    press Mic to talk*, *The room is full for Talk (8 microphones): press Mic to try again*, the microphone's errors:
    *The microphone was not allowed: allow it for this site*, *This device has no microphone*, *The microphone is
    busy: another app may have it*, ...) and the others (*Talking: A, B, C and 2 more*, *Nobody else is talking*,
    *Sound is off: turn it on to hear ...*).
  - No speaking marks: the line changes only with the list, the counts or the state.
- **API** (`HOST.collab`): `talkMic()`, `setTalk(on, why)`, `setTalkMic(on, why)`, `talkLacks()`, `talkState()` (adds
  `hear`, `test`, `soundOff`, `session`, `here`, `ear`, `stray` and `talkers`: `{ id, name, sid, here, rec, frames, lost,
  late, skipped, level, lagMs, target, playing, panned, gain, pos, why }`), `talkLine(s)`; for tests `talkSend(seq, at, fl,
  bytes)`, `talkGate(x)` (0: always open), `talkIn(buf)`, `talkFx(v)`, `talkTest(on)` (hearing without a room).
- **Tests.** `node relay/test.mjs --talk` (also in the main run: the relay's rules, eight steps), `node tools/smoke.mjs
  <url> --only talk` (off by default and the words for every state; the dialog's row; three talkers' frames encoded in
  the test; voices from their heads in a pretend headset), `node tools/collab.mjs --talk` (not in the main run: three pages
  on the run's relay with Chromium's fake microphone; A talks, B hears it, C reads that one person is talking, Mic muted,
  a reconnect).
- **Untested** (only a device shows): whether Quest Browser has `MediaStreamTrackProcessor`, `AudioEncoder` and
  `AudioDecoder` and Opus `voip` (the row names what it lacks: read it on the Quest); the microphone prompt and
  `getUserMedia` inside an immersive session (the 8 s note) and whether a press in the headset menu counts as a gesture;
  echo (a headset on its speakers, two headsets in one room with a remote person, a screen on loudspeakers; whether
  Quest's echo canceller hears what Web Audio plays); how voices sound (Opus at 24 kbit/s, the gate's 0.01 and hang-over
  on real microphones, the level against narration and effects, the HRTF voice at the head, the 6 m clamp: unheard);
  latency and gaps over Coolify's proxy on home Wi-Fi, venue Wi-Fi and mobile data; frame rate with several talkers and
  the relay's load with eight; positional voices lining up with drawn heads and bodies; phones in AR; Safari and Firefox
  (listening only at best). Nothing on the controllers (open mic).
- **Departures from the plan.** (1) The headset menu's row is on the Circles tab, not Settings: the Settings tab is
  1,858 of its 1,920 px in a room, and the menu's quad layer is pinned at 720 x 1920. (2) The list goes to every
  member, so a page with Talk off can say who is talking. (3) `@talk` carries no name and no `muted`: muting closes
  the stream and the microphone and frees a place under the cap. (4) `here` is the hello's, not a new message. (5) A
  new `sid` at each `talk-start`. (6) No `AudioWorklet` fallback for capture this round (the next round if a Quest
  lacks `MediaStreamTrackProcessor` but has `AudioEncoder`). (7) No speaking mark in a headset (a tag drawn again
  uploads the whole atlas). (8) No Opus loss concealment.
  - (9) After a load the microphone opens by itself only with the permission `granted` and in the room it was last
    opened in. (10) The lanes meet only through `TKH` and two verbatim pieces. The builders': Chrome's `AudioEncoder`
    gives a `description` (an OpusHead, 28 base64 characters): sent as base64, left out if longer than 512; the gate
    reads the plain RMS of the first channel (output.js's meter doubles it); `talkPlace` keeps `T.pos` only while
    panned; two helpers of the hearing's own (`talkDecoder`, `talkB64`). **Busy pages:** the microphone is read on the
    page's main thread.
  - On this machine's software-drawn pages (10 frames a second, three pages on 4 CPUs) Chromium's track reader handed
    over only 3 to 20 of the 50 packets a second (`tools/collab.mjs --talk` waits for 25 frames within 15 s for that
    reason); blocking a light page for up to 80 ms at a time lost nothing, so a Quest drawing at 72 Hz with time to
    spare should not. Lane A measured 41 reads in 3 s on the full page against 301 on a light one, and 138 and 223
    with the reader's `maxBufferSize` at 25 and 100; the code keeps the plan's `{ track }`. If voices break up while a
    headset is busy, try `maxBufferSize: 25` first, then the reader in a worker (`MediaStreamTrackProcessor` runs
    there too).

## Vive trackers (`tools/trackers/`, `relay/trackers.mjs`)

Vive Tracker 3.0s in the shared rooms (v126; the owner's choice:
phase 1, trackers in the rooms and props that follow them, and phase 3, a Mixamo character worn by a performer; about
9 to 11 trackers, three base stations, a Windows PC with SteamVR and a Valve Index that also runs the relay). The
contract between the lanes is `tools/trackers/SPEC.md`; setting it up, `tools/trackers/README.md`; the relay's side,
`relay/README.md` ("The PC's Vive trackers").

### The bridge and the relay (v126)

- **The bridge** (`tools/trackers/bridge.py`, Python 3 and pyopenvr, the standard library otherwise; `uv run` it, which
  fetches both by its PEP 723 block and `bridge.py.lock`, or `python` after `pip install openvr`): browsers cannot
  read the trackers, so this reads every device's pose from SteamVR (a background application, the standing universe:
  y up, the floor at 0) about 90 times a second and sends one UDP datagram a reading to `127.0.0.1:<port>` (47800):
  `{ v: 1, t, d: [{ s: <serial>, k: 'trk' | 'hmd' | 'ctl' | 'base', h?: 'l' | 'r', p, q, lv, av, ok, b }] }`, under 8 KB.
  Serial numbers are the ids everywhere. `--list`, `--fake` (made-up devices, no SteamVR), `--seconds`, `--port`,
  `--rate`. `tools/trackers/fake.mjs` is the same in Node for the tests (`startFake({ port, turn, move, devices })`:
  SteamVR's space the room turned and moved by a known transform, so every pose's truth is known).
- **The relay** (`--trackers [port]`, also in `RELAY_ARGS`; `relay/trackers.mjs`; nothing at all without it): takes the
  datagrams on 127.0.0.1 only (bad ones ignored, counted, said in the log at most once a second), keeps each device's
  latest reading with its own time, and answers `/api/ping` (`trackers: true`, `trackersSeen`), `GET /api/trackers` (every
  device raw in SteamVR's space) and `GET /api/trackers/still?id=&ms=` (a tracker's position averaged while it lies still,
  or why not: not seen, lost tracking, moved more than 5 mm), both with the password as the API.
- **Lining up by hand** (the room's key `trk = { on, m: { a, b } | null, names, by, at }`, written by pages and headsets,
  never refused by a lock; `m` may also carry `k`, an area's id, with `ra` and `rb`, that area's floor points
  in room coordinates as the page wrote them, its crosses less `FLOOR_TIP`: the tracker lay on that area's crosses, and
  `frameOf` fits `a` and `b` to them as a headset's calibration on an area is fitted, "Areas" under "Shared rooms"; the
  dialog has an area picker while the room has areas, `#shTrkArea`, and its spots' buttons say the area's letters): `m`
  holds the two points of a tracker lying on spot A and on spot B in SteamVR's space, and
  the room's frame from them is exactly a headset's from its floor spots (`shared.js`'s `fromMarks` with the floor
  spots' `floorUnder`, and `basis`; `TRK_FLOOR`, the tracker's pose origin over the floor lying on its base, 0 until
  measured, in place of `FLOOR_TIP`): origin the floor under spot A, x level towards spot B, y up. `relay/test.mjs` runs
  `shared.js`'s own code against `relay/trackers.mjs`'s. Reference trackers left on the spots wait for a later round.
- **`@trk`**: to every member of a room whose `trk.on` holds and whose `m` gives a frame, sent by the relay itself
  (`by: ''`, no member's fx rate), at most 60 a second (once a second while the bridge is silent): `{ t: 'fx', k: '@trk',
  v: { at: <relay ms of the newest reading>, l: 'hand', t: [[id, x, y, z, qx, qy, qz, qw, vx, vy, vz, ok, kind], ...] },
  by: '' }` in room coordinates (mm, 4 decimals; `ok` 0 also once a reading is 0.5 s old; `kind` `t`, `h`, `l`, `r`; no
  base stations; a device silent 5 s left out). On but not lined up: `{ at, l: '', t: [] }` once a second. A member
  whose socket holds over 256 KB unsent is skipped. Only rooms on that relay (peer to peer and on a device: none).
- `FORMAT` networks-38 (the room's key `trk`; the studio's records' `trk` and `puppet`).
- Untested until tried on the owner's PC: the bridge with SteamVR and real trackers (pyopenvr's calls, the rate on
  Windows), `TRK_FLOOR`, the lag through the relay, how steady the lining up by hand is.

### The shell (v126, `shared.js`: "the PC's trackers")

- **The room's key `trk`** = `{ on, m: { a: [x, y, z], b: [x, y, z] } | null, names: { <serial>: <name, at most 24
  characters> }, by, at }`: `on`, this room uses the PC's trackers; `m`, the two points (a tracker's raw position in
  SteamVR's standing space) taken with a tracker lying on spot A and on spot B. Written by pages and headsets, never
  refused by either lock; a write keeps the fields it does not change (`setTrk`, also fields of a newer app's). The room's
  frame from `m` is the headsets' frame from floor spots: its origin the floor under spot A, x along the floor towards
  spot B, y up, z = x cross y (a point to the right of the way from A to B has z > 0). The relay works it out; the shell
  keeps the headsets' own as the reference, `HOST.room.fromSpots(a, b, tip)` (`fromMarks` for floor spots: tip `FLOOR_TIP`
  for a controller, `TRK_FLOOR` for a tracker, the tracker's pose origin over the floor lying on its base, 0 until
  measured) and `HOST.room.roomOf(frame, p)` (a point in the spots' own space in room coordinates through it).
- **`@trk`** (the relay's own message to every member of a room whose `trk.on` holds and whose `m` is set, 60 a second,
  `by` ''): `{ at: <the relay's ms of its newest reading>, l: 'hand', t: [[id, x, y, z, qx, qy, qz, qw, vx, vy, vz, ok,
  kind], ...] }` in room coordinates (`kind` `'t'` a tracker, `'h'` the Index, `'l'` and `'r'` its controllers); with
  `trk.on` but no `m`, `{ at, l: '', t: [] }` once a second. Peer-to-peer rooms and rooms on this device get none. The
  shell's own (`onFx`, as `@menu` is), never passed to a story and never taken from a member (only with `by` ''): each
  one's last 8 samples by `at` (`TRK`), drawn at the relay's time now less `TRK.delay` (40 ms, eased as others' moves'
  render time is) between the two samples round that moment (places in a line, turns by slerp), carried on by its velocity
  for at most 100 ms past the last; not heard of for 0.5 s, `ok` false and its last pose kept (one its row says is not
  seen well, held, not carried). A bad row (no id, more than 64 characters, numbers that are not, a place past 10 km) is
  dropped, a late or repeated sample ignored, at most 64 trackers; one not heard of for a minute is forgotten.
- **The API** (`HOST.collab`): `trackers()` (`[{ id, name, kind, p, q, ok, age }]` in room coordinates now), `tracker(id,
  out)` (one, `out` filled in; null never seen), `trk()` (the key read safely with the last `l`, whether the relay has
  trackers, its count, whether this room uses them now, `used`, its status in words), `setTrk({ on, m, names })` and
  `trkName(id, name)`; `body(memberId)` (below). For tests: `trkIn(v, by)` (a `@trk` message through the shell's own
  intake, as the relay sends it; with `by` as a member would, ignored), `trkTime(ms)` (the relay's time held for the
  trackers, and for the Index's history below; `null` live), `trkPing()` (the relay asked now), `trackersShown(on)`,
  `pucks()`, `mapTrackers()`.
- **Pages** (the Shared dialog's *The PC's trackers*, `index.html`'s `.sh-trk`, drawn by `trkRender`): shown while the
  room is on a relay whose `/api/ping` says `trackers: true` (asked as the dialog opens, then every 3 s while it is open
  and every 15 s otherwise). *Use the PC's trackers in this room: on/off* (`trk.on`) with its status (*Not used in this
  room*, *Not lined up yet*, *Lined up by hand (the spots 1.84 m apart): 3 trackers in the room.*, *the relay sees no
  trackers: is the bridge running...*); lining up by hand: the tracker lying on the spot picked from the relay's list,
  *Set spot A* (`GET /api/trackers/still?id=<serial>&ms=1000`: its mean place while still, or the relay's words why not),
  then *Set spot B*, which writes `trk.m` (refused in words: less than 50 cm apart, or more than 4 cm apart in height,
  `SPOTS_DH`, as the headsets' floor spots); the trackers (`GET /api/trackers` twice a second while the dialog is open):
  serial, kind, seen or not, battery, a name typed into `trk.names`, a row that lights for 1.5 s while its tracker moves
  (more than 1 cm since the last look), the base stations counted. The room map draws them as small dots with their names
  while the room uses them.
- **Headsets**: *Trackers: shown / hidden* on the menu's Debug tab (this headset's own, kept as `xrTrackers`, hidden by
  default; a line beside it says how they stand): each tracker (kind `'t'`) a small puck where it is in the room (in the
  room's group, as people are drawn; a 7 cm disc along the tracker's own y, a ring on top that dims while it is not seen,
  its name on a sign turned to you), depth-tested.
- **The Index in the room** (`trkAlign`, `trkHist`, `trkEstimate`): the PC's page in VR with the Index (a browser that
  is not a standalone headset's, `!IS_HEADSET`) lines its room up from its head as the trackers see it (`'h'`, in room
  coordinates) against its own head in its `local-floor` at the same moments (a history of its viewer pose by the
  relay's clock, read from the frame itself: `update` also runs from the story's frame, through `place`, before the
  shell's tick has this frame's head).
  - A level frame, the turn about the vertical from the heading of the two and the place (and the floor's height) from
    the two, over the last second of samples taken while the head is fairly still (at most 0.5 m/s and 0.6 rad/s as
    both see it: a pose WebXR predicts for the display and one the bridge read a moment before differ only while it
    moves), at least 10 of them across 0.3 s; followed past 1 cm or 0.5 degrees. A frame source of its own,
    `'trackers'`, after this headset's own marks and before the shared space; held while the trackers do not see it;
    while they see it and its first samples are still coming, lining up (never *Calibrate the room* meanwhile).
  - `lineUp()` says *Lined up by the PC's trackers* (not lined up: *the PC's trackers have lost it* after 3 s); the
    pages' list *lined up (the PC's trackers, not checked yet)*; the startup flow never opens for it, and the menu's
    question (in this room, or elsewhere?) is answered for it while the trackers see it (*In the room*). No spots and
    no shared space needed. One such page per room: a second PC's browser in VR would take the Index's head for its
    own.
- **A person's head and hands** (`HOST.collab.body(memberId)`, for the studio's puppet worn with a Quest's head and
  hands): `{ head: [x, y, z, qx, qy, qz, qw], hands: [left, right] (each such a pose or null), at }` in room coordinates
  for a member in a headset, smoothed from presence as their figure is drawn, or this headset's own poses now; null for a
  page, a camera or anyone not heard of for 2 s. Presence gained `g`, the grips (or the tracked hands' wrists) as poses,
  `[left, right]` with null where there is none (`gripStep`, each frame of a headset session); its `hands`, the rays
  drawn, were in the order of the story's controller indices (the session's input sources, in no fixed order of hands)
  and are now the left's first. Older devices ignore `g` (a newer device reads none from them: hands null).
- **An inner closure** (the modularity and code review, row 11, step 2; plan row MR). The trackers (part 11 from its
  banner "the PC's trackers" to its end) are one closure inside `shared.js`'s, as talk is: `const TRACKERS = (() => {
  ... return Object.freeze({ ... }); })();` and one alias line `const { GRIP, TRK, body, ... } = TRACKERS;` (`TRK`
  was taken: the closure's name is the unit's). Its 25 gives keep their names outside; the rest (`trkNow`, `trkStatus`,
  `TRK_FR`, the pucks' and the dialog's helpers) are its own. The alias names are consts from that line on: nothing
  above it calls one while `shared.js` loads (the calls from parts 04 to 09, `onFx`, `pump`, the menu, are all made
  later). `TRK` and `GRIP` are the same objects inside and out; the per-frame calls (`trkPump`, `gripStep`, `trkHere`,
  `drawTrackers`) are the same functions, with no wrapper between.
- Untested here: SteamVR, real trackers and the Index (what the bridge reads, `TRK_FLOOR`, how a tracker's own frame lies,
  so how the pucks sit), the Index's page in VR in Chrome or Edge through SteamVR's OpenXR (its frame from the trackers,
  whether its viewer pose and the bridge's head pose are the same point, lag through the relay), the pucks' look on a
  headset, a Quest's grips in presence on a real device. Only in headless Chromium with a pretend headset and the relay's
  answers stubbed (`--only trackers`).

The studio's side of the trackers (props on trackers, a Mixamo character worn with them, takes) is in the studio's notes ("The studio: props on trackers and a character worn with them").

## From CLAUDE.md

These notes were in `CLAUDE.md` (Notes for Claude Code); they are kept here word for word, beside the area they belong to.

- Shared rooms (`shared.js`, `relay/`, see "Shared rooms" above): keep the shared hooks in all sixteen stories, the
  same lines in each (the `collab` object, the ray and press lines, the grip line, the session through
  `HOST.xr.request(mode)` (its features from `HOST.xr.features(mode)`: AR asks for `'shared'` and depth sensing, VR
  for less), the Recenter lines (`xrRecenterAsk` and `recenter` in the returned object), the `HOST.collab.mine()`
  lines in `xrFreshStart` and `xrLandingClose`, and the walk-in lines: `xrRoomOnly` and `xrAway` (no Stories screen in
  a room; away from its station the story hidden, not pointable, paused) read in `xrBegin`, `xrPoint`, `xrUpdate`,
  `xrEnterScene`, `xrFreshStart`, `xrEnded`, `xrLandingClose` and the panel footer).
  - `state()` never holds the camera, hover or anything per device, and `apply(state())` gives the same `state()`
    back. After touching `shared.js`, the relay or a story's hooks or its `state()`, run `node relay/test.mjs` and
    `node tools/collab.mjs` as well as the smoke test (and raise the story's `COLLAB_V` when its `state()` changes
    shape, adding one first where it has none; `FORMAT` for the room's own keys and the studio's records). Others' moves are smoothed in `shared.js` ("Others' moves, smooth" above): a write of a move by hand
    carries `ts` and, while held, `h`, and every comparison of such a value leaves them out (or writes and echoes go
    back and forth); `setView(v, now)` keeps the same lines in every story; after touching it run `node
    tools/collab.mjs --smooth`, and report how smooth it feels on headsets as untested.
  - Shared spaces, calibration and sound zones only exist on headsets: report them as untested. Peer-to-peer rooms (no
    relay) are tested only between pages on one machine through the relay's `/peerjs`: tests never use PeerJS's public
    server (no internet), and links between real devices are untested until tried there.
