# The shell

<!-- toc (tools/docs/toc.mjs) -->
- 80: The font, the story list and the cards (8.6 KB)
- 161: Starting a story: listeners and the renderer (19.3 KB)
  - 244: What the shell reads of a story (the declared hook) (2.9 KB)
  - 274: Pages that are not stories: the contract (3.3 KB)
  - 307: The headset's eyes are the shell's (v228) (4.7 KB)
- 353: The shell's modules on demand (`HOST.mods`, v226) (10.3 KB)
- 450: The layer (tried and superseded, v275 to v277) (1.4 KB)
- 465: Stories put together when they open (the engine in the shell, v276) (49.3 KB)
  - 628: What a story states and what it hears (v277) (31.4 KB)
- 926: Controllers after standby (`HOST.inputsGuard`) (4.8 KB)
- 971: Loading, and taking over a headset session (3.4 KB)
- 1005: The start screen and the address (26.5 KB)
- 1238: Repeat and the slideshow (3.6 KB)
- 1276: Placement in the headset (8.1 KB)
- 1351: Settings (`HOST.settings`) (5.7 KB)
- 1406: Labels, cards, free moving and subtitles (3.9 KB)
- 1443: The frame rate and the refresh rate (4.6 KB)
- 1485: Automatic quality (11.1 KB)
- 1587: Sharp text: the modes (4.0 KB)
- 1627: Sharp text: the session, each frame, the menu and the panel (7.3 KB)
- 1692: Sharp text: when things go wrong, and what was tried (2.6 KB)
- 1718: Two more settings: real-world occlusion, and your menu shown to your circle (5.7 KB)
- 1773: Moving with the sticks (5.5 KB)
- 1823: Moving with the sticks: in a room, and the studio's two modes (4.9 KB)
- 1870: The sticks while carrying (v270) (6.8 KB)
- 1932: My body, and what labels, cards, free moving and subtitles do in each mode (6.4 KB)
- 2019: Focus mode (4.0 KB)
- 2056: The page's rows fitted (`tools/shell/index/19a-page-fits.js`) (2.4 KB)
- 2082: Phones and tablets (`HOST.handheld`) (7.1 KB)
- 2150: Panels per story (4.2 KB)
- 2196: Developer mode (`HOST.dev`) (9.3 KB)
- 2280: Two copies of three.js (TJ stage 1) (8.6 KB)
- 2361: Sound belongs to the shell (`HOST.audio`) (12.6 KB)
- 2488: Sound effects (`HOST.sfx`, `sfx.js`) (4.2 KB)
- 2537: The two sound switches and the narration switch (4.7 KB)
- 2592: What plays when, and the background (2.3 KB)
- 2625: The sound board (`tools/sfx.html`) (2.3 KB)
- 2658: Sounds inside the stories (phase 2) (4.5 KB)
- 2699: Real-world occlusion (`HOST.occlusion`, `occlusion.js`) (6.3 KB)
- 2758: Real-world occlusion: each frame, depth, room and a sleep (7.1 KB)
- 2822: Real-world occlusion: bias, what it hides, tests (6.1 KB)
- 2881: The developer notebook (`HOST.notes`, `extras/notebook/notes.js`) (24.9 KB)
  - 2946: Run logs (*Record a run*) (16.1 KB)
  - 3095: Reading notes in a headset (v148) (2.4 KB)
- 3121: The performance run (`HOST.perfRun`, `extras/perfrun/perfrun.js`, v228) (15.2 KB)
- 3257: The headset bench (`HOST.bench`, `extras/bench/bench.js`, v232) (41.3 KB)
  - 3560: Rooms on the bench (v293, R1: rooms on the bench headset, `tools/bench/SPEC.md` 32) (8.1 KB)
- 3635: Extras (`HOST.extras`, `extras/`, v373) (15.4 KB)
  - 3738: The chooser (`HOST.chooser`, `chooser.js`, v405) (4.4 KB)
- 3782: How modular things are (read from the code on 17 December 2026, not remeasured) (3.4 KB)
- 3803: VR goggles: a flight through the cell (`HOST.flight`, `flight.js`, v197) (9.6 KB)
- 3892: A story's copy (arrangements, `HOST.arrange`, v170) (7.0 KB)
- 3958: Takes: record and play (`HOST.takes`, `extras/takes/takes.js`, v304) (12.9 KB)
- 4076: Links out of the app (`HOST.link`, v297) (4.5 KB)
- 4121: A page of the headset's menu (`HOST.menuPage`, v339, V2: the network viewer used outside editing) (0.9 KB)
- 4131: The story's languages in the headset's menu (`langs`, plan row PL) (2.4 KB)
- 4157: Hot reload and live updates (`HOST.live`, `HOST.swap`, `tools/release.mjs`, the relay's `--watch`) (10.6 KB)
- 4274: Inside a story (all sixteen follow the same pattern) (8.4 KB)
- 4367: From CLAUDE.md (6.1 KB)
<!-- /toc -->

Read on demand; the rules every agent needs are in AGENTS.md. The last section, "From CLAUDE.md", holds old rule bullets that
repeat the above (the `sfxCue`, `sfxHold`, `sfxAct` and `sfxLive` line, the narration commands, `HOST.anchor.held` and `locked`). Why a rule is as it is, and when it changed:
`docs/history/shell.md`, under the same headings.

Where the shell's code lives (16 December 2026): `index.html` and `shared.js` are built, each its parts pasted byte for
byte by `node tools/paste.mjs`: `tools/shell/index/` (the head and style, the page, then the script cut where one
`HOST.<module>` ends and the next begins, each part named for what it holds: the host and renderer, sound, the headset
session (what a session asks for), the look and narration, the frame rate and quality, the sticks, sharp text, anchors, story loading, packages, modules and extras, the loading card,
starting and swapping stories, the menu and address, focus and phones, developer mode, live updates, the cards, a
story's copy, the start page, the boot and offline; 29 parts, 18 for `shared.js`; `tools/shell/index/README.md` and `tools/shell/shared/README.md` list them; the first also holds "From the old parts to the new", the old ten parts' and old part 05's lines) and
`tools/shell/shared/` (cut at its sections, each part named for them: the relay, the hub and peer to peer, stations,
the room tools, the headset menu in two, the room frame, the setup guide, camera mode and the preview camera, a phone's
AR and the dialog, talk and live sound; the units: `tools/shell/README.md`, `docs/agents/shared-rooms.md`, "The units of shared.js"). Edit the parts, never the built files; `node tools/paste.mjs --where
shared.js:<line>` names the part of a line a browser's stack trace gives.

## The font, the story list and the cards

- The font (v213): B612 is the app's own, `fonts/` (regular, bold, italic: the Latin subset Google Fonts served, copied
  unchanged; SIL OFL 1.1). `index.html` and `notes/index.html` declare it with `@font-face` (family `B612`, Google's
  `unicode-range` and `font-display: swap`, so text measures as before and other glyphs fall back as they did); the
  three files are in `sw.js` `SHELL` (network first, like every app file) and the relay's `APP_DIRS`. No page loads
  anything from Google, and `sw.js` has no rule for Google's font hosts any more. Canvas text (the story panels, the
  headset menu, the subtitles) names `B612` in its font string and waits for it with `document.fonts.load(...)`
  (`vfont`, `XR.fontOK`), unchanged.
- `HOST.list` comes from `stories/list.js` and the app's own story packages, in the index's order, each `story.json`'s `order` (`packages/order.json` until 4 December 2026; v185,
  `docs/agents/packages.md`; since v187 every story is a package and `STORY_LIST` is empty, so the boot waits for the
  index: 1.5 s, 4 s when the address names a key, then up to 30 s more while there is no card at all, and with none the
  studio (the first page in `STORY_EXTRA`; the design room until v217) opens behind the Stories screen. Since v219 (the
  owner, 26 November 2026: "the start page should load nothing in the background, just have the cards there") an address
  with no story (no key, `#stories`, `#experiments`, `#earlier`), no place kept (`HOST.live.restoring`), no room (`s`), no `t`,
  `explore` or `arr` starts nothing: the Stories screen over the page's plain background, the loading line gone, no
  renderer, no story file, narration or miniatures fetched by the page until a card is picked (`engine.js` neither: it
  comes with the first story opened; the service worker's install takes every story's `main.js` and miniatures in the
  background, v220: `docs/agents/packages.md`); `body.nostory` hides Stories and
  Explore now, and `HOST.closePicker` does nothing while no story has started (`HOST.curKey` empty). With `t`, `explore`
  or `arr` the first story starts as before, and in a room the room decides as before (the first story behind); `index.html` loads `stories/list.js?v=<its fingerprint>`, stamped by
  `tools/release.mjs`, so a browser's held copy never gives a new page an old list; always the same array, changed in
  place when the list is read again; `HOST.listRev` counts the changes), so a
  story's code may keep it. No count of stories is shown anywhere since v188 (the owner, 23 November
  2026: "remove the number of stories everywhere, just say network stories, no number needed"): the title, the brand and
  the Stories screens say *Network stories* (`HOST.menu.title()`); `HOST.count()` stays only for packages built before
  v188, whose headset title still uses it. The headset Stories screen lays its cards out in two rows from their number
  (`xrLandingCards`, built again when `HOST.listRev` moves on).
- Three sets of cards (two from v188, the third v404; `HOST.menu`; the owner: "add one card at the end called
  experiments that opens another cards arch menu with the hidden and experimental things that are not in the main
  menu"): the main set is `HOST.list` (the packages with `list: "stories"` in their `story.json`, the tutorial last)
  and then a card *Experiments*; that set is the packages of `HOST.packages.experiments()` (`list: "experiments"`)
  that do not say `earlier`: the film stories and the stories told again in 3D, *The living network* and *All the way in
  3* among them; then a
  card *Earlier experiments* and a card *Network stories* back. The third set, *Earlier experiments* (v404; the owner,
  24 December 2026: "can we clean up experiments a bit? like add a new card for old stories under experiments and move
  most of what we currently have in experiments into that", and "keep the living network and all the way in 3 in
  experiments too"): the Experiments packages whose `story.json` also says `"earlier": true`, then the link cards and
  developer mode's (below), then a card *Experiments* back. An empty set gets no card. Nothing but the cards knows the
  field: `HOST.packages.experiments()`, `HOST.stories()`, a shared room's lists, the performance run and the tools
  take an earlier experiment as any other, and a shell from before v404 shows it among the Experiments. The same on
  the page (`HOST.cards`, `#picker.exp` on both sets behind the main one, the title and lede follow) and in the
  headset (the card arch: `xrLandList()` is `HOST.menu.cards()`, its header `xrLandTitle()`, a menu card's button says
  *Open*). A menu card's key (`experiments`, `earlier`, `stories`) is no story: the page's click and `HOST.go` open
  its set (`HOST.menu.open`, which moves `HOST.listRev` so every arch is built again). The set on show is this
  device's, never in a room's state; `HOST.start` sets it to the started story's (`HOST.menu.follow`), so the Stories
  screen opens on the set the story is in; `#experiments` and `#earlier` open on theirs. `HOST.stories()` is every
  story of all three sets: what a shared room may run (Add, an All stories circle's pick, a station's clock); Arrange
  all, Repeat all and the default start see only `HOST.list`. `hidden` still means hidden (developer mode on the main
  set, and the address): no package uses it now.
- Link cards (v200; `LINKS` in `HOST.menu`): cards on the earlier set (v404; the Experiments set before), after its
  packages and before the card back, that open a page at an address rather than a story: *Studio* (`studio-card`:
  `#studio`) and *Tracker guide* (`tracker-guide`: `#studio&scenes=examples&scene=tracker-guide&visit`, the studio's
  example visiting). Each has a key of its own (never a story's), `menu: 'link'` (the arch's button says *Open*, as
  for a menu card: no story code changed), and is no story: `HOST.stories()`, Arrange all, a room's Add and the
  packages never see it; shown only while the shell knows its page (`HOST.meta`). `HOST.menu.link(key)` finds one;
  `HOST.menu.go(key)` (the page's click and `HOST.go`) gives the page its address just before it starts
  (`HOST.start(key, '<address>')`: a string `keepHash` is written by `HOST.hist` then, after the menu has followed the
  story, so the page reads its words: the studio's `HP0`), or starts the page on show again with it (`HOST.run`); the
  set stays the earlier one (`M.link`, `follow`). In a shared room it starts the page as any story there, without the
  address (the scene there is the room's). An older shell has no link cards. A story the list does not have (a shared
  room's station from a newer copy) gets a stand-in, `HOST.unknown(key)`.
- Developer mode's cards (v230, `TOOLS` in `HOST.menu`; the owner, 28 November 2026: "can you add these as a story
  card under experiments when dev mode is on?"): *Performance run* (`perfrun-card`) and *Hands-on test*
  (`handson-card`), on the earlier set (v404; the Experiments set before) after the link cards and before the card
  back, only while developer mode is on (`HOST.dev.set` moves `HOST.listRev` on, so the page's cards and every story's
  arch are made again as it is switched, no reload). Like the links they are `menu: 'link'` (the arch's button says
  *Open*; no story code changed) and no story: never in `HOST.stories()`, `HOST.list`, Arrange all, Repeat all, the
  slideshow, a room's Add or picks, the packages or the performance run's own plan. `HOST.menu.link(key)` finds them
  too; `HOST.menu.go(key)` loads `extras/perfrun/perfrun.js` and calls `HOST.perfRun.start({ part })` (`run` or
  `hands`), as `#perfrun` and `#handson` and the Debug tab's rows do: on a page the start card (*Enter VR*, *Enter
  AR*, *Run on this page*), in a headset session at once, in a shared room refused. Their length line (*About 75
  minutes, by itself*, *About 4 minutes, with you*) is the run's own estimate, `HOST.perfRun.minutes(part)`;
  `perfrun.js` is asked for as the cards first show, and the cards are made again when it has come (until then they
  say *Developer mode*). Each has a small picture drawn as an SVG of its own (`svg`: a gauge, and a controller with a
  tick), shown in the page card's picture slot (`i.pk.svg`); the arch's cards draw no picture for any card, so neither
  do these. They replace the Stories screen's foot button `#btnPerf` (gone in v230). An entry with `intro: true`
  (v173, the tutorial: an introduction, not one of the stories) is passed by in three places in `index.html`:
  `HOST.count()` counts only the entries without it, the default start (no `#key`) builds the first entry without it
  behind the Stories screen, and Repeat all skips it (from the tutorial itself it goes on to the first story).

## Starting a story: listeners and the renderer

- `HOST.start(key)` loads the story's file if needed (`packages/<key>/main.js?v=<fp>`, or `stories/<key>.js` for the
  studio (the design room's too until v217, parked); `HOST.load`: fetched as
  text, its fingerprint noted in `HOST.fp`, run as a script; a file that
  registers no story is refused), calls the old story's `dispose()`, removes
  every listener the old story added, then runs the new story's factory
  (`HOST.run`). Stories never navigate the page, so a VR/AR session survives a
  change of story. `HOST.swap(key)` does the same for the story on show,
  keeping its place (see "Hot reload and live updates").
- Listener bookkeeping: `index.html` wraps `EventTarget.prototype` and
  `THREE.EventDispatcher.prototype.addEventListener` and records listeners
  added while a story is current. Listeners three.js adds for itself must not
  be recorded (XRSession listeners, `webglcontext*`, `dispose`, anything added
  while `HOST.quiet` is set, which is how `HOST.makeRenderer` creates the shared
  renderer). If VR controller clicks or the XR frame loop stop working after a
  story change, look here first.
- Stories must create the renderer with `HOST.makeRenderer(...)`, never
  `new THREE.WebGLRenderer`.
- **A story that fails to start** (v396, the second modularity review's row 2, plan row MR2; `startFailed`, `factoryRun`
  and `lateCheck` in `tools/shell/index/14-starting-and-swapping-stories.js`). Until v395 a factory that threw left
  `HOST.busy` set and `HOST.cur` null, so every later start returned at `if (this.busy)` and the page (or a headset) sat on
  the loading card until a reload. Now `HOST.run` calls the factory inside a try, with `setTimeout` and `setInterval`
  wrapped for that call only (the window's own put back as it returns) so the timers the story's own code set are known:
  every factory sets one, the engine's `setTimeout(init, 40)`, before its last lines (measured on all 35 stories and the
  studio, 20 December 2026; an animation frame is not noted: three.js keeps the renderer's). Only the story's own: the
  wrapper reads its caller from the stack (the second line) and notes a timer only when that is in the story's file
  (`packages/<key>/main.js`, or `stories/<key>.js`: the sourceURL `HOST.load` gives the program, which Chromium names
  in an error's `filename` and its stack on every load path); a timer the shell sets in a call the factory makes
  (`HOST.go`'s deferred switch, a module's load) is the shell's and stays (with no stack to read, a timer is noted). A
  factory that kept the wrapped function (`const later = setTimeout`) calls the window's own through it afterwards,
  noting nothing. A throw, or a factory that returns no object (*its factory made no story (it returned undefined)*), is
  a failed start: those timers are cleared, `HOST.cur` stays null, `teardown(true)` runs again (the listeners it added,
  `HOST_REC`, recorded since `HOST.curKey` was set; its page parts; in a headset the loading scene), its factory and load
  are let go (asked for again, it is fetched and run again), `busy` is cleared, and a story with the same key queued
  meanwhile is dropped while another one a shared room asked for follows (`HOST.next`). The reason, *The <title> story
  could not start: <the error's first line>.*, goes on the page's bar (`HOST.live.note`), into `meta.failed` (the
  package's entry in `HOST.packages` too, carried over when the index is read again, until it starts; the test's state),
  into the room's log as `story failed to start` (`{ key, e }`, through `HOST.shellLink.log`) and to the console with the
  error and its stack (`console.error`). Then no story is on show: on a page the start page with its Stories screen open
  (`HOST.bare.leave(key)`); in a headset session the shell's own Stories screen (`HOST.home.enterBare(session, why)`, the
  reason on the cards' header, the page's picker opened too, as `toBare` does), or where the home cannot be used
  (`HOST.bare.useHome()` false) the session ends and the start page says why (`HOST.bare.failed`). `HOST.run` returns
  false, so `HOST.start` leaves the Stories screen open, `HOST.swap` and `HOST.rerun` resolve false (`rerun` while
  another load is in flight runs the story and clears `busy`, as since v247, failed or not). Promises the factory
  started (a fetch) still settle: nothing can call them back. A file that does not run or registers nothing
  (`HOST.load`) was caught before.
- **A story that fails while it is built** (v396's fix round). Its load steps and `xrAdopt()` run from the engine's own
  timer, after `HOST.run` has returned and `busy` is clear. The story that runs is watched while it is built (`LW`: its
  object, entry and file; `storyLoading()`: it is `HOST.cur` and `HOST.loading.whole()` is false, whole being its last
  step reported through `HOST.progress`, done = total, or for a story that reports no steps its frame loop given;
  `HOST.loading.stepped` counts the steps reported). Two ways end it, only for the story on show while it is built and
  never while another start is under way (that one takes its place; the check comes again after it): an error nothing
  caught (the window's `error` event, a listener the shell adds once with `HOST.quiet`) whose `filename` is the story's
  file or whose stack names it (a step that called three.js with something wrong), after which no step is reported for
  1.5 s (`LATE_MS`: a load that goes on, a listener of the story's that threw meanwhile, is left alone; errors of anything
  else, PeerJS, the relay, the extras, the shell, never end a story); and the engine's own catch of a scene step
  (`loadStep`'s scene steps: `buildScene`, a set's build, `sceneJoin`), which logs the error, shows `#nogl` (*needs
  WebGL*) and stops: a `MutationObserver` on `#nogl`'s style sees it, and where a renderer was made (`HOST.renderer`:
  WebGL works) it is the story's scene that threw, so the line comes down and the story ends at once, *its scene could
  not be built* (without a renderer, WebGL truly off, the line stays as before). Either ends as `startFailed(..., late)`:
  `HOST.cur` is the story, disposed by `teardown(true)` (its timers and its load stopped), the controllers and the place
  from before it kept (its `inputs()` and `xrPose()` not read), `late: 1` on the room's log line, *The <key> story failed
  while it was built* on the console, then the same Stories screen or home with the reason. In a headset a throw in
  `xrAdopt` leaves the story's frame loop running for those 1.5 s, then the home takes the session. Smoke block *story
  fails to start*.
- **A story's hook that throws is said once** (v396, the same row). About 45 catches around a story's hooks in
  `tools/shell/index/` and `tools/shell/shared/` (`collab.state`, `apply`, `view`, `setView`, `scene`, `effect`,
  `panel`, `place`, `hover`; `panels`, `langs`, `caption`, `xrPose`, `inputs`, `lobby`, `busy`, `openStories`; `info`'s
  reads) keep their fallback and call `HOST.storyFault(hook, e)` (group `shell`): a console warning with the error, *The
  <key> story's <hook> threw (said once while it runs)*, and a `story hook failed` line in the room's log (`{ key, hook,
  e }`), once for each story and hook, at most 64 (`HOST_FAULTS`, cleared as `HOST.run` makes a story). Nothing is said
  with no story on show (`HOST.cur` null: not a story's) nor while the story is still built (`storyLoading()`, above: a
  hook read before its parts exist, the catches' old *not ready* case); a hook that still throws once the story is built
  says so then. A caller calls only a hook the story has (`typeof ... === 'function'`, `info` and its members too), so a
  page whose object has no `info`, no `peek` or no hooks says nothing and keeps each read's fallback. shared.js calls it
  as `if (HOST.storyFault) HOST.storyFault(...)` (a cached `shared.js` of another release may meet an `index.html` without
  it); the menu's unit takes no new name for it (`HOST` is no closure name). Catches that already said something stay as
  they were (`dispose`'s and `putPlace`'s `apply` console warnings, the takes' `arrange.model`); the trackers' hit report
  reads through `nz` with `HOST.cur` possibly null and says nothing. The smoke block opens the airports story, exring, the
  studio and hello on a page and in a pretend headset and finds nothing said (also with the silence while built taken out,
  20 December 2026); every story and the studio were scanned the same way by hand that day.

### What the shell reads of a story (the declared hook)

The modularity review's row 7 (17 December 2026). A story's returned object declares what the shell reads of it: `info`,
small functions read when called, and `openStories(inStory)`, the one write (`tools/engine/SPEC.md`, `storyReturn`).

- `info`: `v` (1), `chapters()` (`CH`), `end()` (`T_END`), `chapterEnds()` (each chapter's end on the narration's
  clock), `camera()` (`GL.camera`), `building()` (sets still building between frames or waiting for the card),
  `inXR()`, `stories()` and `inStory()` (the headset's Stories screen: `XR.on`, `XR.stories`, `XR.inStory`).
  `openStories(inStory)` opens the Stories screen where the shell hosts it (`xrHomeOK()`, else the story's panel) and
  says whether it is open.
- The readers: automatic quality (`aqWatch`: `chapters()` once a story, `building()` once a frame), the loading card's
  fade (`camera()`), `HOST.place` (`inXR() && stories()`, `inStory()`), `HOST.putPlace` (`openStories`), focus mode
  (`chapters()`, `end()`), live updates (`stories()`, `chapterEnds()`, `camera()` for the ask's panel) and the Stories
  screen's `storyBusy` in `home.js` (`building()`). Each read keeps its try and catch, which says a throw once (`HOST.storyFault`, above; `home.js`'s own read is not among them).
- The seam: in `HOST.run`, right after the line that makes the story (the only one that sets `HOST.cur` to a story),
  `legacyInfo(cur)` gives a story object without `info` the same members, read through its `peek` with the strings the
  shell ran before, `v: 0`. Its `building()` peeks `GL` and `PRIME` until each gives an object and keeps it (a peek that threw,
  or a `GL` not made yet, is read again; a story without `PRIME` is kept as one without), so an older story costs no peek
  a frame. Both paths count a set building only when `GL.jobPend === true`, as `buildTurn` sets it. It serves the twelve stories with their own returned object
  (`INFO_TODO` in `tools/packages/check.mjs`: crowds, dive, drawlab, exposome, flock, pass, ppicell, proteins, robots,
  spatial, tutorial, zoom), which the owner moves in one batch once the system is stable, and no page: the studio declares
  its own (`v: 1`, by hand in `tools/studio/engine/e10_app.js`, the same reads; row 13, step 2). Once `INFO_TODO` is empty
  the seam, its call and this comment go together, and the studio's block folds into the engine's part. The seam is the
  only `.peek(` left in `tools/shell/index/`.
- `peek` stays for the tests, the bench, the performance run, the developer notebook, the takes and the console.
- Checks: `tools/packages/check.mjs` refuses a story the engine puts together without `info` and `openStories`, or that
  declares not `CH`, `T_END`, `narrT`, `GL` and `XR` (`PRIME` and `xrHomeOK` are read with `typeof`); a story of
  `INFO_TODO` that has them is said stale (the list only shrinks). `tools/spec/contract.mjs` asks the four stories it
  opens for both; the smoke `engine` block reads them on both paths.

### Pages that are not stories: the contract

The modularity review's row 13 (18 December 2026). A page that is not a story (`STORY_EXTRA` in `stories/list.js`: the
studio, the only one) has two halves to its contract, since the shell needs some of its facts while another story shows
(the Add list, a circle's title, the room's lock, the presenter's list).

- The declaration, data only: the entry's `room`, `{ lock, hide, pick, many, scenes, title, present }`. `lock`: `'own'`
  (the room's Lock story does not hold at its circles; `roomLockAt`) or `'room'`. `hide`: a headset at one of its
  circles hides the other circles (`hidingOthers`). `pick`: a card at an All stories circle (`pickable`, its clock fresh
  there: `startClock`). `many`: several circles may stand, the one the menu's button and an All stories circle use the
  plain one (`pageOne`), those made for a scene marked `sc` (`stEntry`, `stVal`, `sessOf`, `pageRow`'s *Another*).
  `scenes`: Add lists the relay's scenes after it (`addable`, `scenesFetch`, `addScene`, `sceneOf`); one page at most,
  so it is a flag, not a mechanism. `title`: a scene circle's title before its scene's name (`stTitle`, Add). `present`:
  its line in the presenter's list ('' none; `soffList`). Left out: `'room'`, `false` or `''`. The studio:
  `{ lock: 'own', hide: true, pick: true, many: true, scenes: true, title: 'Studio: ', present: 'Studio, Tracker guide' }`.
- The reading: `HOST.page(key)` (in `tools/shell/index/14-starting-and-swapping-stories.js`, beside `HOST.meta`) gives
  the entry's `room`, checked once and frozen with the defaults filled, or null for a story; a Map, built again only
  when `HOST.live` brings a new list (`hidingOthers` asks every frame). An entry without `room` (an older `list.js`)
  reads as the defaults: a version mix shows no studio circle rather than throwing. `HOST.pages()`: the page keys in
  `STORY_EXTRA` order. Both in the group shell; stories never read them, and nothing a story carries changes.
- The runtime hooks the shell reads of a page as of any story: `busy()` (a share waits for an upload or a recording:
  `pageBusy` in `shared.js`), `lobby`, `sticks`, `out`; and `info` and `openStories` (above; the studio's its own,
  `v: 1`, since step 2). What holds the first four is `node tools/spec/contract.mjs`'s factory check against the
  studio's whole return shape in `tools/spec/host.json` (a member lost or changed in type fails); `info`'s `v` by its `INFO_V`.
- What stays by key (`tools/shell/test-pages.mjs`'s shrink-only list, per part): the facade member
  `HOST.collab.studio` (`tools/collab.mjs` calls it), the menu's button words (`PAGE_ROW`, keyed by page until a second
  page needs a button), the link cards' data, the relay's layout mark `studio: 1`, words a person reads. The room's
  records did not change: `st.<id> = { story: 'studio', sc: true, ... }` and the seed `st.<id>.x = { scene }`.
- The check, `node tools/shell/test-pages.mjs` (one of the cheap checks, `pages`): each `room`'s fields and types;
  no `STUDIO` and no comparison with `'studio'` in `tools/shell/index/` or `tools/shell/shared/` (comments aside) and
  the lines that still say studio counted per part; `HOST.page` in a sandbox (the same frozen object twice, the
  defaults, null for a story, a new list read again); and if the studio ever states a `COLLAB_V`, its seed must carry it.

### The headset's eyes are the shell's (v228)

- What happened: v212 to v225 the exposome's cloud called `camera.getWorldDirection` in a draw hook. three.js r128's
  `WebXRManager` poses its `ArrayCamera` and one eye camera per view each frame from their `matrix` alone (position and
  quaternion never set, `matrixAutoUpdate` on), and a draw hook is handed one of them, so the call recomposed that eye
  from nothing: both eyes at the space's origin for all drawn after it (`docs/history.md`).
- The lock (`index.html`, `HOST.makeRenderer`): `renderer.xr.getCamera` is wrapped once; the first time it hands out
  its `ArrayCamera` and eye cameras (and whenever the number of views changes, a phone's one or a headset's two), it
  gives each of those three objects its own `updateMatrix`, `updateMatrixWorld` and `updateWorldMatrix` that do
  nothing. Every Object3D call that recomposes (`getWorldDirection`, `getWorldPosition`, `getWorldQuaternion`,
  `getWorldScale`, `lookAt`, `updateMatrix*`) then reads the pose three.js wrote instead of moving it. Why this and not
  `matrixAutoUpdate = false` alone: `updateWorldMatrix` copies `matrix` into `matrixWorld` whatever that flag says, and
  an eye's `matrixWorld` is the camera's parent's times its `matrix`, so the flag would not hold. three.js never calls
  those methods on these cameras itself: `getCamera` writes their `matrixWorld` and `matrixWorldInverse` directly, and
  the render reads only those. The cameras live as long as the renderer, so the lock holds for every session, VR or
  AR, and every story adopted into it (`xrAdopt`); after the first frame it costs one compare a frame. `HOST.xrEyes`
  (a `Set`) holds the locked cameras, for the smoke test (`eye lock`).
- What it does not stop: code that writes `matrixWorld` or `matrixWorldInverse` of an eye directly, or `position`,
  `quaternion`, `matrix` (unused by the render; three.js sets `matrix` again each frame). The story's own camera
  during a session is harmless to write: each render three.js copies the headset's pose into it before drawing; only
  its parent would move the eyes (no story parents its camera; `GL.rig` holds the scene, not the camera), and its
  `near`/`far` become the session's depth range (as they should).
- Settled after each frame (`makeRenderer`'s `setAnimationLoop`, `settle`): after every frame of a session the
  renderer draws into the headset again (`renderer.xr.enabled` back on, render target back to `null`), with one
  console warning a story (v229: once per story key, not once a renderer) and every frame mended counted in
  `HOST.xrSettled` (the performance run's `totals.settled`). It mends the next frame, not the one just drawn. Stories that draw into a texture of their own (the engine's `e2_scene.js`, the
  studio's pictures) put both back themselves; this catches one that forgot, which would freeze the headset's picture.
- The static rule: `tools/packages/check.mjs` fails a package whose draw hook (`onBeforeRender`, `onAfterRender`: an
  arrow, a function, a function of the file named there, and one call deep a function of the file handed the camera)
  calls a recomposing or moving method on its camera argument (`tools/packages/SPEC.md`). It reads only the code, so a
  camera passed further or under another name is missed; the lock holds whatever it misses.
- What remains a story's power in a headset (stories are plain scripts in the page; nothing here is a sandbox), each
  needed by stories today and so not taken away: the session itself (`xrStart`, `session.end()`; proposal: the shell
  starts and ends sessions, the stories ask), `renderer.xr` settings (`setFramebufferScaleFactor` and
  `setReferenceSpaceType` only warn while presenting and apply to the next session, which the shell sets again first),
  the frame loop (`setAnimationLoop(null)` stops drawing; proposal: refuse `null` while presenting unless the shell
  tears down), pixel ratio and size (three.js refuses `setSize` while presenting), renderer state such as tone mapping,
  clear colour and clipping (each story's own), `GL.rig` past the anchor (a rule, `HOST.anchor.held()`; proposal: the
  shell compares the rig with the anchor's pose each frame while held and puts it back), and `HOST.inputs` (the shell's
  array; proposal: hand stories a frozen copy).

- The shell's own Stories screen (v268): its loop renders with `renderer.render(H.scene, H.cam)`, so the lock above holds
  with no code of its own; `home.js` never calls `getWorld*` or `updateWorldMatrix` on any camera and reads the eye pose
  from the frame's viewer pose. Only `home.js` sets `fn.shell = true` on a frame loop: `tools/packages/check.mjs` refuses a package's
  served `.js` (its `main.js`, built from `src/`) that sets `.shell = true` on anything.

## The shell's modules on demand (`HOST.mods`, v226)

- `occlusion.js` and `notes.js` are no longer `<script>` tags in `index.html` (nor `ships.js`, a module until v373: the
  spaceships are an extra now, "Extras" below; nor, since the developer tools as folders, plan row MR, row 10, step 3,
  is `notes.js` a module of the table: the notebook is a developer tool in `extras/notebook/`, loaded by the same name). `HOST.mods.load(name)` (`index.html`'s module "modules, extras and
  miniatures") fetches the file once and resolves to the module (or `null`).
  `HOST.mods.xr()` asks for occlusion and the extras together (and, where two extras or more claim the right stick's double
  click, for the chooser, `chooser.js`: "The chooser" below); `HOST.mods.loaded()` names the ones that came (tests), then
  each developer tool the extras' slot gave as `<global>@<its folder's fingerprint>` (`bench@82f19f40120955f6`: the bench's
  report sends this list as `mods`, and `bench.mjs status` shows the bench's in its `bench` column).
- Of this release only (v226's review): `tools/release.mjs` stamps each file's fingerprint into `index.html`'s
  `MODS_FP` (as `stories/list.js?v=`; `--check` says when it is stale, and the stamp is not part of the shell's id: the
  files are). `HOST.mods` fetches `<file>?v=<fp>`, hashes the text with `HOST.fingerprint` and runs it as inline script
  (`//# sourceURL=`) only when it matches: `sw.js` serves these files network first and a new worker takes over at once,
  so a page asking late (a headset entering VR an hour on) would otherwise run the next release's file against its own
  shell. A file of another release is refused for the page's life (a console warning; `HOST.live` offers the reload). A
  failed fetch, or a file that ran and made no `HOST.<name>`, is tried again 30 s on at the earliest, so a room's
  presences do not fetch it at every message. After editing one of the files, run `node tools/release.mjs`, or
  the page refuses it.
- One loader (17 December 2026, the modularity and code review, plan row MR, row 10, its first step): the goggles'
  flight (`flight`, `flight.js`), the mannequin's solver (`ik`, `ik.js`), people's bodies (`bodies`, `bodies.js`) and the
  output page's library (`out`, `output.js`) had loaders of their own (a `<script src>` each, unchecked) and are
  entries of the table now, fingerprinted and refused when of another release as the others are. `HOST.flightLoad()`
  stays as a one-line alias of `HOST.mods.load('flight')`, so the built studio needs no rebuild; `shared.js` asks
  `HOST.mods.load('bodies')` (which loads `ik` first: its `after`) and `HOST.mods.load('out')`. `ik.js` makes no
  `HOST` member but the global `makeIK` (its `makes`), which is what `load('ik')` waits for and resolves to.
  Their retry is the loader's: a failed fetch is asked for again 30 s on at the earliest (`AGAIN`), where their own
  loaders asked again at the next call. Each module sets `HOST.quiet` itself around its shell listeners: `load()` does
  not wrap the file in `HOST.quietly`.
- One root: every module is fetched from the app's root, `HOST.appRoot()`, not from the page's folder. The relay serves
  the app under `s/<n>/` too (a room's fresh shared space), where the root is `../../`; `HOST.appGen` is that `<n>` (0 at
  the app's own address). It is the one test of it: `shared.js`'s `SG` and `appRoot` read it, so `version.json`,
  `peerjs.min.js`, the relay's address, the modules, the extras (since the developer tools as folders, row 10's second
  step) and live updates' checks all come from one address. (The packages are still fetched relative to the page, which
  the relay serves under `s/<n>/` too.)
- The table of modules is `MODULES` in `tools/app-files.mjs` (17 December 2026, the modularity and code review, plan row
  MR, row 1): key, file, the link it is handed (`link`), developer-only, what it needs beside it (`needs`), what it
  needs first (`after`) and the global it makes in place of `HOST.<key>` (`makes`). `tools/release.mjs` stamps the
  page's `FILES`, `HOW` (each module's `after`, `makes` and `link`) and `MODS_FP` from it, with a comment above saying so;
  `linked()` hands each module the `HOST.<link>` its `HOW` names, and `--check` is red when that line is missing. A new
  module: its file's entry in `FILES` there (cached), its line in `MODULES`, `node tools/release.mjs`, and the call
  site; `releases.md`, "The app's files".
- A name not in the table (the developer tools as folders, plan row MR, row 10, its second step): `HOST.mods.load(name)`
  asks the extras' slot, `HOST.extras.tool(name)`, which loads the developer tool whose `global` is that name ("Extras"
  below), or resolves to `null`. So `HOST.mods.load('<name>')` and `HOST.<name>` stay the one seam, and no call site
  changes when a module's file becomes an extra's folder. The takes (`takes`) and the performance run (`perfRun`) left
  the table for `extras/takes/` and `extras/perfrun/` so (its fourth step), and the bench (`bench`) for `extras/bench/`
  (its sixth, the last), byte for byte; a page on an older shell still asks for `takes.js`, `perfrun.js` or `bench.js` at
  the root, which the server no longer has, until it reloads: a console warning, the tool `null`, tried again 30 s on
  (developer devices only; a bench headset's older page reloads at idle on the new shell first, or takes the old file
  from its worker's cache). `HOST.mods.load(name, true)` for such a tool is the slot's `tool(name, true)`: the index read
  anew, a 404 of the tool's files forgotten and the 30 s passed by (the bench's start, "The headset bench" below).
- When each comes:
  - occlusion and the extras (`HOST.extras.xr()`): when a headset session is asked for (`HOST.xr.request`) and when `HOST.session` is
    set; before that, in idle time after the boot, on a device where `isSessionSupported('immersive-vr')` is true (a
    headset), so a press in its first session never waits for a file. A phone's AR fetches them as its session is asked
    for. A link with `#occl=` or `#occlsmooth=` fetches occlusion to store the setting.
  - an extra also on a page that hears it first (a presence with its part, or an effect on `x.<key>`), and on a control's
    press before it has come ("Extras" below: the slot's loading, its one console line and its notice).
    The menu's signature holds the extras here (`HOST.extras.sig()`) and `!!HOST.notes`, so an open menu redraws as one comes.
  - the notebook when developer mode is on: at the boot (stored or `#dev=on`) and in `HOST.dev.set(true)`, and on every
    device in a room whose Record every device is switched on (`HOST.mods.load('notes')`, which asks the extras' slot:
    `extras/notebook/`). A note left in the outbox while developer mode is off waits until it is on again.
  - the takes (`takes.js`, v304; a developer tool in `extras/takes/` since row 10's fourth step, asked for by the same
    `HOST.mods.load('takes')`): from `HOST.arrange`'s tick where a copy plays, or in a headset session in developer mode
    on a story with `arrange`; linked with `HOST.shellLink`; the bench's probe loads it itself ("Takes: record and play").
  - the engine (`engine.js`, v276) and the globe's land (`globe-land.js`, 7 December 2026) as a story put together when it
    opens asks for them (`HOST.loadLate`, "Stories put together when they open"): the land only for a story whose text
    names it, fetched beside `engine.js`; the film stories' layer (`film-layer.js`, 25 December 2026) likewise.
- Until a module has come `HOST.occlusion` or `HOST.notes` is unset: every call site asks for it first
  (`HOST.notes && ...`), as before. Three things are bound late so a module that comes after the story's frame loop is
  given still works: the loading wrap (`HOST.loading.wrap`) asks for `HOST.occlusion.wrap` each frame and wraps the story's
  frame with it once it is there, and calls `HOST.notes.frame` the same way; the studio tells the shell its scene's
  occlusion only once `HOST.occlusion` is there (`settingsStep`, `tools/studio/engine/e6d_shapes.js`), and asks again
  each step until then. A module already present (a test's stand-in) is kept, never fetched over.
- `HOST.quietly(fn)` runs `fn` with `HOST.quiet` set and restores the previous value afterwards, even on a throw; use it rather than setting `HOST.quiet` by hand, so the listeners the shell adds inside it are not removed by a story change.
- Each file runs inside `HOST.quietly(...)` (its listeners are the shell's: a story change never takes them), and is
  linked in as it comes: the extras through `HOST.extras.link` (each its own link with `send`), the notebook with
  `HOST.notesLink` (both made at the end of `shared.js`; the slot hands the notebook its link once, as it comes or in
  `HOST.extras.link`: `shared.js` no longer links it itself).
- Depth sensing is unchanged: `HOST.xr.request` asks for it in every AR session whether occlusion has come or not, and
  occlusion starts on its first AR frame (a few frames late at worst), so it never pauses depth sensing.
- The files stay in `sw.js` `SHELL` and the relay's `APP_FILES` (both stamped from `tools/app-files.mjs`), so an
  installed copy has them offline (the extras: the packages' cache, taken at install; a developer tool, the notebook
  among them, only once fetched online: a device that never fetched it has none offline, an accepted risk, since the
  developer devices and the bench headsets are online).
- Not on demand: the arrangement editor (`HOST.arrange`, "A story's copy"). Its editor (about 35 KB of its 55 KB) shares
  its state and some fifteen helpers with the copy's runtime, which every device at a station needs as a story loads
  (`HOST.arrange.current`, called at once by every built story).
- The headset's canvases (v226): a story panel's or a Stories card's canvas (`makePanel` in `tools/engine/e6_panels.js`,
  every story's since December 2026, and the studio's `e9_panels.js`) and each of `shared.js`'s sheets (the menu, the
  notices, the subtitles, the welcome ...: `sheet()`) get their 2D context, and so their memory, at their first draw
  (`P.ctx` is a getter). The meshes and textures are made as before; a page that never enters a headset draws none
  (airports on a desktop: 27 canvases, 51 MB, before; one empty canvas after).
- The spaceships follow the stage (v268): their `storyScene()` returns `HOST.stage()` (in a try), so a ship can be
  flown on the shell's own Stories screen with no story loaded (`extras/ships/`).

## The layer (tried and superseded, v275 to v277)

The owner, 4 December 2026: "can we make this independent like a layer that we offer stories and that they can use
without copying that into themselves". v275 tried it for the example story's headset code alone: the shell offered the
e5 parts as `layer.js` (`HOST.layer`), the story carried its pasted twin beside a layered body and a switch picked one,
and the crossings between story and layer were written down as a border (34 items handed in, a few handed back, each
marked core or open). What was learned: on a page both arms gave the same values (865 in the smoke, 915 in `xrsame`,
0 differ), and on the Quest one A/B job gave the same frame time (8.35 to 8.39 ms, 45% GPU-busy; script about 0.05 ms
more a frame, not proven; `docs/headset-runs-2026-12-03.md`, part 12). So a story can take shared code from the shell
at no cost a frame. It was superseded by the engine in the shell (next section, v276): putting the whole program
together from the shell's parts needs no border, no second body and no layered copy of the part texts, and reaches every
part (panels too), not only e5. In v277 `layer.js`, `tools/layer/`, `HOST.layerFor`, its smoke block and bench probe and
the example story's second body were taken out again (the example story's `main.js` is byte for byte v274's again);
`tools/engine/xrsame.mjs` keeps its harmless `--b-hash` switch.

## Stories put together when they open (the engine in the shell, v276)

The owner, 4 December 2026: "in the end what i want is that a story can easily run inside the shell and if i for example
make text rendering better on panels every story gets this without any changes on the stories side", "no second copy",
"lets do airports as a pilot". So the shell keeps the shared engine parts and the kit, and puts a story together each
time it opens. Airports was the pilot (v276; the owner tried it worn on 4 December 2026: "airport pilot looks good").
The first batch after it brought thirteen stories into this form (airports, hello, cellstress, crowds, proteins, spatial,
micro, mutation, ovary, qubits, soil, topo, zoom); the second (slice 0 of the independence plan) twelve more: cdk5, dive,
endo, exposome, flock, landing, nmd, pass, pet, ppicell, robots and tutorial; slice S1 the last, lbi. So every built
story is in it (`story.json` `"engine": 1`, `"needs": 282`). lbi's build pasted the kit under a head comment of its own
(`// Shared helpers for the 3D sets: makeKit(THREE) returns K.`, without *(the tour's kit)*); a comment line is nothing a
person sees or feels, so it became the shared one (decided by the main conversation): lbi's program put together is its
old `main.js` (1cc8fcc2) but for that line and two blank lines, one before `// ==== STORY ==` and one before `// ====
EXPLORE ==` (its `e2_scene.js` and `e3_story.js` now end with a newline). `tools/engine/pack.mjs`'s drift check had not
seen it: it looked for `'kit.js'` in quotes, and lbi read `'../engine/kit.js'`; since S1 it takes every build whose code
names a path ending `kit.js`, the studio's too (and the design room's, until its sources were deleted on 7 December
2026).

- The form of `main.js`: the story's own code with its `//#use name name ...` lines left in, a line `//#from <area>`
  before each engine file's text (the parts file, `tools/engine/<area>.js`, those `//#use` lines name), and no parts and
  no kit pasted (airports: 623 KB of the 791 KB program; hello 50 of 238 KB). Written by the story's build, whose end
  every build shares: `build({ src, sets })` of `tools/engine/story.mjs` (below).
- One function puts it together: `assemble(text, parts, kit)` in `tools/engine/late.mjs`. Each `//#from` line is taken out
  (its newline too), each `//#use` line replaced by its parts joined by newlines, exactly as `parts.mjs` `expand()` does
  (the parts pasted are not read again), then the first line `//@@KIT@@` (part `K` brings it) by the kit as the builds
  paste it. Node uses it from the module (the build's `--check`, `tools/packages/check.mjs`, `tools/engine/all.mjs`); the
  shell uses the same text, which `tools/engine/pack.mjs` copies into `engine.js` with `Function.prototype.toString`.
- `engine.js` (a shell file at the root, 913 KB, 302 KB gzipped at v352 (about 255 KB when it began, before the stories' parts and
  the globe's land were counted in and out), packed by `node tools/engine/pack.mjs`, `--check`; never edited by
  hand): `HOST.engine = { api: 1, parts: { <area>: { <name>: <text> } }, kit, assemble }`, every part of every
  `tools/engine/e*.js` (all variants) and the kit. Nothing runs at load but setting `HOST.engine`: no listener, no
  timer. Loaded on demand through `HOST.mods` (`engine`, its fingerprint in `MODS_FP`); named once, in
  `tools/app-files.mjs` (`FILES` and `MODULES`), from which `node tools/release.mjs` stamps `sw.js` `SHELL`, the page's
  table and the relay's lists, and which the shell's id, the overlay, `tools/live.mjs` and the smoke's release-step copy
  read; `tools/engine/all.mjs` packs it. So a change to a part or the kit is a shell release (bump `VERSION`),
  and reaches airports at its next opening with no change to any file of the story.
  Floors (since v308): a part is new at the release that brought it, `PART_FLOOR` in `tools/engine/story.mjs`, and a story that
  takes it needs that release in its `story.json` `needs` (the build refuses a lower one, `tools/release.mjs --check` one above
  the shell); the newest floors at v352 are 351 (the cell as a standard) and the protein parts of plan row S2, 352, which no story
  takes yet. An older shell holds such a story back (`HOST.live.behind()`, above), so a part's release is also the story's.
- `globe-land.js` (7 December 2026, beside `engine.js`, packed with it by `tools/engine/pack.mjs`, `--check`; never edited
  by hand): the parts `engine.js` keeps apart (`pack.mjs`'s `AWAY`). The first is the globe's land (`GLOBE_LAND`, 134 KB,
  63 KB gzip, that only airports, pass and the exposome draw): `HOST.globeLand = { parts: { e2_scene: { GLOBE_LAND } } }`
  and nothing else. A module of `HOST.mods` as `engine` is (`globeLand`, its fingerprint in `MODS_FP`); `HOST.mods.away(text)`
  names the modules whose parts a story's text names on a `//#use` line (`index.html`'s `AWAY`, the same lists as
  `pack.mjs`'s, and its test of a line, `esc` and `named`, the same two lines word for word: `pack.mjs` checks both),
  and `HOST.mods.join()` adds the parts of those that came to `HOST.engine.parts`. The
  programs put together are unchanged byte for byte; `engine.js` went from 750,667 to 616,728 bytes (gzip 270 to 204 KB),
  so every story's opening loads and parses less (`tools/engine/SPEC.md`, "The land, a file of its own"). Named once, in
  `tools/app-files.mjs`, as `engine.js` is.
- `film-layer.js` (25 December 2026, release 407; packed, never edited by hand): the second such file, `HOST.filmLayer`,
  the module `filmLayer`: the paced load, the model reader, the lens, the light and the materials that the six film stories share,
  and the way of the view with its ruler (26 December 2026: the flu and soil stories) (209 KB, 74 KB gzip; `ovary3d`
  takes the lens and the light). Everything said of `globe-land.js` here holds for it: fetched beside `engine.js` for a story
  whose text names one of its parts, joined, refused, asked for again (`tools/engine/SPEC.md`, "The film layer").
- The loader (`index.html`): `HOST.load` takes `HOST.loadLate` for a package whose index entry has `engine` (the scan
  copies it from `story.json`; the shell takes a whole number of 1 or more, any other value is refused as a story too
  new). It fetches `main.js` as text at the usual address (`main.js?v=<fp>`, which the service worker answers; fresh:
  past every cache), returns false on a fresh load of the text already running, loads `engine.js` (and, at the same
  time, the files of parts it keeps apart that the text names: `globe-land.js`, `film-layer.js`, then joined to its
  parts), puts the program together and runs it as a script element whose `src` is a Blob URL (`HOST.loadSrc`'s path, async;
  `//# sourceURL=<the story's address>` appended; the URL revoked after; the compile is on the main thread all the same: "Aside" below). `HOST.fp[key]`
  is the fingerprint of the story's own text, so a live update and the relay's `--watch` compare as before. `start`,
  `swap`, `rerun` and the live swap all go through `HOST.load`. A story without `engine` loads as before and never
  fetches `engine.js`.
- No idle load. v283 fetched `engine.js` once while the start page was idle (`HOST.engineIdle`), to make the first
  story open sooner; v284 took it out again. Measured on the Quest (5 December 2026) with the engine already loaded,
  a story's first opening after a page load took as long as in v282 (about 0.1 s longer than the whole file for the
  topology and microanatomy stories, within the scatter for the rest; later openings unchanged), so the fetch gained a
  few hundredths of a second at most, and it stretched the owner's rule that the start page loads nothing in the
  background. `engine.js` comes with the first story opened; the smoke block `engine` holds the start page to
  fetching none. Where the 0.1 s goes is not found (a guess: the browser compiles the program afresh on each page load).
  The bench could not have shown it either way: its page comes back from every reload on the tutorial, inside a headset
  session with `engine.js` already loaded (probe: engine true, session true, `curKey` 'tutorial'), so *open tutorial* is
  *already open* in 19 of 20 opening jobs, and a first opening is the first opening of a story after the tutorial, never
  the first story of a page (5 December 2026). Corrected on 14 December 2026 (headset runs part 74): the bench's reload
  keeps the place (`HOST.live.reload('bench')`), so the page comes back on the story it showed, not always on the
  tutorial; a true first opening of a story needs `open tutorial` before `reload` (`docs/agents/bench.md`).
- The refusal: no `engine.js` (offline before it was cached, another release's file, which `HOST.mods` refuses), or
  one whose `api` is below the story's `engine`, is *The <title> story needs a newer version of the app*, as for any
  story too new; the page stays usable. An older shell (before 276) never tries: `needs` refuses the card.
- Never a new text with old parts (the v276 review): a part may change under a story's own text, so a story with `engine`
  is held while the site serves a newer shell than the page runs (`HOST.live.behind()`: version.json's shell id is not
  the page's, or the relay's `--watch` reported a shell file and the reload waits): `HOST.live` neither swaps it nor
  marks it stale (as a story whose `needs` is above the shell, it asks for a reload), and `HOST.loadLate` refuses a text
  other than the one already run here with the sentence above. With the relay's `--watch`, a story's event that comes
  before the shell file's may still swap it in for the moment until the page reloads (development only).
- An `engine.js` that did not come (offline, a 404) is *Could not load the <key> story* and is asked for again at once at
  the next opening (`HOST.mods.load(name, now)`, `HOST.mods.failed(name)`); only a refused file (another release's) or
  a low `api` is the sentence above. A `globe-land.js` a globe story needs likewise (7 December 2026); fetched beside
  `engine.js`, it gives a flaky network a second file to fail (from the service worker's cache once it is installed),
  and a globe story's first opening on the Quest is not measured yet (`tools/engine/SPEC.md`, "The land, a file of its own").
- What the bench and the notebook call the program: a story's `fp` stays its package's, which `engine.js` is not in; each
  bench report and each note also carries the shell's id (`shell`), and a part changes only with a shell release, so
  both together name the program. A part change cannot be overlaid (`bench.mjs overlay` carries a package's files): it
  goes by a push.
- Aside (`HOST.loadAside`, 23 December 2026; measured on a Quest 3, not yet in a release then). Chromium compiles a script off the main thread
  only when it comes from an http address: dive3's program of 590 KB from a Blob held the page up for 26 to 37 ms, two or
  three frames of the loading card. A story whose `story.json` says `"aside": true` (dive3 so far) has its program put into
  the packages' cache (`networks-packages`) at `packages/<key>/aside.js?v=<fp>&n=<time>-<random>`, runs from that address, which the service
  worker answers from the cache as any packages address with its version (`sw.js` unchanged), and that copy alone is taken out
  again: the cache is every tab's, so no two loads share an address, and one a page closed in the middle left there goes
  once it is an hour old. `check.mjs` refuses a file `aside.js` in such a package. No worker in charge, no room, a copy the worker does not find: the Blob, as before; a program that ran
  and threw is not run again. Offline it works alike. Any story can take the field; nothing else in it changes. The smoke block `engine` holds all of it.
- Main-thread work at an opening: the text (`r.text()`), `assemble`, the Blob (in pieces, no joined copy); the
  fingerprint only for a fresh load (else the index's, which hashes the same text). A Blob URL script gets no compiled
  code cache, so the program compiles cold at each page's first opening (off the frame). Measured in headless Chromium
  by the review: about 12 to 17 ms in a few pieces before the fingerprint was dropped. On the Quest (airports only,
  `docs/headset-runs-2026-12-03.md`, part 13): openings of 420 to 740 ms load against 521 ms on v275, the same frame
  time. The two batches' openings are not measured on a headset yet, the biggest least of all (zoom's program is 2.3 MB,
  ppicell's 2.1 MB, cdk5's 1.9 MB, the exposome's 1.6 MB, topo's 1.5 MB); if one costs a frame, assemble in a worker or keep the program in Cache Storage at a
  stable address.
- The build's shared end, `tools/engine/story.mjs` (the first batch): a story's build reads its own sets and calls
  `build({ src: here, sets })` as its last line; it writes `main.js`, `--check` and `--full <file>` (`-`: the standard
  output) in the form `story.json` asks for. Without `engine` it writes the whole program as every build did before;
  with `engine` the own text, and `--check` also proves the program put together (by `late.mjs` on the sources' parts
  and by `engine.js` as it is) is the whole program byte for byte, and that `needs` is 276 or more. Every story's build
  ends with it, lbi's since slice S1 (zoom's and dive's harness bundles still their own; pass's build still writes `src/gen/` for its
  harness on a plain build; dive's `--out <file>` writes the whole program there, as `--full`), the template's too, so a
  story takes the form by two lines of its `story.json`.
  `tools/engine/all.mjs` finds a build that uses it.
- What `needs` must say: the shell release (`HOST.shell.n`, index.html's `shell: { n }`) whose `engine.js` the story's
  text was built against. A page with an older shell would put the new text together with older parts: a program
  nobody built or proved (a part the text names may be missing, a part it dropped may still be pasted and called), and
  `HOST.live.behind()` guards only a page whose site already serves a newer shell. So raise `needs` when a build changes
  the story's text after `engine.js` changed; when `engine.js` changes and the story's text does not, `needs` stays (the
  newer parts reaching an unchanged story is the point). `engine.js` last changed in v282 (the keep-clear parts back,
  fitted to where the scene was placed, which changed every story's `//#use` lines back), so every story in the form says
  282; airports said 277 until the first batch, which was wrong since v280, and 280 until v282.
- Why micro, mutation, ovary, qubits, soil and topo needed four newlines (and, in the second batch, endo and pet four, nmd
  three, cdk5 two, flock, robots and pass one; the others none): four of each one's engine files (`e2_scene`,
  `e3_story`, `e4_explore`, `e6_panels`) ended in a `//#use` line with no newline after it, so in the whole program the
  last part ran straight into the next file's first line; no `//#from` line can stand between them, and the build
  refuses such a file (`engine/<area>.js does not end with a newline`). Decided by the main conversation: the files
  now end with a newline. Each program differs from v281's by exactly four newlines, each just before a line that begins
  with `//`: three blank lines more before a `// ====` heading, and the `// ----` comment that followed `e6_panels`'s
  last `}` on the same line now on a line of its own. No token changes and no line break between tokens (the comment
  already ran to the end of its line); line numbers after them are up to four more. Taken out every newline, each
  program is v281's text. The second batch alike: each program is its v282 `main.js` with exactly those newlines more
  (cdk5: `e2_scene`, `e4_explore`; endo and pet: `e2_scene`, `e3_story`, `e4_explore`, `e6_panels`; nmd: `e2_scene`,
  `e3_story`, `e6_panels`; flock, robots, pass: `e3_story`), each before a line that begins with `//`.
- The proof that nothing can differ: the program put together is byte for byte the `main.js` the build wrote before
  (airports: 809,355 bytes, sha256 `356ce958...`; the first batch: hello `1f03ec71...`, cellstress `ca599569...`, crowds
  `3ff99dff...`, proteins `5b66d417...`, spatial `a98aa0f0...`, each its committed v281 `main.js`; zoom `f7964416...`,
  2,355,896 bytes, its v281 `main.js`; micro `fa112ab1...`, mutation `9042fff6...`, ovary `08c0c844...`, qubits
  `341bcb78...`, soil `1f52aa63...`, topo `5b30deef...`, each its v281 `main.js` and four newlines; the second batch
  against each v282 `main.js` (2de4129c): dive `e8d0f09a...`, exposome `7e6f3336...`, landing `f7fae489...`, ppicell
  `a4853dc2...`, tutorial `129541cb...` byte for byte; with the newlines above and nothing else, cdk5 `184770ff...`,
  endo `2d0ee29a...`, flock `0a66309d...`, nmd `30102af7...`, pass `992f38f0...`, pet `b25df2bc...`, robots
  `fb61f907...`; slice S1, lbi `c64200ed...` against its 1cc8fcc2 `main.js`: the kit's comment line and two blank lines). Each story's
  `node packages/<key>/src/build.mjs --check` proves it each time, with `late.mjs` on the sources' parts and with
  `engine.js` as it is; `xrsame.mjs <dev clone> . --keys airports`: 945 values, 0 differ.
- Checks: the smoke block `engine` (testing.md: airports opened, and every other story in the form put together by the
  page's `engine.js` as its build's whole program; since 7 December 2026 the globe's land: fetched once by airports and
  never by the start page or the tutorial, `HOST.mods.away` the same as Node's `awayFor` for every story, and a 404 of it
  a failed load asked for again; the story without `engine` it opens first is the first the index
  lists with none, or the start page when none is left: the start page since slice S1, when lbi took the form); the builds' `--check` and `pack.mjs --check` (both in
  `tools/engine/all.mjs --check` and `tools/release.mjs --check`); `tools/packages/check.mjs` reads the program put
  together.
- Left for later: the stories that replace a shared part, their parts to the owner
  as multiple choice, grouped by kind (`docs/independence-plan.md`, slices S1 to S6); the relay's `--watch --build` does
  not pack `engine.js` when a part changes (run `node tools/engine/pack.mjs`, or `all.mjs`).

### What a story states and what it hears (v277)

The owner, 4 December 2026: "a story can easily run inside the shell and if i for example make text rendering better on
panels every story gets this without any changes on the stories side". So a story does not replace a shared part to
change a detail: it states a number or a flag, or reacts to an event, and the shared parts do the rest. Chosen by the
owner for airports, proteins and spatial (the three alike), who since v277 replace no part of the headset code:

- `XR_NEAREST` (a number, the distance of the scene's middle in the view's units, `orbit.cur[2]`): the shared `xrMinD`
  gives it, so the thumbstick (`xrSticks`) and the footer's Zoom (`xrZoom`) stop there, and `xrPlace` places explore
  mode's view no nearer (a view shared from a page may be closer). Unstated: `xrMinD`'s own rule (the scene's closest
  view, at most 0.9) and the placing down to 0.05, as before. Not the keep-clear part's `XR_NEAR` (0.35 m from where the
  head was when the scene was placed; endo, nmd, exposome), whence the longer name.
- `XR_FARTHEST` (a number, the same units): the thumbstick and the footer's Zoom stop there. Unstated: 40.
- `XR_DRAG_LAT` (a flag): the scene is a globe; `dragGlobe` turns east-west over max(0.3, cos(latitude)), so the surface
  stays under the ray near the poles. Unstated: the ray's angle.
- `xrOn(name, fn)` (the part `xrOn`): `fn` is called at each `'enter'` (a headset session begins: the shared
  `xrOnEnter`, after `xrEnterScene`'s own lines) and `'end'` (it is over: the shared `xrOnEnd` and `xrOnEnd~2`, after
  their own lines), in the order given. The listeners live on the story's `XR` (`XR.ons`, set at the first `xrOn`), so a
  story change takes them with it. More names may follow; a name nobody fires is never called. The three use it for
  the highlights' tubes (1.4 in a headset, 1 on the page) and, airports and spatial, the Paths tab's ends taken from
  the page as a session begins. Since slice S1 seven more hear `'enter'` with the statements their own `xrOnEnter` had,
  in the same order: endo (`XR.room` from `X.gap`), lbi (the route's ends from `X.pathEnds`), nmd (`XR.room` from
  `X.room`), pass (the sea's `lifeOff`, `lifeTo`, `lifeAt` back to none), pet (`XR.room` from `X.life`), robots (`XRR`
  read afresh) and the tutorial (its floor found afresh, `XRF`); robots (the model living room, `XRR` cleared, the player
  put back) and the tutorial (`XRF.y` null) hear `'end'`, with the plain `xrOnEnd` (not `xrOnEnd~2`, whose `XR.cap = 0`
  would be new for them). No story declares its own `xrOnEnter` or `xrOnEnd` any more. Since slice S2 (v283) a third
  name, `'reset'` (the reference space was reset: the shared `xrOnReset(ev)`, after `XR.needRecenter = true`, with the
  event), heard by robots; no story declares its own `xrOnReset` any more.

All four are read with `typeof` (a story that states none runs exactly as before: `xrsame.mjs` against v276, 0 values
differ in the 22 stories it can open; `landing` is hidden and was not driven, and nmd's first run had 3 hover-point
values of run-to-run noise, 0 on a rerun). A story that declares its own `xrOnEnter` or `xrOnEnd` replaces the shared
one and hears nothing through `xrOn` (none does since slice S1). `XR_MAX_D` and `XR_MIN_PLACE`
(v264 to v276) are gone. The one change the three saw: the footer's Zoom steps the distance from the middle (times 1.3
or 1 / 1.3), as the thumbstick does, where their own `xrZoom` stepped the height above the surface; the limits are the
same. Checks: the smoke block `stated` (testing.md). A change to a shared part (`tools/engine/`) reaches airports with no byte of its `main.js`
changed (`pack.mjs` writes `engine.js`), but `engine.js` is a shell file: bump `VERSION` and run `release.mjs`, or the
page refuses an `engine.js` whose fingerprint is not stamped in `MODS_FP`.

The typeof rule (slice S1 of the independence plan, binding on every later slice): a shared part reads a name a story may
state only with `typeof <name>` on the same line and its default inline (`typeof XR_NEAREST === 'number' ? XR_NEAREST :
...`; a stated function `typeof f === 'function' ? f(...) : ...`). Why: `assemble()` pastes only the parts a story's text
names, and an older story's text meets a newer `engine.js`, so a default kept as a part of its own would be missing
there; and a `const` read without `typeof` before it is set throws. A stated function is a `function` declaration
(hoisted); a stated value a top-level `const` no part reads at top level. `tools/engine/hooks.mjs` holds the lists:
`HOOKS` (the names a story fills in by design: e5 `xrPlaceLife`, `xrCap`, `xrLifeHome`, `xrLabelH`, `pickRay`,
`xrSceneHit`, `xrGrabScene`, `xrCarryScene`, `xrSticks`, `xrTip`, `xrPosed`, `xrPointed`, `xrMinD`, `xrStars`; e6
`drawScenesPane`, `drawExplorePane`, `drawFootX`, `numRow`, `xrHint`), `STATED` (`XR_NEAREST`, `XR_FARTHEST`,
`XR_DRAG_LAT`), `TODO` (the replacements still to share, a baseline that only shrinks), `OWN` (those that stay a story's
own, with a reason) and `VARIANT_NEEDS`. `node tools/engine/hooks.mjs [keys] [--check]` prints each story's replaced
names as hook, todo, own or NEW; `--check` (in `tools/engine/all.mjs --check`) fails on a TODO or OWN pair no longer
replaced and on a part's line that reads a stated name without `typeof`; NEW only warns; `tools/packages/check.mjs` prints a
package's list as a note. `node tools/engine/progdiff.mjs <base dir> <key ...>` shows what a move does to a story's whole
program, comments and spacing aside (testing.md, "Other tools"); `xrsame.mjs` and `panelsame.mjs` prove what it does
when it runs (base against base 0 differ, `--b-texts` plays a base's texts on the new shell).

Slice S1's moves (no shell file changed, `needs` 282): besides `'enter'` and `'end'` above, the three life-size stories
that placed themselves by replacing `xrPlace` (flock, robots, tutorial) fill the hook `xrPlaceLife` with the same body
and a last `return true;`, and take the shared `xrPlace`, whose first statement is `if (xrPlaceLife(v)) return;` (its
callers pass a view and perhaps `dt`, which these bodies never read; robots' `xrPosed` calls it with none; no caller
reads what it returns); the rest of the shared `xrPlace` never runs for them. cdk5's `_xX`/`_xY`, lbi's `KROWS` and
mutation's `stats` (`stats~2`) were the shared parts' code under comments of their own and are taken by `//#use`. The
proof, against the commit before the moves: `progdiff.mjs` shows only those lines (endo, lbi, nmd, pass, pet 4 each;
robots 29, tutorial 27, flock 20, the shared `xrPlace` text most of it; cdk5 and mutation 0); `xrsame.mjs --exact` over
all 25 openable stories and `panelsame.mjs` over the same, 0 values differ; the ten stories' smoke blocks and
`check.mjs --load` pass. hooks.mjs: 0 NEW, the TODO baseline unchanged at 48.

Slice S2 (v283, a shell release: `engine.js` changed; the seven stories whose text changed say `needs` 283):
picking, the nearest view, the stars and the reset. New stated names, each read with `typeof`:
- `XR_PICK_SET` (a set key: where `xrTip` hangs the tip, `xrBallHit` places a pick, and `xrTip~3` and `xrSceneHit~2`
  look a pick up; the tip's id keeps `X.scene`; unstated `X.scene`): cdk5 `'net'`, lbi `'int'`, nmd `'tower'`.
- `XR_MIN_SET` (a set key: whose views `xrMinD` takes the closest of; unstated `X.scene`'s): cdk5 `'net'` (its
  `X.scene` names a layout). A name of its own, not `XR_PICK_SET`: lbi's and nmd's nearest view reads `X.scene`'s set
  (nmd's `motor` scene 0.256, where the tower's views would give 0.9).
- `XR_MIN_SKIP` (a view name `xrMinD` leaves out; unstated none): cdk5 `'inside'` (standing inside the map).
- `xrMinNear()` (a function: the story's own nearest distance now, 0 for none; `xrMinD` gives it first, then
  `XR_NEAREST`, then the closest view): endo (5 cm life size in `syn`), nmd (5 cm life size), pet (5 cm life size in
  `scan`).
New variants: `xrTip~3` and `xrSceneHit~2`, for stories that pick by index (lbi, nmd): the same 100 ms rule and kept tip
as their own; they need the story's `pickRay(o, d)` returning an index (-1 for none), `xrPickAt(i)` (where pick i is in
its set's frame) and `xrTipText(i)` (the tip's lines, or null), listed in hooks.mjs `VARIANT_NEEDS` (`--check` fails a
story that takes one and does not declare them). `xrStars~3` (the tutorial's: in VR faint stars, none in AR or on the
page) and `xrStars~4` (robots': none at all, an empty function), each the story's own text word for word. The heard
moment `'reset'`: the shared `xrOnReset(ev)` (the reference space's reset listener, added by `xrStart` and `xrAdopt`)
sets `XR.needRecenter` and then calls each `xrOn('reset', fn)` with the event; robots hears it (`XRR.reset` and the
event's transform kept in `XRR.move`, so its room carries the gang along), the same statements in the same order as its
own `xrOnReset` had; every other story hears nothing, and its reset does what it did. Proof, against the commit before
the slice: `progdiff.mjs` (cdk5 17, endo 17, nmd 23, pet 17, lbi 21, robots 7, tutorial 2 lines; another story that takes
the changed shared parts, micro, 16 lines: only those parts), `xrsame.mjs --exact` (extended first: the tip across its 100 ms rule, `xrMinD` for every
scene life size off and on, Zoom from every view, `xrStars` from dirty stars, the reset from a dirty state) and its
`--b-texts`, and `panelsame.mjs`: 0 values differ over the 25 stories it can open. hooks.mjs: TODO 48 → 35.

Slice S3 (v284, a shell release; the seven stories whose text changed say `needs` 284): what a controller's trigger
does on a scene. The shared `xrPressScene`, `xrDrag` and `xrReleaseScene` call four functions a story may state, each
read with `typeof` on its line, each testing its own kind:
- `xrPressOwn(c, h)`: asked first by `xrPressScene`; true means the story took the press, and no globe drag starts.
  dive (the ladder of scales) and pass (the sea: the shark held, or one sent) say true for their own kind only; flock
  (a falcon sent to the sky), robots (crumbs spilled on the floor) and the tutorial (a signal from a node) say true to
  every press, as their own `xrPressScene` never turned a globe.
- `xrDragOwn(c)`: every frame while a press that is not a globe's is held (a panel's too), from `xrDrag`: dive's ladder
  moves the target, pass's shark follows the ray.
- `xrReleaseOwn(c, p)`: asked first by `xrReleaseScene`; true when the press was the story's own (dive, pass).
- `xrClick(c, p)`: a globe press let go unmoved, in place of the pick's click: lbi's protein and nmd's gene, by index. A
  dragged press still clicks nothing.
Unstated, the three parts do statement for statement what they did. These stay named functions, not `xrOn` listeners:
each moment needs one answer, and the drag runs every frame. flock, robots and the tutorial keep `xrReleaseScene~2`
(empty) and their own `xrPoint` (slice S4). Proof: `progdiff.mjs`, and `xrsame.mjs --exact` with its press table
extended first (testing.md) and `--b-texts`, and `panelsame.mjs`: 0 values differ over the 25 stories it can open.
hooks.mjs: TODO 35 → 24.

Slice S4 (v285, a shell release; flock, robots and the tutorial say `needs` 285): every story points with the shared
`xrPoint`. In its scene branch it reads two fields of what the story's `xrSceneHit(c)` returns: `hit.dist`, the ray's
length where it is not the distance to `hit.point` (flock's sky at 6 m; the tutorial's floor, measured in its set's
frame), and `hit.hk`, a tick key the ray ticks on as it comes onto it, used where no panel button gives one (the
tutorial's node, `'n'` and its id). A hit without them is drawn and ticked as before. The dot goes through a stated
`xrDot(c, hit)` (read with `typeof`, after its place is set): true when the story drew it its own way (robots' dot lies
flat on the floor), else the shared turn and size. The three live rooms fill `xrSceneHit` (the sky; the floor while the
world shows; the guide's nodes, target or floor) and state `xrSticks()` false (their sticks never spun anything). A
story that states none of this runs the same statements as before, plus two property reads and one `typeof`, and
nothing new is allocated a frame. Proof: `progdiff.mjs`, `xrsame.mjs --exact` with its point table (testing.md) and
`--b-texts`, and `panelsame.mjs`: 0 values differ over the 25 stories it can open. hooks.mjs: TODO 24 → 20.

Slice S5 (v286, a shell release; the nine stories whose text changed say `needs` 286): every story draws its headset
panels with the shared `xrHint`, `sigFoot`, `drawFootX`, `drawMain`, `drawExplorePane` and `drawStoryPane`, and states
what is its own. Each name is read with `typeof` on its line; unstated, the part does what it did:
- `XR_CARRY` (a string): what the grip carries in the hint under the story (`xrHint`; unstated 'the scene'): airports
  'the globe', proteins and spatial 'the cell'.
- `sigFootS()` and `sigFootX()`: the story's terms in the footer's signature, straight after its `'s'` and in place of
  `X.turn` after its `'x'` (`sigFoot`), placed so that each signature is the string it was and the footer redraws
  exactly when it did: airports, proteins and spatial their view's settings, cdk5 its turn and inside, pass its language
  (and its scene), the tutorial its practice. `sigFoot` runs whenever `panelTick` looks at the footer (every 60 ms at
  most); the others below only when a panel is drawn again or a button is pressed.
- `xrWhole()`: the footer's Whole scene button (`drawFootX`; unstated: the scene's default view): cdk5 steps out of the
  map first and flies to its map's view, lbi clears its side view first.
- `xrTitle()`: the name at the top of the main panel (`drawMain`; unstated `XR_TITLE`): pass, in its language.
- `drawMainFoot(ctx, P, story)`: drawn under the story's pane or explore mode's, not over the Stories cards (`drawMain`;
  unstated: under the story a line and the hint, in explore nothing): dive its Around you and In a ball buttons beside
  the hint, pass its hint and its language switch.
- `XR_TABS` (an object of optional fields): `px` the tabs' font size (24), `inset` the underline's inset (10), `gap` from
  the tabs to the pane (88), `foot` the room under the pane (34), `name(n)` a tab's label (its name in `TABS`)
  (`drawExplorePane`): lbi its larger tabs, pass its labels in two languages and room for its language switch. A tab is
  still picked with the story's own `pickTab` and drawn by its own `drawTabPane` (lbi's `pickTab` closes the keyboard).
- `storyElDrawn(P, el, b)` and `drawStoryEnd(ctx, P, x, y, W)`: told after each element of the story pane with its band
  of rows, and drawn under the last one (`drawStoryPane`): robots notes the line with its live numbers (`liveBlock`) and
  offers its room setup where there is space.
pass's scratch vector `_xs` (a name the shared `_xsm` also declares) is `_xfs` in its own text. Proof: `progdiff.mjs`;
`panelsame.mjs` extended first (the hint's states, the footer at each change, each tab pressed and pointed at, the
redraws a moment, a quiet stretch and a press cause; testing.md) and `xrsame.mjs --exact`, each also with `--b-texts`:
0 values differ over the 25 stories they can open; a deliberate change on each side of each branch is reported.
hooks.mjs: TODO 20 → 3 (cdk5's and the exposome's placing, slice S6).

Slice S6 (v287, a shell release; cdk5 and the exposome say `needs` 287), the last: placing. The shared `xrPlace` (every
frame in a headset) reads three more names, each with `typeof` on its line; unstated, it runs as before plus two
`typeof` tests and an `if` on `false`, nothing made a frame:
- `xrSize(d)`: the scene's scale for the view's distance `d`, before `XR.size` multiplies it (unstated `XR.baseR` x
  clamp((3.6 / d)^0.85, 0.12, 10)): cdk5 its map's law, `XR_UNIT` (0.5 m a unit) in the story, in explore times
  clamp((d0 / d)^0.6, 0.3, 6), d0 its default view's distance.
- `xrHitR(d)`: the ray's ball round the target, in scene units (unstated 1.15 d / 3.6): cdk5 the map's reach, `xrBound()`.
- `xrStand(dt)`: run last; brings the weight of standing inside, `XR.inW` (0 to 1), up to date and gives the inside view
  to stand in, or false. The new part `xrStandIn(vi)` (a story stating `xrStand` takes it by `//#use`) then blends the
  pose xrPlace set to standing inside: upright, the inside view's side in front, its camera point at your eyes (the
  rig's origin), the turn slerped, the place lerped, the scale blended in logarithm to `XR_IN` (a number, metres a unit;
  unstated 1.25) times `XR.size`, the ray's ball to 3 units, and while the weight is over 0.5 `XR.target` moved to the
  inside camera point (the ray's ball round your head). It reads `vi`, never writes it, and makes nothing. cdk5's
  `xrStand()` gives `XR.inV` while `XR.inW` > 0.001: its frame keeps both (by story time in chapter 0 with `standW`, eased
  with Stand inside in explore, `XR.inV` its live `orbit.cur`), on a page too, as `collabView` reads the weight. The
  exposome's `xrStand(dt)` is its old weight lines word for word (by story time with `standB` in its chapters cloud and
  end, eased at 2.5 a second with From inside, the snap to 0) and gives `view('cloud', 'inside')`, the story's yaw added
  to that fresh copy. The view is handed in, not kept on `XR.inV`, so the exposome's state stays what it was. Neither
  weight nor view is ever in `collab.state()`.
`xrPlace` sets `XR.target` and `XR.globeBase` before `xrCap`, and `XR.R`, the scale, the turn and the position before
`xrStand` and `xrStandIn` (its comment says so: a stated function relies on it). Two things a person sees changed, both
asked by the owner (5 December 2026) and made in the stories' own text first (step K): cdk5's map 1.2 m in front like
every scene (10 cm nearer) and its size limit gone (cdk5 takes the default `xrCap`); the exposome takes the frame's dt
(the shared `frame` passes it at both calls, as `frame~2` did) for its own clock. Proof of the move against step K:
`progdiff.mjs` (cdk5 40 lines, the exposome 42, every other story that takes `xrPlace` the 6 guarded lines),
`xrsame.mjs --exact` with its placing block (testing.md) and `--b-texts` (step K's texts and v286's), and `panelsame.mjs`:
0 values differ over the 25 stories they can open; a deliberate change on each side of each new branch is reported.
hooks.mjs: TODO 3 → 0, OWN empty: no story keeps its own copy of a shared headset or panel part.

**One panel update for the stories, the Stories screen and the studio (networks-v291, slice T3, 6 December 2026).** `panelTick`
in `tools/engine/e6_panels.js` is the one copy; it holds `panelHover` (with `HOV`, `HOVCV`) and the parts `panelFade`,
`panelSend` and `panelPatch` sit beside it. The stories, `home.js` and the studio all take it. A tick runs these paths in
order and stops at the first that paints: the Stories screen's band light (`P.hb`), a pane path (`P.head`, `P.hd`,
`P.paneY`, `P.paneEnd`, `P.dfr`: only the pane under an unchanged head), the bars and colour pickers (the studio's own
`barsTick`, `pickersTick`, read with `typeof`), a hover change (`panelHover`), the foot's clock band (`P.tick`), a fade
(`panelFade`) and, last, a whole paint when the look's signature changed. Each taker states its ways as constants, read
with `typeof` on one line. The studio states `PANEL_SIG_FIRST` (signature on every tick, the 60 ms limit after it),
`HOVER_PATCH` and `HOVER_OWN` (its small-canvas patches, with its own limit on how much of the card may be lit) and
`FADE_WHOLE` (fades painted whole), all as 1. The stories and home state none of them: the 60 ms limit comes before the
signature (v236), fades are clipped with 26-row margins, and the hover patches are off. The switch is read on every tick as
`HOST.bench.ab('engine.hover', HOVER_PATCH or 0)`, so one bench job can compare the two ways (that job, 6 December 2026:
the patches were worse in the stories on the Quest, so their default stays 0; `docs/agents/stories.md`, "Pointing at one
button"). With it on, a story does a
whole paint of the card and sends only the lit rectangles (`panelSend`), which is byte for byte a fresh paint; the
small-canvas patches differ from a whole paint by up to 4 levels at some text edges, so the stories do not use them.
A taker can opt a pane out with a stated `panelHoverOK(P)` (none does). The rule that makes any patch safe: **a pane's
look must be in its signature**. A part of a pane that changes without changing the signature (crowds' live read-outs,
robots' too) is left out of the patch and shows old until its own send; the proofs call that texture lag, or a tear where
a lit rectangle touches it. `panelTick` reads the studio's profile clock as `PRF.on`, never `pT()` by name: the ovary story
has its own `pT` and failed to open. The studio's `xrWarm` and its footer words (`footHint`, through `drawFootX` and
`sigFootX`) stay its own.

**A chapter's card in strips (networks-v399, the Cloud Forest test scene, plan row CF, 21 December 2026; off by default since networks-v400: the q3x A/B lost by the missed-frame rule, `docs/agents/stories.md`).** At every
chapter change every story painted its main card (1,024 x 1,200) and its foot (1,024 x 176) whole and sent both whole, with
their mipmaps, in one frame: `sigMain` and `sigFoot` hold the chapter's key in the part of the signature that means a whole
paint (the picnic's budget job: 8 whole sends of each a run, 11 MB a chapter; a 38 to 40 ms frame at a chapter's start in
the picnic's stage A, `docs/headset-runs.md` parts 120 and 121). The owner's way (by dialog, 21 December 2026): repaint a
frame later, send in 3 to 4 strips, behind a bench switch, decided by an A/B on q3x. `panelTick` is now a wrapper round the
old body, `panelLook`, so a pending strip goes after each tick's look; `panelStrip` sends the next strip, `panelSent(P)` says
whether the texture is on the card as last sent (WebGL2, no whole upload to come); `panelSend` takes `noMip` (none of its
rows followed by the mipmaps). With the switch `engine.strips` on (`HOST.bench.ab('engine.strips', 1)`, default 0 since v400, read every tick;
tools/bench/SPEC.md 23.2): a whole paint of `XR.main` or `XR.foot` whose chapter on show (`curCh.key` in story mode) differs
from the one at the panel's last paint (`P.stc`), on a panel painted before whose texture is on the card, is put off one
tick (`P.stw`; it never lands in the frame that first sees the change, where the chapter's sets change and build: the
60 ms throttle makes that the paint's own frame about one time in six at 90 Hz); then it is painted whole as ever; the
main card is sent as 4 strips of 300 rows (`P.stq`; a value of 2 to 8 from a bench job, that many), the first at once and
one a tick after, through `panelSend`'s texSubImage2D, and its mipmaps are made once, after the last strip; the foot (under
400 rows) is sent whole, one send. Until the last strip the card's smaller copies, which a panel seen from a little way
off mostly samples, still hold the card before: for three ticks the old card shows with the new one coming through strip
by strip, then the whole new card stands sharp. While Sharp text shows the panels (the Quest's default) the layer is
what is seen and the texture gives only its outline, so nothing of that shows. When the layer is written (the fix round,
networks-v399): the layer's own whole write of the canvas (`07-sharp-text.js`, `held(P, f)`) waits from the frame the
paint is put off (`P.stw`) through the strips (`P.stq`) and the frame of the last strip, which stamps it (`P.stf`, that
frame's XRFrame, which `xrBegin` keeps in `XR.xf`); it comes the frame after the last strip at the earliest (then, when
the 100 ms gap since the layer's last write has passed, as it mostly has at a chapter's start), so the whole-layer write
never shares a frame with the paint, a strip or the card's mipmaps. The foot's layer is held while the main card is, so
the bar's sharp copy and the card's change in the same frame: the foot is painted a frame after the change but its layer
waits for the main card's (when the foot's own 60 ms throttle brings its paint after the main card's last strip, its
layer follows its own paint, as before; the two layers could always differ by up to the gap and the throttle). While
strips are pending: a newer whole paint drops them and starts its own (put off again when it is a chapter's, else sent
whole; put off, `P.last` is emptied, so the next look paints the card whole whatever its signature then, and the
half-sent card never stands as the last painted); a change of what is pointed at alone waits for the last strip before
any of its work (no rectangles computed, and no whole paint where the hover patches are off, the stories' default, which
before this fix cut the strips short and sent the card whole); a fade, the foot's clock or a pane wait for it too; they
go on while the panel is kept hidden; the switch set to 0 sends the card whole at once (and lets the layer's write go
that frame); a forced tick paints whole as ever. Not strips, as ever whole and at once: a first paint, a texture not on the card yet, entering or leaving explore
mode, a press, a pointer, the sound's label, a panel shown again after being kept hidden (it forgets its chapter), a
forced paint (`panelTick(P, now, true)`, check.mjs's paint). Why only a chapter change and not every whole paint in a
headset session: the A/B measures that one change; a press's or a pointer's paint is answered in the frame the wearer
waits for, and its lower half would come three frames later; and the hover patches' A/B (`docs/agents/stories.md`,
"Pointing at one button") found more sends losing to one whole send on the Quest. The studio's story has one chapter and
the Stories screen's cards none, so neither meets it; their own ways (`PANEL_SIG_FIRST`, `HOVER_OWN`, `FADE_WHOLE`, the
cards' first draws) are unchanged. Counted on the panel (`P.stripsPut`, `P.stripSends`, `P.stripsCut`) and in a taker's
profile (`pC`: 'panel: whole paints put off a frame', 'panel: strip sends', 'panel: strip px', 'panel: strip cards',
'panel: strips cut short'); a bench `budget` job shows the strips as texSubImage2D of 1,024 x 300. The headless proof
(networks-v399, not in the tree): with the switch at 0 the panels' paints, GL uploads and textures frame by frame are
the release before's, and `panelsame` and `xrsame --exact` are 0 differ for all 25 keys (they never put a texture on the
card, so they never meet the strips at 1 either); at 1, a jump into another chapter in airports and the picnic gives one
tick put off, one whole paint, 4 sends of 1,024 x 300 and one mipmap pass, and the texture after the last strip, levels
0 to 2, is byte for byte a whole send of the same canvas. The layer's gate is the smoke block *sharp text*'s strips case
(a chapter's change in the session with faked layers: neither layer written from the put-off frame through the last
strip's, both the frame after; the switch set to 0 after the second strip lets the write go that frame); a page whose
gate holds only while strips are pending (the first v399), or never lets go, turns it red.

**A card painted in one frame, sent the next (networks-v401, the Cloud Forest test scene, plan row CF, 21 December 2026;
the bench switch `engine.split`, default 1 in v401; default 0 since networks-v402: its q3x A/B of 21 December 2026 across real chapter
changes lost by the missed-frame rule in all four rounds, `docs/headset-runs.md` part 126).** The chapter's long frame was not the paint (0.3 to 2.4 ms of script) but
the paint and the upload in one frame: Chrome rasters a 2D canvas later, in its GPU process, and the first thing that
reads it, three.js's upload inside the eye render (then Sharp text's layer copy), waits for that raster mid-frame. The
q3x control (jobs 20261221-130440-r5kh, the picnic at 90 Hz, and -130652-gg55, airports at 120 Hz: the card's work
forced in a paused story, the excess over six frames, eight rounds of ten conditions, after part 124 of
`docs/headset-runs.md`): painted alone, uploaded alone or copied to the layer alone, no missed frame; painted and
uploaded in one frame, airports 8.1 ms against 0.9 with nothing done and a missed frame in 7 rounds of 8 (the real
changes 8.9 to 10.7); uploaded before the render in the same frame (`initTexture`), no better (9.2); mipmaps off, no
better; painted now and uploaded from the next frame, 1.4 ms (the picnic 2.6 against 2.2) and no missed frame in either
story. The rule is the home's (v271, "Warming" in "The start screen and the address" below: drawn and uploaded in
different frames) and explains why the strips lost (they painted whole and sent the first strip in the same frame). With
the switch on (`HOST.bench.ab('engine.split', 0)`, 1 set by hand since v402, read at each whole paint it could put off; `tools/bench/SPEC.md` 23.2) and `engine.strips` at
0: a whole paint of `XR.main` or `XR.foot` in a headset session's frame (`XR.xf`, three.js presenting, r187, a texture
on the card as last sent: `panelSent`) sets no `needsUpdate`; it is pending (`P.upw`, that frame's XRFrame) and its
frame is stamped (`P.stf`). The first look of a later frame (`panelLook`'s top, before any early return or band) sends
it with `panelUp`: `needsUpdate`, then `GL.renderer.initTexture` (outside the render, as `compileLate` sends a late
texture; a band of that look then finds the texture current), and stamps that frame too. Sharp text's whole write of the
layer (`held(P, f)` in `07-sharp-text.js`, unchanged: it compares `P.stf` with the frame) so waits through the paint's
frame and the send's and comes the frame after at the earliest, the foot's held with the main card's: the eye buffer
shows the new card a frame later, the layer two (8 to 22 ms; a band waits 60 ms anyway). Not split, as ever whole and at
once: a forced paint (`panelTick(P, now, true)`), a first paint or a texture not on the card (WebGL1 too), three.js r128
(a developer's choice, kept as it was), outside a session, the Stories screen's cards and the studio (whose `xrBegin`
keeps no `XR.xf`), and with `engine.strips` on (its A/B as it was). A second whole paint while one is pending leaves the
pending send to carry the newest canvas; one sent the old way drops it. A panel not looked at in the next frame (the
headset away: `xrIdle` looks at none) keeps it until its next look, unseen (nobody wears the headset; with Sharp text on
the layer is what is seen, and `P.stf` names one frame, so a later frame without a look writes the layer as ever). A
session's end forgets its last frame (`XR.xf` null in `xrEnded`), so a send still pending goes at the next look, whenever
that is. An `initTexture` that throws leaves `needsUpdate` set: three.js sends the card inside that
frame's render, as before. On a shell before v399 (no `held`) the layer copies in the paint's frame. Unlike the strips,
it is every whole paint of the two cards, not only a chapter's: a press or a new language is answered a frame later,
which nobody sees. Counted on the panel (`P.splitsPut`; the sends in `P.full`) and in a taker's profile (`pC`: 'panel:
whole sends put off a frame'). At 0: as before v401, byte for byte. Its gates are the smoke block *sharp text*'s last two
cases (a chapter's change in the session: no upload in each card's paint frame, `initTexture` at the next look, neither
layer written until the frame after the send; at 0, the send and the write in the paint's frame; then a send left pending
at the odd moments: the switch put to 0 or `engine.strips` to 1 before the send's frame, a forced paint, a second whole
paint in the send's frame, an `initTexture` that throws, the session's end). Sharp text's write is never held for a layer
with nothing or one the compositor asks for (`needsRedraw`, its contents lost): that meeting with a paint's frame is rare
and costs a frame once, where a lost layer held would show through the hole (the review of v401). With Sharp text's layer on,
the mesh only cuts the layer's hole (its alpha, a constant rounded-rect mask): skipping its uploads while covered is the
design's fix 2, not built.

## Controllers after standby (`HOST.inputsGuard`)

- Controllers after standby (`HOST.inputsGuard` in `index.html`; why: after standby a controller sometimes could not click until the Quest menu was opened and closed again). three.js r128
  moves its controllers every frame by index from `session.inputSources` but hands a select or squeeze to a controller
  only through a map it fills on `inputsourceschange`, so a source the browser replaces without that event keeps its ray
  and loses its presses. Each frame of a headset session (`HOST.loading.wrap`, outermost) the sources are compared with
  those last seen with a real event, and a change nobody announced is announced by a synthetic `inputsourceschange`
  (what went, what came; `synthetic: true`), which three.js's handler maps afresh, the stories hearing `disconnected`
  and `connected` as for a real one. Logged as `inputs replaced` (with seconds since waking, `woke`). At any time of the session (a controller sleeps and wakes on its own, picked up minutes later), once the change has stood a whole
  frame unannounced (a browser that fires its own event after the frame's callbacks gets that frame).
  - Pressed and not heard. A tracked controller with a gamepad (never a tracked hand) whose trigger (`buttons[0]`) or
    grip (`buttons[1]`) goes down while the session is visible, with no `selectstart` (`squeezestart`) from the session
    for it from the frame before the gamepad shows it down until 300 ms after, is a missed press: logged as `press
    missed` (`hand`, `kind` select or squeeze, `came`: how the source came, `'start'`, `'event'` or `'announced'` here;
    `woke`: seconds since waking; `vis`; `profiles`; `mapped`: whether three.js maps it; `stray`: real presses seen for
    a source three.js does not map, also logged as `press for an unknown source`; `heard`: seconds since the session
    last said so), and that controller's button is armed: its presses are then given as synthetic `selectstart` as it
    goes down and `select` and `selectend` as it comes up (`squeezestart`, `squeeze`, `squeezeend` for the grip; plain
    events with `inputSource`, `frame` and `synthetic: true`, dispatched on the session within the frame), which
    three.js hands to the story's controller as a real press, and through the story's press of a shell hit to the
    shell's menu (`HOST.collab.press`); the shell's own session listeners hear them too.
    - The first real `selectstart` from it disarms it (`press back`, with how many were given). The missed press itself
      is lost (it is found missed only after it went down; a tracked hand's pinch never counts as its controller's
      press). Never two clicks for one press (the owner would rather lose one): a real `selectstart` arriving while a
      synthetic press is under way (a browser that fires it after the frame's callbacks) is stopped by the guard before
      three.js or the shell hear it, and the session's own `select` and `selectend` end that press in place of synthetic
      ones; and once a synthetic end was given, that press's own events coming late (within 250 ms, `G.late`: a `select`
      or `selectend` with no real press open at three.js, or a `selectstart` while the button is up, and then its
      `select` and `selectend`) are stopped too, while a real `selectstart` with the button down again in that time is a
      press of its own. For that the guard's listeners are added as `HOST.session` is set (it wraps `HOST.xr.watch`,
      which the setter calls), which every story does before it hands the session to three.js: at a session, which is
      not a node, Chromium runs listeners in the order they were added, capture or not (checked in headless Chromium
      141).
    - A real event for a source three.js does not map reaches no controller, so it does not count as heard (a press it
      carried is missed, and the next given); counted as `stray` only once the session's frames come through the guard.
      The sound's unlock hears a synthetic `select` too but goes by `navigator.userActivation`, which no synthetic event
      sets. `HOST.inputsGuard.state()` (`{ fixes, seen, missed, synth, stray, stopped, woke, armed: ['right select']
      }`), `wokeAgo(ms)`, `missMs(ms)` and `lateMs(ms)` are for tests.
  - Untested on a headset: whether a Quest replaces a controller without the event, or keeps it and stops passing its
    presses on (the headsets' logs will say: `inputs replaced`, `press missed`, `press for an unknown source`), how the
    trigger's `pressed` and Quest Browser's select line up there (Chromium takes its select from the same button state, as
    far as we know; were they apart, a light press the browser does not take for a select would be logged as missed and
    arm it, the next real press disarming it, and a light press while armed would be given as a click), and whether the
    presses given that way work on a Quest.

## Loading, and taking over a headset session

- Loading. A story builds in
  steps, each a task of its own (its `LOAD` queue, see "Inside a story"), and reports each with
  `HOST.progress(done, total, label, still)` (stories guard it, `if (HOST.progress)`, so an older shell still works; an older one ignores
  `still`: 23 December 2026, true while the load holds frames up and cannot help it, as at a program no browser of the device has linked yet, 60 to 100 ms
  each on a Quest 3: the headset's card then stands where it is in the room instead of easing after the head, its line and bar going on). The
  page's `#loading` shows a thin bar in the story's colour (`#ldBar`, changed at most every 150 ms and only where it
  changes: each change costs the page a frame, which a slow device composites in software) and the step (`#ldStep`) under the story's
  loading line (`#ldLine`; `HOST.loading.begin(meta)` in `HOST.start`). In a headset the old story's scene is gone
  while the next one builds, so `HOST.teardown` gives the renderer the shell's loading scene as its frame loop
  (`HOST.loading`, in `index.html`, in place of the blank loop that kept the session alive): a card with the story's
  kicker, title and a bar in its colour and the step, 1.2 m in front of you and 15 cm below your eyes, easing with your
  head (upright, turned to you; the menu is out of the scenes while a story builds). It is placed from the frame in the renderer's reference space (where three.js puts the
  camera), shown only once a load has taken 0.4 s, and fade out over the new story's first frames (`HOST.loading.wrap`,
  in `makeRenderer`'s `setAnimationLoop`: drawn after the story's frame with its camera's near and far, so the
  session's depth range does not flip). The loading scene is a scene of its own, never in a story's, made once with
  `HOST.quiet` set; the clear colour stays as the story before left it (see-through in AR). A headset draws it between
  the story's steps only, so no step may run long. A story torn down while it still builds (its frame loop not yet
  given: `HOST.loading.ran`) never took the headset: `HOST.inputs` and `HOST.xrPose` from the story before stay.
- In a headset session, a newly started story calls `xrAdopt()` to take over
  the running session, the controllers (`HOST.inputs`) and the previous
  placement (`HOST.xrPose`).
- The hand-over from the shell's own Stories screen (v268, `home.js`): every way into a story passes `HOST.run`, whose first
  statement is `if (this.home && this.home.mode === 'bare' && typeof this.home.leave === 'function') this.home.leave();`.
  `leave()` writes `HOST.xrPose` from the rig (a story's `xrAdopt` reads it), sets `HOST.inputs` to the sources the
  controller groups last announced (the bench's too), `HOST.landingVR` false, removes the session listeners, calls
  `HOST.collab.detach()` and `HOST.extras.detach()`, hides the rays, frees the cards (texture, geometry, material, canvas
  width 0) and sets mode `'off'`; then `teardown()` (cur is null, so it skips the story branch) gives the loop to the
  loading scene. The home's frame loop is marked `fn.shell = true`: `HOST.loading.wrap` returns right after the notes and
  perfRun wrapper for it, so no chime, `L.ran` stays false and nothing fades. `HOST.picking` is false by the time the
  story's `xrAdopt` runs, because `HOST.start` calls `closePicker` in the same task as `run`, so the story opens in the
  story and not on its own Stories screen.

## The start screen and the address

- The start screen (`#picker`) is the landing page. Entering VR/AR from it
  (`HOST.landingVR` / `HOST.picking`) shows the headset Stories screen
  (`XR.stories`, drawn by `home.js`; the engine part `xrLandingSetup` that built it in a story went in v292). With no story started (v219, the start page), the headset Stories screen
  still needs a story's code, so `HOST.bare` shows Enter VR (and AR beside it, as a story does) and on the tap asks for
  the session itself (`HOST.xr.request`, within the tap), makes the renderer with the stories' own settings, gives it the
  session, shows the loading scene and starts the first story of the main set, which takes the session over (`xrAdopt`,
  the controllers from `HOST.inputs`, kept from the session's `inputsourceschange` until a story starts) and opens on its
  Stories screen; a session left before the story took it is cleared by the shell. It makes the renderer's two
  controllers (`getController`) before `setSession` (v220): three.js r128 maps a select or squeeze only to a controller
  it has when the session announces its sources, and Quest announces them long before the first story makes its own, so
  in v219 the trigger reached nothing (no menu presses, no calibration marks) until the next change of controllers. A
  first story that fails to load, or is refused (it needs a newer app or shell: `meta.refused`, `HOST.live.allowed`; the
  review of v220), ends that session (`HOST.bare.failed`: `HOST.session`, `mode`, `landingVR` and `inputs`
  cleared, the Stories screen again with a line saying why), and the top bar's click sets `HOST.landingVR` only when an
  enter went ahead.
  - **The landing (v267 to v269; removed in v292)**, history: a hidden package of the shell's own, `packages/landing/` (`docs/packages-migration.md` (c),
    step 1), that drew the headset's Stories screen with no story. `HOST.bare` started it instead of the first story outside a shared room
    and fell back to the first story when it failed; a card was `HOST.go(key)`. Since v268 `home.js` draws that screen (next bullet); the landing
    was only the fallback, and since v270 nothing opened it. The owner, 6 December 2026: "yes delete packages/landing/": v292 removed the
    folder, its lines in `index.html` (`LAND`, `useLand`, the landing guard of `HOST.start`, the developer cards' filter), `sw.js` and the
    tools, and the engine parts only it took (`XR_STORIES`, `xrLandingSetup`). `#landing` and `HOST.start('landing')` now take the path of a
    key the app does not know (no story starts, nothing is asked for; the smoke block *start page headset* (i) proves it). What stays:
    the live names with "land" in them (`HOST.landingVR`, `XR.landShown`, `XR.landN`, `P.landing`, `xrLandingClose`, `drawStoriesPane`,
    `XR_LAND`, `xrLandingCards`, `xrLandTitle`, `drawLandHead`, `drawLandCard`), and an installed device's orphan copy of the landing's
    `main.js` (about 23 KB; `sw.js` prunes only listed packages). Where the home cannot be used the first story opens, playing, with no Stories button.
  - **The shell's own Stories screen (v268, `home.js`, `HOST.home`)**, slice 1 of (c) step 2 (`docs/stories-screen/plan-step2.md`,
    `tools/home/README.md`). `home.js` is built from `tools/home/` (the card drawing and panel kit pasted from
    `tools/engine/e5_xr.js` and `e6_panels.js`, so the cards have the landing's pixels), loaded by `index.html` as a plain
    script after `shared.js` and stamped `home.js?v=<fp>` by `tools/release.mjs`; it carried `api` 1 then and carries `api: 2` now (`home.js`; the first story's own Stories screen
    needs api 2, `xrHomeOK`, while `useHome` in `index.html` still asks for `api >= 1`) and the shell uses it
    only when `HOST.bare.useHome()` says so: the file ran, `ok`, `api >= 1` and its members are functions (until v293 also
    `HOST.collab` not joined: in a room the first story, as in v267). Since v294 (R2, a shared room's Stories screen; the owner, 6 December 2026: "Should
    a shared room use the Stories screen why not?") a joined room opens the same bare home with no story: its cards hide
    away from every station (the loop's `xrRoomOnly`) and show at an All stories circle (`xrCards`), a circle's story loads
    through `goTo` and `HOST.go` and takes the session over as a card's does, and a session that ends on the home in a room
    ends on the start page, still joined. A story that ran while the session was asked for (in a room a station's, through
    `goTo`) runs again once the session is on (`HOST.rerun`) and takes it over; a rerun that does not run puts the cards up,
    or ends the session (`failed`) where its key is left; one already run while another loads still ends it, *the Stories
    screen did not open*. Otherwise (v268 and v269: the landing, then the first story;
    since v270: the first story, playing, with no Stories button; `const home = useHome(), key = home ? '' : first()`). `bare.enter()` asks for the session as before, then calls `HOST.home.enterBare(session)`
    instead of starting a story: no story is loaded, `HOST.cur` is null, `HOST.curKey` is falsy (null at boot, `''` after
    `toBare`; test `!HOST.curKey`, never `=== ''`), the address is `#stories` and `HOST.loading.built()` is false.
    `HOST.home.mode` is `'off'` or `'bare'`.
    - What it draws: its own scene, camera (near 0.05, far 300), rig and star field (size 2.2, the clear colour from the
      CSS variable `--scene`, else `#040912`; AR clears transparent), the header (`say(text)` puts one line on it for
      12 s, e.g. why a story could not open) and the cards; two rays, 2.5 m long when they hit nothing, with a small tip
      dot at the hand. Its frame loop is marked `fn.shell = true` (see "Loading, and taking over a headset session"). It
      sets fixed foveation 0.5 once per session, as a story does.
    - Pointing has no route of its own: `shared.js`'s `ray` asks `HOST.home.ray(i, o, d)` after the controllers' holder (`HOST.extras`) and the
      record and camera steps (never while calibrating) and returns kind `'shell'` for a card, target `{kind:'home'}`; the
      home's loop keeps a card's hover only when the answer's `point` is the hand's own vector, so the menu or the Update
      question in front of a card unlights it at once. A press goes to `HOST.home.press(i)` (arms), `selectend` runs
      `release(i)` in a microtask: the card acts only if the ray is still on it, with a hover under 250 ms old or set in
      this or the previous frame (250 ms alone failed at slow frame rates). `HOST.menu`'s overlay hangs in `HOST.stage()`
      and its Recenter row calls `HOST.home.recenter()` (anchored: `again()` and `needRecenter` as a story's).
      `HOST.anchor.create` takes `HOST.home.xrPose()` when bare (arrays or THREE objects; it accepts both from
      `HOST.anchor.saved()`).
    - A card that fails, or is refused, keeps the session: `HOST.bare.failed` says the reason on the header (a trailing
      `.` is stripped before one is added) and the cards stay pressable. The session ending on the home calls
      `HOST.bare.leave`, which calls `HOST.home.exit()` (listeners removed, `collab` and the extras detached, cards freed) and
      shows the start page; `HOST.bare.ends()` (the session is gone and the load failed on a bare page) is also
      used by `HOST.start`'s catch and `openPicker`.
    - A reload on the home (`HOST.live.reload`, a `--watch` shell change, a room's reload) keeps
      `{ key: '', home: 1, picking: true, xr, at, why }`; boot treats `home` as it did the landing's place (v268 to v269): the start page with
      *Enter VR to continue*, which opens the home again.
    - Tests and the bench: `HOST.home.state()` (`mode, api, shown, cards, drawn, landN, rig, src, armed, msg, listeners,
      gpair, frames, placed`), `parts()` (`scene, cam, rig, land`), `hovered(i)`, and `toBare(why)` (from a story: tears it
      down, keeps its place and sources; refused in a joined room, while busy or with no session; it also shows the page's
      picker when hidden; no user button). `empty(on)` (the bench's idle page, 18 December 2026, `tools/bench/SPEC.md` 48):
      while bare, nothing of the Stories screen drawn and no stars (`state().empty`), until the next story, a new bare entry
      or a wearer's trigger, which brings the cards back and presses none; false when not bare.
    - Slice 1 was bare only. Smoke blocks *start page headset* (paths a, b2, b, c, h, g2, d, d2, e, f, j, i) and *home*;
      `docs/agents/testing.md`.
  - **Hosted mode (v270, `HOST.home.api` 2, slice 2)**: pressing Stories inside a story shows the shell's own cards, in that
    story's frame. The engine's landing parts and the studio's hand copy of the screen are gone; every package needs 270.
    The contract (`docs/stories-screen/plan-slice2.md` 4.0), and who calls what:
    - The story calls `HOST.home.hosted(XR_HOME)` once a frame while a session runs, as the very last line of `xrBegin`
      (after its `xrPoint` loop: `xrHome()`, tools/engine/e5_xr.js). `XR_HOME` is `{ open, inStory, rig, back, hover }`:
      `open()` is `XR.on && XR.stories`, `inStory()` whether a story runs behind the cards, `rig()` the frame to hang
      them on (`GL.rig`), `back()` the story's way back (`xrLandingClose`), `hover(i)` the point controller i's ray found.
      `xrHomeOK()` (api at least 2 and `hosted` a function) gates every story entry to the screen: where it is false there is
      no Stories button, no All stories cards and the story opens playing (a broken cache is the only way to get there).
    - `hosted()` builds the cards at the story's first session frame (never on a press), hangs them on the story's rig,
      sets mode `'hosted'`, shows them while `open()` is true (never in a shared room away from every station, except at an
      All stories circle), lights what the rays point at (the story's own ray answers; the home keeps a hover only where
      the ray's point is the home's own vector) and draws what changed. It draws no scene: the story's frame does, and it
      allocates nothing a frame. A story of an older release never calls it, so the home stays `'off'` and `homeRay` skips it.
    - **The cards are kept for the session** (`H.keep`, true; the owner's cost to measure on the headset is memory, HS-4):
      `leave`, `toBare` and a change of story take them off the old rig (`HOST.teardown` calls `HOST.home.detach()`, and a
      story's `xrEnded` calls `detach(GL.rig)`) and the next story's first `hosted()` hangs them on its rig, so a later
      opening in any story finds them. A story added live joins its card (`xrLandingCards` when `XR.landRev` differs from
      `HOST.listRev`). The switch `HOST.home.keep = false`, which freed them at each close instead, is gone (v292); the one try on the Quest (v270) showed no difference to the heap (`docs/handover-2026-12-03.md`). The session's end frees them (`ended()`:
      mode `'off'`, no listeners). `detach` refuses while bare, and when the cards hang on another rig. Kept is not drawn:
      a session that began inside a story never drew them, and a story of the other set (`HOST.start` calls
      `HOST.menu.follow(key)`, which bumps `HOST.listRev` when the set changes: Experiments and back) builds every story
      card again (`xrLandingCards`; the header stays). On the Quest (4 December 2026, v270) such a first opening drew 16
      cards in its first second: about seven frames of 15 to 30 ms. A later opening drew none (the two cards the bench saw
      drawn at every opening were its own doing: its script set `XR.inStory` false, which the header and the story's own
      card show; the Stories button leaves it).
    - **Warming (v271)**: while the screen is closed, `hosted()` ends with `warmTick`, which draws and sends the cards to
      the graphics chip in the background, so the first opening has nothing left to do. Measured with a bench script on the
      Quest 3 (jobs `20261204-044345-7kne`, `-044612-3byx`, one sample each, the airports page only): a card's first draw
      on its canvas 1.1 to 1.3 ms, its frame mostly on time (2 of 8 lone draws had a frame of 17 to 19 ms, near the quiet
      frames' noise); its upload alone (`renderer.initTexture`, the canvas drawn frames before) 0.1 to 0.2 ms, on time; both in one
      frame 2.7 to 4.5 ms and a missed frame each (13.6 to 22.3 ms); a step every frame missed 2 frames in 8 (a gap of 6
      frames was not measured); no shader compiled at an opening in the measured page. So (`WARM` in
      `tools/home/home.src.js`): one step a frame, a draw or an upload, at least 6 frames after the step before (an upload
      at least 6 frames after its draw); only in a frame that follows one on time (under 1.5 times the shortest frame of
      late, + 1 ms; that shortest frame creeps up 2 % a frame and is never under 0.9 of the session's `frameRate`, so a
      story that runs steadily slow warms at its own pace); 1.5 s after a story's first frame in the session; never while
      the story loads (`HOST.busy`, `HOST.loading.built()` false; its card's fade is through within the wait) or builds or
      primes its own sets between frames (the engine's `GL.jobPend`, `PRIME.q`, as the story's `info.building()` says:
      "What the shell reads of a story"), while a trigger or grip is held on a controller or a pinch or grip on a hand (the
      session's select and squeeze events: a press or a carry; since v272 only for `WARM.hold`, 5 s, of one unbroken hold
      on that hand, below), in a shared room away from every station but an All
      stories circle (the cards cannot show there), or before the cards' font (5 s at most). The step due is found first
      and the rest read only then, so a frame once every card is warm reads the cards' records and allocates nothing.
      The draw is `panelTick`'s own with `P.want` held up for the call, so a card looks exactly as the opening would draw
      it; once all are done it looks at one card every 120 ms and draws again one whose look changed while hidden (Back to
      the story and Resume after a start from the start page, the set's title). Opened before it is through, the opening
      takes over as before (two first draws a frame). `HOST.home.warm = false` (the bench's switch, as `keep`) does nothing
      before an opening; with `keep` false there are no cards to warm. `state().warm` is `{ on, done, of, draws,
      uploads, why, bad }` (`done`: drawn and on the chip, `three.js`'s own record as `panelPatch` reads it; `why`: what the
      last step due waited for, `late`, `font`, `hands`, `story`, `build` or none; `bad`: cards whose draw threw, left out
      from then on and tried again by the opening). Nothing of it is in any `state()` or the room.
    - **The hold limit (v272)**: on the Quest 3 lying unworn (4 December 2026, job `20261204-055428-syvf`) the left hand's
      gamepad button 0 read pressed for 20 s on end, so v271's `handsBusy` held the warming back for good (`why: hands`)
      and it behaved as v270; a wearer watching hands-free, the hands out of the cameras' view, may read the same. Later
      probes (`20261204-063759-4s3p`, `-064128-77in`) caught no stuck button: both sources were hands whose ray and grip
      poses read as emulated (`emulatedPosition`) but present, the wrist joint's pose present, three.js's controller groups
      visible. Nothing was stuck then and nobody wore it, so whether tracking separates a stuck hand from a resting one is
      not known, and the rule is a time limit:
      `handsBusy(now)` notes, per hand, when a due step first saw it held (`H.sel[i]` from the events, or its gamepad's
      button 0 or 1 polled; `H.wHeld[i]`, 0 when not held) and counts it only for `WARM.hold` (5000 ms) of that unbroken
      hold; an older hold is taken as stuck or forgotten (the warming's cost during a real carry, about +0.3 to 0.5 ms of
      p95 for its 1.5 s, was judged acceptable). `why` is `hands` only while a hold blocks. Nothing allocates; `H.wHeld`
      is cleared with `H.sel` at a new session and at its end, and in `warmTick` while the Stories screen shows or the
      device is away, and at a story's first frame, so a hold's clock starts afresh after a visit or a swap. `HOST.home.warmHold` (tests and the bench) reads the limit in
      ms and sets it: a number of 0 or more (`Infinity`: v271's way), anything else puts `WARM.hold` back. The smoke step
      *home: warm* checks a fresh hold blocks, the same hold older than the limit (set to 200 ms) no longer does, released and
      pressed again it blocks again, and the same for a grip's `squeezestart` on the controller group.
    - **The opening's second frame (v273)**: every opening and closing of a story's Stories screen on the Quest 3 had one
      frame of 16 to 19 ms (the second; 25 to 27 ms on a fresh page), cards warm or cold (`docs/headset-runs-2026-12-03.md`,
      part 9). The story's own frame took 2 to 4 ms there and no story panel was drawn; the time was the browser's own,
      after `HOST.setUrl` wrote a new address and the page's title (`xrUpdate` calls it when `XR.stories` flips). Since v273
      `HOST.setUrl` in a headset session changes `HOST.onStories` at once and leaves the address and title for the
      session's end (`HOST.urlLater`, written by the `end` listener that `HOST.xr.request` adds, quietly, once the page is
      the page again; nothing when something wrote them since); into or out of a shared room's `#s=XYZ` it writes at once
      (Quest shared spaces go by the page's address; while joined the address is the room's own and does not change), and
      `how = 'now'` writes at once (`enterBare`, as the session starts). `how = 'push'` and `'back'` are not kept for the
      end: `HOST.hist` makes no entries during a session anyway, so they were a replace there before v273 too. The address
      for where you are is `HOST.addr(stories)` (setUrl writes it); a developer note taken in a session records
      `HOST.addr(HOST.urlLater)` as its `url` (`notes.js`), not the page's address, which still holds the session's start.
      Two smaller things the same runs found, both in `home.js`: a fresh page's first opening drew the seventeen cards for
      the first time in one frame (the render 3.4 to 3.8 ms, the next frame 25 ms), so `warmTick` has a third step, after
      a card's upload: the card drawn once by the story's render, unseen (opacity 0, `frustumCulled` off, one card a step,
      put back by `unprime()` at the next `hosted()` and by `hideCards`, `freeCards`; `P.wUsed` holds the texture version
      the renderer drew, set by the prime step and by the card mesh's `onAfterRender` (so a card out of view at an opening,
      culled and not drawn, is not marked and is still primed later); `state().warm.used` and `primes`); and a card lit by a ray (the
      lying headset's left hand lights the pet card at every opening) was drawn and sent whole in the opening's frame:
      v273 gave a card `P.hb` (`XR_LAND.hb`, its outline's four bands), and `panelTick` paints it whole but sends only
      those bands (`panelSend`, `panelPatch`, pasted into the home) when its light alone changed; the light changes no
      pixel outside them. **v274 takes the bands back out of the default**: measured as shipped, in one session in one story, the frame after each band
      send was late (16 to 25 ms), the frame after a whole send was not (9 to 11 ms; `docs/headset-runs-2026-12-03.md`,
      part 10). `xrLandingCards` no longer sets `P.hb`; `hosted()` and the bare `loop()` set it on every card each frame
      from the bench switch `home.bands` (`bands()`: `HOST.bench.ab('home.bands', false)`, a Map lookup, false on every
      page that is not a bench job), so one job compares the two in one session. And v274 stops the double draw at an
      opening: the rays cannot reach hidden cards, so the light read while the screen is closed, and in the frame it opens
      in, was always none, and a card lit at the last close was drawn dark at the opening and lit again 60 ms later (two
      draws, each with its send; sent whole, the second was on time in 4 of 5, so this saves work, not shown to matter for
      the late frames). Now a hidden card keeps its light as last drawn (`hideCards` and `hosted()` leave
      `P.hover` alone while the screen is closed), and in the opening's frame (`flip`) drawn cards are not ticked, their
      `P.t` cleared so the next frame looks at once, where the rays are (a card whose look changed while hidden shows its old
      look one frame longer). Smoke step *home: open frame* checks the
      address, the unseen draws, a lit card sent whole, the bands with a stand-in `HOST.bench.ab`, a card lit at the close
      not drawn again as the screen reopens with the ray on it, and a stand-in room's address going in and out at once
      (airports only: setUrl and the home's cards are the same for every story and the studio); it fails on v272 and v273.
    - Pointing and pressing run as in bare mode (`ray`, `press`, `release` accept `'hosted'` as well as `'bare'`); a card
      that fails to open says its reason on the header (`HOST.home.say`) with the story behind it staying, because
      `HOST.bare.failed` and `HOST.start`'s `newer()` and failure paths now call it whenever a session is on. It stands left
      of Back to the story, which stays seen and pressable, and goes with that story (`detach` clears it) or after 12 s.
    - `HOST.home.state().mode` is `'off'`, `'bare'` or `'hosted'`; `state().on` says whose rig holds the cards (`home`,
      `story`) and `hostedN` how many sessions hosted. `HOST.home.cards()` is the test seam: `[{ key, hash, visible }]`
      (the header is `'head'`); `parts().land` holds the panels themselves.
    - **The first story with no usable home** (home.js missing or refused, or its `useHome` test false: the file ran, `ok`, `api >= 1` and `enterBare`, `leave`, `exit`, `xrPose`, `say` functions; an `api` 1 file is still used for the start page, and only the hosted Stories screen inside a story, `xrHomeOK`, and `detach` need `api >= 2`; until v293 also a joined room): `enter()`
      remembers it in `B.first` once the session is on (cleared however `HOST.start` then ends, so a refused or failed
      Enter VR leaves no mark on the story picked next on the page), and `HOST.bare.took(key)` (called from `HOST.run` and, with `''`, from `HOST.start`'s
      failure path) lets `leave(key)` take it away when its session ended while it loaded, so the start page comes
      back as the landing did before v270. In a joined room it stays as it was.
    - **Versions that meet** (plan 3.9): a v270 shell with a package of an older release: the package draws its own
      cards, never calls `hosted()` and nothing is drawn twice; a v270 package (needs 270) on a v268 or v269 shell is
      refused, and in a session the live update asks Reload now or Later; a v270 `index.html` with an older `home.js`
      (broken cache) has no Stories button and the story plays.
    - Tests: smoke block *home* (step 2 compares the start page's cards with a story's by hash, the new step *hosted*:
      the real Stories button, a card pressed through the story's ray switches the story once, the same card objects move
      to the next story's rig, Back, hidden away from a room, freed at the session's end) and *start page headset* (b, d, d2,
      e, j); `docs/agents/testing.md`.
  - Entering VR/AR from inside a
  story resumes that story. In a shared room a headset never shows the
  Stories screen (see "Shared rooms"), except at an All stories circle.
  - The headset Stories screen (since v270 the shell's: `home.js` draws it, hosted in the story's frame, above; what follows is
    its look, which `tools/home/` pastes from the same engine parts; the stories' own copies are gone; it hangs on `XR.landGroup` in
    the rig it is on): a header (`XR.land[0]`, `drawLandHead`, 1.02 m wide) with only the title (*Network stories*, or
    *Experiments*: the set on show, `HOST.menu`), its hint (or where an anchored place stands, `HOST.anchor.status()`) and *Back to the story* (while
    `XR.inStory` and not at an All stories circle's cards); the sound, Sound check, Anchor, Exit, Recenter or Place
    again and Repeat are the headset's menu's, not on it. Under it one card per story (`XR.land[1..]`, in
    the order of the set on show, `HOST.menu.cards()`, 0.36 m x 0.461 m, the whole card a button: here and not at an All stories circle's cards back
    into the story, else `HOST.go(key)`) in two rows on one arc, as the All stories circle's icon has them: the first
    half of the list (rounded up) in the upper row, the rest under it, a shorter row centred, each card turned to you.
    In a row neighbours stand 0.381 m apart and the outer ones at most 62 degrees to the side, never nearer than
    1.25 m (sixteen: eight a row, 0.306 rad apart at 1.25 m). Heights over your eyes (`XR_LAND`): the header's middle
    0.475 m, the rows' middles 0.13 m and -0.38 m (0.05 m apart, the upper row's top 0.03 m under the header), so it
    reaches from 0.56 m above your eyes to 0.61 m below, the header 1.22 m ahead.
- The address mirrors the state (`HOST.setUrl`): `#stories` while the Stories
  screen shows (page or headset), `#<key>` in a story. A `#<key>` link opens
  that story directly; no hash or `#stories` lands on the Stories screen.
  It replaces the address (`HOST.hist.replace`, keeping `history.state`), with one exception (the back button on phones: `HOST.hist` in `index.html`): a story opened from the page's Stories screen (`closePicker` onto a story,
  outside a headset session and a headset's browser) is a history entry of its own (`{ nwUp: 1, key, doc }` in its
  state, `setUrl(false, 'push')`), so back (Android's back, iOS's swipe, a desktop's) comes back to the Stories screen;
  the Stories button there steps back to that entry (`setUrl(true, 'back')`), so entries never pile up (an entry a page
  made before a reload, `doc` another page's, is turned into the Stories screen's instead: stepping back would load the
  old page again); forward goes back into the story. On `popstate` back first closes what is open (the Shared dialog, the card of `HOST.handheld`, More,
  focus mode's Text, explore's drawer: `HOST.hist.closeOne()`) and puts the story's entry back. On the Stories screen
  and in a story opened by a link (nothing of ours under it) back leaves as ever, and a new address typed in changes
  nothing. No entry per chapter, explore change, swap (`HOST.swap` keeps the entry) or story the room or Repeat starts;
  a shared room's `#s=XYZ` stays on both entries. In a headset session nothing changes (the address replaced), and since
  v273 the address and title wait for the session's end (`HOST.urlLater`; a room's address goes at once; above, "The
  opening's second frame"). Untested on real phones (Android's back, iOS's swipe).
- The shell talks to stories with window events `storypause` and
  `storyrestart`.

## Repeat and the slideshow

- Repeat (`HOST.repeat`: `off`, `all` or `one`; buttons on the page's Stories
  screen, via `HOST.toggleRepeat`, and *Repeat* on the headset menu's Settings
  tab, each press the next, via `HOST.setRepeat`): a story that reaches its end
  calls `HOST.ended()`; when that returns true the story only pauses, and after
  a moment the shell starts the next story (`all`, wrapping round) or sends
  `storyrestart` (`one`); otherwise the story opens explore mode. Remembered in
  `localStorage`; `#repeat=all` or `#repeat=one` in a link sets it.
- Slideshow (`HOST.slides` in `index.html`): a story waits at the end of each chapter, all its text shown, until Next
  (or Play) goes on. `global()` and `setGlobal(on)` (every story; it clears the stories' own choices: the Slideshow
  button on the Stories screen, the headset's left-hand menu), `on(key)` and `set(key, on)` (one story: the switch on
  its panel, page and headset), `sig()` for panel signatures; remembered in `localStorage` (`slideshow`,
  `slideshowStories`), per device, never in `collab.state()`; `#slides=on` or `#slides=off` in a link sets it for every
  story. The shell sends stories nothing: each reads it every frame (guarded by `HOST.slides &&`, so a story and a shell
  of different versions do not break). In every story the same lines (`slideStep` and its helpers next to the narration
  code): chapter i stops at `slideStop(i)` = `narrT(CH[i].b - 0.7)` (just before its text starts to fade out), found as
  a crossing in `frame()` (the clock before and after the frame; at a station also since the last frame when the clock
  moved no further than the time that passed plus 0.35 s, as when the shell catches a slow page up with the station's
  clock, but not a jump), so a jump into chapter k stops at its end, and the last chapter stops too before the end
  (Repeat and explore mode follow Next).
  - The stop is `APP.playing = false; APP.seek(stop)` and Next is `APP.togglePlay()`, so in a shared room they go out
    through the shell's wrapper as the station's clock, like a pause and a play by hand, at the same `t` on every
    device. A story paused just now while playing up to 0.25 s before a stop (a room's pause lands within the shell's
    0.25 s drift) waits at it too, but a clock put near a stop while paused (a scrub) stays where it was put unless it
    is right on the stop; a stop just gone on from stays passed while the clock is within 1 s of it. The voice: a
    chapter's last words often run on past its stop (the airports' recording by up to 2.4 s, so a plain pause cut them).
    A story with a recording lists where each chapter's words end in it (`NARRATION_ENDS`, seconds by chapter key,
    measured from the file; the airports' has one (`packages/airports/src/engine/e3_story.js`), independent of `NARRATION_SYNC`, and the tour has one,
    written with its table by `tools/voice/narrate.mjs`, whose words always end before each stop): at a stop the
    narration plays on, on its own clock, to that point (`slideTail`, `slideSound`, which `audioSync` plays), and after
    Next it stays quiet, the story not following it (`audioFollow`), until the story is back there, so nothing is cut or
    said twice.
  - Re-measure the list when re-recording (ffmpeg's `silencedetect`, then check by ear). Next shows at the foot of the
    page's panel (`#slides`, with the story's switch, scrolled into sight whole, the chapter's heading whole or out of
    sight), on a phone (under 900 px) beside Play in the bar instead (`#btnNextBar`), and in the headset's foot panel in
    place of the chapter's name (the chapter arrows stay; the switch beside the clock).

## Placement in the headset

- Placement in the headset: each story hangs its Stories screen, story panel and the scene's placement point
  (`XR.globeBase + XR.globeOff`) on one frame, `GL.rig`. Normally the rig is set from your head (`xrRecenter`) when a
  session starts, on Recenter, when the reference space resets, and when the headset was off for more than 3 s
  (`xrFreshStart`: a new wearer). Anchored mode (`HOST.anchor` in `index.html`; *Anchor: on/off* on the headset menu's
  Settings tab, beside Exit and Recenter; in a shared room it can be turned off there, not on; `#anchor=on` /
  `#anchor=off`; remembered as `xrAnchor` and `xrPlace` in `localStorage`) pins the rig to a WebXR anchor with a
  persistent handle (Meta Quest Browser), so the place survives all of those and reloads. Stories call
  `HOST.anchor.frame(frame, ref)` in `xrBegin` and set the rig from what it returns, skip `xrRecenter` while
  `HOST.anchor.held()`, block the grip while `HOST.anchor.locked()`, and take the saved arrangement from
  `HOST.anchor.saved()` in `xrRecenter`; *Place again* is `HOST.anchor.again()` plus a recentre.
  - Without anchors (`frame.createAnchor` missing or refused) the place holds until the session ends; a saved place the
    headset cannot find (another room) is kept for the next session while things hold where they are. Each request
    carries a generation number, so one that settles after Place again, Anchor off or the end of the session is thrown
    away. What a session asks for comes from the shell (`HOST.xr.request(mode)`, in every story's `xrStart`: `session =
    await (HOST.xr.request ? HOST.xr.request(mode) : navigator.xr.requestSession(mode, { optionalFeatures:
    HOST.xr.features(mode) }));`, the same line in all sixteen, the design room and the studio; `HOST.xr.features(mode)`
    is still the list): AR asks for `local-floor`, `hand-tracking`, `anchors`, `plane-detection` and `mesh-detection`
    (the robot gang's room and real-world occlusion) and `shared` (the shared space), and `depth-sensing` (real-world
    occlusion: below), all optional; VR only for `local-floor`, `hand-tracking` and `anchors`, since a Quest 3 left VR
    for its home at once with the full list (AR was fine there, and VR on a Pico) and started VR on the first try with
    these three (which of the other three was to blame was not tried).
  - A VR session that ends within 10 s of starting, or whose page goes with it (no `pagehide`), makes the next one ask
    for less (`hand-tracking` and `local-floor`, then `local-floor`, then nothing; `xrSteps` in `localStorage`, back to
    the start in another browser version): Sound check says what VR asks for and why. Ending VR on purpose within 10 s
    counted too until v176; since then a session the page ends itself (an exit button, a story's own `end()`, after the
    session's first 1.5 s) does not (`watch` wraps the session's `end`), while a story that could not start the headset
    view, ending it at once, still does. Sharp text's `'layers'` is the first thing dropped (below, "Sharp text"). Every
    session's request is logged (`xr session`: `mode`, `asked`, `got` (its `enabledFeatures`), `dropped`; v202), so a
    note says why a session had no layers.
  - AR has its own ladder (v249; a Pico 4's AR started, then closed), counted by the same rules in the same `xrSteps`
    record (`ar`, `arOpen`, `arNote`; VR's step never moves it, nor it VR's): a headset's AR session that closes by itself
    within 10 s, or goes with its page, makes the next AR ask without `depth-sensing`, `plane-detection`,
    `mesh-detection`, `shared` and `'layers'` (keeping `local-floor`, `hand-tracking`, `anchors`), then for `local-floor`
    and `hand-tracking`, then `local-floor`, then nothing. A phone's AR and camera mode (requests with extras, shared.js)
    never step it. Everything dropped reads what the session was granted: occlusion and the robot gang's room scan
    (`enabledFeatures`), the shared space (asks `'shared'` only when granted), anchors (a refusal is caught), Sharp text.
    Sound check adds what AR asks for and why once it is less than at first. Sharp text set again by hand (`layersAgain()`)
    puts AR back at the start too, so a single early close (a Quest 3's Meta button, a page gone without a pagehide) does
    not keep occlusion and the shared space away for good; a refused request clears what was asked, so the next session
    set by another path is never counted as a headset's AR.
  - Two strikes (v327; the owner, 8 December 2026: "real world occlusion was not working for me, even after a restart":
    a Quest 3 left AR through its Meta menu 4.7 s in, the session blurred at 4.9 s and ended at 7.0 s, and from then on
    every AR asked for no depth, kept by the user agent through restarts). An AR session that closes by itself early (the
    rules above) is a strike (`arFail`); only the second in a row steps AR down (`arDown`; each step needs two, the count
    starting again at every step), as two VR sessions with layers drop them; a session that lasts its 10 s clears the
    count. A session that was blurred or hidden (`visibilityState` `visible-blurred` or `hidden`, from the session's
    `visibilitychange`, a listener added with `HOST.quiet` set) for at least 0.5 s (`BLUR`; the owner's was blurred 2.1 s
    before its end) before it ended is the person's own leaving through the headset's menu: it changes nothing, whatever
    its age; held 0.5 s, it is kept as `arHid`, so a page that then goes with the session is no strike either; visible
    again before its end, it counts as any. A state at the session's start without an event is not read (a Pico whose AR
    starts blurred and then crashes still counts). VR's ladder is as before. An AR step stored before v327 (no `av: 2` in
    the record) is forgotten once on load, as v202 forgot old layer drops (`lv`); an older page that writes the record
    again keeps `av` (it lays the stored record over its own), so the forgetting happens once. While AR asks for less,
    `HOST.xr.arLess()` says why (`arNote`; '' at the start): occlusion's note (`note(m)`, `less()`) says *Off here: AR asks
    for less since a session closed early. Press to ask for everything again.* (not while the mode in use is *nothing*),
    the Debug tab's *Real world* line says *no depth (AR asks for less: <why>)*, and a press of the *Real world hides* row
    (the headset menu's Settings tab and the phone's sheet) puts AR's ladder back at the start (`HOST.xr.arAgain()`: `ar`,
    `arNote` and `arFail`) and keeps the mode, as Sharp text's press does after a drop; the note then says *Asked for
    everything again: leave AR and enter again.* for the rest of the session that was asked for less, and the next press
    steps the mode as ever (every press forgets AR's strikes too). `layersAgain()` (Sharp text) clears the strikes too.
  - Never on a Quest (v327's fix; the owner, 8 December 2026: "if that was only for pico lets just not do it for quest?"
    and "oh one more thing, it should not happen on quest 2 or quest 1 since they dont have depth sensing iirc (we do not
    really support them but if it works it works)"). The ladder came in v249 only for a Pico 4; on the owner's Quest 3 it
    fired only on the owner's own quick exits, twice that day, each time taking occlusion and the shared space away, while
    the full list was granted there (depth sensing, plane and mesh detection and layers, depth on 709 of 709 frames through
    the bench). So on Quest Browser (`quest`: a user agent with `OculusBrowser` or `Quest`, every Quest from the 1 to the
    3S) AR's ladder never steps: an early AR close counts no strike and no step (`watch` leaves a Quest's AR alone), a step,
    strike, open session or note kept in `xrSteps` by an earlier release is cleared on load, and AR always asks for its full
    list with depth, so `arLess()` is '' there and occlusion's note and Debug line never say AR asks for less. A Quest 2 or 1
    simply is not granted the optional depth sensing (occlusion's Debug line then says *no depth*, its state's `why` *not
    given by the browser*). Every other headset (a Pico, anything else) keeps the two strikes above; VR's ladder is the
    same everywhere.

## Settings (`HOST.settings`)

- One table of the shell's headset settings (the modularity and code review, plan row MR, row 9; the store in the sound
  module, `tools/shell/index/04-sound.js`, before `HOST.audio`). Each true setting is declared once with
  `HOST.settings.def({ key, store, def, kind, scope, link, get, set, ... })` beside its owner: `store` is its
  `localStorage` key, the same key and words as before the table, so installed devices, the bench's raw borrow and
  put-back and the tests' keys set before a page loads keep working. The storage keys named in the sections below are
  these defs' `store`.
- `kind`: `bool` (the words `on` and `off`; `null` for a removed key), `pick` (one of `values`), `num` (`min` to `max`,
  `round`, `clamp`), `json`, `text`; `parse(word)` and `word(value)` where the owner has words of its own. `def` is a
  value, or a function where it depends on the device (sharp text and its size, focus mode). `scope`: `device`, `room` (a
  shared room's look or a station's panels may override it for everyone there) or `ownOverRoom` (this device's own over
  the room's default: subtitles, narration). `link`: the address's word that sets it, or none.
- The store: `load(key)` (the stored word decoded, or the default: a word the setting never writes reads as the
  default), `save(key, v)`, `get(key)` and `set(key, v)` (the owner's getter and setter, whose names all stay),
  `byDefault(key)`, `list()` (every def with its value now and its stored word: the reset's check, the tests, the Debug
  tab), and `raw(store)` and `put(store, v, mem)` for remembered keys and test switches that are no settings, through the
  same one try/catch (a blocked storage reads nothing and drops a write; `null` or `''` removes; `mem` keeps a copy for
  this page, read first, as focus mode's and the phones' helper needs). A second def of the same key or store throws.
- The owners keep their values in memory: `labels()`, `cards()` and their like are read a dozen times a frame and never
  read storage or walk the table; only their read at boot (`load`) and their write on a change (`save`) go through the
  store. The menu's signature has no store-wide revision (automatic quality writes `xrAqScale` mid-session; a repaint
  would upload the whole card). The defs of `sfx.js` and `occlusion.js` are declared in the shell's table, so `list()` is
  the same before those modules load; their getters and setters stay theirs.
- The table (47 defs; store key, default, kind, scope where not `device`, link word): sound: `pageMute` `narrationMuted3`
  on (1/0, `sound`), `xrMute` `xrMuted` off (1/0, `sound`), `engine` `soundEngine` auto, `volume` `sfxVolume` 0.75;
  the look: `labels` `xrLabels2` face (room, `labels`), `cards` `xrCards` fixed (room, `cards`), `free` `xrFree` on
  (room, `free`), `sfx` `sfxOn` on (room, `sfx`), `subs` `xrSubs` off (own over room, `subs`), `voice` `narrationOn2` off
  and `xvoice` `xrNarration2` off (own over room, `voice`), `narrRoom` `xrNarrRoom` none (json, own over room); the
  session: `fps` `xrFps` off (`fps`), `body` `xrBody` off (`body`), `hz` `xrHz` 90 (`hz`), `fov` `xrFov` auto (`fov`),
  `scale` `xrScale` auto (`scale`), `auto` `xrAuto` on (`aq`), `rateStep` `xrRateStep` first, `walk` `xrWalk` off
  (`walk`), `turn` `xrTurn` smooth (`turn`), `sharp` `xrSharp2` layer on Quest Browser, else off (`sharp`), `sharpSize`
  `xrSharpSize` half on Quest Browser, else full (`sharpsize`), `occl` `xrOccl` depth (`occl`), `occlSmooth`
  `xrOcclSmooth` on (`occlsmooth`), `anchor` `xrAnchor` off (1/0, `anchor`); the page: `repeat` `storyRepeat` off
  (`repeat`), `slides` `slideshow` off (`slides`), `slidesPer` `slideshowStories` {} (json), `panels` `xrPanels` {}
  (json, room, `panels`), `focus` `pageFocus` on for a phone or tablet, else off (`focus`), `dev` `devMode` off (`dev`),
  `three` `threeRev` '' (developer mode's chooser writes it; the page's first read, before HOST exists, stays its own); the room: `menuShare`
  `xrMenuShare` off (`circle` or removed), `people` `collabPeople` off (`all` or removed), `bodies` `collabBodies` on
  (removed or `off`), `rings` `collabRings` off (`all` or removed), `trackers` `xrTrackers` off (`shown` or removed),
  the preview camera's `pcamSpeed` normal, `pcamKeys` smooth, `pcamMouse` catch, `pcamLabels` and `pcamCards` shown
  (`collabPcam*`), `talk` `talkOn` off, `talkMic` `talkMic` on, `talkRoom` `talkRoom` '', `live` `liveSound` auto.
- Each def's store key is named in exactly one row of the room's reset (`SETTINGS_DEFAULTS` in `shared.js`) or in its
  skip list (`SETTINGS_SKIP`: anchors and the copy of three.js only, each with its reason): every other setting goes back
  to its default there (`shared-rooms.md`, "Everyone's settings back to the defaults").
- Not in the table: the three.js chooser's own read, the chooser's last pick (`extraPick`, `chooser.js`), the
  stories' language keys, the studio's store, `output.js`, the
  bench and the developer tools' own switches. The menu rows, the phone sheet and the dialog still word each setting
  themselves (the page as data is a later row).
- Tests: `node tools/shell/test-settings.mjs` (Node, no browser): the round trip, every def's `load` of every word the
  old code wrote equal to the old getter's read and its `save` equal to the old setter's word (the old code's table typed
  in the test), the device defaults on a Quest and a desktop, the three blocked-storage behaviours; and every def in
  exactly one reset row or the skip list. The smoke block *headset settings* moves every def off its default through its
  setter in airports and in the studio: `collab.state()` stays as it was and only a room-scope def changes the look; the
  room's reset brings all back but the two skipped.

## Labels, cards, free moving and subtitles

- Four headset settings, one each for the whole system (the owner's: system-wide, labels on top and cards in 3D by
  default, name tags with the cards): `HOST.xr.labels()`, the scenes' small labels (`'face'`, the default: on top;
  `'fixed'`: in 3D; `'hidden'`), `HOST.xr.cards()`, the larger ones: the story's two panels (its text and explore panes
  and its play and pause bar), the shell's station cards over the circles and people's name tags (`'fixed'`, the
  default: in 3D; `'face'`: on top; `'hidden'`), `HOST.xr.free()` (free moving, on by default) and `HOST.xr.subs()`
  (subtitles, off by default), set with `HOST.xr.setLabels(m)`, `HOST.xr.setCards(m)`, `HOST.xr.setFree(on)` and
  `HOST.xr.setSubs(on)`, `HOST.xr.sig()` for panel signatures (labels, cards, free moving and subtitles); rows in the
  headset's menu (*Labels: on top* -> *in 3D* -> *hidden* and *Cards: in 3D* -> *on top* -> *hidden*, side by side, each
  press the next, each lit while shown; *Moving: free* / *Moving: facing you*; *Subtitles: on* / *off*) and, in a room,
  in the page's Shared dialog (a Labels and a Cards picker).
  - Labels and cards are independent: labels hidden leaves the cards, cards hidden leaves the labels. In a shared room
    labels, cards and free moving are the room's (key `look`, below), for every headset and page in it; otherwise the
    device's own (`xrLabels2`, `xrCards`, `xrFree` in `localStorage`; the labels under a new key, `xrLabels2`, so every
    device started once on the new defaults whatever it chose before; `xrLabels` is left behind), which keeps a room's
    last value after leaving it. Subtitles (v215; the owner, 26 November 2026: "make subtitles per headset", then "add a
    room default for subtitles too"; until then the room's setting): outside a room this device's own, `xrSubs` (`on` /
    `off`, off by default, the same key as before, so a choice made outside rooms is kept; `#subs=on|off` sets it,
    `HOST.xr.setSubsDevice`, for outside rooms only); in a room the room's default (`look`'s `subs`,
    `HOST.xr.subsDefault()` / `setSubsDefault(on)`: the page's Shared dialog, *Subtitles at the start: on / off*, and a
    full menu's Circles tab) unless this headset chose its own there (`HOST.xr.setSubs(on)`: the menu's Settings row,
    the limited page's row, a phone's sheet; `shared.js` `SUBO`, `HOST.collab.subsOwn()`): never sent, never stored,
    forgotten on joining or leaving a room and as a session starts or ends, and dropped whenever the room's default
    changes, so the staff's switch always shows.
  - `HOST.xr.subs()` is what applies now; a room's default is never kept as the device's own (`keep` leaves `xrSubs`
    alone). Camera mode's and the preview camera's *Subtitles* are their own, as before. `#labels=face|fixed|hidden`,
    `#cards=face|fixed|hidden`, `#free=on|off` and `#subs=on|off` in a link set them. Stories read labels, cards and
    free moving every frame (`xrSettings` in `xrBegin`: `XR.lm`, `XR.cm`, `XR.free`; a shell without them means labels
    on top and nothing free, and a shell without `cards()` the labels' mode for the cards) and put `xrSig()` in
    `sigMain`; the shell alone draws the subtitles. The two sound switches (`HOST.xr.sfx()` and `HOST.xr.voice()`, for
    pages and headsets alike) go the same way, in `look` beside these (see "The two sound switches and the narration switch"); `HOST.xr.sig()` leaves them out (the stories' panels do not show them).
- On the desktop preview camera (v155): its overlay's own *Labels* and *Cards* switches (this device's, never the
  room's): `shared.js` wraps `HOST.xr.labels()` (`'hidden'` there with its Labels hidden; shown, the room's mode, on top
  where the room hides them) and `HOST.xr.sig()`, and draws the name tags and the circles' cards by them; `HOST.xr.cards()`
  and every headset are untouched ("The desktop preview camera" in `docs/agents/shared-rooms.md`).

## The frame rate and the refresh rate

- The frame rate: beside these, a fifth setting that is never the room's but each
  headset's own (`HOST.xr.fps()`, `HOST.xr.setFps(on)`, `xrFps` in `localStorage`, off by default, `#fps=on|off` in a
  link; not in `HOST.xr.sig()`): the menu's *Frame rate: on/off* row (Settings, under Moving and Subtitles), or a double press of B or Y (`buttons[5]` of either controller pressed twice within 0.4 s, `BY` in `sticks`, a button held as its controller
  appears counting nothing; a notice says *Frame rate: on* or *off*; no story uses that button). While on, in
  a headset session only, the shell draws a small read-out low in the view (`drawFps`, `OV.fps`, 0.36 m wide, 1 m away,
  22 degrees under the gaze and 14 to the left, fixed to the head, `renderOrder` 52: over the story and the subtitles,
  under the menu and the notices), drawn again when its numbers change (about once a second): the frames a second (*88 fps of 90 Hz* against the session's refresh rate, below, coloured by it: green within 3 % of it, amber within
  20 %, else red; where the browser says no rate, as before: *88 fps*, green from 70, amber from 55) and the time between frames, the mean and the worst of the last second (the
  shell's own frame callback, `FPS`, as the Debug tab's line), and the story's frame's triangles, draw calls and how
  long its code took (`HOST.perf` in `index.html`: the story's frame function is wrapped inside `HOST.loading.wrap`, so
  the loading scene's fade after it is not counted; while measuring, `renderer.info.autoReset` is off for the whole
  function, so a story that renders twice counts both, and in a headset one render draws both eyes; the shell's things
  in the story's scene, rings, icons, the menu and the read-out itself, are in the numbers; each second's means as
  `HOST.perf.stats()` `{ tri, calls, js, n, at }`; off, nothing is measured or changed). How the read-out reads and the
  numbers on a real Quest are untested.
- The refresh rate. Quest Browser runs a WebXR session at 72 Hz unless the
  page asks for more (Meta's docs; Browser 16.4 and later: `session.supportedFrameRates`, `frameRate`,
  `updateTargetFrameRate(rate)`), so the shell asks. Each headset's own,
  never the room's, not in `HOST.xr.sig()` (`HOST.xr.hz()`, `setHz(n)`, `xrHz` in `localStorage`, 90 by default,
  `#hz=72|90|120` in a link): on each new session (`HOST.xr.watch`, `layerWatch`) and again whenever it changes, the
  highest rate the session lists at or below it is asked for (else the lowest listed); logged through `HOST.collab.log`
  as `frame rate` `{ want, list, asked, got, why }` (`got` the session's `frameRate` once the request has settled, `err`
  a refusal), and the session's `frameratechange` as `frame rate change` (its listener added with `HOST.quiet` set). The
  Debug tab's *Refresh rate: 90 Hz* row (each press the next listed rate, round again; greyed where the browser has no
  frame-rate API, the line beside it saying so) says beside it the session's rate and what it offers (*Now 90 Hz · offers
  72, 80, 90, 120*); the Debug tab's *Frame rate* line and the alignment samples (`sample()`'s `hz`: `{ f, a, w, v }`,
  the session's rate, the one asked for, the setting and the frames a second measured) carry it too.
  `HOST.xr.hzState()` (`{ want, list, asked, got, err, api }`: `api` null before a session was seen, false without the
  API) is for tests. Two developer experiments beside it on the Debug tab, each headset's own, never the room's, by default leaving the story's own: *Foveation: the story's* / *0* / *0.5* / *1* (`HOST.xr.fov()`, `setFov(v)`, `xrFov`,
  `#fov=story|0|0.5|1`: as the story sets it, 0.5 at every story's first `xrBegin`, by default; else the shell sets
  `session.renderState.baseLayer.fixedFoveation` after the story's frame, `HOST.xr.layerStep` from `HOST.loading.wrap`,
  only when its value or the layer changes, so a story that sets its own again is set back; back to the story's, the
  layer's value from before is put back once; `fovNow()` the layer's now) and *Resolution: 100 %* / *90 %* / *80 %*
  (`HOST.xr.scale()`, `setScale(v)`, `xrScale`, `#scale=1|0.9|0.8` or `100|90|80`: three.js r128's
  `renderer.xr.setFramebufferScaleFactor`, read as it makes the layer, so set as each new session is first seen, before
  the story hands it to three.js, and while none runs; the row's line says it applies from the next session,
  `scaleNow()` the one this session was made with). Antialiasing is unchanged. Untested on a headset: what a Quest 3 or
  3S lists and runs at by default, whether it takes 90 or 120 from the page, how heavy stories hold 11.1 ms, and how
  foveation and a lower resolution look and what they save there.

## Automatic quality

- Automatic quality (`index.html`, `HOST.xr`, added by the part `tools/shell/index/05b-frame-rate-and-quality.js` with the refresh
  rate, fixed foveation and resolution, wrapping `HOST.xr.watch` so a new session's rate is asked first; the owner's decisions: 90 Hz is the target, automatic quality is **on by
  default**, every headset drops to 72 Hz first (v151; until then a Quest 3S only), the look changes it makes are approved). Each headset's own, never the
  room's, never in `collab.state()` or `HOST.xr.sig()`: `HOST.xr.auto()`, `setAuto(on)` (`xrAuto` in `localStorage`,
  `#aq=on|off`; the Debug tab's *Automatic quality: on/off* row with a line from `HOST.xr.aq()`, *Level 2 of 5:
  foveation 1, view 100 % · why*). *Foveation* and *Resolution* on the Debug tab now start with *auto* (`FOVS` is auto,
  story, 0, 0.5, 1; `SCALES` auto, 1, 0.9, 0.8; `setFov` and `setScale` take `'auto'`); a value set by hand wins over auto,
  and auto off gives the story's foveation and scale 1. The ladder (`aqFrame`, called from the session's
  frame hook beside the walk): L0 to L5 are fixed foveation 0.5, 0.75, 1, 1, 1, 1 and view scale 1, 1, 1, 0.9, 0.8, 0.7
  (the view scale through `requestViewportScale`, in the dress wrap of `getViewerPose`; without that API, and on a Pico
  (v166: its browser drew the smaller picture small, so everything shrank), the ladder stops at L2; the viewport that came back is logged once, `viewport`). A frame is late when its time is over 1.5 periods of the
  rate the session runs at now; the first 1.5 s, a hidden session, a scene change and a step's settle time are not
  judged. A 1 s window steps down at 4 % late, or at 1.5 % twice running; a window where the script took over 0.6
  of the period is CPU-bound, logged as act `cpu` and never stepped (a lower picture would not help). Ten clean windows
  step up; a step up that fails again within 15 s holds further steps up for 60 s. The level is kept per scene in
  `sessionStorage` `aqLevels`. L4 or deeper for 30 s makes the next session's framebuffer 0.9 (`xrAqScale`); 2 minutes at L1
  or lighter clears it.
- Only a heavy scene steps down, not one hitch (plan row AQ, 8 December 2026). On q3x at the users' defaults
  (`docs/headset-runs-2026-12-08.md` part 29) no story went past L0, but the rate fell to 72 Hz as stories opened: every
  story whose build took over about 1.2 s (lbi, nmd, endo, pet, micro, the ovary, pass, the exposome, ppicell) began
  chapter 2 at 72 Hz, at 30 to 42 % GPU, while the heaviest held 90 Hz in explore (airports 84 % GPU, endo 81 %, the
  exposome 77 %); the Quest 2 (part 27) did the same with lbi's and nmd's chapters and the ovary's explore. Every story
  that built in 1.03 s or less (airports, qubits, mutation, topo, soil, cdk5 and the rest) did not. Two faults: a story's build steps run
  between the loading card's frames after `HOST.busy` is false (the factory has returned), so their slow frames were judged
  once the 1.5 s were over; and the hold after a failed step up was the session's, not the scene's: micro stepped back up
  to 90 Hz about 13 s before the ovary stepped down after its seek (the adb helper's rows: micro back at 90 Hz during its
  picture step, about 404 s into the job; the ovary at 90 Hz through the 2 s wait after its seek, at 72 Hz from its
  measure, about 417 s), so the ovary was held at 72 Hz for 60 s, through its chapter, the next and explore, until qubits
  opened. Since then (all in `aqFrame`, `aqWatch`, `aqWindow`; nothing made a frame):
  - Not judged while a story loads: `HOST.busy`, then until it gives its frame loop (`HOST.loading.ran`), and the first
    3 s of its own frames (a moment, `open`: its first draws compile and upload).
  - The story's moments, read once a frame from its `APP` and `CH` (`HOST.cur.collab.APP`, `info.chapters()`, taken once
    a story): its clock moved other than by playing (more than the frame's time plus 0.25 s, or back: a seek, a chapter
    jump, an arrangement's skip, the start again), its mode changed (story, explore) or a chapter began (played into).
    The next 2.5 s are not judged, longer while its sets still build between frames (`GL.jobPend`, `buildTurn`'s) or wait
    to go to the card (`PRIME`'s queue), as `info.building()` says (the info kept once a story), up to 6 s after the moment. The narration's `seeked()` sees the same jumps but only
    in a story with a recording; the shell reads the clock instead. A window at 1.5 % just before a moment does not make
    two in a row with one after it (`aqMoment` clears it).
  - A hitch is let pass: a window that would count against the scene (1.5 % late or more) for one or two late frames in
    one run (late frames one after another), its other frames on time (their mean within 1.1 periods). It counts as a
    clean window (towards the 3 or 10 that step up), while fewer than 6 of the last 10 judged windows were hitches let pass
    (`AQ.hm`, a bit a window): a hitch every other second never steps; one in every window is judged on its numbers from
    the seventh (at 1 s windows two late frames are 2.2 %, so the eighth steps). A window with a late frame that is under
    1.5 % anyway (one late frame of 90) is clean, as it always was. Logged as act `hitch` (`lateN`, `runs`, `max`, `rest`,
    `hitch: true`, `count` since the last line, `recent`: the hitches among the last 10 windows), at most every 10 s.
    (The review of plan row AQ: the builder's first rule let a hitch pass only after a window with no late frame and
    counted it neither clean nor bad, so a single late frame, clean before, held a step up back.)
  - A scene slow all through still steps: where the session says its rate (`frameRate`; a browser without one may run at
    72 Hz while 90 is assumed), a window with a late frame whose other frames average over 1.1 periods counts as one at
    1.5 %, so two in a row step down (14 ms frames at 90 Hz with one late a second, 1.4 %, step to 72 Hz, where 14 ms is
    on time). A steady pace with none late is the display's own (13.9 ms frames reported at 90 Hz just after a rate
    change), not a slow scene.
  - A step down within 8 s of a moment is soft: taken back after 3 clean windows instead of 10, so a story that can hold
    90 Hz is back within a few seconds, and a step up it follows holds nothing (the moment explains it). Back at the top,
    or a step down that is not soft, and the ten count again; the 60 s hold after a step up that fails stays. A scene
    heavy all through can go soft down, up after 3 windows and down again; that second step down, no longer soft, holds
    the next step up for 60 s.
  - Each step's `auto quality` line carries the deciding window: `lateN`, `runs`, `n`, `rest` (the others' mean, ms),
    `hitch` (false on a step down), `often` (a hitch's shape judged because hitches came too often), `recent`,
    `hitches` (let pass since the last step), `soft`, `after` (the moment) and `ago` (s). `HOST.xr.aq()` adds `soft`,
    `hitches`, `recent`, `moment`, `ago` and `quiet` (ms); `aqTest` takes `hitch`, `often`, `rest`, `open`, `moment`,
    `build`, `soon`, `upSoft` (the shipped values in `AQT0`: 2, 6, 1.1, 3 s, 2.5 s, 6 s, 8 s, 3).
  - The hold and the last step up are a scene's own (`aqCalm` at each scene, session and reset): a new scene starts with
    none.
  - Why the ovary stayed at 72 Hz, and whether this brings it back: its step down came about 4 s after its chapter 2 seek
    (its 10 s measures then carry a run of two late frames, 30.7 ms worst, and one of 23.1 ms), and micro's step up about
    13 s before held it for 60 s. The hold alone explains it: job `20261208-211905-gr5n`'s steps and VrApi rows put the
    ovary at 72 Hz from about 416.6 s (its chapter 2 measure) to qubits' open at about 470 s, 53 s, inside the hold, which
    ran to about 476.6 s; its frames there were light (*into chapter 2* 1 missed in 10 s, explore 0 missed, VrApi 2 stale
    frames in each of the 8 s wait and the 10 s rays), so clean windows came and only the hold kept it down. Its single
    stalls do not recur every window (on q3u 37.6, 40.8 and 30 ms frames tens of seconds apart, part 25). Under these rules
    the seek's first 2.5 s are not judged (up to 6 s while its sets build: the ovary builds hidden sets between frames), a
    lone run of one or two late frames is a hitch, a step down taken anyway is soft and comes back after 3 clean windows,
    and micro's step up holds nothing in the ovary. Untested on a headset: part 29's plan again on q3x, part 27's on a
    Quest 2.
- The refresh rate as a ladder step (the owner, 16 November 2026: "fallback first to 72 fps before reducing resolution
  etc"; until v150 only a Quest 3S dropped to 72 Hz first): taken only where the session lists 72
  Hz, has `updateTargetFrameRate` and the wanted rate is above 72. `rate3S(ua)` (`/\bQuest\s?3S\b/i` on the user agent: a
  plain Quest 3 is not a 3S; kept for the logs and tests, no longer deciding the default); `HOST.xr.rateStep()` is `'first'`
  (L0 at 90, L0 at 72, then L1 to L5 at 72: the default on every headset since v151), `'last'` (L0 to L5 at the wanted
  rate, then L5 at 72; the default on a Quest 3 until v150) or `'never'` (`xrRateStep`,
  `setRateStep(v)`, `rateSteps()`); stepping up reverses the order, so the wanted rate comes back last. `hzAsk`
  asks the lower of the two while the rate step is down; each rate step is logged as `auto quality` and as `frame rate`
  (why `auto quality`); the next 2 s are not judged.
- Logs and hooks: `HOST.xr.aq()` (`{ level, fov, vs, why, auto, rate, low, rateStep, vsApi, steps, next, noUp, clean,
  soft, hitches, moment, ago, quiet }`: since plan row AQ a soft step, the hitch windows let pass since the last step, the
  story's last moment (`open`, `jump`, `story`, `explore`, `chapter`) and how long ago in ms, and how long frames are not
  judged yet), each step's `auto quality` line with the deciding window's `lateN`, `runs`, `rest` (the other frames' mean,
  ms), `hitch: false`, `hitches`, `soft`, `after` (the moment) and `ago` (s), `up`'s `clean` (the count it took),
  `aqTest({ win, up, hold, warm, settle, upFail, rate, minN, deep, light, cpu, late, hitch, rest, open, moment, build, soon,
  upSoft, reset, next })` (null restores the defaults, `AQT0`) and `frameTimes()` (`{ p50, p95, max, late, n, js, jsMax, calls, tri, fov, vs, level, hz }` over a 10 s ring, null
  under 5 frames or with no session; `HOST.perf` measures the story's frame whenever a session runs with auto on). `shared.js`
  writes a `frame times` log line every 10 s of a session and `sample()` carries `pf`; occlusion's log counter must skip
  these (they carry their own `n`). The relay keeps a headset's log when the request brings the relay's password (Authorization
  or `?token=`) in place of the log token (`saveLog` in `relay/api/logs.mjs`; `--public --logs` starts with no log token when a password is set; a
  log without the password is 401; the password is in no log line): `relay/test.mjs`, "--public: a log with the relay's
  password". Untested on a headset: every threshold and step (4 %, 1.5 periods, 10 clean windows, the levels' look; plan
  row AQ's hitch, 1.1 periods, 3 s, 2.5 s, 6 s, 8 s and 3 clean windows),
  whether `requestViewportScale` is there and honoured, how a 3S behaves at 72 Hz and whether a step is seen, the gain.

## Sharp text: the modes

- Sharp text (v174; on by default since v175, *layer*, in Quest Browser only since v176; the menu too since v177; the owner, 20 November 2026, after the rendering lab's composition
  layers, "a trick to make text supersharp in vr and ar on quest", and after trying v174 on a Quest: "the sharp text
  works ... all of them do it so just use the cheapest one per default"; v177: "sharp text is also important in ar, it is
  ok that it does not hide in that case, also make the menu use the sharp text feature"): the story's two panels (its
  text, 1024 x 1200, and its play bar, 1024 x 176: the same in every story and page, `HOST.cur.panels()`) and the
  shell's headset menu (720 x 1920, `HOST.collab.sharpMenu()`, v177) shown as WebXR quad layers. The headset's compositor samples a
  layer's canvas once, at the display's resolution, as it warps for the lenses; a panel in the scene is drawn into the
  eye buffer first (its resolution, the framebuffer's scale, fixed foveation) and that picture warped again. No story
  changed: the shell does it all (`index.html`, after the stick moving's module). Each headset's own, never the room's:
  `HOST.xr.sharp()`, `setSharp(v)` (`xrSharp2` in `localStorage`, a new key in v175 so every device starts once on the
  new default, v174's `xrSharp` left alone; `#sharp=layer|text|front|off`), `sharps()`, `sharpState()` (`{ v, can, live,
  layers, order, dropped, next, shown, err, ms, size }`: `order` the session's layers, `behind` or `front`; `dropped` why
  the VR ladder dropped the layers, or empty; `next` the value needs the next session). The size key `xrSharpSize`
  (`#sharpsize=half|full`) did not change with v175's new key: a stored value wins over the browser's default. The
  Settings tab's *Sharp text* row under My body (the Debug tab's, under Automatic quality, until v176: it took that tab
  over the smoke test's 1,500 px): each press the next of *off*, *layer*, *for text*, *in front*,
  then *off* again (while `dropped` is set and the value is not off, the press asks for the layers again instead); its
  line: *2 layers shown · a write 1.2 ms*, *In front: from the next session* (or *Behind: ...*), *As ever: press again
  to compare* (off in a session that has layers), *Off: the story panel drawn as ever*, *From the next session*,
  *Dropped: ... Press to try again*, *No WebXR layers in this browser*, or *Not this session: ...* with the reason.
  The values:
  - *layer* (`'layer'`, the default in Quest Browser): behind the scene, a hole in the eye buffer (below). The cheapest
    that keeps the rays, their dots, labels and the menu over the panel: the same eye buffer work as the panel drawn as
    ever (its one draw, blended to a hole) and one quad a panel for the compositor (Meta's numbers for a Quest 2: about
    0.1 ms a layer, plus about 0.6 ms for each screenful it covers; a hidden layer still pays the 0.1 ms, so v175 makes
    only the two a value needs).
  - The default by browser (v176, `sharpDefault(ua)`): *layer* where the user agent says `OculusBrowser`, where it was
    tried; *off* in any other browser until set there. Quest Browser takes a quad's width and height as half extents (the
    lab's finding, and the owner's Quest showed the right size); the spec's are full, so a browser that follows it would
    show the text in the middle quarter of a dark panel. So `full` (the size) is off in Quest Browser and on elsewhere
    unless `xrSharpSize` (`#sharpsize=half|full`) says otherwise.
  - *for text* (`'text'`): the same with quality `'text-optimized'`, the compositor's own filter for reading (on a
    Quest, supersampling and sharpening: more compositor work every frame).
  - *in front* (`'front'`): over everything, the panel drawn into nothing in the eye buffer; no hole, so it does not
    need the compositor to use the eye buffer's alpha (a fallback for a headset that does not), but it covers the
    rays, their dots and the menu where they cross it.
  - *off* (`'off'`): the panels as ever. **Off as a session starts changes nothing**: no feature asked, no layer.

## Sharp text: the session, each frame, the menu and the panel

  - The session: any other value asks for the optional `'layers'` feature where the browser has quad layers
    (`XRWebGLBinding.prototype.createQuadLayer`) and the VR ladder has not dropped them (`request`: added to every
    rung's list, VR and AR). When the session enabled it, `sharpPrep(s)` (in `request`, before the story gives the session to three.js) takes a
    `'local'` space and wraps the session's `updateRenderState`: three.js's first call (`{ baseLayer }`, in its
    `setSession`) goes in as `{ layers: [main, foot, three.js's XRWebGLLayer] }` for *layer* and *for text*, or `[three.js's
    XRWebGLLayer, main, foot]` for *in front* (v174 made all four for comparing in one session; v175 only the two the
    value needs: half the layers' memory). The spec allows an XRWebGLLayer in the list; layers added mid-session blacked
    out the lab's WebGPU view, so they go in at the start. Anything refused (no binding, `createQuadLayer` or the list) falls back to three.js's own call, the
    reason in `err` and logged (`sharp text`). The layers: `XRWebGLBinding.createQuadLayer`, `layout: 'mono'`, `RGBA8`
    (the canvas's colours as they are; the lab found `SRGB8_ALPHA8` too dark), each the size of its canvas.
  - three.js r128 reads `renderState.baseLayer.framebuffer` every frame, and the spec makes `baseLayer` null once
    `layers` is set: the session gets an own `renderState` getter (the prototype's, its `baseLayer` the XRWebGLLayer
    while the layers are this session's), so three.js, the shell's foveation and every story's `fixedFoveation` line
    work unchanged.
  - Each frame (`sharpStep(f)`, `HOST.loading.wrap` after the story's frame; the loading scene's own loop calls
    `sharpStep(f, true)`: nothing on show while the next story builds): a shown panel (it and every parent up to the
    scene visible) gets its layer placed from its world matrix in `HOST.xr.poseSpace()` (the space three.js's poses are
    in: the stick moving's offset space while you travel, else three.js's own; three.js's world is that space, as no
    story's camera has a parent), width and height half the panel's (Quest Browser takes half extents, as the lab found;
    `#sharpsize=full` or `setSharpSize('full')`, `xrSharpSize`, for the spec's full ones), quality `'text-optimized'` for
    *for text*. It is written (`getSubImage`, `texSubImage2D` of the canvas, flipped and premultiplied, every GL state it
    touches put back; `UNPACK_ROW_LENGTH` put back to 0, not read: Chromium's GL client keeps no copy of it, so its read
    waited for the GPU process to run the frame's commands, 1.5 ms on average and up to 5 ms a write on a Quest 3, the v346
    traces of plan row M2b, single-frame hitches; this holds while no file of the app leaves it set between frames
    (three.js r128's `copyTextureToTexture3D` puts its own back: a newer three.js or a new part that sets it must too);
    the other values it reads are answered in the page; the bench switch `sharp.read`, 1, reads it as before, for an A/B
    job; never read it again) when it has nothing yet, when the compositor asks (`needsRedraw`) or when the panel was drawn
    again (`P.nd`), at most every 100 ms (or 20 times a write's mean time while writes are slow), and (v399, the bench
    switch `engine.strips`) not while the panel's card is held after a chapter's change: from the frame its paint is put
    off (`P.stw`) through its strips (`P.stq`) and the frame of its last strip (`P.stf`), so the write comes the frame
    after the last strip at the earliest, never with the paint, a strip or the mipmaps; the foot's layer is held with the
    main card's (`held(P, f)`; "A chapter's card in strips"); (v401, the bench switch `engine.split`, off by default since v402 after its q3x A/B across real chapter changes lost, `docs/headset-runs.md` part 126; when on) the
    same stamp holds it through a whole paint's frame and the next frame's send, so the write comes the frame after
    the send ("A card painted in one frame, sent the next"); never held: a layer with nothing yet and one the compositor
    asks for (a lost layer would show through the hole; the menu's whole drawing, `P.nv`, is its own); `getSubImage` throws until the updateRenderState took effect, so a failing layer puts its panel back at once and is tried again (see
    "When things go wrong").
  - The menu (v177): a third layer, 720 x 1920, behind the scene only (*layer*, *for text*): last of the three in the
    session's list, so the compositor draws it over the panels' layers (its `renderOrder` 53 orders only its hole in the
    eye buffer). *In front* (a fallback) leaves the menu in the eye buffer: a menu layer in front would cover the Story
    tab's mirrors, the notices and the rays that point at it. `HOST.collab.sharpMenu()` (`shared.js`) gives its canvas, mesh, a count that moves
    whenever the canvas changes (the texture's `version` plus `patched`: a full send or a patch, a hover light or a Debug
    read-out) and `f`, the part of the canvas shown: the menu shows only its top `vis` rows (`showTop`: the texture's
    repeat and offset, the mesh's `scale.y`), so its layer holds the whole canvas (`drawPanel` clears it, so the rows
    below are clear) and its quad is the whole canvas's, its top edge where the mesh's is. Null while the menu is
    closed: its layer out of sight at once. A write sends the whole canvas (5.5 MB; a layer's images rotate, so a patch
    would land on an older one): at once when the menu was drawn again whole (`nv`, the texture's version: a tab, a
    page), else at most every 50 ms for its patches (a button's light as you point, the Debug read-outs; 10 times a
    write's mean time while writes are slow); its hole is the menu's own material, cropped as it is shown. The Story tab's mirrors of the story's panels and the notices over the menu are drawn in the eye buffer, over
    the hole. Not layers (yet): the Stories screen's cards, the subtitles, the notices, the station cards. (Those cards'
    colour bar is clipped to their rounded outline since v202, `drawLandCard` and `shared.js` `drawCard`: square, it
    poked past the corners, the owner's note of 25 November 2026.)
  - The panel's own material (no new mesh): behind (*layer*, *for text*) it erases the eye buffer where it is, by its
    canvas's alpha (custom blending: zero, one minus source alpha, for colour and alpha; its depth settings as the Cards
    setting has them), so what stands in front of the panel (Cards: in 3D) or is drawn after it (on top: the rays, the
    labels, the notices) still covers the layer, and the menu, a layer itself since v177, is over it by its place in the
    list; in front it draws nothing (zero, one) and the layer covers everything,
    rays and menu too. The material changes only once its layer has the panel, from the next frame, and a layer goes out
    of sight (a millimetre wide, a kilometre under the floor) a frame after its panel is drawn as ever again, so the hole
    and the layer never part; a panel or menu not drawn at all (hidden, closed, the next story building) takes its layer
    out of sight at once (v177). *layer*, *for text* and *off* switch live in a session with layers behind; *in front* (or
    from it) applies from the next session (`next`), the panels drawn as ever meanwhile. A session started with *off*
    has no layers until the next.

## Sharp text: when things go wrong, and what was tried

  - When things go wrong (v176): a layer that cannot be placed or written puts its panel back in the eye buffer at once
    (no hole without its layer); after 90 failures in a row it is tried again every 2 s, never given up for the session.
    Writes come further apart while they are slow (100 ms, or 20 times a write's mean time). A later `{ baseLayer }` (a
    second `setSession`) replaces the list: the layers are dropped, the panels drawn as ever (`err` *a new base layer*).
    The VR ladder (`xrSteps`, "what a headset session asks for") drops `'layers'` first: a VR session that asked for
    them and closed by itself within 10 s (or whose page went with it) makes the next ask without them (`noLayers`,
    `HOST.xr.layersDropped()`, the reason on the Settings tab's line, *Dropped: ... Press to try again*), before its
    list gets shorter. A session counts as one with layers when it was granted them (`enabledFeatures`, kept as `X.lay`
    as it starts). Since v202 it takes two such sessions in a row (`layFail`, back to 0 once a session with layers lasts
    10 s), it drops them in VR only (AR always asks: the drop held for AR too until v202), and a drop stored before v202
    is forgotten once (`lv: 2` in `xrSteps`). The drop holds until that press or a value set by hand asks for them again
    (`layersAgain()`). `features()` and `line()` (Sound check's *VR asks for*) include `'layers'` when it is asked for.
  - The developer notebook's pictures (`notes.js`, read back from the eye buffer, which has a hole where a layer is):
    `HOST.xr.sharpPause()` draws the panels as ever for 600 ms and says whether the frame just drawn had no hole; the
    notebook takes its picture once it does (a frame or two later).
  - Tried on a Quest (v174, the owner: "the sharp text works ... all of them do it"): so Quest Browser takes the
    XRWebGLLayer beside quad layers and uses its alpha behind them (else *layer* would show a black panel); no wrong
    size was reported, so half extents hold there. Untested: other headsets and browsers (they may refuse; the Debug tab
    says why and the panel is drawn as ever) and v176's fallbacks (the ladder dropping the layers, a failing layer
    retried, the notebook's pause), tried only with a pretend headset. In AR a layer behind the scene is not covered by
    the real world's occlusion (a hand before the panel shows the panel): kept on in AR all the same (the owner, v177:
    "sharp text is also important in ar, it is ok that it does not hide in that case"). The lab:
    `webxr-user-studies/web/lab/layers.js` (not in this repository). Tests: `smoke.mjs --only 'sharp text'`.

## Two more settings: real-world occlusion, and your menu shown to your circle

- Real-world occlusion: a sixth setting that is each headset's own, never the room's, *Real world hides: yes* (the
  default since v195: the live depth alone) / *yes, with the room scan* / *room scan only* / *nothing* on the menu's
  Settings tab (under My menu), and beside it, only in AR, *Smooth edges: on / off* (v195, on by default since v196, `xrOcclSmooth`,
  `#occlsmooth=on|off`); see "Real-world occlusion" below.
- Your menu shown to your circle: a seventh setting, each headset's own and never the room's (`MSH` in `shared.js`,
  `xrMenuShare` = `circle` in `localStorage`, off by default; not in `HOST.xr.sig()`, no link option): the menu's *My
  menu: only me* / *My menu: my circle* row (Settings, under Frame rate, a note beside it). While on, the menu open and
  this headset lined up at a live station in a shared room (`menuShareTo`), the other headsets at that station see it
  where it floats here; never while the relay's password page is open (it shows the password as it is typed: the menu is
  closed for the others meanwhile). It goes out as quiet effects on the station's channel (`e.<station>`, type `@menu`,
  which the shell takes for itself in `onFx` and never passes to the story; nothing stored, no `FORMAT` change): the
  menu's pose in room coordinates (`{ k: 'pose', p, q, w, h, n, ts, m }`: its top edge's middle, which it hangs from,
  its turn, its width and height in metres, the number of its latest picture, the relay's time, `m: 1` while it moves)
  at most every 200 ms while it moves, once more as it comes to rest and once a second while still; a picture of what it
  shows (`{ k: 'pic', img, ... }`, the pose too: the drawn part of its canvas, only the height the tab uses, with the
  Story tab's copies of the story's panels drawn in where they show, on a dark ground) as a JPEG data URL, made smaller
  and coarser step by step (`MSH.steps`, 540 px wide at quality 0.75 down to 180 at 0.3; the next starts at the step
  that fitted, a step finer when it came well under) until it is under 47 KB (the relay refuses effects over 64 KB),
  sent only when what it shows changed (`menuSig`: the menu's content, `cver`, counted by `drawPanel` with the light of
  the button pointed at left out, the mirrored panels' texture versions and the height shown) and at most every 1.5 s
  (`MSH.picMs`), or when only that light changed at most every 4 s (`MSH.hovMs`: a ray moving over the buttons redraws
  the menu all the time, and every picture goes to everyone in the room), encoded with `toBlob` off the frame, and never
  sent when its bytes are those of the last one made (what `cver` follows changes more often than what a tab shows;
  `menuSent().same` counts them; the Debug tab's read-outs, drawn on their own, move no `cver`: a picture shows them as
  they were when it was made); and `{ k: 'closed' }` once when the menu closes, the setting goes off, the station
  changes or the session ends (`menuShareEnd`).
  - A headset at that station whose latest picture is older than the pose says (`n`) asks for it (`{ k: 'want', to }`,
    at most every 1.5 s) and gets the last one made (also when a newer one did not fit); only a headset at that station
    keeps a picture (`menuIn`), so one that walks in later asks. Every other headset at the same live station draws it
    (`drawMenus`, `MENUS`) as a plane at that pose in the room (`OV.room`), smoothed as others' moves are (`bufAt` with
    `MIX.menu`), the picture's own shape, its corners cut round, two faces back to back so it reads the right way round
    from either side (from behind, left and right are swapped against the person's ray), depth-tested so what stands in
    front hides it, `renderOrder` 49.5 on its meshes (after the station cards set on top, under the story panels set on
    top, the subtitles, the read-out and your own menu; its group's stays 0, as three.js r128 sorts by a group's order
    before an object's own), a tag over its top edge with the person's name by their colour (*Anna's menu*); never
    pointable or pressable; gone 3 s after its last sample (`menusExpire`) or at once on `closed` (the log's `menu gone`
    says why: `closed`, `quiet` or `room`; a `closed` for another station than the copy's, or with no copy, is `menu
    closed ignored`).
  - Pages draw nothing; the Shared dialog's people list says *showing their menu*. `HOST.collab.menuShare(on)`,
    `menuSent()` (`n`: pictures made; `pics`: pictures sent, a want's answer, an old picture sent again, among them;
    `at`, `ns` and `cv`: when each was sent, its number and the `cver` it shows; `cur`: the last picture made shows what
    the menu shows now), `menus(full, px)` (`px` false: no pixels read back) and `menuShot(master)` (the picture as it
    would be made now) are for tests. The picture is made with `toBlob` given 2 s and its `FileReader` 2 s (`inTime`:
    one that never calls back held every later picture), and where either gives nothing, with `toDataURL` at once
    (`jpegUrl`); `MSH.how` keeps why, the log's `menu share` line says it, and the Settings row's note says who sees it
    now (`menuShareSays`: *Shown to Anna, Ben*, *Nobody else is in this circle now*, *Not shown: go into a circle
    first*, *Not shown yet: this headset is not lined up with the room*, *Not shown: this headset could not make a
    picture of it* after two failures, `MSH.bad`).
  - Untested on a headset: how the picture reads at a few metres, its cost (a JPEG made in the page at most every 1.5 s,
    about 45 KB to everyone in the room each time: the relay, and a peer-to-peer room's host, send every effect to every
    member, so with the Story tab of a playing story shown, its clock changing every second, about 30 KB a second to
    each of them), and Quest Browser's `toBlob`.

## Moving with the sticks

- Moving with the sticks (`index.html`, after `HOST.xr`: the part `tools/shell/index/06-sticks.js`): an eighth setting, each headset's own, never the room's and
  never in `collab.state()` (`HOST.xr.walk()`, `setWalk(on)`, `xrWalk` in `localStorage`, off by default, `#walk=on|off`
  in a link; not in `HOST.xr.sig()`). Turned on and off by the left stick clicked twice within 0.4 s (`sticks` in
  `shared.js`, a notice *Moving with the sticks: on* / *off*; the right stick clicked twice is kept for the extras,
  bringing out or putting away an extra (the spaceship, the cat), or asking which of them ("The chooser" below), and while one holds that stick its press counts only at its middle: "Extras" below) or by the menu's
  *Moving with the sticks* row (Settings, under Moving and Subtitles). Both clicks must be on the same stick: a click of
  each within 0.4 s (or both at once) counts as one click, which opens or closes the menu; a single click acts only once
  0.4 s have passed with no second click of that stick. While an extra holds the right stick (a
  spaceship flying, the cat out) its 30 degree turn rests (the thumb sits on A), the left stick still moving you. It applies (`HOST.xr.walking()`) in a VR session (not AR:
  there you walk for real), not while this headset is in a shared room's real room with the others (the room's frame and
  the others' view of you need where you really stand there) and while the story on show does not move you itself
  (`ownSticks: true` in its returned object, which no page says); `HOST.xr.walkWhy()` says why not (`'ar'`, `'room'`,
  `'own'`, `'none'`, `'session'`; `''` it applies), and there a double click says so in a notice and the menu's row is
  greyed with the reason under it (`'room'`: *Not while you are in the room with the others: there you walk for real.*).
  - A page that switches its sticks with it (`sticks: { say(on), note }` in its returned object; the studio, "The
    studio's two stick modes" below) has it apply in VR in a shared room too and moves you itself while it applies
    (`HOST.xr.walkSelf()`: the shell's travel stays as it is, never stepped, so the two never fight); `say(on)` gives
    the double click's notice and `note` the menu row's line in its own words. The left stick moves you along the floor
    where your head faces (1.5 m/s at full push, a dead zone of 0.2, the rate the push's square past it), the right
    stick turns you about your head as *Turn* says (v202, the owner, 25 November 2026: "make the left stick continuous
    instead of like in angles", meaning the turning stick): *smooth* (the default) turns you as long as it is pushed, up
    to 90 degrees a second at full push (a dead zone of 0.15, the rate the push's square past it, by the frame's time),
    *steps* 30 degrees on a flick past 0.6 (again once it is back under 0.3), as until v202. `HOST.xr.turn()`,
    `setTurn('smooth'|'steps')`, `xrTurn` in `localStorage`, `#turn=smooth|steps`; this headset's own, never the room's;
    on the menu's Settings tab the row's button became half a row, *Stick moving: on/off* (it read *Moving with the
    sticks: on/off*), with *Turn: smooth / steps* beside it (`turn`; the tab had no room for another row: the smoke test
    keeps it under 1,900 px) and the line under them saying which (there is no page twin: moving with the sticks is a
    headset setting), and the notes' context lists it (`settings.turn`, with `sharp`).
  - The studio's own moves (`stickMove`, and its own walk, `stickWalk`) follow the same setting (`turnSmooth`,
    `tools/studio/engine/e8_xr.js`). A controller whose grip is held (`squeezestart` and `squeezeend` on the session, or
    its button 1) keeps its stick for the story (a carried scene's reach) and moves you not at all meanwhile; the free
    hand's stick still moves you while the other hand carries a scene (how that feels, comfort above all, is untested).
    How: three.js r128 has no `setReferenceSpace`, so the shell hooks the session's own `requestAnimationFrame` (in
    `HOST.xr.watch`, as `HOST.session` is set, before three.js starts its loop) and, before any callback of a frame
    reads it, puts its own `getViewerPose`, `getPose` (for an input source's ray or grip, or a hand's joint),
    `getJointPose` and `fillPoses` on that frame object (instance-level: a Proxy fails WebXR's brand checks), each
    answering for three.js's reference space from `base.getOffsetReferenceSpace(T)`, `T` the travel's inverse as an
    `XRRigidTransform`, made again only when the travel changes.
  - Other spaces are left alone: an anchor's pose stays in the real room (an anchored place stays put and you move past
    it), as do `HOST.room`'s own spaces and the room scan's. The travel stays when the setting is turned off (you stay
    where you moved to), and goes at the session's end, once a shared room is joined and while in the room with the
    others (below). Stories need nothing for the move: their head, controllers and rays, the menu, the sounds' listener
    and the subtitles all follow three.js's space; their own stick use (an explore view's spin and zoom) waits while
    `xrWalking()` is true (the same line in every story). `HOST.xr.travel()` (`{ space, x, z, yaw }`) and `walkReset()`
    are for tests; `HOST.xr.toReal(v, q)` and `travelShift(yaw, x, z)` are for `shared.js` (below). Untested on a
    headset: how it feels on a Quest (comfort, the speed, the turn), and an anchor placed while moved (made at the moved
    coordinates in the real room, so the next session finds it elsewhere).

## Moving with the sticks: in a room, and the studio's two modes

- In a shared room, elsewhere. It applies to a headset elsewhere in a room (`HOST.collab.here()` false: VR answered
  *Somewhere else*, or not answered yet, since a VR headset counts as elsewhere until it says otherwise), and is
  `'room'` for one in the room with the others (AR, VR answered *In this room* or *I am in the room*, the PC's Index the
  trackers see) and for any headset in a room on this device alone (`C.local`, where `here()` is true by design: its
  circles stand on this headset's real floor, and the room goes to a relay as soon as one answers, where the others line
  up with that floor). A `shared.js` without `here()` (an older one) gives `'room'` in any room, as before. Each
  headset's own setting still: nothing in the room's keys, no `FORMAT` change. Why it works: a headset elsewhere has its
  own floor as the room (`ownFrame`, made from where three.js has its head as it joins), and the room's frame keeps the
  real numbers of `HOST.room`'s own spaces, so the circles, cards, icons and people stay put in three.js's space while
  the sticks move the head and controllers through it.
  - Everything of yours the room reads follows the head three.js has: your presence's head, heading, rays and grips (so
    the others see you move, smoothed as any move), the circles you walk into (also Back to the lobby with the circles
    asked first), the studio's behaviours (`heads()`), the sound zone. What compares your head with the real floor's
    origin or spaces takes the travel back first (`HOST.xr.toReal(v, q)`, `realHead` in `shared.js`): the check for an
    origin that jumps (`originCheck`, so a stick's move or a 30 degree flick is never a jump and never asks to
    calibrate), the shared space at the head, the PC's trackers' history of the head (`trkHist`) and the logged samples
    (`sample`, which also logs the travel). A reset of the room's floor with its transform (a recentre, waking:
    `floorReset`) moves the travel with the room's frame (`HOST.xr.travelShift`, the transform carried into three.js's
    space by `R.lf`, then T M T^-1), so you stay where you were in the room. Re-align for a headset elsewhere makes the
    room round where three.js has your head now, as before.
  - The travel goes when a room is joined (or another: the code changes, so its frame is made from where you really
    stand), whenever this headset is in the room with the others (the answer changed to *In this room*, the trackers),
    at the session's end and in AR (never there); it stays while elsewhere, through Recenter at a station (the station's
    scene and panel, as ever) and on leaving the room. The double click's notice says *The others see you move* there,
    and the menu row's note that it works in this room because you are elsewhere. The studio is unchanged: it moves you
    itself (`walkSelf`). Untested on a headset: how moving through a room's circles feels, how the others see a moving
    avatar over Wi-Fi, a real recentre or wake while moved.
- The studio's two stick modes. The same setting (`xrWalk`), not one of the studio's own: a double click of the left stick then does the obvious thing
  everywhere (on: the sticks move you, in the studio as in every story; off: each page's own sticks, which in the
  studio are its walk, turn and steer), and the menu has one row for it. Off, the studio's own sticks as before (its
  VR walk and 30 degree turns with nothing carried, steering a carried item, scrolling the pane under the ray). On, in
  VR, the sticks move you by the shell's numbers wherever the ray is (the pane scrolls by Up and More) and also while
  something is carried: it stays in the hand and comes along (carry something far across the scene, turned with you),
  the sticks no longer steering it. The studio moves you itself (`stickMove` in `tools/studio/engine/e8_xr.js`, before
  any carry each frame): its scene moves (`XR.walk`, as its own walk does), so its panels stay with you as in its own
  mode, and the same in a shared room, where the others see you where you really stand (your presence is your real
  head; the shell's travel is never used in the studio). Switching keeps where you are (`XR.walk` stays); Recenter takes
  it back, at a station too. While a path is recorded the sticks move nothing (`REC`: the scene moving under the hand
  would go into the path), and a story's travel left from before is taken back as the studio comes on show (the
  shell's `step`, the page's `sticks`). Known limit: a two-hand carry of a group while moving may drift by the move
  (one hand carries it right). The notice says *Sticks: moving you* or *Sticks: the studio's*, as do the menu row's note,
  the item card's line under *Carry it* and the foot panel's hint. AR: you walk for real; the double click says *Not in
  AR*. Untested on a headset: switching on a Quest, carrying something far while moving, how a carried item turned
  with you feels.

## The sticks while carrying (v270)

The owner, 3 December 2026: "ok lets make the left stick turn about the axis facing us instead. and we flip the sticks left
right functions when the trigger is pressed so that one handed can still access all options"; "then we make this stick
behaviour when an item is grabbed the same as this in all stories too"; "the stick should always turn an item around its own
axis". The studio had it first (v269, `docs/agents/studio.md`, "holdSticks"); since v270 a story's carried scene and panel
have it too, from the same parts (`tools/engine/e5_xr.js`: `HOLD`, `holdDz`, `holdTrig`, `holdInit`, `OWN_ORDER`, `ownNear`,
`ownUp`, `ownFacing`, `ownTurn`, `ownIdx` are pasted byte-identical into the studio, which `tools/engine/all.mjs --check`
proves, "13 parts the studio shares"). The stories' own parts, which the studio does not paste (it has its own of the same
names for items, groups and paint mode): `steers`, `stkCarry`, `trigOnly`, `trigFree`, `holdStick`, `HS`, `holdSticks`.

- **What the sticks do while a grip carries the scene** (`carry`, `xrGrab` in e5_xr.js). The size stick (the left
  controller by `src.handedness`): up and down size it (`XR.size`, a quarter to four times, twice the size in 1.5 s; the
  middle stays in the hand), left and right TILT it about its own axis that faces you, with Free moving on. The push stick
  (the right): up PUSHES IT AWAY along the carrying ray and down pulls it nearer (the stories' old stick was the other way:
  up was nearer; the owner asked for the studio's rule everywhere), left and right spin it about its own upright axis.
  Every turn is about the scene's own axes through its own middle (the placement point, `globeBase + globeOff`), and the
  turns are kept as `G.sq` on the right of what the hand gives, so the hand's turning, the sticks, the size and the reach
  compose with no drift. The rates are the studio's: dead zone 0.2, then the rate rises with the square of the push;
  `HOLD = { dz: 0.2, grow: LN2/1.5, turn: PI/2, push: 1.5 }`.
- **The carrying hand's trigger swaps the two sticks' whole roles** (`holdTrig`), so one hand reaches all four. It is then
  only a modifier: `trigOnly` stops it pressing, dragging a slider or picking (`xrController`'s selectstart and selectend,
  `xrPoint`), and `trigFree` drops whatever that trigger had begun as the carry begins, so nothing fires at its release. The
  other hand's trigger works as ever. A tracked hand has no stick (`holdSticks` reads zero; its pinch works as before).
- **Free moving off.** Tilting works only with Free moving on. With it off both sticks spin the scene, as a pure yaw in
  `XR.rot`; `xrFace` turns the facing by it (so the scene spins about its own upright as shown) and `xrSceneRot` keeps the
  yaw part of a `q` instead of clearing it. The spin stays after you let go and goes to the room as the station's `q`
  (see "Shared rooms"; no new key, no `FORMAT` bump). Turning Free moving from on to off clears the scene's turn (a tilt must go, and the room strips the station's `q` then); from off to on
  it keeps what is shown, spin included, outside a room only: in a room Free moving is the room's (`look.free`), and when
  the room turns it on every headset's scene swings by the same angle (13 to 37 degrees in the cases simulated), since the
  station's `q` was written in the Free-off meaning (`docs/plan-2026-12-07.md`, "A note on mixed Free moving"; not
  changed for now, the owner, 7 December 2026: "sounds like a non issue for now, lets keep a note but do not change it for
  now"; one meaning for `q` needs a new `FORMAT`). Recenter clears the spin, and a change of Free moving starts the panel's spin afresh. Free moving switched during a carry re-takes the carry
  (`G.free !== XR.free`), so a stale turn never jumps; a carried panel switched to off keeps the yaw it shows too (its `G.ps`
  set to that yaw less the facing one), not turned to face you at once.
- **A carried panel** gets away and nearer and the spin, never a size and never a tilt: both sticks' left and right spin it.
  With Free moving on it is `XR.panelGroup.quaternion` (it may tilt as held, spun about its own upright); with it off
  `G.ps` is added to the facing yaw, and at the release `xrLetGo` stores it in `XR.pSpin` (with `XR.pYaw`, the yaw then),
  so the next grip keeps the spin. `xrPanelPose` resets `pSpin` only when the yaw it is given differs from `pYaw` by more
  than 0.01 rad, because after each release the room's rounded echo of this device's own yaw comes back through it and a
  plain reset would wipe the spin each time. `xrRecenter`, `xrSettings` and `xrFreshStart` (a new wearer, in a shared room
  too) reset it too.
- **Who counts.** The other hand's stick counts only while that hand carries nothing else; a hand carrying the other
  target (the panel while the other carries the scene) has only its own stick, in its side's role, swapped by its own
  trigger. While Moving with the sticks is on (`xrWalking()`) only the carrying controller's own stick counts, and the other
  one moves you as before. A controller the shell's holder claims reads nothing (`HOST.extras.claims(src, 'stick')`: a spaceship flying, the cat out; "Extras"). Two hands holding (`xrResize`) read no
  sticks; the re-grip after it takes the carry afresh. An anchored or locked place is never carried.
- **Unaffected.** The life-size stories (the flock, the robots, the tutorial) never carry a scene (`xrGrabScene` false), so only
  their panel gets the sticks. The pass story's sea (`carrySea`) gets none. Explore mode's own stick (spin and zoom) waits
  while any controller carries (`!XR.ctrls.some(stkCarry)`), and so does the dive's zoom (`diveSticks`, outside Around you).
  Nothing a frame is allocated (`HS`, `_hsL`, `_hsR`, `_kq`, `_kv`, `_kh` are module scope).
- **A `keepClear` scene** can now be sized up and pulled in by one hand to nearer than 0.35 m to the head (it could with two
  hands already); AGENTS' rule is about close views. Accepted in the plan.
- **Hints.** The grip words of the generic `xrHint` (e6_panels.js), the own hints of the stories that have them, the pass
  story's `xr.hint*` (English and German) and `HOST.room.gripHint` (shared.js) now say "Grip: carry it. Sticks: size and tilt
  (spin with Free moving off), push and spin; trigger swaps them" (the panel's and the life-size stories': "push and spin").
  They do not say that the carrying hand's trigger presses nothing meanwhile (the owner may want that said; it risks the
  two-line fit). Smoke measures the fit in a page.
- Tests: smoke block *stick moving* (by numbers, with the hands at the seat: spin at two elevations, tilt, size and clamps,
  push, trigger swap, `trigFree`, the other stick untouched, 0 allocations, Free moving off, the panel, the dive's carry,
  walking) and `xrHint` fits; collab `--smooth` (the room's side). Untested on a headset: the feel, speeds and senses.

## My body, and what labels, cards, free moving and subtitles do in each mode

- My body (v164; the owner, 18 November 2026: your own legs when you look down, "off by default"): a ninth setting,
  each headset's own, never the room's and never in `collab.state()` or `HOST.xr.sig()` (`HOST.xr.body()`,
  `setBody(on)`, `xrBody` in `localStorage`, off by default, `#body=on|off` in a link). The menu's *My body: on* /
  *off* row (Settings, under Frame rate). While on, in a VR session (not AR: there you see your own; never in camera
  mode or on the preview camera), the shell draws your own body with the others' (`bodies.js`: "People's bodies" in
  `docs/agents/shared-rooms.md`) from your head and your controllers' grips as each frame gives them, in a shared room
  or not, the head and neck folded away; nothing of it is sent. Untested on a headset: how it feels to look down at it,
  how your arms follow real controllers, whether it is in the way of the menu or a story's panels.
- Labels (`XR.lm`): on top, every scene label is a sprite over everything.
  In 3D, a flat sign at its sprite's place and size, upright and turned to
  you (about the vertical, in the rig's frame: `placeLabelXR` with
  `XR.signL` and `XR.signH`), but in the scene: depth-tested, so what stands
  in front hides it, readable from both sides. Hidden: no scene labels. The
  pointer's tip (`XR.tip`) is always a sprite. Since v235 one tip is kept
  for the session (`fn: true`, room to spare) and its words drawn again in
  place (`labelRedraw`) when the pick changes; nothing pointed at hides it.
  Since v236 its words change at most every 100 ms (`XR.tipT`; `xrTip` in
  `tools/engine/e5_xr.js`, cdk5's, lbi's and nmd's own, and by hand in
  airports, proteins and spatial): a fast sweep changed them about 45 times
  a second, each a redraw and upload of its canvas and a missed frame on
  the Quest 3. Held, the tip keeps its last words (and follows the pointer
  where it is placed by the ray's point), a hidden one stays hidden, and
  the pointer's own name shows within 0.1 s of stopping.
  Every label's canvas is drawn on the CPU (`willReadFrequently`, in
  `labelTex`): a GPU canvas's upload stalled a Quest's GPU a frame each time.
- Cards (`XR.cm`): in 3D, the two story panels (`XR.main`, the text and
  explore's panes, and `XR.foot`) stand in the scene as the labels' signs do
  (`panelDepth`, set only when the mode changes: depth-tested and writing
  depth, drawn first of the see-through things at `renderOrder` -1, their
  clear corners cut away by `alphaTest` 0.1), so whatever stands in front
  hides them, glass and glowing points too, and they hide what is behind
  them; the pointer still reaches a panel first, even one partly hidden
  behind the scene. On top: both story panels over everything, as before
  (`renderOrder` 50). Hidden: no story panel at all, neither `XR.main` nor
  `XR.foot`, in story and explore mode (not drawn and not pointable); the
  headset Stories screen stays (never stuck), the shell's menu stays (to
  switch back; its Story tab still shows the story's panels and works: play and
  pause are there, A and X do nothing). Shown, the story's
  Panels row (below) applies on top. In the shell, station cards are drawn on
  top (after the scenes, before the story's panels, depth-tested) or, in 3D,
  as the labels' signs are (`renderOrder` -1, writing depth, `alphaTest` 0.1,
  both faces), and not at all when hidden (the ring stays, pointable and
  grabbable, and its icon; in a circle the other stations' cards show only
  while their ring is pointed at, see "Shared rooms", and with cards hidden a
  ring pointed at brings up its icon alone); people's name tags are sprites,
  signs over the head drawn the same way, or nothing.
- In every mode of both: the Stories screen's panels, the menu (its Story
  tab's copies of the story panels too), the shell's notes and the subtitles
  are on top, and the stations' icons
  are as ever.
- Free moving: the grip holds the scene like a real object, the point you
  hold the pivot. One hand moves it and turns it with the hand (`XR.rot`, a
  turn in the rig's frame; the facing comes from `XR.globeBase`, not from
  where you moved it, `xrFace`); two hands size it as before, move it with
  their middle and turn it with the line between them; let go, it stays.
  The story panel is held rigidly and may tilt. Off: things move but keep
  facing you, and the panel stands upright (turning it off clears `XR.rot`
  and stands the panel up, its yaw kept; from v270 a spin the sticks give it with Free moving off then stays, see
  "The sticks while carrying"). Recenter clears the turn. The
  life-size stories (the flock, the robots, the pass story's fish) move only
  their panel. Stations stay level (room furniture). The anchored
  arrangement keeps `q` (the scene's turn) and `pq` (the panel's) too.
- Subtitles (`drawSubs` in `shared.js`): only in a headset, in story mode
  with a line on show (playing or paused; nothing in explore mode, on the
  Stories screen, away from a station, or for a story without the hook), the
  narration's words in a strip low in the view (16 degrees under the gaze),
  1.4 m away and 0.9 m wide, white B612 on a dark rounded band, drawn on top
  of everything in every labels and cards mode (`renderOrder` 51: over the story panels,
  under the menu and the notices), one canvas redrawn only when the caption
  changes, fading between captions. It stays while the head turns less than
  15 degrees from it (or moves less than 12 cm) and eases back in front
  beyond. The words come from the story's caption hook (`caption`, below):
  the cues of the chapter on show, read as `tools/narration.mjs` reads them
  (so a recording and the captions say the same; a cue with no word of two
  letters, such as a chart's numbers, is not read), the latest cue passed
  with words cut into captions of at most two lines of about 42 characters
  (at a sentence's end, then a clause's, then a word; a new cue element
  always breaks), spread over the stretch to the next cue at reading pace
  (2.1 words a second, by word count), or faster only where the stretch is
  shorter than that (as the narration goes there); the last caption of a
  stretch holds until the next cue, and a chapter's last line is spread to
  end 0.75 s before the chapter does, so a slideshow stop shows its last
  caption. The pass story's captions are in the device's language (its
  panel is). How they read and follow on a headset is untested.

## Focus mode

- Focus mode (`HOST.focus` in `index.html`; on phones and tablets less of the interface: a small bar and subtitles, the 3D the main focus). A story's 3D on its own on a page: on by default where `matchMedia('(pointer: coarse)')` matches and
  the screen's smaller side is at most 1100 px (phones and iPads), never in a headset's browser (Quest, Pico, Wolvic:
  Enter VR stays in view), off on desktops; this device's own setting (`pageFocus` in `localStorage`), never a room's;
  *Focus view* on the Stories screen (beside Slideshow) and in the top bar's More menu (⋯), `#focus=on|off` in a link.
  `HOST.focus()` is true while it is on, no headset session runs (`HOST.session` or the renderer presenting), a story is
  on show (not the Stories screen) and neither Text nor the drawer is open; whenever that value changes the shell sends a
  window `resize`, and every story frames its scene for the whole page from it (`GL.bare` in `resize()`, "Inside a
  story"). Body classes: `focus` while the setting is on, `fc-text` with Text open, `fc-drawer` with the drawer open; all
  its rules are scoped to `body.focus:not(.picking)`. `HOST.focus.on()`, `set(on)`, `text(open)`, `drawer(open)`,
  `close()` (Escape: More, then Text, then the drawer), `chapter(±1)`, `check()` and `state()` (tests).
  - The top bar (48 px plus the safe area, `--fc-top`): the story's short title, Stories, Shared, AR where the device has it and More (what has no room: the mode button under 700 px, VR, Install, Full screen, Focus view). The foot bar (56 px plus the safe area,
    `--fc-bot`): Play, the chapter arrows (as the headset's foot panel's: back to this chapter's start, or the one before
    within 2 s of it; on to the next), Next beside them at a slideshow stop, a thin timeline along
    its top edge, the clock from 600 px up, Sound (as the top bar's) and Text, which opens the story's panel as it is (the
    bottom sheet under 900 px, the side panel above) and closes it. No chapter's name in the bar (the owner, 25 December
    2026: on a phone it was cut to a few letters; `#fcName` is gone): the title at a chapter's start says it, and the
    timeline to a screen reader (`#track`'s `aria-valuetext`, `updateTimeline`: *Hubs, 1:12 / 3:51*).
  - Opened, the text starts at its top and scrolls on only as far as the newest line needs (`reveal()`), never for the
    small print (`.credits`), the chapter's heading whole or out of sight, below what a story holds at the panel's top
    (a `position: sticky` child of `#panel`: the zoom stories' read-out). Controls opens at its top.
  - Subtitles on the page: the narration's words in a strip just above the foot bar (white on a dark rounded band, at
    most two lines, `clamp(18px, 1.6vmin + 14px, 28px)`, smaller down to about 72 % when a caption needs a third line),
    fading between captions, only in story mode with Text closed (Text, explore mode, the Stories screen and a headset
    session hide it at once). They are the headsets' own captions: one function in `shared.js` (`captionNow`) reads the
    story's caption hook, splits and times it for both, `drawSubs` draws the headset's strip from it as before and
    `HOST.collab.caption()` gives the page `{ text, id }`.
  - Chapter titles: a chapter's heading (its `h1` or `h2` on the panel, else its timeline name) in the upper middle for
    about 3 s when the chapter is played into or jumped to, or a story starts from the Stories screen.
  - Explore mode: the view controls stay in the foot bar as one row that scrolls sideways, and Controls pulls the panes
    up in a drawer (at most 60 % of the height; full width under 900 px, in the side panel's place above; a handle), closed
    whenever explore mode begins; while it is open `HOST.focus()` is false, so the scene frames as with the panel.
  - Nothing changes on desktops with it off, in headsets, or in `collab.state()` (no `FORMAT` change). Untested on real
    phones and iPads (Safari's safe areas and URL bar, `:has()`, how readable the strip is over every scene): only in
    headless Chromium with touch emulated.

## The page's rows fitted (`tools/shell/index/19a-page-fits.js`)

- What no story's page may cut or run together (the owner's review of the pages, 25 December 2026), done once in the
  shell from what stands on the page, so a story has nothing to call and no `HOST` name goes with it. Measured when
  something changes (observers on the timeline, the tabs, the bars, the fonts), never a frame; nothing in a headset
  session. The rules are in `01-head-and-style.html`; the smoke block `layout` holds them.
  - The timeline's names: each at its tick or nudged left where the next one needs the room; where there is still none, the
    later one is hidden (`.out`). The chapter on show always keeps its name, whole; the mouse over a chapter brings that
    one's (`.hov`). A story that places its names itself (its own `#track .name { transform: none }`, as airports3d's
    `namesFit`) is left alone; a story writes only `trackHTML`'s ticks and names.
  - Explore mode's tabs (`#explore .tabs`): one row where they fit whichever is picked, else two or more (`.tabs.two`,
    `--tabs` columns), every tab in sight from 360 px up. Another tab picked, by hand or by a room, starts at the
    panel's top; the same tab written again keeps its place.
  - Focus mode's view controls (`#viewctl`) fade out at an end that has more (`.more-l`, `.more-r`: a mask); a mouse's
    wheel moves the row too.
  - `--bar-h` is the bar's height and `:root.bar-high` a bar of two lines: `#panel` ends above it whatever its height.
    `--live-h` is the update notice's height while it shows (else 0): a chapter's title and the Stories screen's heading
    make room for it, and on a wide page it stands beside the panel, not on its heading.
  - The slideshow's row at the panel's foot is whole or unseen (`#slides.part`), save with Next in it on a wide page; at a
    stop `slideDOM` brings it into sight whole. Its words follow the story's language where the story has the strings
    `slides.on` and `slides.off` (`T`; pass, pass3d), on the page and in the headset's foot panel (`drawFoot`).
- The quiet shade behind the timeline and the title on a wide page is `#labels::before` and `::after` (under the labels, over
  the 3D alone, gone with `#labels` in a headset): none in focus mode, on the Stories screen, or where a story brings its own
  (a `<style>` as a child of `#labels`, the remakes' way).
- The line beside the title (`.brand span`) shows whole or not at all (`.brand.short`, `HOST.handheld`'s fit).

## Phones and tablets (`HOST.handheld`)

- Phones and tablets (`HOST.handheld` in `index.html`: AR more prominent where a phone has it, a top bar that fits, the back button, full screen, a timeline that does not trigger iOS's back swipe). A phone or tablet is focus mode's own
  test (`HOST.handheld.hand`).
  - The top bar fits any page (`fit`, on the bar's changes, the body's classes, resizes and the font's arrival): under
    700 px wide (`#top.slim`, the Stories screen too, focus mode on or off, explore mode) short labels (*AR*, *VR*: the
    `.long` "Enter " hidden) and the mode button and Install in More (focus mode's ⋯, shown while `#top.more`); then
    only while the bar has no room (no button is squeezed; the title keeps 72 px or its own width) in turn: VR to More,
    a tighter bar (`#top.tight`), the Sound button's words for an icon (`#btnSoundIco`, `#top.sndico`, mirroring it
    as the foot bar's does), Shared, then AR (`#top .ovf`). More lists what is hidden (Shared under 760 px too), then
    *Full screen* / *Exit full screen* where the browser has it, then *Focus view: on/off* in a story. Its items pass
    the click on to their buttons; the top bar's own handler leaves More and its menu alone (the Stories screen stays
    open). Wide screens as ever.
  - AR on a phone or tablet that has it (`isSessionSupported('immersive-ar')`: Android's Chrome with ARCore; no iPhone
    or iPad has WebXR): Enter AR shown even without VR (the stories show it only beside VR), in focus mode's top bar
    too (an icon and *AR*, a cyan edge), and once per device (`arInvite` in `localStorage`, set as it shows) a card,
    *See it in your room*, about 3.5 s after a story first shows (`#hhCard`): Enter AR (the top bar's button, within
    the tap) or Not now. How a story feels in a phone's AR session (taps on the screen as input) is untested.
  - The menu in a phone's AR session (the phone AR section of `shared.js`: `PH`, `phAsk`, `phRows`, `phTap`). A phone
    has no stick to click and no hand to pinch. Its AR session (a phone or a tablet, `phoneDev`: never a headset's
    browser, `IS_HEADSET`; a phone's or tablet's user agent, `DEV`, or `HOST.handheld.hand`; not camera mode, which
    keeps its own overlay) also asks for `dom-overlay` (optional, on every rung of `HOST.xr.request`'s ladder, through
    camera mode's wrapper; `extra.drop`: a refusal other than `NotAllowedError` or `SecurityError`, which are thrown at
    once, asks again without it, depth sensing kept, straight after the failed request inside the ladder, so the tap's
    activation, which lasts a few seconds, still holds; refused again, the story's line on the page says *Could not
    start AR: it was refused with the menu button (...) and again without it (...). Tap Enter AR again.*) with its own
    root, `#xrPhone` (made once, its CSS injected once, its listeners added with `HOST.quiet`); a headset's browser asks
    for nothing new.
    - Granted (`domOverlayState`), the overlay shows one round menu button (52 px, three lines) at the top right inside
      the safe areas, only during that session. The root passes taps through (`pointer-events: none`, `auto` on its
      controls; `beforexrselect` cancelled only on the button and the sheet), so a tap on the scene still points and
      presses. The button opens a sheet (at the foot in portrait, on the right in landscape, scrollable, buttons at
      least 48 px) with the menu's main rows, each calling what the headset menu's Settings row calls and showing its
      state (its words and `aria-pressed`): Exit AR, Recenter, Sound (this session's mute), Narration (this session's),
      Sound effects, Subtitles, Slideshow, Frame rate, Labels and Cards, Panels (the story on show's), Real world hides,
      Smooth edges (v195), and *The full menu* (`menuOpen(true, 'phone')`: the shell's 3D menu in front of you for the
      rest, a tap on the screen pointing at it and pressing it; the row then says *Close the full menu*). Close, or the
      button again, closes the sheet; nothing new is stored.
    - Without the overlay: two quick taps on the screen (a `screen` input source, each taken at its `selectend`, once
      the story has pointed its ray; within 0.4 s) pointing at none of the panels open and close the 3D menu, as the
      left hand's two pinches do. The menu's hints, the notice *The menu* and the welcome (*Tap: point at a thing and
      press it.*, *The round button, top right: the menu.*, no controller drawn) say so on a phone.
      `HOST.collab.phone()` and `phoneSheet(on)` are for tests (the smoke test's `phone ar` block). Untested on a real
      phone: the overlay itself, the safe areas, taps passing through, Chrome's own AR controls beside the button, the
      3D menu's size and distance on a phone's screen.
    - An inner closure (the modularity and code review, row 11, step 3; plan row MR): part 17 of `shared.js` up to
      `PH_CSS` is `const PHONE = (() => { ... return Object.freeze({ ... }); })();` and one alias line `const { PH,
      phAR, phAsk, phSession, phShown, phState, phStep, phoneDev } = PHONE;` (`PH` was taken); the Shared dialog below
      it stays outside. Its other names (`phBuild`, `phRender`, `phRows`, `phTap`, `phClick`, `PH_CSS`) are its own. `phAsk`,
      `phSession`, `phState` and `phStep` were hoisted functions and are consts from the alias line on: nothing calls
      one while `shared.js` loads (camera mode's `HOST.xr.request` wrapper, `watch` and the tick call them later). `PH`
      is the same object inside and out; `phStep` and `phAR` (every frame) are the same functions, with no wrapper
      between. Its overlay's HTML and `PH_CSS` keep their bytes (lines inside a literal are not indented).
      `docs/agents/shared-rooms.md`, "The units of shared.js".
  - Full screen (the Fullscreen API: Android's Chrome, iPad's Safari, desktops): asked for within the tap on a story's
    card on the Stories screen on a phone or tablet (`storyTap`; a refusal is quiet), and from More. Never while a
    headset session runs or Enter VR or AR (or the card's) was pressed in the last 8 s, and never again by itself: a
    person who left it (back, Esc, the browser's swipe; back leaves full screen first, by itself) gets it back only by
    opening a story from the Stories screen or from More. An iPhone (Safari has no element full screen) not opened from
    the Home Screen (`navigator.standalone`, `display-mode: standalone`) gets, once per device (`homeTip`), a card
    saying *For full screen, add this to your Home Screen: Share, then Add to Home Screen.* (the manifest's `display`
    is `standalone`; the page uses the safe areas and `100dvh`).
  - Touch (`pointer: coarse`): the bars 20 to 22 px inside the safe areas (iOS takes a swipe from a side edge as back,
    from the bottom as home), the focus foot bar a little above the home indicator (up to 8 px more than the inset),
    its timeline a 28 px tall strip starting 24 px in (`touch-action: none`), the phone's bottom sheet 22 px in.
  - Untested on real devices: Android's and iPad's full screen, the iPhone tip, AR on a phone, Safari's gestures and
    address bar; only in headless Chromium with touch emulated and these APIs stubbed.

## Panels per story

- Panels per story (`HOST.panels` in `index.html`; an independent toggle per story): `'shown'` (as ever), `'controls'` (only the foot bar,
  `XR.foot`: play and pause, the chapter arrows, the clock, Next; good with
  subtitles on) or `'hidden'` (no story panel; play and pause on the menu's Story tab: A and X do nothing).
  Each story keeps its own value, the studio too: `get(key)`,
  `set(key, v)`, `next(key)`, `sig(key)`. Outside a shared room it is the
  device's (`xrPanels` in `localStorage`, `{ key: value }`, shown left out); at a
  station in a room the station's, for everyone at that circle (key
  `st.<id>.ui`, below; a station without it: shown), whatever a device keeps of
  its own. Set in the headset's menu (a *Panels: shown* / *controls only* /
  *hidden* row for the story on show, each press the next; no row on the
  Stories screen or away from a station) and, in a room, per station in the
  page's Shared dialog; never refused by the circles lock. `#panels=shown|controls|hidden`
  in a link sets it for the story the link opens. Stories read it every frame
  in `xrUpdate` beside the cards mode (`xrPanels()`, next to `xrSig`, which
  carries `HOST.panels.sig(XR_HERE)`): cards hidden still hides both panels
  (the two are independent; labels hidden hides neither), and the Stories
  screen never changes with it.
  Not in a story's `state()`. How it feels on a headset is untested.
- The panels' backs (plan row PB, 16 December 2026; the owner: "add a backside to it, can be single color, just so
  that we can easily find it when its facing away", and chose *Plain back with title*). A panel's front is a canvas
  on a `FrontSide` plane (and with sharp text a quad layer, whose back is never drawn), so from behind a panel was
  invisible. Now `xrSetup` (the stories' and the studio's) gives `XR.main` and `XR.foot` each a plain back
  (`panelBack(P)`, in the part `panelDepth` of `tools/engine/e6_panels.js`, so no story's `//#use` list changed): a
  `makePanel` mesh with a quarter of its panel's pixels, filled with the story's card colour (`HOST.meta(XR_HERE).col`,
  story.json's `col`; the studio's `STORY_EXTRA` one) and the story's name in dark ink (white on a dark colour), drawn
  and sent to the card (`initTexture`) at the story's first headset frame, not as it opens (a page that never enters a
  headset makes no canvas, as v226 has it for the panels; drawn before any turn round, so turning round sends nothing),
  and again only when the name changes (`xrTitle()`: pass's language, the studio's scene; else `XR_TITLE`), looked at
  as a back comes into view and every 32nd frame it is shown. Each back is a child of its panel's mesh (hidden with it:
  Panels shown, controls only, hidden, cards hidden, the Stories screen, away), turned half round 1 mm behind. One a
  panel rather than one for both: *controls only* shows the bar's back alone, and a back that changed its size would
  stretch its title. Every frame `xrUpdate` calls `panelBackTick(XR.panelGroup, XR.panels)` after the panels' own
  visibility (the studio brings the group's matrix up to date first, `updateWorldMatrix(true, false)`, as the stories'
  `GL.rig.updateMatrixWorld(true)` does): a back shows only while the head (`XR.head`, the viewer pose, so a camera-mode phone's and the preview
  camera's too) is behind the group's plane, so the front view draws nothing more (no draw call: the mesh is not
  visible); shown, it follows its panel's depth (`panelDepth`: in 3D depth-tested at `renderOrder` -1, on top over
  everything at 50). Never in `XR.panels` or `XR.panelMeshes`: no ray meets it and nothing is pressed from behind (the
  panel's own `FrontSide` plane is not hit from behind either). With Sharp text behind the scene (*layer*, *for text*)
  the back, opaque in the eye buffer, covers the panel's layer from behind whatever the compositor does with a quad's
  back face (and the panel's `FrontSide` hole is not drawn from behind); *in front* (the fallback) a panel whose back is
  shown puts its layer out of sight (`sharpStep`), so the back shows even if a compositor drew a quad's back face, which
  the spec forbids. Smoke block `panel back`. How it looks and how easy it
  is to find on a headset is untested.

## Developer mode (`HOST.dev`)

- Everyone's settings back to the defaults (v328, developer mode, in a shared room): the Debug tab's *Reset everyone's
  settings* and *Defaults on joining*, and the Shared dialog's row, put every other device's settings (headsets, pages,
  phones and the preview camera; never the output page) back to the app's defaults and developer mode off: every true
  setting of the table (`HOST.settings`) but anchors and the copy of three.js, live through the owners' setters (the same
  side effects as a person's change), then `HOST.dev.set(false)`; the rows are `SETTINGS_DEFAULTS` and the two kept
  `SETTINGS_SKIP` in `shared.js`: `docs/agents/shared-rooms.md`, "Everyone's settings back to the defaults (developer mode)".
- Developer mode (`HOST.dev` in `index.html`, `NEWS` in `shared.js`: a box at the start of a session with the latest changes and what to test). This device's own, off by default (`devMode` in `localStorage`, `#dev=on|off`
  in a link); its switch is at the Stories screen's foot (`#btnDev`, small, beside *What is new*, `#btnNews`), in More
  (focus mode's and a narrow top bar's) and on the headset menu's Settings tab (*Developer mode: on/off*, under Frame
  rate). What is new is `whatsnew.json` at the app's root, `{ version, date, new, test, untested }` (short sentences;
  New, Please test and Untested), written by hand at every release; fetched past every cache as `version.json` is
  (`?t=`, `no-store`; the service worker passes it through, the relay serves it `no-store`, never in `SHELL`), at most
  40 sentences a list. It keeps a history: `whatsnew/<version>.json` for every release from v127 and
  `whatsnew/index.json` (`{ versions, at }`, newest first), written by `node tools/release.mjs` from `whatsnew.json` when
  that names the release (`--check` fails while they are not current), never cached (the service worker passes them
  through, the relay serves the folder as an app folder, `no-store`). The card and the headset's page have *Older* and
  *Newer* (`HOST.dev.show(v)`, `older()`, `newer()`, `position()`, `versions()`: every release the index names, up to
  5,000; until M1 (the small faults of 8 December 2026), only the newest 200, so from v327, with 209, the oldest were out of reach and the
  developer-mode smoke block's step for v127 timed out), a line *v142 · 2 of 18*, *Got it* only on the newest, and always
  open at the newest; their lists scroll (the card's body; the headset's page an 860 px view with
  Up and More, and the stick pushed up or down while the ray is on the menu, `newsStick`; `HOST.collab.whatsNew()` adds
  `sc` and `max`). Untested on a Quest: the stick scroll's feel; with Moving with the sticks on, the left stick also
  moves you while it scrolls.
  - On a page, while it is on: a card (`#devCard`) over the Stories screen, or over the story a link opened, once a
    page load (`HOST.dev.boot()`, after the first story has started), with the release's number from the file (*What
    is new in v124*), its date and the three lists; *Got it* keeps it away for that version on this device (`devSeen`),
    *Later* (also Escape and the back button) until the next page load. Since v202 (the owner, 25 November 2026: "later
    should be the default and got it should be the greyed out button on the right so that it's actually an active step")
    *Later* is the primary button, first and focused, and *Got it* the quiet one at the row's right (`.quiet`, muted
    text); the headset's page likewise (*Later* or *Back* primary on the left, *Got it* in muted type on the right). Never in a headset session: a session that starts
    closes it, as Later (`HOST.session`'s setter). *What is new* (the Stories screen's foot, More) opens it any time.
  - In a headset session, while it is on: at the start of every session until Got it for that version, the menu opens
    by itself at *What is new*, a page of the Debug tab in place of its content (`newsPage`, `PNL.page` `'news'`, as the
    room setup guide is of Circles), as tall as its lists need (its type 22, 20 or 18 px, the largest that fits the
    1920 px canvas; what still does not fit counted), with *Got it* and *Later*; either closes the menu it opened, and
    closing it any other way (another tab, the menu closed) counts as Later. It comes last of what a session shows by
    itself: after the startup flow in a shared room (the room setup guide, the check by eye) and after the welcome
    (*Getting around*: once it has shown and gone; with it off, where it would have come, 2.5 s in), 0.8 s after the last
    of them (so about 3.3 s into the session with the welcome off), never over the open menu (it waits until it is
    closed), the questions, a calibration or a check, never in camera mode, and never while a bench job runs
    (`HOST.bench.hold()`; 8 December 2026: it opened over a job begun in a session's first seconds, see the bench's holds).
    The Debug tab's *What is new* opens the page any time (*Got it* and *Back*).
  - A file that cannot be fetched is said in one line (*Could not fetch what is new (whatsnew.json): the server answered
    404.*; a release fetched earlier in the page is kept and shown instead), and while it is fetched *Fetching what is
    new...*: then the card has *Later* alone and the headset's page *Later* (or *Back*) alone, since Got it names a
    release. Nothing in a room's keys or `collab.state()` (no `FORMAT`
    change). `HOST.dev.on()`, `set(on)`, `load(again)`, `data()`, `seen()`, `card(open)`, `state()`;
    `HOST.collab.whatsNew()` (`{ shown, fl, menu }`), `devOpen()` and `welcomeMs(ms)` are for tests. How the page reads
    in a headset (about 1 m tall with v124's lists) is untested.
  - Everyone into one story (7 December 2026; the owner: "put in developer menu so not everyone can access it easily"):
    only with developer mode on, in a shared room, the full headset menu's Debug tab has *Everyone into one story* beside
    *Bench mode* (a page in place of the tab: the stories to pick, *Everyone into this story*, *Release*) and the page's
    Shared dialog a row of its own (a story picker, *Everyone into this story*, *Release*): every headset in the room into
    that story at the room's All stories circle, locked there until released, the other circles hidden in the headsets
    meanwhile. The room's key `same` (FORMAT networks-69); a device without developer mode has neither control and its
    `HOST.collab.sameSet` is refused (`docs/agents/shared-rooms.md`, "Everyone into one story (developer mode)").
  - The developer logbook (v336; the owner, 8 December 2026: "when you have time add a link to the developer logbook at the
    bottom next to developer mode: on"): *Logbook* after *Architecture* (`#devLog`, and its copy last in More with
    `data-arch` and `data-log`), shown and held as the architecture link below, always the test place's
    `https://stories.lab.lbi-netmed.com/logbook.html` (the logbook lives only on the test relay, behind the room's password;
    `tools/logbook/`). The smoke block `developer mode` checks it without opening it.
  - The architecture page (8 December 2026; the owner: "add a link to it on the start page in developer mode"): only
    while developer mode is on, a small link *Architecture* (title: *How the app is built: the architecture page, in a new
    tab*) at the Stories screen's foot after *What is new* (`#devArch`, the foot's own style; the start page, `HOST.bare`,
    and the Stories screen over a story) and the same link last in More (focus mode's and a narrow top bar's, a copy of
    `#devArch` with `data-arch`, after *What is new*; More closes as it opens). Hidden, not disabled, with developer mode
    off, and it follows the switch at once both ways (`HOST.dev`'s `sync()`; More is built as it opens). It opens
    `architecture.html` beside the app (public, static, no script, written by `node tools/docs/arch.mjs`; the relay's
    `APP_FILES`, not in `sw.js` `SHELL`) in a new tab: a plain `<a href="architecture.html" target="_blank" rel="noopener
    noreferrer">`, its relative address resolved against the app's folder, so it works on the test relay, on GitHub Pages
    under its path and on a local http server. Not `HOST.link`, though every other opening of a page goes through it: it is
    the app's own page on the same origin, and `HOST.link`'s address rule takes https only, so a local test server would
    refuse it (a real link also keeps a middle click and Copy link). What `HOST.link` holds back stays held: on the
    headset bench (`HOST.benchSoon`, `HOST.bench.on()` or `hold()`) and in the performance run a click opens nothing and
    the page's message line says *Links open nothing on the headset bench or in the performance run.* (`HOST.link.hold(ev)`,
    `HOST.link.held()`; "Links out of the app" below), with Ctrl, Cmd or Shift too (they come as a click) and a middle
    click (an `auxclick`, button 1, held in its own listener at the foot and in More); only the browser's context menu
    (*Open link in new tab*) is not held, a person's own choice. The headset menu has no such link: a session's own menu is
    not the start page. Nothing in a room's keys or `collab.state()` (no `FORMAT` change), no new file for `SHELL`. The smoke block
    `developer mode` checks it (hidden off, shown on at the foot and in More, the address, a new tab by a click and by a
    middle click, held on the bench for a click, a middle click and Ctrl or Cmd, the page answering 200).

## Two copies of three.js (TJ stage 1)

v364, plan row TJ steps 1 and 2; v365, step 3; v370, step 10, the flip. The app carries r187 (`three.min.js`, what everyone
runs since the flip; `three-r187.min.js` the same bytes) and r128 (`three-r128.min.js`, a developer's choice per device, until
step 11 takes it away on the owner's word). Stage 2 and later move the stories; this stage makes the second copy loadable,
measurable and switchable, then the default. Full list of what compat does: `tools/three/README.md`; the records:
`tools/bench/SPEC.md` 44.

- **The chooser** (`index.html`, before the three.js tag): `self.THREE_ASKED` is `'128'` only when developer mode is on,
  `localStorage` `threeRev` is `'128'` (or `'187-fallback'`) and the host is not `stories.lbi-netmed.com`; else `'187'`.
  `'187'`, nothing, a word from before the flip (`'128-fallback'`, `'128-failed'`) and storage that throws all give r187.
- **A stored `'128'` is r128 since the flip.** Before it, `'128'` was the default written back by the row (and the bench's
  A arm); a developer-mode device that last chose it keeps r128 after the update until its row is pressed (the row says
  *r128*); `bench.mjs three default` clears it. Not cleared by the page on purpose: the bench's r128 arm writes `'128'`.
- The `three.min.js` tag stays a plain tag, so the preload scanner fetches it early. For r128 the chooser `document.write`s
  `three-r128.min.js` and the start of a comment, which hides that plain tag (the tag's own comment ends it).
- **Fallback:** r128 asked for and not had (file missing, offline and never fetched, did not run) writes `three.min.js`
  instead (`THREE_FELL`). One miss stores `threeRev` `187-fallback` and r128 is tried again at the next load; a second stores
  `187-failed`, r187 until r128 is chosen again. A later success puts `threeRev` back to `128`. A compat file that did not
  run counts as a miss too (`three.min.js` and the compat file are written again).
- **A stale `three.min.js`** (r128's bytes after the flip: a cache that has not caught up, such as GitHub Pages' 10 minutes
  for a visit no service worker answers, or a half-copied host): the default path checks `THREE.REVISION` too and writes
  `three-r187.min.js` (the same bytes under a name that never held r128) when it is not `'187'` or no three.js came. The
  tools' `--three 128` routes answer `three-r187.min.js` with nothing, so their r128 stays (`tools/lib/three.mjs`).
- **The flip (step 10, v370):** `three.min.js` got r187's bytes, r128 moved to `three-r128.min.js` (in the relay's
  `APP_FILES`, not in `sw.js` `SHELL`: 600 KB not for every device; a developer device fetches it online, and once fetched
  it is in the offline copy). `SHELL` gained the studio's three r187 parts (`studio-core187.js`, `studio-convert187.js`,
  `studio-edit187.js`, about 540 KB), so the studio opens offline on r187. The main site never offers r128 (the host check in
  the chooser and in `HOST.dev.three()`).
- **Step 4 (stories, package only) and step 5 (v366).** Step 4 put the stories on r187's names and lights (no release: a
  package's fingerprint reaches devices). Step 5 put the studio on both copies: r187's own add-ons, parts of its own,
  `three-compat.js` with no repairs left (`test-compat --final` 91 of 91). `docs/agents/studio.md`, "The studio on both
  copies of three.js".
- **`three-compat.js`** runs after either copy (`THREE.COMPAT`: `rev`, `repairs`, `projectionLayer`, `LIGHT`). On r128 it only
  teaches r187's names (colour spaces, `DataArrayTexture`, `updateRanges` and so on) as subclasses and accessors. On r187 it
  keeps today's look: colour management off, linear output, additive blending as r128 blends it, r128's opaque draw order
  and light falloff, the depth stub (r187's own depth sensing off), the projection layer taken away (the classic
  `XRWebGLLayer` is compat's choice, `COMPAT.projectionLayer` gives it back, no switch yet), nothing drawn for an object with a
  zero count, and `InstancedMesh.frustumCulled = false`. `tools/three/test-compat.mjs` pins it; `--repairs` lists what is left.
- **`three-r128.min.js` is not in `sw.js` `SHELL`** on purpose; it is in the relay's `APP_FILES` (and the relay's `--watch`
  list, with `three-r187.min.js`). Offline, a device that never fetched it falls back to r187 (`187-fallback`).
- **The switch** (this device's own, never a room's): `HOST.dev.three()` (`running`, `chosen`, `next`, `fell`, `pending`,
  `armed`, `repairs`), `set3('128'|'187')`, `reload3()` (a second press within 3 s calls `HOST.live.reload('asked')`) and
  `words3()` (*three.js: r187 (default)*, *r128 (after a reload)*, *r128 (did not load this time, tried again after a
  reload)*, *r187 (default, r128 did not load twice)*; lit while r128 is chosen). The page's line in developer mode is `#devThree` and `#devThreeGo`; the headset menu's Debug tab has the rows
  `three` and `threego`. A switch takes effect at the next page load.
- **The renderer's put-back:** `settle()` (`makeRenderer`) counts `HOST.xrSettled` and accepts an `isXRRenderTarget` as the
  headset, since r187 draws a session into a target of its own. It calls `setRenderTarget(null)` only on r128.
- **Occlusion's `rawEnd`** binds the headset's framebuffer again with `state.bindXRFramebuffer` on r128 and with
  `setRenderTarget(was)` on r187.
- **The records** (SPEC 44.1, 44.2): every job's report, a note's and a run log's context and the performance run's `info()`
  say which three.js ran; every measured stretch adds the GL errors (`getError` read only as it starts and ends, never
  between), programs, `xrSettled`, layer kind, depth sensing, foveation and `h25` (frames over 25 ms). The bench's `three`
  step switches a headset's copy and `three-ab` alternates them (SPEC 44; `docs/agents/bench.md`).
- **Step 3 (v365): the shell and engine on r187's names.** Update ranges are r187's calls everywhere in the shell and engine
  (`clearUpdateRanges()` + `addUpdateRange(s, c)` to overwrite, `addUpdateRange` alone to merge; `K.upload` ends
  `attr.addUpdateRange(o, e - o)`; every `onUpload` clears them). Compat's r128 half turns them into r128's `updateRange`;
  its r187 half folds a list past 16 ranges into one stretch. Also moved: `DataArrayTexture` (occlusion), LABELD's
  `colorspace_fragment` (r187 only), PRIME skipping 3D and array textures, the `floatVertexTextures` test (`shared.js`
  `bodiesCan`, `bodies.js`), the name signs' `vMapUv`, `copyTextureToTexture` in r187's order (LABELD, NETD), the pixel store
  (`panelPatch`, `unpack()` go through `renderer.state.pixelStorei` on r187, raw calls on r128), empty `DataTexture`s made with
  `source.dataReady = false` (disposed before a resize and, in LABELD, `initTexture` before mipmaps go off: r187 only), and the
  shared lights at `0.85 * COMPAT.LIGHT`. Compat's stand-in for an empty draw range now lets r187 bind the object's buffers and
  holds back only the draw calls (crowds drew no balls). Repairs left (5): `updateRange` (stories, studio), the encodings and
  `vUv`/`mapTexelToLinear` (studio), `copyTextureToTexture`'s r128 order (robots, step 4), `LoaderUtils.decodeText` (studio).
  Known on r187: lbi's `vColor` shader errors, the stories' own lights (zoom, starter-data, hello, the tutorial's network
  nodes), the studio (step 5); on a headset the tutorial's guide and dive's +0.7 ms (r187 draws each eye's whole list in turn).
- **Step 9's reserve (v368):** compat lights `MeshStandardMaterial` as r128 did (r187 took the specular share off the diffuse,
  about 4 % darker; r128's lines put back in `lights_physical_pars_fragment`, its roughness floor 0.0525; r187 only), and
  `THREE.COMPAT.eyeOrder` (`'eye'`, the default, r187's own; `'object'`, r128's: each object drawn for both eyes, half
  the program and state changes, the same pixels) for the headset to judge with the bench's probe `eyes` (SPEC 44.10).
  `tools/three/README.md` has both.
- **Step 9b (after gate 2's budget):** r187 linked programs in the middle of a story where r128 linked none (a fade's end
  turning a material opaque: r187 keys a program by `opaque`; a placeholder geometry's model: by its position and normal).
  Compat keeps one program for both (`alphaToCoverage` unset reads 0; `compile` compiles a placeholder as it is and,
  with a stand-in position and normal, as its model), and keeps the camera a story draws with on its own projection,
  fov and zoom in a headset, also after the session (r187's `updateCamera` gave it the first eye's: MOLC's crowds came
  out coarser). `tools/three/README.md` has the counts.
- **Not changed:** the stories, `FORMAT`; `sw.js` `SHELL` only by the studio's r187 parts at the flip. Everything about r187 on
  a headset is untested until measured on q3x.

## Sound belongs to the shell (`HOST.audio`)

- Sound belongs to the shell (`HOST.audio` in `index.html`); stories only say
  what should play. A story asks for its file with
  `AUD = HOST.audio.narration(url, { ready, error })` and calls
  `AUD.sync(playing, t)` and `t = AUD.follow(t)` every frame and `AUD.seeked()`
  after a jump; `AUD.label()` and `AUD.on()` feed the headset panels. Stories set
  `HOST.session` when they start or adopt a headset session; the shell listens
  to its controller events (`select`, `squeeze`: Chromium counts them as taps,
  `selectstart` it does not) and its visibility. Never create or close an
  `AudioContext` in a story. A package's narration played while an older service worker still looks after the page (an
  update from the main site's release) is kept for offline use by the page itself (`narrKeep` in `index.html`, v336, M1, the small faults of 8 December: the
  old worker kept it only in a cache this release's worker empties at activate); under this release's worker nothing is
  written. One exception, and only this one: the studio's Upload pane decodes a short sound it
  is given in an `OfflineAudioContext` (`monoWav` in `tools/studio/engine/e7b_upload.js`), to mix it to a mono WAV;
  such a context opens no output and plays nothing (a voice recorded with a movement goes through the same
  `monoWav`, the same one place; its level meter is an analyser on the shell's context, connected to nothing else). The studio's sounds placed in a scene play through the shell's
  context (`HOST.audio.fx()`), as the effects do ("The studio" below). How it works, and why (the narration was silent on
  the Quest twice):
  - Two engines, unlocked by the first tap or click (Enter VR is one) and kept
    for the life of the page: Web Audio (first choice: one `AudioContext`,
    `latencyHint: 'playback'`, never closed) and one `<audio>` element
    (fallback: plays the fetched bytes from a blob URL, so it needs no
    decoding, no `AudioContext`, no network and no service worker; Chromium
    refuses a media file whose byte ranges come partly from the network and
    partly from a service worker, as on a first visit). The element also plays
    while Web Audio is still decoding. Only one decoded file is kept.
  - Only taps the browser counts unlock (`navigator.userActivation.isActive`;
    Esc or a bare Shift do not).
  - While a headset session runs, Web Audio plays an inaudible hum (noise at 3e-5), so its output never goes silent.
    Browsers swap a silent output for a dummy one, and opening the real one again inside a headset can fail. Outside a
    headset there is no hum (on a phone it could stop other apps' audio).
  - A watchdog (`check()`, about once a second from `sync()`) retries
    `resume()` (allowed without a new tap once the page has had one), reopens a
    stuck output (suspend and resume with a 3 s deadline, then a new context;
    decoded files are reused), and switches to the `<audio>` element when Web
    Audio reports two device errors within a minute, its clock stops, a tap or a
    new context has not started it within 3 s, or it cannot decode the file
    within 30 s. A Web Audio engine that runs after all is taken back.
    `follow()` only trusts a clock that is known to move, so a stuck engine never
    freezes a story.
  - Sound by mode (the owner's rule: on pages no sound until turned on; in AR and VR sounds on; the narration off everywhere until turned on, then remembered: "please put narration sounds to default off everywhere", 24 December 2026). A headset session (VR or AR on any device, the Quest and a phone's AR alike: `HOST.inXR()`, a
    session in `HOST.session` or the renderer presenting) has its own mute and narration, apart from the page's; leaving
    the session, the page's apply again. The hum, both engines and the watchdog are unchanged.
  - The mute (the Sound button: the page's bar, focus mode's foot bar, and
    *Sound: on/off* on the headset menu's Settings tab, `HOST.audio.mute(on)`,
    `HOST.audio.muted` the one that applies now). On a page it is **on by default**: a device plays
    nothing, narration, effects, backgrounds or the vacuum, until it turns the
    sound on, and its choice is saved under `narrationMuted3` (only `'0'` keeps
    the sound on; a new key, so every device started muted once; the older
    `narrationMuted`, a mute saved when *Play sound* was pressed in the headset,
    and `narrationMuted2`, sound on by default, are removed). In a headset session it is **off by default**: effects play at once (Enter VR or AR is a tap, so the engines start), and only the menu's *Sound* row turns
    it on there, saved as `xrMuted` (`'1'` keeps the session muted); the page's own stays as it was. Muted, a story
    runs on its own clock with its subtitles, as with the Narration switch off.
    The bar's button says *Sound off* (its title begins *Turn the sound on*); a press turns
    it on (it is a tap, so it starts the engines too): the effects, and the narration only where Narration is on (v404;
    with it off the label speaks for the effects alone and says nothing of the recording); with no recording (a
    story without one, the studio) it stays, for the effects (*Sound off*,
    *Sound on* or *Play sound*). The start page, with no story (v219), has it too: since v227 `HOST.audio`'s
    `changed()` runs once as the shell boots (it creates and starts nothing), so the button, the bar's icon and focus
    mode's Sound show this device's choice before any card; a press there is kept and the story then picked plays or
    stays silent accordingly (audio.mjs checks the button, the icon and focus mode's Sound there, sound stored off and on). `#sound=on|off` in a link sets it (saved).
    *Play sound* (and any press while loading with the sound on) only starts the
    engines; it never mutes. Reset in Sound check turns both mutes off. The Narration switch (`HOST.xr.voice()`, the narration that applies now; see "The two sound switches and the narration switch") is a second, finer way to silence it:
    `sync` plays nothing and `speaking()` is false while it is off, so the story
    runs on its own clock and the effects do not duck; the mute (the Sound
    button) stays this device's quick mute of everything. In a headset session the story panel's Sound button
    (every story's `hb('sound', ...)`, calling `HOST.audio.toggle()` and drawing `AUD.label()` and `AUD.on()`: a shell
    change, no story file touched) is this headset's narration switch: it says *Narration on* or *Narration off*, lit
    while on, and a press turns this headset's narration on or off (`HOST.xr.setVoice`), never the mute.
  - The Narration button (v404, `#btnVoice`, `HOST.audio`'s `voiceShown` and `voiceToggle`), beside Sound in a story's
    top bar where the story has a recording: *Narration on* only while the voice can be heard (the switch on and the sound
    on), else *Narration off*. A press on *off* turns the switch on, and the sound with it where that is off; a press on
    *on* turns the narration alone off, the effects going on. Both saved on and no tap yet (after a reload: Sound says
    *Play sound* or, a moment before, *Sound loading*), it says *Narration off*, since nothing sounds, and the press only starts the sound (as Sound's own; the
    one within 0.8 s of the sound's start too). In a shared room the press is this device's alone, as a headset's own is
    there (`HOST.xr.setVoice`: the override `narrRoom`, never written to the room), and the title says so (*Narration on this
    device only: ...*); for everyone there are the Shared dialog and the headset menu's Circles tab. Focus mode has it as
    an icon in the foot bar (`#fcVoice`, a speech bubble, struck through while off; not in explore mode) and in words in
    More, a narrow top bar without focus mode in More once it has no room; never on the Stories screen (Sound check and the
    Shared dialog have the switch). Followed by `N.sync`, so a change made elsewhere shows at once.
  - Narration decoded only when audible (`narration()` in `index.html`): it no longer decodes as it loads. `N.sync` calls
    `startDecode` the first time it runs while the device is not muted, Narration is on and the story is not away, paused or
    playing; meanwhile the `<audio>` element has the bytes (`engine()` is `'media'` until the decode is `'ok'`). So a page that
    starts muted (the default) decodes nothing until the sound is turned on, an undecoded idle narration is not labelled
    *Sound loading*, and the old story's buffer is dropped when a new narration starts. `tools/audio.mjs` waits for a loaded
    decode state, not for `ok`.
  - Sound check (`#soundcheck`, a button on the page's Stories screen; in the
    headset a page of its menu, the shell's `soundPage`, in or out of a shared
    room) shows `HOST.audio.report()`, plays a beep through each
    engine and lets the user pick an engine (`soundEngine` in `localStorage`).
    Ask a user with sound problems on a device for those lines.
  - Listeners the shell adds while a story runs (a new context, the headset
    session) are added with `HOST.quiet` set, so story changes do not remove
    them.
  - The sound zone's writes (v299; `HOST.audio.zone()`, `setP`; `docs/agents/shared-rooms.md`, the stations). In a shared
    room at a circle (`shared.js` `soundZone`) it runs every headset frame and sets 12 Web Audio params: the narration's
    HRTF panner's place and the listener's place, forward and up, each as `.value`, as before and every frame (no gate:
    writing only every 33 ms or on a change of 5 mm or 0.3 degrees would save about 20 us a frame on a Quest but changes
    the rendered sound, 25 to 29 dB under it, so it was left out). Each write first clears that param's automation events
    (`cancelScheduledValues(0)`). Why: in Chromium `.value` is `setValueAtTime(v, currentTime)`, an event that only the
    audio thread's rendering removes, and each new event is placed by walking the whole list. A context that does not
    render (suspended before a tap, as on the bench; Web Audio failed; or *running* with its clock standing still, an
    unworn Quest, which the watchdog renews only from a narrated story's `sync`) kept every one: 1,440 a second, the
    zone's cost growing in a straight line, 1.3 to 1.7 ms a frame more each minute on the Quest 3 (v297's drift job,
    `tools/bench/SPEC.md` 33.9: 60 frames a second after 8 minutes in a room, whatever the number of people, and the
    events stayed when they left), and about 18 MB a minute of memory. Only instant settings are ever written to these
    params (the listener's other writers, `sfx.js`, Talk and the studio's emitters, set `.value` too), so clearing them
    cancels nothing that would be heard: an offline render of the zone with the clear is the same sample for sample as
    without. Measured headless (Chromium 158, the shell's own `zone()` 120 times a simulated second): with the context
    suspended 222 us a call in the first minute, 940 in the third, 2,677 in the sixth before; 5 to 9 us a call over 30
    simulated minutes after, and the same running (8 to 18 us before, which never grew while the context rendered). The
    same clear before each write: `sfx.js`'s `listener()`, Talk's listener (`talkSet`) and each voice's place (`talkTo`:
    the events from now on only, then its 20 ms glide, so the glide is the same), a drone's glides (`sfx.js`
    `droneFollow`, `follow`: the same as `talkTo`; the robots' vacuum moves and changes level nearly every frame, and only
    `droneOff` schedules ahead, on a drone no longer followed), the studio's `setPos` and `listen`
    (`tools/studio/engine/e6_items.js`). Never give the panner or the listener a ramp or glide: the next clear would cancel
    it. Left as they were: the writes made only when their target changes (Talk's and the live sound's gains on the Sound
    button, `talkGain`, `liveGain`; the studio's emitter gains, `it.gt`; `sfx.js`'s duck, which clears first already), one
    event a change, never a pile. The guards, counting each param's events as Chromium keeps them (`tools/smoke.mjs`
    `PARAM_EVENTS`; one event at most, 600 before): the `talk` block's zone step (600 calls with the context suspended,
    and a call as cheap after 6,000), its pretend-headset step with the clock standing still (the context *running*, its
    `currentTime` held in the page for 700 ms, the watchdog held off: Talk's voice and listener, a spatial drone, the
    effects' listener), and the `studio live` block's (600 `setPos` and `listen` with the clock held). The held clock is
    the page's only: a Quest's real *running* context with a stopped clock is seen only by the drift plan on the bench
    (`tools/bench/SPEC.md` 33.10, the bench's case). How it sounds on a headset: unheard.

## Sound effects (`HOST.sfx`, `sfx.js`)

- Sound effects (`HOST.sfx`, `sfx.js`). Phase 1: the shell's own sounds and a background. Phase 2: sounds inside the stories (cues on their timelines, explore and headset actions, the live simulations' own) and continuous sounds, below ("Sounds inside the stories"). **On by default** (a device that saved them off keeps them off). Only the flock and the pass story keep a background, and the robots' `vacuum` is the only continuous sound (the owner's rule: no other backgrounds or hums, never brought back unasked); and the two switches below ("The two sound switches"). The rules:
- Everything is made in `sfx.js` from Web Audio nodes and short generated
  buffers (seeded noise, smooth random drifts, a small reverb): no files. An extra brings its own sounds (v373): its
  sounds file calls `SFX_LIB.define({ name: { kind, gap, level, desc, make(x) } })` with the recipes' parts in
  `SFX_LIB.parts` (`N`, `PENTA`, `clamp`, `tone`, `hiss`, `thud`, `tap`, `swish`, `blip`, `bell`, `mallet`); a name the
  shell has already stays the shell's, the names it adds go into `ORDER_EXTRA`, and they play through `HOST.sfx.play` on
  the same context as every other (`extras/README.md`, "Sounds").
- It plays through HOST.audio's one context (`HOST.audio.fx()`: the context
  while Web Audio runs after a tap, the page or headset is in view, Web Audio
  is not out or set aside for the `<audio>` element in Sound check and not
  being reopened; else null). Never a context of its own, so nothing before
  the first tap and nothing while only the `<audio>` element plays. It builds
  its graph again on a new context (the watchdog's `renew`). The hum, both
  engines and the watchdog are untouched. While the sound is off (the bar's
  Sound button, the headset panel's or the menu's *Sound* row: `HOST.audio.muted`,
  this device's quick mute of everything, on until the device turns the sound on) the effects and the background are silent too (the app's
  adapter gives no context then: a visitor who turns the sound off expects
  silence); the two switches are the finer ones (the narration without
  effects, or the other way round).
- In a headset a sound can come from a place (`play(name, { at: [x, y, z] })`,
  the scene's coordinates, which are the reference space's): an HRTF
  `PannerNode` (inverse distance, full level within 1 m), the listener at your
  head every frame (`HOST.sfx.listen(p, q)` from shared.js's `tick`; back at
  the origin when the session ends). On a screen plain stereo
  (`{ pan: -1 .. 1 }`; page buttons are panned a little by where they sit).
- It ducks under the narration: -9 dB (down with a 0.14 s time constant, back
  with 0.5 s) while `HOST.audio.speaking()` (the narration sounding through
  either engine, also a slideshow stop's tail). The backgrounds duck too.
- At most 16 voices: a new one past that cuts the one quietest now (its level
  times what is left of it; the oldest of equals) in 25 ms. Each sound has a
  minimum gap (the hover tick 70 ms, notices 0.6 s); `{ force: true }` skips
  it (Arrange all's thunks, Try them, the tests). A soft-clip curve at the
  output is exactly level below 0.6 of full scale. `play(name, o)` also takes
  `pitch` (a frequency factor), `dur` (a texture's or a sweep's length, s) and
  `n` (a count: the ratchet's clicks; `rise` makes each a little higher); a
  name it does not know plays nothing (an older shell, a newer story).
- Continuous sounds (`HOST.sfx.drone(id, name, o)`, `DRONES`: `vacuum` only): kept going while asked for every frame (at least every 250 ms),
  `o: { at, pan, gain, pitch }` followed smoothly (0.08 s); faded in over
  0.3 s, out over 0.4 s once not asked for 0.3 s (the engine's step), at once
  when the effects go off or silent; at most 4 (a fifth replaces the
  quietest only when it is louder), not counted in the 16 voices; `state().drones` lists them.
  Nothing in a story stops them: it stops asking (a pause, a jump out of the
  span, explore mode, another story); a hot swap keeps the ids
  (`<key>.<n>`), so one running through a swap carries on.
  `SFX_LIB.length(name, o)` is a sound's length from a dry run of its recipe
  on a stand-in context (the cue checker's overlap; renders are sized by it).

## The two sound switches and the narration switch

- The two sound switches, each for every story at once, pages and
  headsets alike: **Sound effects** (`HOST.xr.sfx()`, `HOST.xr.setSfx(on)`;
  `HOST.sfx.on()` and `HOST.sfx.set(on)` read and write the same setting
  through the engine's `on`/`set` hooks) and **Narration** (`HOST.xr.voice()`,
  `HOST.xr.setVoice(on)`: off, the narration is silent on both engines,
  `HOST.audio`'s `voiceOff()` in its `sync` and `speaking`, and the story runs
  on its own clock as when muted; the effects and the subtitles go on, nothing
  ducks). Sound effects on by default, the narration off (v404: on a page too; `narrationOn2`, only `'on'` saved keeps it on. New keys,
  this and `xrNarration2`, since the old ones held the old default on devices whose person never chose it; the old ones are
  removed).
  In a shared room the effects are the room's, for every
  headset and page in it (key `look`, `sfx`, beside the headsets'
  four settings; set by anyone, never refused by either lock; one the room
  never wrote stays each device's own, so a device that turned it off keeps it
  off, and another setting written leaves it out of the key),
  else this device's own (`sfxOn`, only `'off'` saved keeps them off),
  which keeps a room's last value after leaving it,
  as the headsets' settings do (the narration does not: a room never changes a device's own, v404). `#sfx=on|off` and `#voice=on|off` in a link (the latter both of this device's own
  narration values, the page's and a headset session's: `HOST.xr.setVoiceOwn`).
- The narration (on once turned on; a room-wide switch for every headset, each device's own choice reset at the lobby). What
  applies (`HOST.xr.voice()`, and why, `HOST.xr.voiceWhy()`: `'room'`, `'own'` or `'mine'`):
  - Outside a room: this device's own, **off by default** and remembered once turned on: a page's (`narrationOn2`, off by
    default since v404; the bar's Narration button, Sound check, the Shared dialog) and a headset session's
    (`xrNarration2`; the menu's *Narration* row, the story panel's button).
  - In a room, in a headset session and (v404) on a page: this device's own for the room if it changed it there (an
    override, `{ code, vg, on }` kept as `xrNarrRoom`, never written to the room, so it survives a new session or a reload
    in the same room, and holds for the device's page and session alike), else the room's `voice` when written, else this
    device's own (off by default). Set by the menu's row, the story panel's button and a page's bar. The override goes when
    the room's `vg` moves on (a press for everyone: every device follows it at once), when this device goes to Back to the
    lobby (walking in or *Go in*: where the shell calls the story's `lobby` hook, `HOST.xr.voiceDrop('lobby')`) and when it
    leaves the room (`voiceDrop('leave')`; another room's code drops it too).
  - For everyone (`HOST.xr.setVoiceAll(on)`, `HOST.collab.setVoiceAll(on)`): a write of `look` with `voice` and `vg`
    one more (FORMAT networks-36: an older device writing `look` would drop `vg`), so a press always means "set every
    headset and page here to this". From the headset menu's Circles tab (*Narration for everyone here*: *On for all*
    and *Off for all*, `voiceall:on` and `voiceall:off`, lit by the room's value, with a note), the page's Shared
    dialog (its Sound row's Narration in a room) and Sound check on a page's Stories screen (its text says so). Every write of `look` keeps `vg` (`setLook`).
  Rows: the headset's menu (*Sound: on/off*, this headset's mute, then *Sound
  effects: on/off* and *Narration: on/off* side by side under Subtitles and
  Panels, then *Effects volume* with a note: the volume and the narration this headset's own, until the lobby, Sound
  effects the room's), the Circles tab's *Narration for everyone here*,
  the page's Shared dialog (a Sound row under the room's parts, shown in a
  room for everyone there and outside a room for this device) and Sound check
  (Sound effects: on/off, a volume slider, Try them, Narration: on/off). The
  volume (`sfxVolume`, 0 to 1, 0.75 by default, squared as a loudness taper,
  so 75 % is 5 dB down; the menu steps 25, 50, 75, 100 %) is always this
  device's own. The Sound button stays this device's quick mute of
  everything. Never in a story's `collab.state()`. *Try the sound effects* is
  on the menu's Sound check page; Sound check's report has a line for the
  effects (`HOST.sfx.line()`) and says when the narration is switched off.
  Neither switch silences the studio's sound emitters (a scene's own sounds, not effects): they follow only the
  Sound button, this device's mute (the studio's Scene pane and a sound's card say so).
  How a room's switch sounds on a hall of headsets is untested on devices.

## What plays when, and the background

- What plays when (all from the shell): a page button (any `button`, after its
  own handlers): a quiet click, or a switch's on or off sound by its new
  `aria-pressed`, unless the press made a sound of its own (`HOST.sfx.count()`
  moved) or the button has `data-sfx="none"` (the beeps). The headset menu: a
  click, or a switch's sound for a button drawn with `on` (`tog` in its
  region), at the pointer or fingertip; a stick's click or the left hand's
  two pinches opening and closing the menu (open, close, from where it floats;
  not when it opens by itself); pointing at a menu button or a station's ring
  or card, or a fingertip over a new button (hover, a soft tick); the grip
  taking and putting down the menu (grab and drop, at it); grabbing and letting go of a circle (grab,
  drop, at it); a circle placed (place, a soft thunk: Add, Move here, Design
  room here, the map's drag; Arrange all one per spot, along the rows); the
  circles lock and a story's lock (lock, unlock); a notice in front of you
  (notice, from where it shows) and the page's Back-in-room toast; a story
  built (ready, three soft notes, from `HOST.loading.wrap`; not behind the
  Stories screen); walking into a circle (enter, a gentle swell); someone
  joining or leaving the room (join, leave, from where they stand: a newcomer
  a second later, once its presence has come).
- The background (a bed) of the story on show, chosen from its key, only for two stories: the flock dusk air and distant birds (`dusk`), the
  pass story a deep sea hush with bubbles (`sea`), both as they were. Every
  other story, the design room and the studio have none (`SFX_LIB.bedOf(key)` is `''`), and a new
  story gets none. Each made about -35 LUFS at full
  volume, some 20 dB under the narration (-13 to -16 LUFS), with no energy
  worth the name below 100 Hz (a headset's speakers give little there). Faded
  in over 3 s once the story is built (`HOST.loading.ran`), out over 1.5 s when
  it goes (loading another, the Stories screen on the page or in the headset,
  a headset in a room away from every station), at once (0.3 s) when the page
  or headset is hidden or the effects are turned off. Birds and bubbles are
  scheduled 1.5 s ahead, from the engine's step (every 100 ms, a timer of the
  shell's).

## The sound board (`tools/sfx.html`)

- The sound board, `tools/sfx.html` (served next to the app), loads `sfx.js`
  directly and runs an engine of its own on its own context (a tool page, not
  the app): every sound with a button and what it is for (the stories' sounds
  with what uses them and their pitch and length), the continuous sounds
  (start, stop, pitch), *A story's sounds* (a story's whole sound track: its
  cues read from the app in a hidden frame, rendered a minute at a time with
  its background, its continuous sounds and its narration where it has a
  recording, played with a seek bar, its cue list beside it), the two
  backgrounds (the flock's and the pass story's), a 3D demo (a sound circling your head through the HRTF panner;
  headphones), the ducking demo (seven seconds of the airports' narration over
  the flock's background and clicks) and the voice limit. `node tools/sfx-render.mjs
  [url] [out folder]` renders each in headless Chromium through an
  `OfflineAudioContext` (the same graph), converts them with ffmpeg to MP3
  (44.1 kHz; mono for the interface and room sounds, stereo for the stories'
  sounds, the continuous ones, the backgrounds and demos), writes `sfx-all.mp3`
  (everything with 1.5 s of silence between) with its index `sfx-all.txt`,
  `sfx2-all.mp3` and `sfx2-all.txt` (phase 2 alone: the stories' sounds, a few
  examples of their use, the continuous sounds), and `levels.txt` (sample and
  true peak, the loudest 400 ms, and for the backgrounds the integrated
  loudness, beside the narration's; a story sound out of its range flagged).
  `--story <keys|all>` renders a story's whole track instead,
  `story-<key>.mp3` with its cue list `story-<key>.txt` (m:ss, chapter, sound,
  options, where), at the default volume (75 %), the effects 9 dB under a
  recorded narration as in the app (live and explore sounds are not in it).
  The levels are the app's at full effects volume, one gain for all: the
  shell's sounds -30 to -45 LUFS (loudest 400 ms), the stories' accents about
  -27 (`STORY` in `sfx.js`, +3 dB over their recipes, one knob for all of
  them), their short ones by their peak (-9 to -15 dBFS), the backgrounds -35
  integrated, the narration -13 to -16. Whether they sound good, and how loud
  they are on a headset, can only be judged by ear.

## Sounds inside the stories (phase 2)

- Sounds inside the stories (phase 2; every story, the design room and the studio keep the same lines, the flock's
  `packages/flock/src/engine/` and the airports' the references): the story's cues are set beside its keys in
  `buildStory`, `sfxCue(t, name, set, at, o)` (story time; a set and one of its anchors, or for airports, proteins and
  the cell map (each its own `sfxPos`, v264) an item: an airport, a protein, a copy or an organelle; `o` play's options and `seq: true` for a marked sequence), and
  spans of a continuous sound `sfxHold(t0, t1, name, set, at, o)`. The block after the slideshow block (`SFXQ`,
  `sfxCue`, `sfxHold`, `sfxN`, `sfxWhere`, `sfxPlay`, `sfxHidden`, `sfxAct`, `sfxStep`; `sfxPos` after it, identical in
  every built engine) plays a cue as the clock crosses it while the story plays, by the slideshow's crossing rule
  (`SLIDE.from`, set in `slideStep`): so every device at a station plays the same cues at the same moment off the
  station's clock, none on a jump, a scrub, a slideshow stop's seek or a late joiner's start, a cue at most 1.5 s late
  (the narration's clock leaps ahead as it starts after a jump) and never twice (`SFXQ.hi`).
  - `frame()` keeps `was` (playing as the frame began) and calls `sfxStep(was, dt)` right after `slideStep`. A sound
    comes from its place (`sfxWhere`: the scene's coordinates, an HRTF panner in a headset; on a screen a pan by where
    it shows). Explore and headset actions call `sfxAct` (explore mode only, and only while the story shows: a room's
    state applied while the story plays is silent) or `sfxPlay` where the story already handles them: a pick `pick`, a
    result `ping`, a scene change `whoosh`, a knockout or closure `knock` (undone: `rise`), a shuffle or a cut `snap`, a
    simulation started `pulse`, a slider crossing a named stop `step`. The headset's story panels: a soft `click` at the
    button on a press that made no sound of its own (`xrRelease`), a `hover` tick as the ray comes onto a button
    (`xrPoint`); page buttons click through the shell as before. The live simulations (the flock, the robots, the pass
    story's fish) define `sfxLive(dt)`, which the block calls every frame while the story shows: they poll what happens
    (a falcon or a shark starting, crumbs, a robot's bump), so what another device sends sounds too.
  - Nothing goes into `collab.state()`, no effect, no `FORMAT` change; an older shell (no `HOST.sfx`, no `drone`, a name
    it does not know) plays nothing and nothing throws. `SFXQ.log` keeps what was asked for (`[name, APP.t, mode]`,
    hover ticks aside), also before a tap: the tests read it. Rules for cue tables: a cue 0.2 to 0.5 s before the line
    it belongs to (the sound announces, the voice follows) or in the pause after it; a chapter's opening cue in the 0.6
    s before its heading; textures under speech at gain 0.3 to 0.45; no two cues of one sound closer than its gap; at
    most 4 onsets in any 3 s unless marked `seq`; at most 6 cue voices at once (`node tools/sfx-cues.mjs [url]
    [keys|all]` checks all of it in seconds, and prints each story's busiest moment). About one story sound every 12 to
    25 s, short sequences (a path's hops, a circuit's gates) and soft textures under the voice. The story sounds (each
    reused across stories; their descriptions and uses are in `sfx.js` and on the sound board): `grow` (a network
    growing: glassy grains thickening and rising), `link` (a link snapping on), `snap` (a link breaking), `whoosh` (air
    sweeping up or down: flights, scene changes), `bubble`, `pick`, `ping` (a result: two notes up a fifth), `step` (one
    step of a sequence), `rise` (a reveal: a chord swelling and rising a fourth), `knock` (a closure, a knockout; a
    robot's bump), `heart`, `flutter` (wings), `rush` (water, flows), `patter` (many small things landing), `spark` (an
    impulse), `pulse` (a signal spreading), `clink` (glass), `ratchet` (a mechanism turning); `bump` (kind `game`, the
    flight's; the spaceships' eleven went with them into an extra in v373, `extras/ships/sounds.js`, defined through
    `SFX_LIB.define` as `ships-<name>`, `ORDER_EXTRA`; no engine sound: the owner's rule, no hums unless asked); continuous `vacuum` (a robot vacuum, its pitch its speed; the only one since the machines' hum
    went). How they sound in a story, on a Quest's speakers, through HRTF, and with ten headsets at one station
    (open-ear speakers may let neighbours hear a slight flam) is unheard and untested until tried.

## Real-world occlusion (`HOST.occlusion`, `occlusion.js`)

In an AR session (passthrough) real things hide what stands behind them, as they would a real object (on by default, the owner's choice). The way it is done was
proven on a Quest 3 (Quest Browser 154) with the room test page (`room-test/`), whose depth pass, reading, `ready`,
probe, `roomSync` and `shapeSig` it reuses.

- **The request.** `HOST.xr.request(mode)` (in `HOST.xr`, `index.html`): VR exactly as before (`{ optionalFeatures:
  HOST.xr.features(mode) }`, its ladder kept); AR adds `depth-sensing` to the optional features with `depthSensing: {
  usagePreference: ['gpu-optimized', 'cpu-optimized'], dataFormatPreference: ['unsigned-short', 'luminance-alpha',
  'float32'], matchDepthView: true }`, and the room test's ladder: a `TypeError` naming one of those values (a browser
  that does not know `'unsigned-short'`) asks again without it, any other refusal asks again without depth at all. With
  `extra.drop` (a phone's menu button) what `extra` asks for is dropped first, at once, depth kept (the person's or the
  browser's own refusal, `NotAllowedError` or `SecurityError`, is thrown at once then).
- **The setting.** `HOST.occlusion.own()`, `set(m)`, `next(m)`, `mode()`, `say(m)`, `note(m)`: `'depth'` (the default
  since v195: what the headset's depth sees, people, hands, furniture, anything moving), `'both'` (the depth and the
  room scan), `'room'` (the room scan alone) or `'off'`; this headset's own (`xrOccl` in `localStorage`, written only
  when a person presses the row or a link sets it, so a headset that never chose follows the default;
  `#occl=both|room|depth|off` in a link), never a room's, never in `collab.state()` (no `FORMAT` change). The menu's
  Settings row *Real world hides: yes* (`depth`) -> *yes, with the room scan* (`both`) -> *room scan only* (`room`) ->
  *nothing* (`off`), each press the next, with a note under it (`note(m)`: *Real things in front of a scene hide it, as
  in the room.* / *Real things and the room scan's walls and furniture hide a scene.* / *Only the room scan's walls and
  furniture hide a scene.* / *Nothing real hides a scene.*, then *This headset's own.*; *Only in AR.* before it outside
  AR); the phone's sheet has the same row and notes. While AR's ladder asks for less (v327, "What a headset session asks
  for" above: no depth and no room scan, whatever the mode), `note(m)` starts with *Off here: AR asks for less since a
  session closed early. Press to ask for everything again.* unless the mode in use is *nothing* (`less()` alone; the
  headset menu shows only that line under the row, in place of the mode's note or a scene's own, as the Settings tab has
  no room for a third line, and `sig()` carries it), the row's press calls `HOST.xr.arAgain()` and keeps the mode (as
  Sharp text's after a drop); in the session that was asked for less the line is then *Asked for everything again: leave
  AR and enter again.*, and the next press steps the mode. The Debug tab's line says *no depth (AR asks for less: <why>)*
  (the session's `depth.why` *not asked for: AR asks for less*, not *not given by the browser*). On a Quest AR never asks
  for less (v327's fix, above), so none of these lines shows there. A story may ask for its own (`HOST.occlusion.scene(mode)`, also
  `true` for `'depth'` (`'both'` until v195; `'both'` by name still works) and `false` for `'off'`; `null` gives the
  headset's own back): the studio, for a scene that says always (`'depth'`) or never; cleared when the story changes
  (`detach`, from `HOST.teardown`), and the menu's note says so while it holds.
- **Smooth edges** (v195; the owner, 24 November 2026: "Occlusions have jagged edges, can we smooth them? Make that a
  switch in case it costs lots of performance?"). `HOST.occlusion.smooth()`, `setSmooth(on)`: this headset's own, on by
  default since v196 (the owner, 24 November 2026: "my defaults would be Real world hides: yes, and Smooth edges on";
  off by default at v195) (`xrOcclSmooth` = `on`/`off` in `localStorage`, written only when chosen, so a headset that
  never chose follows the default and a stored `off` stays off; `#occlsmooth=on|off` in a link), never a room's or a
  story's, no `FORMAT` change. The menu's Settings row *Smooth edges: on / off* under *Real world hides*,
  only in AR, with the note *Softer edges; it costs a little. Turn off if the frame rate drops* (the phone's sheet: the
  same row). On, the depth pass reads four texels a pixel and blends them by hand (`FRAG_SMOOTH`: the session's texture
  may be an integer one that cannot be filtered, and it is read with `texelFetch`), each tap turned into metres first (a
  window value is not linear: every reading, window with no far plane or a finite far, metres, the integer sampler, the
  luminance-alpha pair, a texture array or a texture per eye, the phone's CPU depth in metres), mixed, then written as
  `gl_FragDepth` as before; an edge between a near and a far thing then falls between texels by how far the scene is,
  not on the texel's edge. **The zero-tap rule**: when any of the four taps has no depth (zero, or out of range), the
  pixel takes the nearest texel, exactly as with smoothing off, so an edge against no depth never moves and no depth is
  never blended into a real one. Off is the shader before v195, the same source (`FRAG_DEPTH`) and the same material;
  on is its own material (`depthMaterial(kind, true)`, its key the kind's with `S`), compiled the first time it is used,
  so the first frame after turning it on compiles one small shader. Its cost: four `texelFetch` and four conversions
  for each pixel of each eye in place of one (untested on a headset: record a run log with it on and off). Nothing else
  of the pass changes (`BIAS`, the probe, the room). `state()` carries `smooth` and `mat` (`'smooth'` or `'nearest'`: the
  quad's material now), `sample()` `sm`, `line()` ` · smooth`, the notes page's context block `settings` `occlSmooth`.
  Not built (the owner's design): dithering, smoothing over time, soft fades.
- On the Stories screen's own home (v268) there is no occlusion: occlusion's `storyScene()` reads `HOST.cur`, which is null
  there, so `step()` hides and resets (as behind the loading card) and never renews or pauses depth sensing. In AR real
  objects do not hide the cards or the menu on the home (the cards draw over everything: depth test off).

## Real-world occlusion: each frame, depth, room and a sleep

- **Each frame.** `HOST.loading.wrap` wraps the story's frame function in `HOST.occlusion.wrap` (inside `HOST.perf`'s, so
  the read-out counts it): before the story draws, in an AR session with the story built (`collab.scene()`), its
  objects (`O.root`, a `THREE.Group` with `renderOrder` -1e9, so its group order puts them before everything of the
  story's) are hung in the story's scene (its root is the renderer's reference space), taken out in `HOST.teardown`
  before the story is disposed and hung in the next story's on its first frame, so they survive a story change in a
  session. Nothing at all happens outside an AR session or on a frame with no `XRFrame` (three.js r128 also runs the
  loop on the window's frames).
- **Depth (people).** Each frame, for each view, `XRWebGLBinding.getDepthInformation(view)` (CPU depth, a phone's:
  `frame.getDepthInformation(view)`, uploaded as metres). A full-view quad drawn first (opaque, `renderOrder` -2 in the
  group, `depthFunc` Always, no colour, not culled) writes each eye's real depth as `gl_FragDepth` with that eye's
  projection (`onBeforeRender` per eye: three.js's left camera is on layer 1, its right on 2), the session's texture
  handed to three.js as an external texture (a stand-in whose `__webglTexture` is the session's), set to nearest every
  frame; an eye without depth that frame gets a texture of zeros (unoccluded). Readings: window (a depth buffer's value
  for the depth's own near and far: `near / (1 - v)` with no far plane, as a Quest 3 gives it; the usual formula for a
  finite far) or metres (the value times `rawValueToMeters`, through `normDepthBufferFromNormView`): window until the
  probe has looked when the depth gives its own range, else metres; the probe (the room test's auto reading: a 16 x 16
  grid of raw values read back, a few times at most a session until it has values, an integer texture refused by a
  float sampler tried with an integer one) decides once (again after a renew: "After a sleep" below). The depth's own view is taken as the eye's (on the Quest it
  matched to 0 cm and 0.03 degrees). Depth sensing runs for the whole AR session, whatever the setting, never paused: a Quest whose depth was paused from the session's first frame (the setting at *nothing*) never gave it back when the setting was turned on again.
- **Room.** `frame.detectedPlanes` and `detectedMeshes` (when the session enabled them) drawn depth-only in the story's
  scene, each part posed every frame by `frame.getPose(its space, renderer.xr.getReferenceSpace())`, built again only
  when its shape really changes (`shapeSig`: a plane by its corners, a mesh by its sizes and a sample of its values,
  the same arrays as last time taken as the same; a Quest 3 marked them changed about 56 times a second with nothing
  changed), the old drawing kept until the new one is built, at most two built a frame.
- **After a sleep.** Nothing is decided only once a session (the binding, the depth's kind and reading, the probe): depth that stops coming, calls that throw and room parts with no pose are asked for again. The likeliest cause, as with anchors not tracked after standby: after a long sleep the headset's runtime
  stops, or starts again, its depth and its room scan. So `renew(why)` asks again for what the session gave: the depth's
  state dropped as the session's end drops it, a new `XRWebGLBinding`, its kind (`D.kind`), reading (`S.decided`) and
  probe (count and time) decided afresh, `session.resumeDepthSensing()` where the session has it and `depthActive` is
  not true (false, or not given), and every room part dropped, so they are built again from what the frame lists now.
  It never pauses depth. What asks:
  - the session visible again after hidden for at least 10 s (its own `visibilitychange` listener, added with
    `HOST.quiet` as the session begins and removed as it ends; a short hide, the system menu, changes nothing): at once
    on the next frame, and the watchdog's tries start afresh;
  - the watchdog, only while the session is visible and only for what the mode uses: depth that had come, wanted, the
    views there, but none for 1.5 s; `getDepthInformation` throwing on 30 frames in a row (from the start too); room
    parts there, none of them posed for 2 s (the room only); its first try at least 10 s after the last ask (at once when there
    was none), each next one twice as long after (20, 40, 80 ... s), at most 6 after the session's start, a sleep or the last time it was back
    steadily for 10 s with no gap of a second (`steady`: so a long session's few hiccups, each brought back, never use up
    the cap; the gap since the last ask stays; the depth and the room each their own), and frames that stopped coming for over 5 s (the next story building) counting afresh. Past the sixth
    the Debug tab's *Real world* line says *depth stopped N s ago: leave AR and enter again* (or that the room scan
    stopped), and one notice a session (*The real world no longer hides things*, *The room scan no longer hides things*
    (until v195 *People ...* and *The room ...*), through
    `HOST.collab.notice`; none for depth that never came). Depth that comes back by itself is drawn again and the line
    plain again;
  - the depth's shape changing (its `textureType`, the session's `depthDataFormat`, whether it gives its own range, its
    `rawValueToMeters`) from what the kind was decided on: decided afresh at once (`redecide`: the stand-ins of the old
    kind forgotten, the reading and the probe again), no new binding.
  Logged through `HOST.collab.log` (so a headset's log in a room carries them to the relay): `occlusion renew` (`why`:
  `wake`, `depth lost`, `depth throws`, `room` or `shape`; `depthActive`, frames asked and with depth, errors and the
  last one, ms since the last depth, how long it was hidden, the tries so far, the room's parts and those posed),
  `occlusion back` (the depth or the room back after it, and how long that took), `occlusion room` (the parts posed going
  to or from none), `occlusion steady` (back steadily, its tries started afresh: how many there were), `occlusion gave up`, and the shell's `webgl context lost` and `webgl context restored`. The same
  occlusion events also go into the run log (plan row OL: "Real-world occlusion: bias, what it hides, tests" below). Every
  alignment sample (`sample()` in `shared.js`, every 5 s in a room) carries `occl`: `{ m, sm, u, f, k, r, a, n, v, ago, e,
  pl, me, po, rn, rr }` (the mode, Smooth edges (1 on), the depth's usage, format, kind and reading, `depthActive`, frames asked and with
  depth, ms since the last depth (-1 none yet), errors, planes, meshes, parts posed, renews of the depth and of the
  room). A lost WebGL context (`webglcontextlost` and `webglcontextrestored` on the renderer's canvas, listeners added in
  `makeRenderer` with `HOST.quiet`): nothing drawn while lost; restored, occlusion forgets its own GL objects (the probe's
  programs, its quad and framebuffer, the zero textures) and ends its part of the session, so the next frame begins anew
  (three.js makes its own again). The headset's layer itself would need the session started again: leaving AR and
  entering again (untested).

## Real-world occlusion: bias, what it hides, tests

- **In the run log** (plan row OL, 16 December 2026; the owner: "Occlusion still not working sometimes, why?", "Log it,
  test sleep"). While a run records (`notes.js`, "Run logs" below: by itself in developer mode, by hand, the room's),
  occlusion writes one event, `occl`, through `HOST.notes.runEvent`, `what` first (`rlog`; at most 300 a session, the
  last of them one `cap`, the shape's renews at most 50 of them; past the cap a reserve of 20 for `session`, `gave up` and
  `back`): `session` as an AR session begins (`mode`, `sm`, `by`, `depth` given, `usage`, `format`, `why` none,
  `planes`, `meshes`, `less`); `mode` as the mode in use or Smooth edges changes (`mode`, `was`, `sm`, `by`, `own`,
  `over`, `ar`; `by` what changed it: `menu` (the headset menu's row, the phone's sheet, a test), `link` (`#occl=`,
  `#occlsmooth=`), `scene` (a studio scene's own), `story change` (a story's own forgotten), `room defaults` (developer
  mode's settings back to the defaults); `set(m, by)`, `setSmooth(on, by)`); `state` as the Debug line's state changes,
  looked at every 250 ms while a run records (`T.look`; `st`, `why`, `mode`, `ago` ms since the last depth, `tries`,
  `renews`): `granted` (depth this frame or within the second, `why` `GPU window` and the like), `waiting`, `stopped`
  (depth that had come, none for over a second), `gave up` (`why` `depth`, `room` or *no depth came: ...*), `no depth`
  (`why` what the session said: *not given by the browser*, *AR asks for less: ...*), `not used` (the mode uses no depth),
  `none` as the session ends; and every `HOST.collab.log` event above as `renew`, `back`, `room`, `steady`, `gave up` (the
  shell log's own `what`, depth or room, as `of`). The run's rows carry the depth's age (`dage`). `HOST.occlusion.status()`
  (`{ st, why }`), `age()` (ms, -1 none yet; null not in AR or no depth wanted: the
  session gave none, or the mode is `room` or `off`), `by()`; `state()` adds `by` and `status`. Read with `node
  tools/notes/notes.mjs occl <run id>` (the events by time beside `xr`, `hidden` and `shown`, then the stretches of AR
  seconds with no depth for over a second, each with the mode and state of the
  `state` event before it). No run records while the bench or the performance run is on. The
  sleep-and-wake test on the bench: `tools/bench/SPEC.md` 45. Tested with a stand-in run in the smoke `occlusion` block;
  untested on a headset.

- **A little behind.** A thing must be a little further than a real surface to be hidden by it (`BIAS`: 4 cm for the
  depth, which is noisier, 2 cm for the room, each along the view), so a robot's trail on the floor, a line along a
  wall's foot, a studio model standing on the floor or a button under a fingertip is not hidden by what it stands on.
- **What it hides.** Everything depth-tested drawn after it: the scenes, cards in 3D (the story panels with Sharp text
  off, station cards, name tags), the circles' rings and icons. Never: what is drawn over everything (`depthTest` false:
  the menu, the notices, the subtitles, the frame-rate read-out, labels and cards set on top, the loading card, the
  calibration crosses), and the story panels and menu with Sharp text on (the default: WebXR layers the compositor puts
  over the scene, "Sharp text" above; v177, the owner: "it is ok that it does not hide in that case"). The row's note says
  so (plan row OL).
- For tests and the Debug tab: `HOST.occlusion.state()` (the mode, the session's depth: usage, format, kind, shape,
  reading, eyes, the probe; the room's parts; `lastDepthAt`, `hiddenAt`, `hidLast`, `renews`, `roomRenews`,
  `redecides`, `resumes`, `bindings`, `posed`, `depthActive`, `tries`, `gaveUp`, `told`, `lost`, `restored` and `gl`, our own GL objects), `line()` (the Debug tab's *Real world* line), `sample()` (the samples' `occl`),
  `times({ wake, lost, room, every, cap, throws, calm, look })` (the times above shortened for tests, as `eyeTimes` and `guideTimes`;
  `null` the defaults), `lost()` and `restored()` (the shell's), `parts()`, `sig()`.
- **Merged room**: the room's planes and meshes are drawn as ONE depth-only mesh in reference-space coordinates (a scan of
  40 planes was 80 draws and 40 uniform sets a frame), each part's geometry kept in its own space and transformed by its pose
  into one growing buffer; it is made again at once when a shape, a part or whether a part has a pose changes, and otherwise at
  most four times a second when a pose moved by over 1 mm (`POSE_TOL`: a scanned space's poses refine all the time), sending
  only the used range. Its first buffers are made with the first posed part: a merge with nothing posed and nothing made yet
  (no room parts so far, or a session without the room scan, in the mode *both* or *room*) hides the mesh and counts as
  done (v327's fix: before it the empty geometry threw on every frame, the owner's log of 8 December 2026, *Occlusion: the
  room: Cannot read properties of undefined (reading 'array')*). Test it with `OCCL_FAKE` (`--only occlusion`).
- **Untested on a headset**: all of it on a real Quest in the app (the room test page proved the depth pass and the
  room there, not this code in the stories), how the 4 cm and 2 cm read (people's edges, hands near panels, things on
  the floor), the cost with a big room scan and depth together in a heavy story, depth sensing left running while the setting is *nothing*,
  the new default with a real room scan, Smooth edges' look (a hand before a story) and cost (on by default since v196: at 72
  and 120 Hz on a Quest, and on a phone),
  CPU depth on a phone (Android's Chrome), a browser that refuses depth sensing (the ladder), the studio's override.
  After a sleep, only a Quest 3 or 3S can show: whether `resumeDepthSensing` or a new binding brings the depth
  back after a real long sleep (or neither: leaving AR and entering again stays the proven remedy), whether the room's
  planes come back with poses or as a new set, whether a Quest says `depthActive` false then, whether its depth's shape
  changes, how often the watchdog asks on a real headset (the logs will say: `occlusion renew`, `occlusion back`, the
  samples' `occl`), and a lost WebGL context in a session.

## The developer notebook (`HOST.notes`, `extras/notebook/notes.js`)

Spoken notes recorded in AR or VR (B or Y held), transcribed, with screenshots; notes from a phone or laptop too, and a notes page to listen through and delete. The contract is
`tools/notes/SPEC.md`; what follows is the outline.

- Where it lives (the developer tools as folders, the modularity and code review, plan row MR, row 10, step 3): a
  developer tool of the extras' slot, `extras/notebook/` (`extra.json`: `dev: true`, `global: "notes"`, `link: "notes"`,
  `needs` 377, the first shell whose slot knows developer tools), moved byte for byte from the app's root. Its key is
  `notebook`, not `notes`: `sw.js`'s fetch handler never caches a path holding `/notes/` (the notes page, `notes/`, is live
  like the relay's `/api/notes`). `HOST.mods.load('notes')` and `HOST.notes` stay the one seam, so no call site changed. A
  change inside the folder needs no `VERSION` (its fingerprint in `extras/index.json` reaches devices, and the bench's
  signature through `HOST.extras.fps()`). A page on a shell from before the move asks for `notes.js` at the root, which
  the server no longer has: the fetch fails, one console line, `HOST.notes` stays unset and every call site passes it by,
  until the page reloads. Deleting the folder (and scanning again) takes the notebook away.

- Developer mode only (`HOST.dev.on()`): off, nothing shows and holding B or Y does nothing.
- In a headset: B or Y held for 0.45 s records (`sticks` in `shared.js` hands the hold to `HOST.notes`; a press that
  became a hold never counts towards the double press that toggles the frame rate), let go sends; at most 5 minutes. A
  read-out fixed to the head (`drawRec`, `OV.rec`), and every `selectstart` while recording a numbered pin where the ray
  points, with what was there (the shell's hover, the story's panel, or a raycast of the story's scene), the press still
  doing what it does. A held controller that goes, the session's end or developer mode off stops and sends it
  (`heldCheck`).
- On a page: the round button at the bottom right (`#noteBtn`), press to record and again to send, Esc to cancel; every
  pointer press meanwhile a pin with the element under it. The press asks for the microphone first when it is not open
  (M1, the small faults of 8 December 2026: never on load; the button amber and the strip *Asking for the microphone: answer the browser's
  question, then speak.*, at most 30 s, a second press or Esc cancels), so the browser's question comes before the person
  speaks and a refusal is known before; the note starts once it is answered.
- Two pictures, as it begins and ends, read back right after the story's frame (`HOST.notes.frame`, the outermost wrapper
  in `HOST.loading.wrap`): in a session the layer's framebuffer, the left eye; on a page the canvas. In AR they show
  only what the app draws.
- The microphone: `getUserMedia` as B or Y goes down, kept 60 s after a note; `MediaRecorder`; no `AudioContext` of its
  own (a level meter is an analyser on `HOST.audio.fx()`). A request that has not answered in 30 s is given up and asked
  afresh by the next note (before M1 one that never answered held every later note without voice).
- No voice (M1, 8 December 2026: the owner's note on the main site, v327, went without voice when the microphone never
  answered, said only by a notice whose words, *The microphone is not allowed here*, were not what happened): the
  microphone not answering (4 s in a headset), refused, or hearing only silence (its loudest sample under 0.002 for the
  first 8 s, *... has heard only silence so far*: 3 s until the review of M1 told a person who paused first; `hear()`, a
  second analyser read four times a second while the shell's sound runs; the whole note judged again as it stops, 2 s
  heard at least) is said at once where the person looks: in a headset a notice for 8 s, *No voice: the microphone did
  not answer* with *The note still goes, with its pictures and pins. For voice, allow the microphone once on the 2D page
  (its round button).*, and the read-out's second line *No voice: ...* in amber while it lasts; on a page the strip, *No
  voice: ... Your note keeps its pictures and pins: tap to pin, press again to send.* The note still goes; its record's
  `audioErr` says why (`no answer`, the refusal's name, `no microphone`, `too short` for a note over before the
  microphone recorded, no fault of its own, `nothing recorded`; `silence` beside the audio, which still goes), the
  relay's list carries it,
  `notes.mjs list` shows *no voice (microphone did not answer)*, and the notice as it goes *Note sent without voice (0:25,
  0 pins)*. A microphone that answers late, while the note records, records the rest (*The microphone answered*). A note
  whose voice works sees nothing new. `HOST.notes.state()` has `asking` and `voice`; on a page `start()` returns true
  while it still asks, `rec` coming once the microphone answers. A refusal on a page no longer cancels the note.
- The context: the release, the story, its mode, clock and `collab.state()`, the studio's scene and selection, the room,
  station and line-up, the settings, the frame rate, the last 60 log lines (the relay's password stripped).
- Sent to the relay (`POST /api/notes`, the password as every relay call, a `nonce` the relay dedupes on); failing that
  kept in an IndexedDB outbox (`networks-notes`, at most 20) and sent again later.
- The relay (`relay/notes.mjs`): notes on wherever it keeps scenes (`<scenes>/.notes/`, or `R2_PREFIX + '.notes/'` in
  R2, skipped by the scenes' listing), `--notes <dir>`, `--no-notes`; `/api/ping` says `notes: true`; `GET /notes` is
  the notes page (`notes/index.html`).
- A Claude session reads them: `NOTES_TOKEN=... node tools/notes/notes.mjs list|pull|transcribe|done` (transcribe:
  faster-whisper through `tools/notes/transcribe.py`, the transcript written back to the note).
- Nothing of a note is in the repository, a room's keys or `collab.state()` (no `FORMAT` change).
- Tests: `node relay/test.mjs --notes`; `node tools/notes/test.mjs` (the snapshot, the test list and, since M1, no voice:
  a microphone that never answers, one that answers late, a page's refusal, silence, asking first). Untested on a headset:
  all of it (the microphone in a session, the framebuffer read, holding B or Y, pins, the read-out and its *No voice*
  line, the no-voice notice), an iPhone's recording, the page on a phone; whether a real microphone's quiet room ever
  reads under the silence threshold.

### Run logs (*Record a run*)

- Developer mode only (except the room's, below): the Debug tab's *Record a run: by itself / on / off* (under *What is new* and *Notes*; `runlog`,
  its line from `HOST.notes.runState()`, redrawn through `HOST.notes.runSig()` in `panelSig`) and on a page `#runBtn`
  over the note button, both `HOST.notes.runSwitch()`. `HOST.notes.run(on)` (no switch: the performance run's),
  `running()`, `runState()` (`auto`, `want`), `runRows()`, `runTest({ part, tick, autoNext })`.
- **Recorded by itself** (v237; the owner, 29 November 2026: "i wonder if you are taking logs all the time anyway, if not
  do so at least in developer mode, like just log everything like you would in perf tests"). In developer mode a run
  starts by itself as `notes.js` loads (the page's start, page and headset alike; again after developer mode comes back
  on, after a two-hour run ends, and after a performance run), marked `auto: true` to the relay, which keeps only the
  newest 60 such runs and none older than 14 days (`logsPrune`). The switch is this device's, `localStorage` `runAuto`
  (on unless `'off'`): pressed while a run records it stops and stays off on this device; pressed while off it records
  (a run by hand, never pruned) and later pages record by themselves again. No notice for a run by itself. Never while a
  performance run is on (`extras/perfrun/perfrun.js` ends a run by itself and starts its own, which is never pruned) or the headset
  bench is on (`HOST.bench.on()`: its measurements carry nothing extra). Where no relay takes logs (none found, 404, a
  401 for a password this device has not got: no password prompt for a run by itself) the run is let go without a word,
  its rows dropped, and tried again ten minutes later. Test pages set `runAuto` off. Cost, measured headless (SwiftShader,
  airports): `HOST.notes.frame` about 13 µs a frame with a run on against about 4.5 µs off; `HOST.perf` counts the
  story's frame while a run is on (two `performance.now()` calls and the renderer's info reset a frame).
- **The room's run** (v330, *Record every device*, FORMAT networks-72: `docs/agents/shared-rooms.md`, "Record every device
  (developer mode)"): `HOST.notes.roomRun(true, { code, by, mine, at, pos, gap })` starts a run on any device in the room,
  developer mode or not (`R.rec`; a run already on goes on as the room's, an event `rec`), marked `why: 'room'` to the relay
  (pruned only as the room's runs: the newest 200, 30 days, `ROOM_KEEP`); its parts every 30 s offset by `pos x gap` (its place in the members list, 1 s each); `roomRun(false, {
  why })`, the switch off or this device out of the room, or 30 minutes (`RUNT.recMax`) ends it, its last part `pos x gap`
  later (`recEnd`), then the notice *Recording ended*: sent, or kept here and why. A page or session hidden or closed while
  that last part waits sends it at once (`runFlush`, keepalive). A run that begins while the last one's parts are unsent
  keeps them (`R.keep`, at most three runs, `runState().kept`) and sends them first, each under its own id; a reload loses
  them. No password prompt for it. The Debug tab
  says *Record a run: the room's* meanwhile; `runState().rec` `{ code, by, at, pos }`, `ended.rec`.
- A headset's session hidden (`XRSession` `visibilitychange` to `hidden`: taken off, asleep) sends the rows so far at
  once (`hidden` `{ xr }`, `shown` as it comes back), as a page hidden does, so a headset going to sleep loses at most the
  part it was in.
- **The put-back trace** (v278; the fault of 4 December 2026: on the worn Quest with v277 a playing story went back to
  t = 0 with the Stories cards up a few seconds after it began, in the same session and story instance, with nothing in
  the events; not reproduced in a pretend headset, `docs/history.md`, v278). While a run records in a session, `notes.js`
  hooks each story instance once from its one-second `runTick` (`pbTick`, `pbHook`; no work in a frame): through the
  story's own scope (`HOST.cur.peek`, a direct `eval` in the story's closure) it replaces `xrFreshStart` with a wrapper,
  and it wraps `APP.enterStory` (every call in a session) and `APP.seek` (only from 1 s or later back under 0.5 s). Each
  writes `putback` `{ story, t (before), to, why, mode, cards (XR.stories), in (XR.inStory), room (XR.inRoom), vis (the
  session's visibilityState), hid (ms since XR.hiddenAt), xcards (xrCards()), pick, land, s1..s4 }`, `s1..s4` the first
  four lines of the caller's stack as `fn dir/file:line:col` (no origin, query or hash; the trace's own frames and the
  narration's and the room's wrappers left out). The one-second look also writes `putback` with `why` `'cards'` when
  `XR.stories` goes from false to true, and `'tback'` when `APP.t` fell from 1 s or more under 0.5 s in story mode with
  no wrapper having told (something set `APP.t` itself), both without a stack. Also new: `blurred` / `unblurred` (the
  session's `visible-blurred` and back) and `inputs` `{ add, rem }` (`inputsourceschange`, as `r-hand,l-ctrl`). Never
  while a bench job or the performance run holds (`HOST.bench.hold()`, `HOST.perfRun.hold()`: a wrapper then only calls
  through); a wrapper never throws into the story. Read it with `node tools/notes/notes.mjs list`, then `pull <id> --out
  <dir>` (the events among `log.json`'s rows). Untested on a headset. The stack's frame names map to the paths that put
  a story back: `xrVisibility` (the session hidden over 3 s), `xrBegin` (a shared room joined or left), `xrEnterScene`
  (a pick or take-over), the panel's buttons (`e6_panels.js`), `putPlace` (`index.html`), the Stories screen (`home.js`).
  Each `putback` also carries `since` (ms from the story instance's first second here) and `btn` (buttons held,
  `'r:0 l:1,3'`). Part two of v278 also logged the Stories cards' warm-up (`warm`) and switched it off after the first
  put-back: the put-backs went on, so v279 took that out (the warm-up runs as before). What it was (v279): a room joined
  by itself every 10 s by the place this headset kept for it, which the relay had forgotten (`xrBegin`, `s1` of every
  put-back: in a room for about a second, then out; `docs/agents/shared-rooms.md`, "Rejoin", and `docs/history.md`, v279).
- **Room events** (v279): under the put-back trace's gate (a run in a session, developer mode, no bench job or
  performance run), the one-second tick (`roomTick`) writes `room` as this device's shared room changes: `{ in: true,
  code, how, welcomed, room }` as a room's code is set or it is welcomed (`how` `'auto'` a rejoin, `'place'` by its place,
  `'link'` the address, `'hand'`; `room` `HOST.room.inRoom()`), `{ in: false, code, why }` as it ends (`why` `'no room'`,
  `'another room'`, `'left'`, a refusal, or an automatic join's failure such as `'not on the relay, no copy here'`). A join
  that came and went within the second is written as both rows (`HOST.collab.joins()` counts them). Read from
  `HOST.collab` (`joins()`, `welcomed`, `endWhy`, `autoFailed()`); nothing in a frame; never throws.
- **Hand logs** (v330; the owner, 8 December 2026, after `main` v329 with several Quest 3 headsets in one room: "from what i
  see here its just stuck hands of headsets that are still in the room but noone is waering them or moving their
  controllers", then "add hand logs and a switch so that i can set logging for every device at once from the developer
  menu"). While a run records (any run: by hand, by itself, the room's), every 10 s (`RUNT.hands`) `notes.js`'s `handTick`
  writes two events from `HOST.collab.handLog()` (`shared.js`): `hands sent` in a headset session, `people drawn` in a room.
  Zero cost otherwise: `handLog('on')` each second keeps the sampling on for 3 s; the sampling is at most every 100 ms in a
  session (`hlFrame`: the head's pose, each input source's target-ray pose) and counts as presences go out (`presenceOut`,
  `statusOut`) and come in (`hlIn`, from `onFx`), into arrays made once. Never while a bench job or the performance run holds.
  Each member's and each input source's part is one `key=value` string of at most 200 characters (the relay's event limit).
  - `hands sent` (this device as a sender): `vis` (the session's visibilityState), `xr` (`ar`, `vr`), `room` (in a room),
    `al` (lined up), `worn` (1 when the head moved over 1 cm or 2 degrees in the 10 s: a hint that someone wears it),
    `hm`, `hd` (the head's largest move, mm and degrees), `pn` (presences sent with a head), `ps` (status presences, not
    lined up), `ph` (presences that carried hands), `rate` (presences a second), `n` (input sources, at most 4), and `s1`
    to `s4`, one per input source in the session's order: `h` (L, R, N), `k` (`ctrl`, `hand`), `trk` (its target ray's
    pose now), `tf` (% of samples tracked), `emu` (emulatedPosition), `in` (its ray in the last presence), `n` (presences
    that carried it), `stale` (presences that skipped it: the story stopped pointing with it), `why` (when not in the last
    presence: `blurred`, `hidden`, `no room`, `not lined up`, `no presence sent` (lined up, but none went in the 10 s),
    `not tracked`, `no ray`, `stale`; `-` when it was), `mv`,
    `deg` (its ray's largest move from where it was at the window's start, mm and degrees), `aim` (its hover length).
    Example: `{ ev: 'hands sent', vis: 'visible', xr: 'ar', room: 1, al: 1, worn: 0, hm: 0.4, hd: 0.1, pn: 148, ps: 0, ph:
    148, rate: 14.8, n: 2, s1: 'h=R k=ctrl trk=1 tf=100 emu=0 in=1 n=148 stale=0 why=- mv=0.3 deg=0.1 aim=0', s2: 'h=L
    k=ctrl trk=1 tf=100 emu=0 in=1 n=148 stale=0 why=- mv=0.2 deg=0 aim=0' }`: a headset nobody wears (head still) whose two
    controllers lie still but are tracked and sent: the stuck hands' sender.
  - `people drawn` (this device as a receiver, in a room): `n` (others with a presence and a head), `all` (People:
    everyone, or no circle yet), `still` (hands faded now, `peopleDrawn().still`), `xr` (in a session), `cut` (members past
    12, left out), and `m1` to `m12`: `id` (the member's id, four characters), `nm` (the name the room shows, spaces as `_`,
    12 characters), `here`, `same` (at this device's circle), `drawn` (1 or 0 by People; `map` on a page), `as` (`body`,
    `rays`, `-`), `n` (presences heard in the 10 s), `nh` (rays in its last presence), `sw` (shown only when not 0: how often
    the number of rays changed in the 10 s), `gap` (the longest silence, s, now's included), `h0`, `h1` (the presence's list
    places, not left and right: the left's first where both came; when one ray is missing the other is `h0`, so its moves
    count afresh whenever `nh` changes, and `sw` says it happened; match them to the sender's `s1`... by `nh` and the
    sender's `in`) each: `st` its still age by the STILL test, s; `aim` its hover length; `k` its fade now, 1 drawn whole, 0
    gone; `mv`, `deg` its largest move in the 10 s; since v331 `deg` is the true angle, both directions divided by
    their lengths in `hlDeg`: in v330's logs a still hand read a constant 1.2 to 2.9 degrees, the rounding of its
    direction to 0.001 a component and not a move, and the same fault kept those hands from fading, `shared-rooms.md`,
    "Other people in a headset"), `g` (the grips, `L:<sent>:<moved mm>,R:...`; a body's hands are drawn
    from them and never fade). Example: `m1: 'id=k3f9 nm=Barbara here=1 same=1 drawn=1 as=body n=150 nh=2 gap=0.08
    h0=st:42.1/aim:0/k:0/mv:0/deg:0 h1=st:42.1/aim:0/k:0/mv:0.4/deg:0.1 g=L:1:0.3,R:1:0.2'`.
  - Reading them for stuck hands: `node tools/notes/notes.mjs hands <run id>` (`--who <name>`) prints both lines by time. A
    hand still on a receiver (`k=0`, `st` growing) whose sender's `hands sent` says `worn=0` and its source `trk=1 in=1` is a
    controller lying tracked by an unworn headset (v329's fade hides the ray; a body's grips still draw its hands); `as=body`
    with still grips is that hand. `k=1` with `mv` near 0 and `aim` over 0.05 is someone pointing (30 s). A hand drawn with
    `n` 0 and a growing `gap` is a member whose presences stopped (3 s net). Hands that move on the sender (`mv` large) but
    are drawn where nobody stands point at the line-up (`al`, the room's shared space): compare two headsets' heads.
- **Room lines** (v330; after the owner's "last time i lost my room circles setup when upgrading"): while a run records
  (any run), the shared client writes one event, `room relay`, as its connection to the room changes (`shared.js`
  `rline`, through `HOST.notes.roomLine(what, o)`; nothing is built while no run records: its fields come from a
  function called only then). Every line has `what`, `code` (the room's), `via` (`relay`, `peer`, `local`) and
  `bench: 1` for a bench room; then by `what`:
  - `close`: `close` (the socket's close code), `reason` (its short reason, 40 characters). Example: `{ ev: 'room relay',
    what: 'close', code: 'KQX', via: 'relay', close: 1001, reason: 'relay stopping' }`.
  - `reconnect`: `in` (ms to the next try), `tries`. Example: `{ what: 'reconnect', code: 'KQX', via: 'relay', in: 2000,
    tries: 2 }`.
  - `no room` (a 4004): `copy` (this device was in it or keeps a copy, so it brings it back), `cam` (a camera, which
    never does). Example: `{ what: 'no room', code: 'KQX', via: 'relay', copy: true, cam: false }`.
  - `revive`: `status` (201 this device brought it back, 409 another was first, 0 a camera waiting, -1 failed with `err`),
    `keys` (its refill), `st` (stations among them), `cam`. Example: `{ what: 'revive', code: 'KQX', via: 'relay',
    status: 201, keys: 14, st: 3 }`.
  - `welcome`: `st` (stations in the room as it came), `keys`, `members`, `refilled` (keys this device filled in),
    `refilledSt` (stations among them). Example: `{ what: 'welcome', code: 'KQX', via: 'relay', st: 0, keys: 0, members: 1,
    refilled: 14, refilledSt: 3 }`: the first device back after a restart that kept nothing.
  - `version` (a 4006): `was` (`older`, `newer`, `other`), `room` (the room's version), `mine`, `kept` (a mirror write
    of the refused room called off), `refill` (keys kept for the next try). Example: `{ what: 'version', code: 'KQX', via:
    'relay', was: 'newer', room: 'networks-73', mine: 'networks-72', kept: true, refill: 0 }`.
  - `fallback`: `to` (`peer`, `local`), `why`. Example: `{ what: 'fallback', code: 'KQX', via: 'relay', to: 'peer', why:
    'no relay' }`.
  - `back` (the relay again, `relayBack`): `made` (the room made there from this copy), `keys`; or `other` (a room of
    another version there), or `cam: true` (a camera that found none and made none). Example: `{ what: 'back', code: 'KQX',
    via: 'local', made: true, keys: 22 }`.
  Read them with `node tools/notes/notes.mjs rooms <run id|log.json>`: a line each, beside the `room` rows and the run's
  start and stop. Untested on a headset and on the real relays.
- While on, `HOST.notes.frame(t)` takes every frame's interval and `HOST.perf.last()` (the story's script ms, triangles,
  draw calls, points; `HOST.perf` measures while a run is on, on a page too, and calls `aqStory` only in a session); a
  row a second (`RUN_COLS`; since plan row OL, 16 December 2026, its last column `dage`, the depth's age in AR from
  `HOST.occlusion.age()`, null elsewhere and where no depth is wanted; 19 columns of the
  relay's 40), events for the story, mode, chapter, quality, session, visibility, and
  occlusion's own `occl` ("Real-world occlusion: bias, what it hides, tests", *In the run log*); parts to the relay's
  `/api/logs` every 30 s, on hidden and on stop. Its listeners are the shell's (`quiet`); nothing in `collab.state()`.
- The contract, the format and the endpoints: `tools/notes/SPEC.md`, "Run logs"; `node tools/notes/notes.mjs perf <id>`
  reads one. Tests: `node relay/test.mjs --logs`. Untested on a headset: all of it.
- `HOST.notes.runEvent(ev, o)` (v228) adds an event of another part of the shell to a run being recorded (the performance
  run's `perfrun`, `seg`, `perfend` and, v231, its errors' `err`, `errn`, `errcap`: "The performance run" below); false
  when no run is on. Since v237 every run records errors and warnings (`notes.js` wraps `console.error` and
  `console.warn` and listens to `error`, `unhandledrejection` and `webglcontextlost`, as `extras/perfrun/perfrun.js` does, with the
  same `err`, `errn`, `errcap` events and the same cleaning; plus `errcut` `{ n }`); while a performance run is on its
  own catching does it, so nothing is caught twice.

### Reading notes in a headset (v148)

- The Debug tab's *Notes* (developer mode only, beside *What is new*) opens `PNL.page = 'notes'`, a page in place of the
  rest of the tab as *What is new* is (`notesPage` in `shared.js`; state `NB`, redrawn through `notesSig()` in
  `panelSig`). *Back* returns to the Debug tab.
- The list: *New* / *Done* / *All* (this headset's own, `localStorage` `xrNotesFilter`) and *Refresh*; each note a row
  (when, length, pins, new or done, the transcript's first line or *Not transcribed yet*, story and release) in a view of a
  fixed height that scrolls by *Up* and *More* or the stick (`newsStick` serves both pages, `notesScroll`). Since v183
  (the owner, 22 November 2026, as on the notes page) a row in full view has *Mark done* / *Mark new* and *Delete*
  (*Press again* within 3 s) at its bottom right, over the row (drawn after it, so a press there is theirs; the rest of
  the row still opens the note): `notesMark(id)`, `notesDelete(id)`; and under the filters *Mark all done (n)* marks
  every new note the list shows done after a second press within 3 s (`notesMarkAll`, `NB.arm = '*all'`).
- A note pressed: its two pictures drawn into the menu's canvas (fetched as blobs, `createImageBitmap`, `drawImage`),
  *Play* / *Stop*, *Mark done* / *Mark new*, *Delete* (*Press again* within 3 s), its transcript by segment and its pins
  in a view that scrolls, *Back to the list*.
- The relay's API as the notes page uses it, through `relayFind` (the relay and its password, a Bearer header; never
  logged, kept or put in an address) and `relaySaw` (a 401 brings up the shell's password prompts). One line says how it
  goes: no relay, the relay wants its password (Circles' *Relay password*, the Shared dialog or the notes page), fetching,
  or the error.
- Playing: a plain `<audio>` element on an object URL of the recording (no `AudioContext`; `HOST.audio`'s own element is
  the narration's and stays so), muted while the Sound button is. Stopped by *Stop*, *Back*, the page going (another tab,
  the menu closed: `notesStep` every frame), the session's end (`watch`) and a note starting to record. Leaving the page
  revokes the object URL and closes the pictures (`notesClose`, `notesRelease`).
- Nothing of it in a room's keys or `collab.state()`. Tests: `HOST.collab.notesView()`, `HOST.collab.notesOpen()`.
  Untested on a headset: all of it (the stick, playing inside a session, the pictures' look in the menu).

## The performance run (`HOST.perfRun`, `extras/perfrun/perfrun.js`, v228)

The owner, 28 November 2026: "A performance test run for running directly on the headsets, plays all stories and some
studio scenes in order ... and records metrics, great if it can run fully autonomous but maybe two parts, one interactive
on the headset, one that just runs through all the stories and a studio scene on the headsets?" How to use it, for the
owner: `docs/setup-and-release.md`, "Measuring a headset".

- **The file.** `extras/perfrun/perfrun.js`, a developer tool of the extras' slot (`dev: true`, `global: "perfRun"`; at the
  root, a shell module in `SHELL`, `APP_FILES`, the shell's fingerprint and `MODS_FP`, until the developer tools as folders,
  plan row MR, row 10, step 4, which moved it byte for byte), loaded on demand by `HOST.mods.load('perfRun')` (which asks
  `HOST.extras.tool`; kept by the service worker by its fingerprint once fetched; a change to it needs no `VERSION`, and
  the bench's automatic plans see it in `HOST.extras.fps()`): by `#perfrun` or `#handson` in the address, a run kept from before a
  reload (`localStorage` `perfRun`), developer mode's two cards on the earlier set (v230, *Performance run* and
  *Hands-on test*: "The font, the story list and the cards"; they replaced the foot button `#btnPerf`) and the Debug tab's rows (*Performance run* or *Stop the run*, and *Hands-on test*; developer
  mode, under *Record a run*; pressed, the menu closes so it is not measured). The cards and the Debug tab's two rows show
  only while the extras' index lists it (`HOST.extras.listed('perfRun')`): a copy without `extras/perfrun/` offers neither
  (Bench mode then stands first on its row), `#perfrun` does nothing, and nothing is thrown (the smoke block *developer
  tools*). `index.html` keeps only hooks: the frame
  hook (`HOST.loading.wrap`, beside the notebook's: `HOST.perfRun.frame(t)`), `HOST.perf` measuring while it runs, and
  four holds while `HOST.perfRun.on()`: `HOST.audio`'s `muted()` (narration and effects quiet, never stored),
  `HOST.slides.on` (no slideshow stops), `HOST.ended` (no Repeat: a story's end opens explore mode), `HOST.live`'s
  `quiet()` and `HOST.reloadIfUpdated` (no swap or reload; v229: the relay's `--watch` too, a changed shell file reloading
  and a changed story swapping in once the run has ended). Its listeners and timers are the shell's (`HOST.quietly`).
  Stories change in nothing: it uses their `APP` (`seek`, `enterStory`, `enterExplore`, `playing`), `CH`, `showTab` and
  the explore panel's `[data-tab]` buttons, `LOAD.ms`, and `XR.stories` (closed so the story shows; opened for the
  hands-on Stories screen).
- **Part 1, the run-through** (`part: 'run'`). The plan: every story of `HOST.stories()` (both sets of cards, the Stories
  screen's order; not `hello`, the template's example), then studio scenes: by default every example
  (`examples/index.json`) and the first of the relay's scenes (`HOST.collab.relayFind()`, `/api/scenes` with the
  password), if any. Per story: its load (`HOST.start`, the call Repeat all makes; the time to its first frame and its
  `LOAD.ms` steps, then the first 3 s of frames as the segment `load`; a story already on show has load `null`), each
  chapter seeked to (`na`, then 1 s not measured) and played 20 s or to its end (`full`: the whole chapter), then explore
  mode, each of its first four tabs 5 s (`showTab`; a story without tabs: 10 s as it opens). Per scene: the studio opened
  at it (`#studio&scenes=<examples>&scene=<name>`, or, in the studio, as its Scene pane's Open does: `OPT`, `openScene`,
  `findSource`), loaded when its listing is `ok` and no model has been loading for 1 s (at most 75 s), then 3 s as `load`
  and 20 s as `scene`. A segment's length is its frames' time (the intervals under 1 s), but every interval is measured,
  a stall of a second or more too (`long`, v229: in `max`, `miss`, `stall` and `dur`); only the interval across a hidden view (the page hidden, the session's `visibilityState` not
  `visible`: the headset taken off, its system menu) is dropped, so a hidden headset does not count. After a seek and after
  each explore tab is shown, `settle` (1 s) is not measured (v229: the tab's own build is not its cost); a segment the
  run has already measured is not measured again when an item goes on after a session ended;
  each wait has a watchdog (a story 90 s to load; a segment three times its length and 30 s). A story or scene that fails
  to load, throws or stops having frames is a segment with `why`, and the run goes on. All stories: about 75 minutes
  (21 stories of about 8 chapters and five scenes when measured; 24 at v352, 15 main and 9 Experiments cards without `hello` and the hidden drawlab; 31 since 10 December 2026, drawlab and the starters' six examples on the Experiments set, so longer now; the start card gives its estimate); `prch=10` about 45.
- **Part 2, the hands-on test** (`part: 'hands'`, about five minutes; its cards say the estimate, `aboutHands()`: four). In one heavy story (`story`, by default `ppicell`,
  *Back into the cell*: the largest story file, 2.1 MB, 13,460 proteins and real structures at its close-ups; where this
  device has not got it, the story on show or the first), its load first, then one card at a time, each a segment ended
  by *Done*, *Skip* (`why: 'skipped'`) or after 45 s: `panel` (the story panel's tabs, in explore mode), `menu` (with
  *Open the menu*), `grip`, `sticks`, `walk`, `occlon` and `occloff` (AR only: real-world occlusion set to `both`, then
  `off`; in VR or on a page `why: 'only in AR'`), `arch` (the Stories screen open), `studio` (an example scene,
  `bliss-xp`). Started on its own or from the run-through's results card.
- **Starting.** `HOST.perfRun.start({ part, where, ...options })`: in a headset session it begins at once; with `where:
  'page'` on the page; otherwise its card asks *Enter VR*, *Enter AR* (the story's own buttons, or the start page's
  `HOST.bare`, clicked within the press) or *Run on this page*, and it begins as the session does. `offer()` is the page's
  card with both parts (no longer called by the shell since v230). `minutes(part)` is each part's estimate (the start
  cards' and developer mode's cards on the Earlier experiments set, v404). The address: `#perfrun` (`#perfrun=page` or `&prgo=page`: on the page at once), `#handson`;
  options `prstories=a,b` (keys), `prch` (seconds a chapter), `prfull` (each chapter whole), `prchapters` (the first n),
  `prex` (seconds a tab), `prtabs`, `prload`, `prsettle`, `prscene` (seconds a scene), `prscenes` (`default`, `examples`,
  `all`: the examples and three of the relay's, `none`, or names: `bliss-xp,relay:<name>`), `prexamples` (another
  folder: the tests'), `praq=off` (automatic quality pinned off, for comparable numbers), `prhud=off`, `prstory`,
  `prhands=a,b`, `prhand`, `prhandscene`. Refused in a shared room (*The performance run does not run in a shared room.
  Leave the room first.*; Repeat all does not leave a room either: a station ends in explore mode); a room joined during
  a run stops it.
- **Settings.** Automatic quality is left as it is and recorded, unless `praq=off`. Before the run the raw values of
  `xrAuto`, `xrOccl` and every `studioLast.*` key (the studio stores the last scene opened) are kept in the run's state;
  at the end, on a stop, and when a run kept across a reload is stopped, they are written back and the settings in memory
  set again. Sound is held by the mute hook, never stored.
- **Measured per segment** (`{ kind, story, key, why, dur, n, mean, p50, p95, p99, max, miss, stall, hz, calls, tri, js,
  heap, q, q0, qch, errs, load, build, w, item }`): `kind` `load`, `chapter` (key `<n> <chapter key>`), `explore` (the
  tab), `scene`, `hand`; frame intervals in ms from the frame callback's time (the XR frame's in a session); `miss` the
  display's refreshes with no new frame (each interval's `round(dt / period) - 1`; v229: the period from the session's
  rate, `HOST.xr.hzState().got`, and when the headset does not say, `hz` and `miss` are `null`; on a page `prhz=<Hz>`,
  else found once before the run from a second of the page's own frames at rest, else 60 assumed: `info.hzHow` `session`,
  `unknown`, `option`, `measured` or `assumed`; never from a segment's own frames); `long` the intervals of a second or more; `stall` the longest run of frames over 1.5 periods; `calls`,
  `tri`, `js` the story's frame from `HOST.perf.last()` (both eyes); `heap` MB (`performance.memory`); `q` automatic
  quality's level at the end (`q0` at the start when different), `qch` its changes (each in the result's `quality`, with
  why); `errs` console errors and warnings, page errors and rejections caught (the first 100 messages in `errors`; each
  distinct one in `errlist`, v231: "Errors and warnings" below); a lost WebGL context gives `why`. Once a run (`info`): the release, shell, device, model, browser, user agent, VR, AR or page,
  the refresh rate and the rates offered, the eye's size (the layer's framebuffer), framebuffer scale, foveation, the
  screen, the settings (frame-rate read-out, refresh rate, automatic quality and its rate step, sharp text, moving with
  the sticks, resolution, foveation, my body, occlusion, bodies) and the options; the battery at start and end
  (`navigator.getBattery`, `'87+'` while charging).
- **The result** (`{ v: 1, kind: 'perfrun', part, id, at, end, dur, release (the running shell's, `HOST.shell`, v229),
  served (`version.json`'s), info, stopped, batt0, batt1, totals: { segs, failed, frames, mean, p95 (the median of the
  segments' p95), missed, missPct (of all refreshes), worst, stall, errs, qch, lost, long, settled (frames the shell put
  back on the headset, `HOST.xrSettled`) }, worst (five, by refreshes missed a frame, then p95), failed, segs, errors, quality, log }`): kept on the
  device (`localStorage` `perfRunLast`), shown on a card (the totals, the five worst, the failures; *Download JSON* on a
  page, *Hands-on test* after a run-through), and, with developer mode on (said on the start card; notes.js loaded first
  if it is not yet; without, the results card says *Not sent to the relay: developer mode is off*, `notSent`), sent to
  the relay as the developer notebook's run log (a run started for it when none is recording, stopped at the end; `log`
  its id; a run log ends after two hours, which the start card says when its estimate is over 110 minutes): the events `perfrun` (the
  facts, once), `seg` (each segment, at most 22 fields: `tools/notes/SPEC.md`, "Run logs") and `perfend` (the totals),
  among the log's rows a second. `node tools/notes/notes.mjs perfrun <run id|log.json|result.json> [<second>] [--md
  out.md]` prints a Markdown table, or two compared segment by segment (two runs, two headsets). A skipped step, a step
  only for AR and a stop are not failures.
- **Errors and warnings** (v231; the owner's run on v230 counted 21 errors and none could be read). `console.error`,
  `console.warn`, the window's `error` and `unhandledrejection` and a lost WebGL context, caught while a run is on (the
  module's own wrappers and listeners, installed once as it loads under `HOST.quietly`, idle while no run is on): each
  distinct message (by level and text) goes into the run log as it first comes, `err` `{ i, at, seg, lvl, story, msg }`
  (`i` its number in the run, `at` seconds into the run, `seg` the segment, `kind story key`, or '' between segments,
  `lvl` `error` or `warn`, `story` `HOST.curKey`); the same message again is only counted, and each count over one goes as
  `errn` `{ i, n }` as the run ends, before `perfend` (which adds `errd`, the distinct messages, and `errcut`). At most 60
  distinct messages are sent a run (`ERRMAX`): the cap hit sends `errcap` `{ at, max }` once, and later new messages are
  only counted (`errcut`). A message (`cleanMsg`) loses the query and hash of any word (`?k=` or `#k=` and what follows:
  an address with or without a scheme, `/rooms/A?name=B`, `#s=...` on its own; a room's code or a name in a path or in
  plain prose is not caught, and cannot be), whatever follows `Bearer`, `token`, `password` or `pw`, and every relay password this device keeps
  (`relayTokens`); it is cut to 180 characters (a stack is never kept, only an error's message). Caught before the run
  log runs (the plan, the rate's probe) they go once it does; a reload's run sends the messages so far again into its new
  log. The result's `errlist` `[{ i, n, at, seg, lvl, story, msg }]` and `totals.errd`, `errcut`; the results card says
  how many were different and the two most frequent. `notes.mjs perf` and `perfrun` print a section, *Errors and
  warnings* (each message, its count, first time, segment and level; in the Markdown a table); a log from before v231
  says its errors were counted but not recorded.
- **Progress and a reload.** `localStorage` `perfRun` holds the plan, the next item, the item going (`cur`), the
  segments, the facts and the settings to put back, written at each item and segment. On the next load (`index.html`
  loads the file when the key is there): the item that was going is recorded as failed (*the page reloaded during it*, so
  a story that crashes the page is passed over); a page run goes on by itself after 1.5 s; a headset run shows a card
  (*Enter VR*, *Go on on this page*, *Stop and show results*), the device's settings put back while it waits (pinned
  again as it goes on). A headset session that ends mid-run pauses it with the same card: the segment cut short stays
  (*the headset view ended*, not a failure; left out of a comparison) and the item goes on from there, the segments it
  finished not measured again. A kept run is closed with its results (v229) when it is older than six hours, made by
  another release (`rel`, the shell's), found in a shared room, or when `#perfrun` or `#handson` asks for a new one
  (which then starts). A stop while a story loads ends the run at once; no new run begins until the stopped one's result
  is written.
- **What shows.** Its card is one model (`view().card { title, lines, buttons, n }`) drawn twice: on a page `#perfCard`,
  in a headset a sheet of `shared.js` (`drawPerf`, `OV.perf`, 760 x 760 px shown to its content's height, 0.5 m wide,
  0.85 m in front as each new card opens, turned to you, pressed by the ray or the finger as the circles' question is,
  kind `perf`). The read-out (`view().hud`, *Performance run · 5 of 25 · Airports · chapter 3 of 10 · last 11.2 ms, 0
  missed*) is a line of `OV.perfHud` (800 x 72 px, 0.36 m, 26 degrees under the gaze and 14 to the right) in a headset
  and `#perfHud` (with *Stop*) on a page; its text changes only as a segment begins, so while a segment is measured it
  costs one draw call of two triangles and no upload (counted in the numbers). `prhud=off` leaves it out; it hides while
  a card shows. The page's *Stop*, the menu's *Stop the run* and a card's *Stop* end a run.
- Hooks for tests: `state()` (`{ on, part, want, paused, id, i, of, segs, hud, card, xr, line }`), `plan()`, `opts()`,
  `result()`, `press(id)`, `hands()`, `test({ tick })`. Smoke: `--only 'perf run'`.
- Untested on a headset: all of it (a run inside a real session from start to end, the session handed from story to
  story for an hour, the studio scenes there, the battery, the read-out's and the cards' comfort and placement, the
  hands-on steps, a pause and a resume after the headset is taken off, the numbers themselves).

## The headset bench (`HOST.bench`, `extras/bench/bench.js`, v232)

The owner, 28 November 2026: a way for the cloud session to test things on the real Quest 3 by itself, "with and without
adb"; the headset stays awake for hours unworn. The design, the JSON and the endpoints are `tools/bench/SPEC.md`; this is
how the shell does it.

- **What it is.** A developer tool of the extras' slot, `extras/bench/` (`extra.json`: `dev: true`, `global: "bench"`,
  `needs` 377, no link), loaded on demand by `HOST.mods.load('bench')`, which asks `HOST.extras.tool('bench')`. Until the
  developer tools as folders (plan row MR, row 10, step 6, 17 December 2026) a shell module, `bench.js` at the root,
  stamped in `MODS_FP`, `sw.js` `SHELL`, the relay's lists and the shell's fingerprint; its file moved byte for byte. A
  change inside `extras/bench/` alone is no release: its fingerprint joins the automatic plans' signature
  (`HOST.extras.fps()`), so a bench headset reloads at idle on the new index and posts its short run, and `bench.mjs status`
  shows the new fingerprint in its `bench` column (`tools/bench/SPEC.md` 46). In bench mode the page asks the relay (started
  with `--bench`, behind its password) for jobs by long poll (`GET /api/bench/next`, the password as a Bearer header from
  `relayTokens`, through `HOST.collab.relayFind`), runs each job's steps from a fixed list of commands, and posts the
  result. Committed code runs: a `probe` step loads `bench/probes/<name>.js` from this origin, and nothing turns a job's
  field into code (an explore tab id is checked against the panel's own list first), with one exception: a `script` step
  (below).
- **The headset overview's steps** (`tools/bench/SPEC.md` 41, networks-v361): `renew` sets bench mode's end twelve hours
  from now and keeps it in `benchOn` (no reload; refused while off); `benchoff`, a job's last step only, switches bench
  mode off once the job's result is posted, with why *switched off from the overview* (kept while off, so the adb helper
  holds its reopen) and a hello at once. The report adds `until` (bench mode's end, 0 while off), `endsIn` (the ms until then as
  the hello is made) and `depth` (`null` without `occlusion.js`, `noar`, `granted` with the valid depth frames and the last
  one's age in ms, `less` or `none`; read from `HOST.occlusion.state()` only; `HOST.bench.depth()` gives it for tests). The overview itself is a page for
  a laptop or tablet (`headsets.html`), not part of the app.
- **Its start** (`tools/shell/index/26-boot-and-offline.html`, `bWant`, `bTry`; `tools/bench/SPEC.md` 46.1): the page
  loads the bench at the boot when bench mode is wanted (`#bench=on` with developer mode, or bench mode kept in `benchOn`
  and not run out) or a job's borrowed settings wait to be put back. As an extra it needs the extras' index and its own
  file, so a load that fails forgets nothing while bench mode is wanted: `benchOn`, the bench room's marker `benchRoom`
  (let go only at its own end) and the headset's id `benchId` stay, `HOST.benchSoon` stays true (no room joined by
  itself), and the page asks again 3 s on, doubling to every 30 s, with `HOST.mods.load('bench', true)` (the index read
  anew, a 404 forgotten). Meanwhile it says what it waits for: `HOST.benchWait()` (from `HOST.extras.why('bench')`), shown
  after 2 s in a bar at the top of the page (`#benchWait`) and on the headset menu's Debug tab. Once the bench is there it
  boots as before. A page not in bench mode never starts asking. Offline, a bench fetched once comes from the worker's
  cache; a newer one the index names is fetched (the index is never taken from the cache while the network answers).
  Tests: `tools/bench/test.mjs --only start` and `--only folder`.
- **Script jobs** (`tools/bench/SPEC.md` 14, the owner: "can also be uncommitted code if that makes things faster"): a
  `script` step carries `code`, the body of an async function `(api, args)`, run through the probe's own path
  (`runProbe`: the same `api`, out, 64 KB cap and errors, `the script threw: ...`; compiled by the `AsyncFunction`
  constructor; its own `limit` seconds or the job's). A script step therefore sees the page's globals and `HOST` (a page
  `const`, not `window.HOST`) but none of a story's own names (`GL`, `XR`, `APP`): a script that reads them fails. Read them
  with `HOST.cur.peek('<expression>')` and the renderer's counts with `HOST.renderer.info`; `HOST.curKey` is null at boot
  and `''` on the shell's Stories screen, so test `!HOST.curKey` (3 December 2026: the Quest runner's first scripts read
  `GL` and failed, and were rewritten). Only on a relay started with `--bench-scripts` (needs `--bench` and
  always the password; without it a script job is 403); the page runs one only while bench mode is on and not held, after
  a fresh `/api/ping` of the relay it took the job from says `benchScripts: true`; the automatic plan never holds one
  (the page refuses the plan, the relay refuses `from: 'auto'`). The listing shows the code's length and hash, never
  the text; no log line holds it. The cloud: `node tools/bench/bench.mjs script <file.js> [--args json] [--open story]
  [--need page] [--limit s]` (exit 2 when the relay has no scripts). A script that blocks the page's thread hangs the
  page: only awaits are bounded. One that outlives its step (timed out) keeps no hold: the step ends its rays and its
  recorder segment (`raysEnd(RY)`, `segOwn`), and its `api` (a view of the job, `J.tok`) throws `the step ended`.
  The whole-story run (`bench.mjs whole`, `tools/bench/whole-step.js`, SPEC 20) is such a script: `api.app()` and
  `api.measure(5)` in turn from t 0 until explore mode opens; nothing of the shell's changed for it.
- **On and off.** Developer mode only: the Debug tab's *Bench mode: on/off* (under *Performance run*), the card
  *Headset bench* on the Earlier experiments set (developer mode; v404, on the Experiments set before), or `#dev=on&bench=on` (`benchxr=ar|vr`, `benchplan=<name>|none`). Kept for
  twelve hours (`benchOn`), so a reload keeps it. Off: the same row and card, the bar's *Switch off* (`#benchOff`),
  `#bench=off`, developer mode going off, the twelve hours. Off ends a running job, puts borrowed settings back and stops
  asking. The headset's id `benchId` (eight letters and digits) tells headsets apart.
  Several headsets by name (v335, plan row L3, `tools/bench/SPEC.md` 36): the page is unchanged (its `benchId` is still the only
  name it knows); the cloud's tools map a name (*q3x*, *q2s*, *q2c*, *q3u*) to that id, every job names its headset
  (`--hs <name>`; refused without one once several listen) and `node tools/bench/adb/adb.mjs fleet` runs one adb helper a
  headset over Wi-Fi. Which headsets are the bench's and which the owner's: `docs/agents/bench.md`, "Which headsets". Several in one room:
  "Rooms on the bench" below.
- **What the person sees.** A page: the bar `#benchBar` at the top (one line and *Switch off*), and while there is no
  session the card `#benchCard` with `#benchEnter` (*Enter AR* or *Enter VR*: it clicks the shell's `btnAR`/`btnVR`
  inside the press; each press is counted in `state().press = { n, trusted, at, err }`, `err` the session request's
  refusal as `HOST.xr.request` kept it, `HOST.xr.reqErr()`). A headset: one line drawn by `shared.js` (`OV.benchHud`,
  the performance run's read-out's size and place, 26 degrees under the gaze; hidden while that read-out shows), its
  text changed only between a job's steps; and the Debug tab's row with the same line under it.
- **Phases** (`HOST.bench.state().phase`): `off`; `held` (`why`: in a shared room, main site, developer mode is off, no
  relay, the relay has no bench, the relay wants its password, the performance run is on); `enter` (listening, no
  session: the card); `idle` (listening in a session); `busy` (a job runs); `lost` (three asks unanswered; asks every
  30 s). A long poll cut short mid-wait three times (a proxy) falls back to 5 s polls. `state()` is fixed for the adb
  helper: `{ on, phase, why, hs, xr, want, job, press, auto, rel, url }` (v251 adds `deaf`).
- **The loop never goes deaf** (v251; the owner's Quest 3 on 30 November 2026 stopped asking after the test relay
  restarted, until a reload). Every request the loop makes has a deadline over its body too (`call`; `siteJson` for
  `version.json` and the plans, which the test site serves from the relay itself: a `version.json` fetch with none held
  `hello`, and with it the loop, when a restart left its connection unanswered); a turn that throws is caught
  (`loopErr`) and tried again 5 s on. The watchdog (the second's tick): with bench mode on and no job running, no stage
  of the loop passed for 90 s (`T.deaf`, `B.beat`) starts the loop afresh, the stuck one's long poll aborted; one loop
  only (numbered: an older one that wakes stops at its next check, and gives back a job it was handed). Counted as
  `deaf` (with `deafAt`, the stage it was stuck at) in the report and `state()`, and said on the bench's line
  (*[deaf n ...]*). `tools/bench/test.mjs --only deaf` goes through a proxy of its own that restarts, holds every
  connection, answers 502 in HTML, then stubs one `/next` that never settles.
- **Refusals.** Never on the host `stories.lbi-netmed.com` (`DENY`, whatever its relay says). Never in a shared room:
  since v239 (the owner: "make it exit a room when bench mode starts"; `tools/bench/SPEC.md` 17) bench mode leaves one
  as it comes on and whenever it finds the page in one (`HOST.collab.bench.out(why)`: the room's leave, not on purpose,
  so the room kept on the device is not marked left; a notice; the phase's `why` says *left room XYZ* for a minute, the
  report's `left`), and while it is on (or about to be: `HOST.benchSoon`, set by `index.html` until `bench.js` boots)
  `shared.js` joins no room by itself (`benchBars()`: no `rejoin`, no join by place, not the address's `#s=`, whose code
  `HOST.collab.bench.skipped()` gives once). `held` / `in a shared room` remains only for the moment before; a room
  joined during a job fails it (`a shared room was joined`) and is left as the job ends; the room is never told
  anything, no room key, no `FORMAT` change, nothing in `state()`. The one exception since v293 (R1, `tools/bench/SPEC.md`
  32): a job's own bench room, made by its `peer make` on a relay with `--bench` (never the main site's), the only code
  bench mode lets past these bars (`HOST.bench.allows`); it is left on purpose and forgotten at every job end (the result's
  `roomEnd`), except across a `room keep` and the `reload` after it, and swept at the top of every `shared.js` boot when
  bench mode is not on (`bench/plans/rooms.json`, run only by hand: `node tools/bench/bench.mjs run rooms`). The adb helper's `open` reloads an open page of the
  site at the bench address through DevTools (an `am start` to the same page with another hash changed nothing). A job refuses while the performance run is on, and the bench does not ask then;
  the performance run's `start()` refuses while a job runs (`HOST.bench.hold()`).
- **Holds while a job runs** (`hold()`, beside the performance run's in `index.html`): no slideshow stop, no Repeat
  (`HOST.ended`), no live swap or reload (`HOST.live` `quiet()` and `held()`, `HOST.reloadIfUpdated`), `HOST.perf`'s
  `meas()` on, sound quiet through `HOST.audio`'s `muted()` (`hush()`) unless the job says `sound: true`. As a job
  begins in a session the headset's menu is closed (developer mode opens it on What is new as a session begins), and
  What is new does not open by itself while the job runs (`shared.js` `devCan`; 8 December 2026: a job begun in the
  session's first seconds, before the page came, had it open over its story a moment later, kept open until used, so its
  pictures showed the menu and its pretend rays pressed the menu: `tools/bench/test.mjs`'s datanet round, red in the whole
  test's runs, where it comes after the studio round, and green alone). It comes once the job has ended; the next job
  closes it, as Later.
- **The seam** (`index.html`, `makeRenderer`'s frame wrapper, the only frame hook): `HOST.bench.pre(t, frame)` before the
  story's frame (after three.js's controllers' update) and `post(t, frame)` after it; nothing runs there until
  `bench.js` has come, and `pre` returns at once unless a `rays` step runs. `rays` writes the hand's group
  (`renderer.xr.getController(hand)`: `matrix`, `position`, `quaternion`, `matrixWorld`, `visible`) from a path in the
  head's frame at the step's start (its place and heading only: a headset lying on a table points anywhere), dispatches
  `connected` with a pretend source (`profiles: ['bench']`) after `disconnected` for the real one, `selectstart`,
  `select`, `selectend` at the presses' times, and at the end (or a cancel, a throw, the session's end) `disconnected`
  and `connected` again for the real source at that index. Stories' code is untouched; `post` counts hovers from the
  story's ray dot (`XR.ctrls[i].dot.visible`, two fixed expressions; `null` where a story has none).
- **The ghost hands** (7 December 2026, `tools/bench/SPEC.md` 35): a Quest lying unworn reports two tracked hands, every
  pose emulated, whose rays drew the pale blue disc in every picture and sometimes hovered. While a job runs, `pre` hides
  the controller groups 0 and 1 each session frame (but the hand a pretend step drives), so the stories' and the studio's
  `xrPoint` and the Stories screen draw and point with neither; a real select or squeeze is only counted (listeners on
  the session, `HOST.quiet`, for the job), the result's `presses`; a job's report names the inputs (`inputs.line`, *2
  hands (emulated), 0 controllers*), `show`'s *Inputs* line. Numbers from before included the ghost's ray.
- **Measuring** is `perfrun.js`'s own recorder, `HOST.perfRun.rec` (`open`, `close`, `on`, `info`, `errors`): a segment
  while no run is on, never kept or sent to a run log; perfrun's figures plus `lines` and `pts` a story frame
  (`HOST.perf.last()` gained `lines`), `tex`, `geo`, `prog` (`renderer.info`) at its end and `errlist` (the distinct
  messages caught meanwhile, cleaned as the run's are).
- **The picture** is the notebook's read-back (`HOST.notes.grab(maxW)`: the left eye's viewport of the layer's
  framebuffer right after the story's frame, after a frame of Sharp text's `sharpPause`; a page's canvas on a page),
  encoded as a JPEG of at most 1 MB and posted to `pic?n=`. No second render, no camera touched; never the passthrough.
- **The fixed view** (v233, `tools/bench/SPEC.md` 15; the owner: "make sure that every story is always in front of the
  headset at the same place so we get measurable results; the headset could be in any position"): while a job with a
  session runs (`view: 'fixed'`, the default; `asis` as before), `HOST.xr.benchView(true)` (`index.html`, the sticks'
  travel's seam: an offset reference space as `poseSpace`, every frame dressed) carries the room with the head: from the
  head's real pose on the next session frame, a space whose origin is 1.6 m under the head along its own down, turned
  with it, so three.js reads the head level at (0, 1.6, 0) facing -z however the headset lies; then the story's own
  `recenter()`. Every story, life-size ones and the studio included, is then seen as by a standing person after a fresh
  Recenter; no story code, no eye camera touched (the controllers, rays, menu, occlusion's views and HUD line follow
  three.js's space). Placed at `open`, `explore`, `seek`; re-placed (no new Recenter) before each `measure`, `rays`,
  `pic`, `probe`, `script`; travel is off meanwhile (`why()` `bench`). The anchor is lent: `HOST.anchor.pause(true)`
  (`held()` false, `frame()` and `saved()` null, Place again nothing), at the end `pause('saved')` for the closing
  Recenter in front of the real head, then `pause(false)`; nothing stored or dropped. Steps, segments, pictures, the
  report and the result carry `view` (`y`, `pitch`, `roll`, `yaw` as it really lay; `head` as the story has it; `rig`
  and `world` from the head: the numbers that stay the same run to run); `bench.mjs show` prints one line and marks
  segments measured *AS IS*. Still varying with the pose: the passthrough behind the story, occlusion's real depth
  (borrow `occl: 'off'`), the real floor and room, real controllers, the headset's own state. The studio's floor does not
  (plan row V1c, 9 December 2026): while the fixed view holds (`HOST.xr.benchViewOn()`) the shared part `xrFloorRead`
  (`tools/engine/e5_xr.js`) gives `XR.floorY` = 0, the fixed view's own floor 1.6 m under the head, in place of the real
  `local-floor` read in three.js's own space (which put the studio's scene 3.6 to 4.2 m under the bench's head, by
  headset and day); the real floor again once the view is let go, and always outside bench mode (`tools/bench/SPEC.md`
  15). v234: the Quest's browser hands every session callback the same `XRFrame` object, frame after frame, so a frame
  dressed once stays dressed; the head is read through the frame's own `getViewerPose` (`RAW`, kept as `dress` wraps
  it), never by waiting for an undressed frame (v233 did, and on the Quest no placement ever came). The bench's test's
  pretend headset reuses one frame object likewise.
- **Placed once it lies still; a move while measuring** (v234; the owner: "be sure to recenter again once I placed the
  headset stable on a table"): `benchView(true, { ms, cm, deg, max })` places only once the raw head (`RAW`, as
  `benchPlace` reads it) has moved less than 1 cm and 1 degree over 1 s (the window starts again wherever the head went),
  from that still pose; after 20 s it places anyway. Its answer says `still` and `wait` (s); every `view` carries them
  (`notStill`: placements of the job made before it lay still), and `show` says *placed while it STILL MOVED*. The first
  placement after Enter AR, while the person puts the headset down, is the one that needs it most. During a measured
  stretch (`measure`, measured `rays`, a probe's `measure`) `HOST.xr.benchMove(true)` watches the pose three.js reads
  anyway (the dressed `getViewerPose`, `moveSee`: plain numbers, nothing made a frame; in the fixed view from the placed
  head at (0, 1.6, 0), as is from the first pose); `benchMove(false)` gives `{ m, deg, n }`, the segment's
  `view.moved`; `show` marks a segment *MOVED* past 2 cm or 2 degrees. The eye cameras are never touched. The bench's
  `T.stillMs`, `stillMax`, `stillCm`, `stillDeg` (`HOST.bench.test()`) shorten it for tests; the steps that place have
  `stillMax` on top of their own time limits (a probe's or script's own limit starts after it).
- **Near and inside** (v238, `tools/bench/SPEC.md` 16; the owner's worn log had the exposome at half rate while the
  scene filled the view, which the fixed view never showed): a job's `view` (`near`, `inside`) or the step `view` (`mode`
  `fixed`, `near`, `inside`, from there to the job's end, placed afresh) places the fixed view and recentres as ever,
  then reads the scene's ball (the visible meshes, lines and points under `GL.world`, each its geometry's bounding ball in
  the room, instances evenly up to 20,000, balls over 40 m and shader-placed instances left out) and moves the head with
  `HOST.xr.benchShift(v)` (`index.html`: the same offset space, its origin moved so the head reads at (0, 1.6, 0) plus `v`,
  still level; kept by the job's later placements, let go with the view): near to a third of its distance from the ball's
  centre (the scene three times as large), inside to its centre. The scene never moves; the eye cameras are never touched. Inside breaks the 0.35 m
  `keepClear` distance on purpose; since v282 the stories' fits are for where the head was placed, so the shift changes no scale. Every `view` gains `near` (`by`,
  `r`, `d0`, `d`, `move`, `deg`, counts); `bench.mjs show` has a view column (FIXED, NEAR, INSIDE, AS IS). The step `ctl`
  (`key`, `value`) sets a built story's explore control through its own `ctlsOf` and `setCtl`, both checked against the
  scene's list first. Plan `near` (every story fixed, near and inside; crowds at 100k and 1M balls). Also v238: the page's
  automatic plan is cut at 20 pictures as `run` cuts it, and an idle bench reloads (at most once in ten minutes) when
  `version.json` names another shell than the page runs (with the relay's `--watch` `HOST.live` never reads it).
- **The studio's editing** (v241, `tools/bench/SPEC.md` 19; the owner: "add the studio editing benchmark too, use bliss xp
  and test editing"): the step `edit` (`do`: `on`, `off`, `undo`, `idle`, `point`, `select`, `cycle`, `cubes`, `move`,
  `size`, `panel`) drives the studio with the pretend hand (`drive`, which `rays` uses too: the ray, now also the grip and
  the stick, one button event a frame), pressing the panel's Edit and Undo buttons and selecting and carrying items as a
  person does; `STUDIO.bench` only says where things are. Every bench job is a dry run in the studio (`HOST.bench.dry()`):
  the studio refuses every write to the relay (`call`, `upPost`) and to `localStorage` (`store.set`), logging *bench: not
  saved*, and what a job changed is put back at its end. Plan `bench/plans/studio-edit.json`; `dev.json`'s bliss-xp gains
  editing idle and move. Test: `node tools/bench/test.mjs --only studio`.
- **Borrowed settings** (`set`, a job's `with`): the table in `tools/bench/SPEC.md` 6.3 (occlusion's modes are `off`,
  `depth`, `room`, `both`; `set value=own`, v234, is this device's own value from before the job borrowed it). Since v234
  (the owner: "maybe we also need to switch off the occlusion to get consistent results") the shipped plans, and
  `bench.mjs send` and `script` for a job with a session unless `--with` says otherwise (`--with asis`: none), borrow
  `occl: off`, `auto: false`, `hz: 120`, `fps: false`, `fov: story`; dev and quick keep one 5 s stretch *occlusion on*
  (`set occl own`, then `off` again). Every segment records `occl` and `auto`; `show` marks one with occlusion or the
  automatic quality on *NOT COMPARABLE*. The raw `localStorage` values of every key the setter writes go to `benchBorrow` first (the
  own look's setters write all seven of its keys), then the setter; at the job's end, a failure, a cancel, a switch-off
  the setters get the old values and the raw values are written back; on every boot a `benchBorrow` left by a reload or
  a crash is put back before anything else, and the job kept in `benchJob` is posted as failed (`the page reloaded
  during step <n>`, saying the settings were put back).
- **Updates.** Package and story updates are taken by `HOST.live` as ever, between jobs. A new shell asked about: while
  idle the bench takes it (`HOST.live.reload('bench')`, at most once in ten minutes as `HOST.live`'s own); the page
  reloads, the session ends, bench mode stays on and the page shows `#benchEnter`. Without adb it says `enter` and waits
  for a person; jobs that need no session (`need: 'page'` or `'any'`) run meanwhile. With the adb helper the button is
  pressed for it. After an update (`HOST.live.sig()`, new: the shell's id and a fingerprint of the packages' fingerprints)
  and 20 s idle with nothing waiting, the bench posts `bench/plans/<benchPlan>.json` (default `dev`; its `page` part
  first, as a job of its own), `from: 'auto'`; the first boot only notes the signature. What the relay answered (a full
  store's 507 among them) is the next report's `auto`. Since v240 (`tools/bench/SPEC.md` 18): `benchSig` keeps each
  package's fingerprint, so after a change to packages only the plan is short (*after an update: crowds*: the report and
  the plan's own steps for each changed story, a plain open, explore, measure and picture for a story the plan does not
  open); the whole plan only after a new shell. At most one automatic plan a headset (`benchWant`, `benchAuto`: one still
  queued is cancelled through the relay as a newer one is posted, what it would have measured folded in; the want is
  dropped only once posted or refused with a 4xx other than 429, and no signature is taken while the index is unread,
  `HOST.packages.ok()`, whose failed read now keeps the list as last read), none posted while
  a cloud job is queued or running for it, and automatic plans cut at four stories a job. The relay hands the cloud's jobs
  out before any `from: 'auto'` (`relay/bench.mjs` `order`), so a cloud job waits at most one such job, about 4 minutes.
  Since step 1c (`tools/bench/SPEC.md` 34; the owner, 6 December 2026: "running a 45 minute test after each dev release is
  too much anyway, shorten that test run and only run long versions of it when the headset is idle"): a new shell posts the
  **short run**, `bench/plans/after.json` (every story opened, explore measured 5 s after 4 s, four pictures; six jobs,
  about 7.5 minutes on the Quest, estimated), whatever `benchPlan` names; `<benchPlan>.json` is the **long run**, armed by
  the new shell (`benchLong`) and posted by itself only after 15 quiet minutes (`T.long`: no job but its own ended, the
  short run's included, so at the earliest about 23 minutes after the release; no cloud job seen waiting; no hold such as
  the performance run; the page loaded and bench mode on that long), with nothing queued or running for the headset, one
  part at a time (its page part first; the next only when the last has ended and the headset is idle again, so a cloud job
  always goes first and the long run then waits its quiet again), at most once a shell. A part the cloud cancels ends the
  long run for that release, as does a change to the plan's file between parts; a newer shell arms its own and its short
  run cancels the old run's queued part. The report's
  `long` says where it stands and `bench.mjs status` prints it. **Lost jobs**: every ask names the page's boot
  (`&boot=`), and a page job still *running* for a headset whose page asks again is failed at once as lost (`lost: true`,
  *lost: the headset dropped it (a reload or a relay restart), no step failed*): by the page that took it (its result's
  post lost to a relay restart), or by another page of the headset once the job has had no word for 30 s; `bench.mjs
  show` and `jobs` say *lost*. The loop never asks while a job of its own still runs or its result is being posted
  (`B.job`, `B.ending`), which the relay's rule needs; should the result come after all, the relay takes the loss back.
- **Fresh files** (v240): as a job arrives the page reads `version.json` past every cache; when the site serves another
  shell it hands the job back (`POST /api/bench/jobs/<id>/back`) and reloads, at most once in ten minutes, else runs it
  with the result's `stale` line. Before each story `open` it reads the package index again with `HOST.packages.read()`
  (which marks a changed package stale through `HOST.live.changed`, so `HOST.start` fetches it fresh; the story on show
  is swapped with `HOST.swap`), and the open's `out.fp` names the package fingerprint it loaded (8 characters). A job's
  `expect` (`bench.mjs` fills it from the checkout's `packages/index.json`; `--fp key=prefix`, `--any-fp`) makes the open
  wait up to 120 s for the site to serve that fingerprint, then fail saying both. The relay deletes ended jobs after 14 days and the oldest ended
  when 1000 jobs or 1 GB are reached; `node tools/bench/bench.mjs delete` by hand.
- **Probes** (`bench/probes/`): `picks` (explore picking's cost a frame under pretend sweeping rays: the story's
  `pickWith` timed by fixed expressions and put back), `scene` (what the story draws, by set: meshes, instances, lines and
  their vertices, points and their count, materials, geometries; the renderer's counts), `loads` (the story's load steps
  from `LOAD.ms`, slowest first). A probe calls `HOST.bench.probe('<name>', async (api, args) => ...)`; `api` is
  `{ args, story, app, peek, frames, wait, until, measure, rays, renderer, session, log }` (`rays` and `session` added to
  the spec's list). Plans (`bench/plans/`): `quick` (airports and cdk5, a few minutes), `dev` (every story, a chapter,
  explore with rays, a picture, the studio's `bliss-xp`; about 25 minutes; its 23 pictures go as two jobs, since a job
  takes at most 20: `run` cuts a plan before an `open` step, `--dry` says how), `picking` (cdk5 and the exposome), `after`
  (step 1c: the short run a new shell posts, every story opened and explore measured 5 s, about 7.5 minutes).
- Hooks for tests: `state()` (with `now`, the headset's clock, for the adb helper), `line()`, `sig()`, `settings()`, `test({ ask, idle, long, hello, lostMs, expect, expectEvery })`. The test:
  `node tools/bench/test.mjs` (`docs/agents/testing.md`).
- Untested on a headset: all of it (the long poll through the test place's proxy for hours, Quest Browser freezing a page
  it thinks hidden, the eye picture's read-back on the Quest, the pretend rays beside real controllers, the line's
  comfort and placement, entering AR again after a new shell without adb, a script job compiled by Quest Browser).

The shorter loop (v250, `tools/bench/SPEC.md` 21 to 31): eight additions, a paragraph each.

- **Overlay** (22). A relay with `--bench --bench-overlay` (the password always) keeps a story package's uncommitted files
  in memory (`relay/overlay.mjs`, at most 64 MB, 12 hours, cleared by a restart); `bench.mjs overlay put <key> [--build]`
  sends only the changed files, `status`, `clear`. Each `GET /api/bench/next` answer to a page carries `ov` (the token,
  `gen`, `until`, the keys); the page sets the cookie `benchOv=<tok>` (90 s, renewed by each answer, the job's heartbeat
  and before each open or replay; cleared on `pagehide`, bench off, a held job, a null `ov` or the main site) and only
  then is served the overlaid index and files. With the overlay on, an empty `next` is `200 { job: null, waiting, ov }`
  (a 204 cannot carry it), which the page treats as empty. `sigNow` maps an overlay's fingerprints to the deploy's, so no
  automatic plan comes from an overlay; the open's `out.ov`, the report's `overlay` and the bench line (*overlay: cdk5
  until 14:05*) name it.
- **A/B in one job** (23). `HOST.bench.ab(name, dflt)` reads a switch the job sets (in memory only, cleared at the job's
  end and when bench mode goes off; probes and scripts set it with `api.ab`). The `ab` step runs ABBA (or ABAB) stretches
  as perfrun segments, waiting for a rebuild after each switch, and puts the switch back as it ends; `bench.mjs ab` and
  `ab --read` give the verdict (missed frames, GPU, script). `packages/hello`'s `hello.many` (0 to 200 cubes) is the test
  switch.
- **Budgets** (25). The `budget` step counts what each chapter and explore draw; with every chapter, the run's uploads,
  programs linked, textures and geometries held. Since v250 every bench segment's counts (`calls`, `tri`, `lines`, `pts`,
  `callsMax`, `triMax`) are an eye's (the frame's divided by `views`); `callsFrame` and `triFrame` keep the frame's.
  `bench.mjs budget --read --against tools/bench/budgets/<device>.json [--write]` compares with a baseline (none yet).
  On a page the step wakes a paused built story with its `pageWake()`.
- **Replay** (24). In a headset in developer mode, a note's Record takes `HOST.notes.replay.snap()`: the story, its mode,
  time and chapter, `collab.state()` (or `big: true` over 16 KB), the head relative to `GL.rig` and the settings. It
  goes only to a relay whose ping says `bench: true` (another drops it), never on the main site, in a room or during a
  job; the Notes page's *Snapshot with notes* switches it off (`devReplay`). The `replay` step opens the story, applies
  the state, places the view where the snapshot's XR camera stood and turns once with `HOST.xr.benchShift(v)` (which now
  takes `v.q`), then measures and takes a picture.
- **The test list** (28). `HOST.notes.checks` reads `whatsnew.json`'s `test` lines (each line's id is its index and six
  hex digits of its fingerprint) and keeps pass and fail marks on the device (`devChecks`, emptied for a new release); a
  fail is an ordinary note tagged `check`, with a voice note if wanted. The Debug tab's row is *What is new | Notes | Test
  list*; the menu page is `PNL.page === 'checks'`; on a page the developer card's `#devChecks` opens `#checksCard`.
  `bench.mjs checks` lists the fails.
- **The phone** (26). `adb.mjs --watch --phone [--browser com.chrome.beta]` drives an Android phone's Chrome
  (`kind: 'phone'` on its jobs, `--phone` in the tool); it attaches battery and thermal rows as the `/adb` body's
  `phone`, wakes the phone without changing a setting, and takes pictures only through DevTools. The page holds a screen
  wake lock in bench mode outside a session (the report's `wake`).
- **Traces** (27). `--trace` on `send` and `run` asks the adb helper for a Chromium trace over DevTools while a page step
  runs; it is reduced on the owner's computer to a table of Chromium's own names (threads, busy time, top events,
  frames), never the page's own marks, and kept raw only with `--keep-traces`.
- **Screen recording** (29). An adb `record` step tries Meta's capture and then `screenrecord`, pulls the video to the
  computer's temporary folder, deletes it from the headset, and sends only a middle still as a devshot (with ffmpeg).
  Never on a phone. An experiment: what it shows is unknown.
- The bench on the Stories screen's own home (v268): `post()` counts a hover through `HOST.home.hovered(hand)` when no story
  is on show (otherwise `HOST.cur.peek(DOT[hand])` as before), and the bench's pretend `connected` event sets the home's
  source, so the home points with nobody wearing the Quest. The probe's `rays` step now passes `path`, `press` and
  `world` through to `drive` (`world: !!s.world`), so a script can aim at a card in three.js's space (`tools/bench/SPEC.md`,
  rows 217 and 613, and the hovers paragraph).

### Rooms on the bench (v293, R1: rooms on the bench headset, `tools/bench/SPEC.md` 32)

The owner, 6 December 2026: "add testing for shared rooms on the bench headset". Until v293 bench mode kept the headset
out of every room, so no room was ever seen on the bench.

- **What a job can do.** Take the headset into a *bench room* of its own and look at it: `room` steps (`home`, `join`,
  `wait`, `state`, `check`, `leave`, `keep`, `clean`) and `peer` steps (`make`, `again`, `at`, `move`, `clear`, `seen`),
  AR only, never in an automatic job, and no step field names a room, an address or a password. A `room check` compares
  only the fields in `ROOM_FIELDS` with plain values.
- **The peer.** A second member of the room, a plain WebSocket opened by `bench.js` on the headset itself (the cloud's
  proxy carries no WebSocket upgrade), id `bench-<hs>`, which says hello as a desktop and writes the circles (a hello
  circle, an All stories circle) at the headset's own head, so the headset has something to walk into.
- **Where the code comes from.** Only `POST /api/bench/rooms` on a relay started with `--bench`, made by `peer make`; never
  on the main site's relay (both of its host names are refused by the page and by the endpoint). The relay marks the room,
  keeps it out of every list, drops it ten minutes after it empties and never brings it back (`shared-rooms.md`, "Bench
  rooms"). `HOST.bench.allows(code)` is true only for the job's own room.
- **What guards a worn headset.** Every job end leaves the room on purpose and forgets it (`runJob`'s `finally`; the result's
  `roomEnd` says what went and that nothing stayed), a bench room writes no kept copy except the one `room keep` writes before
  its `reload`, the marker lives at most ten minutes and `index.html` forgets the room at its end, and the last line is
  the sweep at the very top of `HOST.collab.boot`: it needs neither `bench.js`, bench mode nor developer mode. The relay
  also refuses a socket without `&bench=1` to a bench room and one with it to an ordinary room.
- **What only the Quest shows.** Whether a lone Quest lines up in a fresh room, what the first-headset guide shows if not,
  the real hand-over from the Stories screen to a circle's story, the left eye's pictures, the time a reload and a rejoin
  take, and whether the adb helper's press after the hold works. Nobody wears the headset, there is no second real device
  and no sound.
- **Running it.** `node tools/bench/bench.mjs run rooms` (`bench/plans/rooms.json`, two jobs: the second goes out only after
  the reload, `--hold <s>`, `--dry` shows it), only when asked: it is not part of the automatic plan after an update. Its
  first run (v293) recorded a room starting the first story (home *hosted*); since R2 (v294) job 2's steps 2 and 11 are
  checks of the shell's Stories screen with no story (`{ story: '', home: 'bare' }`, SPEC 32.7), and `room wait idle`
  waits for the start page's Enter too (`HOST.bare` busy). Tests: `testing.md`, "The headset bench".
- **A crowd (v296, `tools/bench/SPEC.md` 33).** `peer crowd n <0..64>` asks the relay to play that many pretend people
  in the bench room (round the headset's head, at its live circle or at three others, standing, walking, *here*), and
  `room people` reads what the headset makes of them (drawn, bodies, signs, the tick's profile and the relay's messages);
  `people` and `bodies` are borrowed settings. `node tools/bench/bench.mjs run crowd` (`bench/plans/crowd.json`, one job
  of about 8 minutes: 0, 20, 40 and 60 people, bodies on and off, a ring, 30 at other circles, 40 *here*), only when asked;
  `show` prints the crowd's table. The people overlay, the signs and the bodies take 64 since v296. `run drift`
  (`bench/plans/drift.json`, v299, SPEC 33.10): one pretend person standing still for 8 minutes, the tick's profile read
  each minute, the check that a room's cost does not grow with time (v297's sound zone did), only when asked.
- **Several headsets together (L4, 8 December 2026, `tools/bench/SPEC.md` 37).** A job can be one member of a *group*: two
  to four headsets, one acting, the others seeing, each with its own job (`group: { id, k, n, role, name }` on the record).
  `group room` is the room's sync point at the relay: once every member has come it makes one bench room for all of them
  and hands each page the code in its answer alone (`B.room`; no out or record holds it); the members then `room join` it
  as any bench room. `group sync` waits at a named sync point the relay holds until all have come (a time-out or a member
  that ended, was cancelled or went silent fails it for all), each member's *look* (its member id, the others it lists,
  hears and draws, its circle, story, mode, time and play, `collab.state()` as fingerprints without a move by hand's `ts` and
  `h`, the studio item the actor moved, by its id as the studio has it; its `lag` to the asking that arrived) passed to the
  others and compared with the actor's (`want`: present, heard, drawn within the last 2 s, story, st, mode, playing, t within
  `tol` from each look's own moment, state, item). `group same` (Everyone into one story) and `group pick` (a pick at the All
  stories circle; the studio with a relay scene) are the actor's alone. A broken group stops every member's job even in
  a soft step (its progress answers `stop`, its sync answers `broken`), and every job's end still leaves the room. The hand
  lines (`HOST.collab.handLog('on')`) are asked for every second from the group's room to the job's end (never `off`: the
  sampling stops by itself 3 s later, unless a run log asks for it). In a room `seek`, `play` and `pause` go through the
  story's `togglePlay`, which `shared.js` wraps to publish the clock (setting `A.playing` alone was taken back by the room),
  so a `play` at the story's end starts it again from 0, as a press does; `room wait until studio` waits for the studio open
  with its scene and the scene's listing read (`ok`), and fails at once, saying so, when the relay has no scene of that name,
  asks for its password or could not list it. The plan's studio part opens the relay's own `bliss-xp` (an older copy of
  `examples/bliss-xp`: a studio circle in a room reads only relay scenes; the test relay has no scene `test`), and `run`
  asks the relay's listing for it before posting, saying a note when it is not there; `edit` scrolls the Scene pane with its own arrows when the Edit
  row lies below the fold, as a person does (a studio button has a region only where it shows whole; the room's limited
  menu is the shell's and never hides it), and says how many presses it took. Each look carries `none` (why it holds no
  `collab.state()`: the studio's scene not read yet, or no story) and `menu` (the shell's menu level, `limited` in a room).
  The device column of `show <gid>` and the job's header give the rate the member ran at in the job (its report step's, else
  its measured stretches'), the one read before the job borrowed its settings beside it when they differ. `node
  tools/bench/bench.mjs run together --hs q3x,q3u[,q2s,q2c]` (`bench/plans/together.json`, the first named acts), only when
  asked; `show <gid>` prints one table a sync point and the frame time of each while together (a Quest 2 noted, not
  judged). `FORMAT` is unchanged. The first run on two Quest 3s (9 December 2026, `tools/bench/SPEC.md` 37.8) passed every
  story sync point and failed the studio part (the Edit row below the fold, the missing scene `test`); the fix (v345, the scroll to the Edit row and the relay's own scene; shell 345) is
  untested on real headsets until the plan runs again (next on q3x and q3u, then all four). A physical shared space is still proved only by real headsets: the pretend
  pair in `tools/bench/test.mjs --only together` shares none.
- **Presenter mode and stories switched off, on the bench (12 December 2026, `tools/bench/SPEC.md` 43).** `node
  tools/bench/bench.mjs run presenter --hs q3x,q2s` (`bench/plans/presenter.json`, two to four headsets, the first acts; by
  hand only): presenter mode (plan row PR) and stories switched off at the circles (plan row AC) in a group's bench room,
  every check through the probe `bench/probes/presenter.js` (a script step never runs in a room). Untested on real headsets
  until it runs there.

## Extras (`HOST.extras`, `extras/`, v373)

Things the shell offers beside the stories, each a folder `extras/<key>/` that nothing outside it names, so deleting or
copying the folder (and running `node tools/packages/scan.mjs`) is the whole change (the owner, 17 December 2026: "i want
the planes functionality to be independent modules, like the stories they should be easy to remove or swap out without a
lot of code changes, just removing or replacing the file should be enough"; the folder "extras/<name> since it can be
anything not just a game"). The first is the spaceships (`extras/ships/`, its `README.md`: the game, the shared set, its
tests), the shell's module `ships.js` until v373; the second the cat (`extras/cat/`, its `README.md`: a pet that the right
stick walks, and that lives by itself near you). The contract an extra keeps (`extra.json`, its hooks, sounds, rooms):
`extras/README.md`; a starter to copy: `tools/extras/template/`. The studio's VR goggles (`flight.js`, below) stay the
studio's feature, not an extra; they hold the controllers through the same slot.

- **The index.** `extras/index.json`, written by the scan beside `packages/index.json` (each `extra.json` with its key,
  fingerprint, bytes and files; `--check` names an entry whose folder is gone). `HOST.extras` reads it as the page starts
  (no-store; offline the service worker's copy); an entry for a newer slot (`api`) or shell (`needs`) is listed, refused.
  No `extras/` folder or index: no extras, no error.
- **Loading** (`load(key)`): its `sounds` file, then its `entry`, each fetched as `extras/<key>/<file>?v=<fp>`, hashed with
  `HOST.fingerprint` and run as inline script (`//# sourceURL=`) only when it is the file the index names; the entry calls
  `HOST.extras.register(key, factory)` (or `register(factory)`), whose factory runs once in `HOST.quietly`. A file that did
  not come, is another's, or ran and registered nothing is tried again 30 s on at the earliest, with one console line. A
  file the server does not have (404 or 410: the folder deleted, the index not scanned again) leaves that extra out for
  the page, as if not listed (no control, menu row or notice; `state().gone`; an index scanned again brings it back).
  When: `HOST.mods.xr()` (a headset session asked for or
  begun, and in idle time on a headset) loads every listed extra; a control's press, the menu, the studio's goggles or
  someone's presence or effect loads the one it names.
- **The three controls kept for extras**: the right stick clicked twice (`stick2`, `shared.js`'s `sticks`: `extraPress`),
  A on the right controller (`a`, its rising edge, read once a frame by the slot) and, since v405, B on the right
  controller (`b`, a short press, judged in `sticks`). Several extras may claim one (`claimants(control)`, in the index's
  order; `owner(control)` the first; until v405 one extra a control). The right stick's double click with one claimant is
  that extra's `input('stick2')`; with two or more it opens the chooser, or closes it (below). A and B go to the claimant
  that runs; with none running A goes to the first claimant and B to nobody; neither while another holds the
  controllers, and a button already down as its controller appears counts for nothing. An extra not here yet is
  fetched first (the press answered as it comes, if the session still runs; one that cannot come says so in a notice,
  unless its files are gone); with no extra claiming one it does nothing. A's and B's presses are quiet (they are pressed
  for many things; the spaceships want A only while one flies): no log line, no menu redraw, no presenter-mode notice,
  unless the extra's `input` returns `true`. **B**: at the press's rising edge, or, where the developer notebook can take
  that button (developer mode, `HOST.notes.can`), as it is let go before the hold that records a note; while a running
  extra claims it, or the chooser is up (`wants('b')`), two presses of the right controller's B are no frame-rate
  read-out (the left controller's Y twice still is). No story reads any of them (`AGENTS.md`). The left stick's double
  click stays moving with the sticks.
- **One of them out at a time** (`bring`). Of the extras that claim `stick2`, bringing one out (the chooser, the menu's row,
  `start` by name) puts another that runs away once the new one has started, by its `stop('switch')` (it goes without a
  notice of its own). Refused (words from its `start`, a `toggle`'s `false`, a throw), the other stays out and keeps the
  controllers. `X.busy()` counts such another as no reason.
- **One holder of the controllers** (`hold(key, h)`, `release(key)`, `holder()`, `claims(src, kind)`, `steers(src)`): an
  extra flying (the spaceship) or the goggles' flight (`flight.js`, key `'flight'`, reserved). Taking them calls the
  previous holder's `let` (a spaceship lands as the goggles go on); an extra asks `X.busy()` before it starts (*Not while
  you wear the VR goggles.*). What the holder claims: `HOST.inputsGuard` stops that controller's presses (its one claim
  asks the slot), `shared.js`'s `ray` answers for its ray at the controller (nothing pointed at, nothing sent), the
  shell's moving with the sticks, the stories' carry and explore stick (`tools/engine/e5_xr.js`, the dive story's depth)
  and the studio's sticks (`e8_xr.js`) leave it, and a click of the stick it steers with counts only within 0.5 of its
  middle (`STEERCLK`, log `steer stick click ignored`). A story built since v373 guards `HOST.extras`: on an older shell
  it does not hold off for that shell's ship.
- **Each frame** of a headset session `index.html`'s moving with the sticks calls `HOST.extras.frame(s, t, f)` after it
  has dressed the frame, before any callback draws: A's edge, then each extra's `frame`. No allocation (its loops take no
  arrays or closures). `HOST.teardown` and the shell's Stories screen's end call `detach()`; each extra's `session(s)` hears
  a session begin and end.
- **The menu**: each extra here with a `menu` gets a row on Settings (`rows()`: id `extra:<key>`, its `menu()`'s label,
  on and note; greyed with presenter mode's words or its `whyNot()`); pressed, `act(key)` calls its `toggle`. The menu's
  signature holds `sig()` (the extras here and the holder), so it redraws as one comes. The Debug tab has each one's
  `line()`, the Shared dialog's people list each one's `person(id)`, the station icons' eye cones `running()`.
- **Rooms** (`room: true`): this headset's presence carries `x: { <key>: out() }` (shared.js's `presenceOut`; a camera's
  none), someone's presence goes to each extra's `presIn(id, part, ts)`, an effect on `x.<key>` to its `fxIn(v, by)`
  (an extra's own throw in any hook, `frame` too, is caught by `HOST.extras`, said once on the console and put in
  `__collabLog` through the link's `log` as `extra hook failed`; one in the room's call into `HOST.extras` goes there
  under the same name; each once for each key and hook, at most 64);
  an extra sends with its link's `send(v)` (`LINK.xsend`). `FORMAT` networks-80. Presenter mode: on a headset that is not
  the presenter nothing starts (`press`, `act`, `start`), and as presenter mode begins every running extra stops.
- **Start and stop by name** (`start(key, why)`, `stop(why)`): the studio's goggles naming an extra (their record's
  `game`, `docs/agents/studio.md`); `start` says why not as a notice (*Not on this device*, a newer version needed,
  presenter mode) and returns it, `''` when it starts (fetched first if need be).
- **Sounds**: an extra's own, defined by its sounds file with `SFX_LIB.define` (`sfx.js`, "Sound effects" above) and played
  through `HOST.sfx.play` like the shell's: no context of its own. Each named `<key>-<name>` (`ships-zap`): one table
  for all, a name already taken keeps its first recipe (another's recipe under it: one console line).
- **Developer tools** (`dev: true`, the developer tools as folders, plan row MR, row 10, its second step; the contract:
  `extras/README.md`, "Developer tools"): an extra whose file sets one `HOST` member, its `global`, instead of
  registering. `tool(name)` (and `HOST.mods.load(name)` for a name not in its table) loads it once by that name, from the
  app's root, checked against the index's fingerprint, and resolves to `HOST.<global>`; one already there is kept and
  nothing fetched (below); it is handed the link its `link` names (`'shell'`: `HOST.shellLink`, `'notes'`:
  `HOST.notesLink`). It is never loaded by `xr()`, never started by name, and `each`, `frame`, `rows`, `lines`,
  `person`, `presIn`, `fxIn`, `out`, `sig` and `running` pass it by. A global the page already had when the index was
  first read refuses the tool (one console note), as the scan refuses a global the shell sets, and `tool(name)` gives
  that member as it is; a stand-in set after the first read is kept as the tool. Either way nothing is fetched. `sw.js`'s `takeMains` leaves
  its file out of the install; once fetched it is kept by its fingerprint. `fps()` gives each listed extra's
  fingerprint, `{ key: fp }` (the refused left out, `null` before the index was read): the bench's automatic plans add
  it to the shell's id in their signature (`benchSig`), so a changed extra, a developer tool among them, posts the short
  run. `listed(name)`: is a developer tool with that global listed here and not refused (or `HOST.<name>` already here)?
  The shell offers a tool's cards and buttons only then (developer mode's performance run cards, the Debug tab's rows),
  and the menu's signature carries the listed tools (`sig()`), so an open menu redraws as the index is read. The real
  tools here: the notebook (`extras/notebook/`, step 3: "The developer notebook" above), the takes (`extras/takes/`) and
  the performance run (`extras/perfrun/`), row 10's fourth step, and the bench (`extras/bench/`), its sixth and last ("The
  headset bench" below). `why(name)` says in plain words why a developer tool is not here yet (the index not read or not
  loaded, not listed, its file 404 or another failure; the bench's start shows it). `tool(name, fresh)` with `fresh` reads
  the index anew, forgets a 404 of that tool's files and passes the 30 s after a failed fetch by. The slot gives up a fetch
  that stalls instead of failing (the index after 20 s, an extra's file after 60 s, its body included), so every load ends
  and the bench's start, which asks again when one has ended, is never left waiting. The smoke block *developer tools* tries the slot with a
  throwaway tool in a copy of the app, never under `extras/`, and a copy without the takes and the performance run.
- **One root**: every extra's files, and the index, come from `HOST.appRoot()`, as the modules do, on a page under
  `s/<n>/` too (the same addresses `sw.js` keys its packages' cache on, from its scope).
- For tests: `HOST.extras.state()` (read, failed, listed, loaded, holder, the console notes given, gone), `list()`, `meta(key)`,
  `get(key)` (an extra's api, `null` until it has come), `loaded()`, `ready(ms)`, `running()`.
- What only a headset shows (the controls' feel, A, the menu row, sounds) is untested until tried there.

### The chooser (`HOST.chooser`, `chooser.js`, v405)

What the right stick clicked twice opens in a headset while two or more extras claim it (the owner, 24 December 2026:
"change the double press stick thing to show a menu where i can select planes or cat"): one plate an extra, side by side,
each with the extra's own live miniature on a small stand, its name and a line of its controls. A shell module on demand
(`tools/app-files.mjs`), fetched as a headset session begins when two claim the control (else at the first double click)
and handed `HOST.shellLink`. It asks the slot for everything about the extras (`HOST.extras.front()`: `keys()`, `title`,
`runs`, `why`, `here`, `load`, `card(key)`, `take(key)`), so it names none of them.

- **Where.** Placed once as it opens: 0.62 m ahead of the head along its yaw, 0.10 m below the eyes, the plates (0.17 x
  0.21 m) on an arc about you, leaning back 8 degrees; laid out for one to five. Then it stays where it is in the scene
  (`HOST.stage()`, the renderer's space, as the menu and the notices): moving a story's rig carries nothing of it.
- **Which is picked first**: the one that is out, else the last one chosen here (`extraPick` in `localStorage`, this
  device's), else the first. One that is out says so, and choosing it puts it away (its `toggle`); choosing another swaps
  them. One that cannot come out says why on its plate (its `whyNot()`, or for four seconds what its `start` gave), and the
  plates stay up.
- **Input while it is up.** The right stick left and right: a step a push, again after 0.35 s, no wrap. Its single click,
  A, or either ray's trigger or pinch on a plate chooses; the right stick clicked twice again, B, nine seconds unused, or
  walking more than 1.1 m from it closes it. A click waits the usual 0.4 s for its second there too (`CLK.gap`), the plate
  pressed in and the pick held where it was meanwhile (`act('down')`), and counts with the stick pushed over as well; it
  never opens the menu, not even when the chooser went while it waited (`CLK.ch`), and the third click of a hasty double
  click is passed by. The right controller is the chooser's meanwhile, over any holder: `claims(src)` and `steers(src)` are true for it (no story, no walking, no extra uses its stick or grip),
  `claims(src, 'select')` false, since its trigger must reach the story's ray, which is the shell's there (`shared.js`'s
  `ray` asks `HOST.chooser.ray(i, o, d)` first, `press` its `press(i)`). `HOST.extras.choosing()`, an extra's
  `X.choosing()`, says it is up: an extra that reads the controller itself takes it as at rest (the ship flies straight on).
  The headset menu opening, presenter mode on a headset that is not the presenter, a story change and the session's end
  close it; the menu open as it opens is closed.
- **How it moves.** Every move is a critically damped spring's exact step (`spring`), so nothing overshoots and it looks the
  same at 72 and 120 frames a second: the plates come in 60 ms apart, each miniature grows out of its stand just after,
  the picked plate comes 8 mm nearer and grows 6 percent, leans a little with the stick before it steps, gives as the
  stick is clicked; the chosen one flashes and its miniature leaps off the stand as the plates go.
- **How it is drawn.** Over the story like the menu (after 52 to 56, before the pointers' rays at 60), yet with depth of its
  own: all its materials are in the see-through pass, and each plate first writes a far depth over its own patch
  (`punch`), so its parts and the miniature sort among themselves and a miniature may stand out of its frame. Opaque;
  its own light, the same in every story; words drawn once to canvases (B612, mipmaps, anisotropy as the panels') and
  again only when they change; nothing allocated a frame. Its programs and the miniatures' are made unseen about two seconds
  into a session, a part every few frames (`warm`), against the stage's own lights: three.js writes the number of lights
  into every program, so a stage with others (a change of story) is warmed for again, one with the same is not. Under
  r128, whose `compile` takes no other scene's lights, the first opening makes them.
- **Sounds**: the shell's `open`, `close`, `hover` (a change of pick, with a short tick in the hand), `click` (chosen) and
  `toggleOff` (refused).
- Tests: the smoke block *chooser* (`tools/smoke/25a-chooser.mjs`) with two stand-in extras of its own;
  `HOST.chooser.state()`, `parts()`. How it looks and feels worn, its distance, and its sounds: untested.

## How modular things are (read from the code on 17 December 2026, not remeasured)

A snapshot the owner asked for before the extras (plan row XM; no trials, `wf_05d65792-c00`). Counts are as read then and drift.

- The shell names no story and, since v387, no page by key in its code: a page declares its `room` in `STORY_EXTRA` and the shell reads it through `HOST.page` ("Pages that are not stories: the contract" above names what still goes by key). The spaceships were one file loaded on demand and are the extra `extras/ships/` since v373; the goggles' flight (`flight.js`) stays one file loaded on demand, the studio's.
- Left: the shell read about 60 engine names by `.peek(` (since the declared hook, the review's row 7, it reads a story
  only through `HOST.cur.info` and `openStories`, one `.peek(` left in its seam: "What the shell reads of a story"), but they are not unchecked: `tools/spec/contract.mjs` checks their roots and members in four stories (`tools/spec/scan.mjs`, `peekFiles`), not in all 32; recounted that day by lines: `bench.js` 27, `notes.js` 11, `index.html` 9 (11 sites in its parts), `perfrun.js` 8, `takes.js` 3; the 16 stories without `COLLAB_V` (soil too; `tools/packages/check.mjs` lists them in `STATE_V0` since v374) are at version 0 by design since v371 (the room compares the versions itself); 14 of the 32 stories copy parts from 9 givers (`node tools/engine/uses.mjs`); five reader stories had no test (endo, micro, ovary, pet, zoom; `readers.mjs` names them); the studio is built into the shell.
- Loaders other than `HOST.mods`: `flight.js`, `bodies.js` and `ik.js`, `output.js`, and, since v373, `HOST.extras`.
  (The one loader, plan row MR, row 10, put the first four on `HOST.mods`'s table the same day.)
- The ship-line counts of that read (about 70 in `shared.js`) are out of date: v373 moved the ships out.
- `HOST` written down in groups (the review's row 8, no release): `tools/spec/surface.json` says which of `HOST`'s 108
  names in use (43 story, 53 shell, 12 tools; 5 more set and called nowhere) and of `HOST.collab`'s members a story, the
  shell or the tools may use; `node tools/spec/contract.mjs --only groups` and `tools/packages/check.mjs` refuse a use
  that leaves its group (`docs/spec/README.md`, "HOST's groups"; the story group's table: `tools/packages/SPEC.md`).
- A fuller review the same day (plan row MR in `docs/plan.md`, the print-out `docs/history/review-2026-12-17/`) ranks what is left, 21 rows, and says what it found right as it is. Rows 4, 5 and 6 of that review were built the same day (v374): the smoke test is plain files, `index.html`'s parts are 26 named by module, and the studio answers `busy()` itself. The same day rows 2, 3 and 1 followed with no release (the tests' kit in `tools/lib/`, `node tools/checks.mjs`, and `tools/app-files.mjs`, from which the lists in `sw.js`, the page and the relay are stamped).
- `HOST.xr` by concern (the review's row 16, 18 December 2026): it is made in `tools/shell/index/05-headset-session.js` (what a
  session asks for, its ladders, `request`, `watch`), and four parts each add one concern with `Object.assign`:
  `05a-look-and-narration.js` (the look, subtitles, sound effects, narration, read-out, my body), `05b-frame-rate-and-quality.js`
  (refresh rate, foveation and resolution, automatic quality; it wraps `watch`), `06-sticks.js` and `07-sharp-text.js`. No
  member changed name or type; `index.html` has 29 parts (`tools/shell/index/README.md`).

## VR goggles: a flight through the cell (`HOST.flight`, `flight.js`, v197)

The shell's own game behind the studio's VR goggles (a shape of kind `goggles`, `docs/agents/studio.md`), loaded on
demand (`HOST.mods`, name `flight`, which the studio asks for by its old name `HOST.flightLoad()`: once, as it finds
goggles in its scene). The owner's decisions (24 November 2026): one player in a headset, sitting or standing still; the game
drawn opaque over everything, in the same AR or VR session; the cell of *Back into the cell* with its real proteins.

- **Wearing.** `wear({ owner, id })` (the studio calls it when its goggles come within `WEAR.on`, 0.2 m, of the head)
  puts them on at the next frame, where the head is known: the anchor is the head's place and level turn then. Refused
  in words (`whyNot`) outside an immersive session, in camera mode, on a phone or with no controller in the right hand.
  `off(why)`: a grip (either hand) pressed within `WEAR.on` of the head and pulled past `WEAR.off` (0.4 m) with it held
  (a grip held as they went on must be let go first; one pressed away from the face is the brake, never the gesture),
  the menu's Settings *Exit*, which reads *Goggles off* while they are on and takes them off without ending the session
  (`shared.js`), the session's end (`HOST.xr.watch`), a story change (`HOST.teardown` -> `detach`, before the story is
  disposed: its view leaves the scene) and the owner (the studio: its goggles gone, editing on, the studio gone).
  Wearing is this device's own: never in `state()` or `collab.state()`, no room key; the one thing sent (v203) is the
  game's status for the shuttle's game screen (`status()`: counts and protein names, never a pose; the studio's effect
  `gog`, "Game screens" in `docs/agents/studio.md`). `on()`, `owner()`,
  `id()`, `shown()` (drawn now: the owner hides its scene, its panels and pointing, and asks the shell for no real-world
  occlusion while it is: `HOST.occlusion.scene('off')`, which never pauses depth sensing), `fade()`, `paused()`.
- **The bubble** (`BUBBLE`): in AR the headset shows no boundary, so the game is for sitting or standing still. The head's
  distance along the floor from the anchor: from 0.3 m the game fades out to the room, at 0.5 m it is gone (the scene
  back), past 0.4 m it waits (its clock stops; a notice, at most every 8 s); back at the seat it fades in and goes on.
  It fails safe (v198): no head pose for `BUBBLE.lost` (300 ms) counts as outside it (faded out and paused, a notice that
  the headset lost track), a distance that is not a number as far away; and any move of the origin takes them off
  (`recentred`, a notice that the seat was lost; no re-anchoring): the reference space's `reset` (a listener added with
  `HOST.quiet` set as they go on, removed as they come off) and `shared.js`'s `floorReset` and `originMoved` (a recentre,
  a jump of the origin, the room's frame lost). The menu's Recenter moves the scene, not the viewer's pose, so it leaves
  the seat as it is. The
  fade: the cover's alpha (in AR the passthrough shows through), the glows' colour, a fixed screen-door on the opaque
  parts (they stay opaque and sorted).
- **Controls** (the spaceship's stick's numbers, `STICK`, a copy of its own since v373: its dead zone and curve). v203 (the owner: "The auto drive in
  the game is weird, so let's use the grip on both hands for throttle control"): no drive of its own (a game starts at
  rest). Each controller's grip is a throttle (analog): the thrust is their sum, each fully squeezed half of `FLY.top`
  (2 m/s), both the whole; with only one controller its grip alone gives the whole. Speeding up at most `FLY.accel`
  (2.5 m/s2); let go, it coasts to a stop at `FLY.coast` (1 m/s2). Either stick steers, the two added and clamped: right
  turns right (at most `FLY.turn`, 50 degrees a second, eased), forward dives and back climbs (at most `FLY.climb`,
  1.4 m/s); the view stays level (no pitch, no roll, no loops: the spaceships' rule). The grip that carried them to the
  face is no throttle until it is let go (v198). The right trigger scans. Nothing reads A or X (`buttons[4]`): the
  game holds the controllers through the shell's slot (`HOST.extras.hold('flight', ...)` as they go on, `release` as they
  come off: "Extras"), so an extra (the spaceship) cannot start while they are on (`X.busy()`: *Not while you wear the
  VR goggles.*), and one flying lands as they go on (its `let`). The right
  controller is the game's and, v203, the left one's grip (the hold's `claims(x, kind)`: a claim may name one
  button, `'select'` or `'squeeze'`), so a grip grabs nothing, moves no panel, circle
  or menu while they are on; `HOST.collab.ray` answers for the right ray as for any holder's (a stick click while it steers
  counts only near the middle). The left trigger and ray keep the menu. Moving with the sticks rests while
  they are on (`index.html`'s travel, the studio's own moving and, v203, its stick walk and turn). Tracked hands alone
  cannot wear them (a right controller is needed, as before: `whyNot`). The take-off gesture (a grip at the face pulled
  away) is unchanged: a throttle squeezed away from the face never counts as it.
- **The world** (`world()`, `rules.buildWorld`): the ppicell package's own data file, `packages/ppicell/src/sets/data.js`
  (`PPI_DATA`, generated, derived numbers only), fetched as text and read as JSON (never run; never copied; the address
  carries the package's fingerprint, which changes when its `main.js` is built from it, as `src/` is not in the index's
  files). Every protein with a place (9,905 of the 13,460) at its main place (one dot each: a protein in several places is
  drawn at its main one), its links to other placed proteins (100,603 pairs), how many links it has in this map. The
  cell's layout is ours and fixed by a seed (`SEED`, a mulberry32 generator, no `Math.random`): a 40 m cell, the nucleus
  and nucleolus, the ER round it, a Golgi of four cisternae, mitochondria, lysosomes, endosomes, peroxisomes, vesicles,
  the cytoskeleton's fibres, the plasma membrane and the nuclear envelope (proteins in their own parts; the membranes and
  bodies as faint dots too), and 40 drones (each swinging round a seeded middle by the game's clock).
- **The rules** (`rules`: `newGame`, `step`, `aimAt`, `nextOf`, `dronePos`, `about`): a game is its clock, the ship, the
  protein scanned last and its next partner, which have been seen and the score; `step(W, G, I, dt)` with an input
  `{ turn, climb, brake, scan, aim }` and nothing else (deterministic: the same world, inputs and steps, the same game).
  A scan takes the protein nearest the nose's line within `SCAN.cone` (7 degrees) and `reach` (32 m), one with a placed
  partner first; the next partner is the nearest placed partner not seen yet, and flying within `SCAN.touch` (2.2 m) of
  it follows the link. A drone within `DRONE.hit` (1.1 m) pushes the ship back (`Drones hit`). Events (`G.ev`) for the
  view's sounds: `scan`, `follow`, `bump`, `end`.
- **The view.** A cockpit round the head (a console with the screen, a canopy's frame with glowing strips, fixed to the
  anchor while the cell moves round it), an inside-out sphere 300 m out as the cover (drawn first of the see-through
  things, depth-tested, so other people's bodies and anything nearer stay in front: people in the room stay visible), the
  proteins and the membranes' dots in one `Points` draw (additive, faded between 24 and 40 m), markers (the protein in the
  sights, the one scanned, the next partner pulsing, the drones' eyes) in one more, the scanned protein's links (at most
  120, made again only when it changes), a guide line to the next partner and an arrow on the console, the near drones
  instanced, two name tags, the console's screen (a canvas redrawn only when its words change): about a dozen draw
  calls, nothing allocated a frame (v198: the console's words made only when its numbers change, compared one by one;
  the markers' colours made once; the tags redrawn only when their protein changes), no post-processing. Words: the score, the protein, its place, *N links in this map ·
  M to proteins with a place · K of them elsewhere in the cell*, the next partner and how far.
- **Sounds** (`HOST.sfx.play`, through `HOST.audio.fx()`; nothing continuous): `enter` on, `close` off, `ping` a scan,
  `link` a link followed, `bump` a drone, `notice` no partner left.
- **Stage 2, in part** (a shuttle with a screen and a crew shared through the room): v203 built the screen as the game's
  status (`status()`, sent by the studio as an effect and drawn on a model's GameScreen material), not a live view (a
  second render of the cell a frame would cost a headset dearly, and only the others could see it). Still to come: a
  crew sharing one game (its state, its clock and the crew's inputs through the room); the world and rules are apart from
  the view and the input for it, and the aim is an input, so a scanner's station can aim its own way.
- For tests: `state()` (v203: `thrust`, `grip`, `lgrip` too), `status()`, `line()`, `debug.page(on)` (worn on a page with the page's camera as the head: the studio's
  `gogStep` steps it with `pageFrame`), `debug.input({ x, y, grip, trig, lx, ly, lgrip, one })` (`one`: as with one controller), `debug.head([dx, dy, dz])` (the head shifted:
  the bubble), `debug.lost(on)` (the head's pose lost), `debug.place(p, yaw)`, `debug.visit(i)`, `debug.find(name)`. `node tools/smoke.mjs --only goggles`.
- Untested on a headset: the grab to the face and the gesture off, the fade and pause at the bubble's edge, comfort
  (the turn rate, the level view, the cockpit), the stick's feel, the frame rate with 15,800 points, the cover in AR,
  other people's bodies in front of the game, how it sounds.

## A story's copy (arrangements, `HOST.arrange`, v170)

The contract is `tools/engine/SPEC.md`; the story's side (`HOST.cur.arrange`: `model`, `apply`, `get`) is the shared
engine's. The shell's side is `HOST.arrange` in `index.html` (before the boot):

- **A copy** is a scene on the relay (the scenes API, `--scenes`, folder or R2): `<key>-copy`, `<key>-copy-2` ...; its
  `layout.json` is `{ studio: 1, scene, story: <arrangement>, saved, by }` (Save keeps any other field it had), its
  recordings in `sounds/`. The relay needs nothing new. Calls go to the relay the page knows
  (`HOST.collab.relayFind`) with its password as `Authorization: Bearer`, never in an address; what it answered goes to
  `HOST.collab.relaySaw` (a 401 brings up the shell's password prompts).
- **API**: `read(name)` (the arrangement, or throws: status 404 when the scene is no copy), `save(name, A)` (at a station
  running that copy it writes the station's key again, so every device there reads it again), `copy(key)` (the next free
  name, made with `POST /api/scenes` and saved as `{ v: 1, key, made, from: HOST.fp[key] }`), `list(fresh)` (the relay's
  copies `[{ name, key, title, made }]`: only names like `<key>-copy[-n]` are read, kept 10 s), `upload(name, file)` (a
  recording into `sounds/<its name>.mp3`, replaced: an MP3 through `/file` as it is, anything else through `/sound`, the
  relay's ffmpeg; gives the path), `url(name, path)` (a promise of a `blob:` address of the file: on a relay on R2 from
  the signed link its scene's listing gives, with no header, as the studio does, since `/scenes/...` answers there with a
  redirect to the bucket that would drop the header and send `Origin: null`; on a folder's relay from `/scenes/...` with
  the password as a header; the last four kept), `current(key)` (`{ name, A }` the copy this page plays for the story, `A` null while it
  is read or when it could not be; or null), `open(key, name, edit)` (play a copy: at a station of that story the
  station's, else this page's own; `HOST.go(key)` when another story is on show; `edit` opens the editor once it is
  read), `own()` (back to the story's own, the station's too), `isCopy(name)` (a scene `list()` found to hold a story:
  never by its name alone, so a scene named `atelier-copy` stays a scene), `editing()`, `state()` (for tests).
- **Which copy plays**: a page following, or a headset running, a station whose story is on show plays the station's
  copy (`st.<id>.arr`, `HOST.collab.arrOf(id)`; `docs/agents/shared-rooms.md`); otherwise the address's
  (`#<key>&arr=<name>`, this page's own: dropped when another story starts, `HOST.arrange.started` from `HOST.run`).
  Every 300 ms (`tick`) the copy wanted is read when it is not yet (again 15 s after a failure, and when the station's
  `at` moves on: a save made elsewhere; our own save moves the cache's `at` with it) and laid over the story with
  `HOST.cur.arrange.apply(A, name)` (a clone: the story never changes ours; the name: the story fetches the copy's
  recording by it) once the story is built (`HOST.loading.built()`,
  new in v170: its frame loop given), again whenever the copy changes, and `apply(null)` when it goes. A story without
  `arrange` (the airports, proteins, cell map, the studio) plays as its own.
- **The address**: `#<key>&arr=<name>` while a copy plays by the address, `&edit` added while the editor is open or the
  link had it (`tail(key)`, added by `HOST.run`, `HOST.swap` and `HOST.setUrl`); in a room the address stays `#s=XYZ`.
  `&edit` alone shows *Copy to relay* without developer mode. With `&visit` (a visitor's page) `&edit` is ignored and
  neither *Copy to relay* nor *Edit* nor the editor is ever offered, developer mode or not; a copy still plays.
- **The bar** (`#arrBar` after the clock; a page only, hidden on the Stories screen and in a headset session): while a
  copy plays, *Copy: <name>*, *Edit* (when the story has `arrange` and the copy was read) and *Own story*; *Reading the
  copy...*, *Copy not found* (a 404: the story plays as its own) or *Copy not read: <why>*. Otherwise *Copy to relay* on
  a story with `arrange`, in developer mode or with `&edit`, once the relay answered its scenes API with this page's
  password and saves layouts (looked for at most every 30 s, only then): it makes the copy, plays it and opens the editor.
- **The editor** (`#arrEd`, a drawer over the timeline, made once, its listeners added with `HOST.quiet`; a page only:
  under 700 px wide it says it needs a wider screen; `body.arr-ed` lifts the story panel above it, and under 900 px hides
  it). Its lanes are drawn in the story's time as arranged (each chapter at its new length; `geo()`), a drag read back
  into the story's own seconds, and the story seeks there through the narration's timing as arranged (`APP.seek` on the
  timeline's clock, `APP.t`; the playhead from it the same way): the copy's `sync` (or the story's own), and in a chapter
  of a new length its span of the recording scaled by the same factor, as the story's `ARR` lays it out. Lanes: the chapters (drag a chapter's right end for its
  length; click: its length, *Skip it*, *Back to its own length*), the narration's anchors (`sync`), each set's show and
  hide (its `show` track, with its other tracks folded under it), the tracks of no set, the camera, the captions (click:
  the text with its numbers as `{1}`, `{2}` and a preview, *Back to the story's own*), the labels (click: the text), the
  sound cues. Keyframes keep their order (a drag stops at a neighbour). The side: what is selected, *Places* (each set's
  x, y, z, turn and size, typed), *The recording* (*Upload a recording*, *Back to the story's own recording*, *Back to
  the story's own timing*). The head: *Save* (to the relay), *Undo* and *Redo* (this page's, 200 steps), *Unsaved
  changes* / *Saved*, the arranged length; a line for the edits dropped because the story changed: the story's last
  apply, whoever asked for it (the shell's, the load's, the pass story's change of language), read from
  `arrange.dropped()` when the editor opens and every 300 ms. A save of the copy made elsewhere (the station's `at`
  moved on): a clean editor takes it (its Undo starting there, *A newer save of this copy ... is shown*); one with
  unsaved changes keeps them, laid over the story as they are, and says a newer copy was saved elsewhere. A drag is laid
  over the story at most every 120 ms and once more when let go. Leaving the page with unsaved changes asks first.
- **The studio** lists copies apart (*Copies of stories*: *Copy of <title>*, *Open*, which calls `HOST.arrange.open`),
  never among its scenes (a name like `<key>-copy[-n]` waits for `list()`), and its Save keeps a layout's `story`
  (`docs/agents/studio.md`); the room's Add leaves copies out of its "Studio: <scene>" entries (`isCopy`).
- Tests: `node tools/collab.mjs --arr` (not in the main run). Untested: everything in a headset (a copy played at a
  station there, its narration from the copy), and the story's side until its engine has `arrange` (the round then uses
  it instead of its stand-in).

## Takes: record and play (`HOST.takes`, `extras/takes/takes.js`, v304)

Slice T1 of `docs/details-to-agree-2026-12-06.md` (section 5, where every decision is). The owner, 6 December 2026: a take
is "record your head, hands and voice in the headset while a story plays; plays back in step as a mannequin standing where
you stood, its body following your head and hands (the room's people's bodies)", and, while recording, "a mirror figure in
front of you" shows it live.

- **The module**: `extras/takes/takes.js`, a developer tool of the extras' slot (`dev: true`, `global: "takes"`,
  `link: "shell"`; a shell module at the root until the developer tools as folders, plan row MR, row 10, step 4, moved it
  byte for byte), asked for as before by `HOST.mods.load('takes')` (which asks `HOST.extras.tool`; plays anywhere a copy
  with takes plays, developer mode or not; without the folder a copy plays without its takes and the menu shows no
  takes' rows), loaded by `HOST.arrange`'s tick where a copy plays or, in a headset session in
  developer mode, on a story with `arrange`; linked to `shared.js` through `HOST.shellLink` (colour, name, the room's floor,
  notices, the log, the menu). Called from the session's frame hook after the extras and the goggles (`frame(s, t, f)`,
  inside a try), detached in `HOST.teardown` before a story is disposed, its own tick ten times a second. Every story
  with `arrange` gets takes; no story file and no `engine.js` change; nothing of a take is in a room's keys, `state()` or
  `collab.state()` (no `FORMAT` change): a station already names its copy, and a kept or deleted take writes that key
  again (`HOST.arrange.touch`), so every device there reads the list again.
- **Files** (in the copy's folder on the relay; a story without a copy is given one as the take is kept, as *Copy to
  relay* does): `recordings/takes.json` (the list `{ v: 1, key, next, takes: [{ n, file, t0, t1, len, made, by, rgb, eye,
  from, narr, voice, hz }] }`: a file of its own, so the copy's editor never drops a take), `recordings/take-<n>-<stamp>.json`
  (the same fields but `n`, which only the list settles, plus `v: 1, kind: 'take', key, pairs: [[take time, voice time]...], s: [[t, head 7, left 7 or 0, right 7
  or 0]...]`, at most 4 MB; a recording stops before its poses could pass it), `sounds/take-<n>-<stamp>.mp3` (the voice
  through the relay's sound route and its ffmpeg; the stored path read back from the upload's answer). The stamp (the
  moment, base 36) keeps two headsets that keep a take at once from writing over each other's files; `n` is settled in the
  list, read again just before it is written (taken meanwhile: the next free one). Keep and Delete rewrite the list as the
  relay holds it, read fresh (entries kept as they are, fields `takes.js` does not know too; one added, or taken out by its
  `n`), and write nothing over a list the listing lacks while one is known to be there (asked once more a second later,
  then *try again*). At most 30 takes a copy and 10 minutes a
  take. Delete takes a take out of the list only: its files stay (the relay deletes no file of a scene), as does a voice
  uploaded by a Keep that failed after it. `HOST.arrange` gained `put(name, path, obj)` (JSON under `recordings/` through
  `/file?replace=1`, giving the stored path), `get(name, path, fresh)` (its JSON, null when the listing has no such file),
  `blob(name, path, fresh)`, `touch(name)`, `relayState(again)` (`{ ok, save, ffmpeg, why }`) and `current().at`;
  `upload()` reads the stored path back. The copy's listing behind `get` and `blob` is kept 5 s (asked again when `fresh`,
  after a write from this page, and once more when it lacks the file asked for; a listing on its way is shared by every
  caller meanwhile, and the last four copies used are kept). Another device reads the list fresh when the station's key
  has moved on (a kept or deleted take), else from that kept listing once a minute.
- **Recording** (developer mode, a headset in VR or AR, story mode, at the story; the menu's Story tab: *Record a take*,
  *With my voice*, greyed with the reason where the relay has no ffmpeg or there is no microphone): the microphone is asked
  for at the press, and the take starts once the menu is closed and the microphone answered; a microphone with no answer
  within 5 s (a prompt that never shows inside a session) says *Waiting for the microphone* and the take begins without the
  voice. The bodies and the mirror's draw set are asked for at the press too. The head and both grips (a tracked hand without a controller: its wrist made
  the grip, as `shared.js`'s own body does) 30 times a second on the story's clock (`APP.t`), in the frame of the floor
  under the story's frame (`xrPose()`'s rig plus the scene's grip offset, turned as the rig is about the vertical; the
  floor the room's when lined up, else the reference space's y = 0; never the scene's size, zoom or turn), rounded to mm
  and 4 decimals a turn. The voice by `MediaRecorder` at 48 kbit/s (as `notes.js`), paused with the story; pairs of take
  time and voice time as the recorder starts, at every resume, and wherever the two clocks part by more than 0.15 s while
  both run (a blurred session's frames held back; at most one a second of the take unless they part by more than 0.5 s,
  always in take time's order, found by halves as it plays). It stops at the menu, the story's end (`T_END`), a seek (the
  story's clock more than 1 s back, or ahead by more than 1 s past the time the frames took: the narration's own pull of
  the clock, `N.follow`, stays within it), explore mode, a
  change of story, the session's end, 10 minutes, the story's frame moving more than 5 cm or 2 degrees (a Recenter, a grip
  on the scene, a place again, the room lined up: the poses are kept in the frame the take began in), leaving the circle,
  and the headset put down or the page hidden (the session's or the document's `visibilityState` hidden; a reload loses
  the take: it is kept only by *Keep*); the last 0.5 s is cut, a take under 30 samples is
  dropped, then *Keep* or *Drop* on the menu (opened on the Story tab when anything but the menu stopped it). The
  figure's colour and eye height come from the recorder's settings and their head (kept in the take); `narr` says
  whether the narration was heard as it was recorded. While a take is recorded no other take is heard on that headset
  (the microphone would take their voices in); the narration is best off while recording, since a take with `narr: true`
  may hold the narration as the microphone heard it.
- **The live mirror** (only on the recording headset; others in a room see your body live as always): while recording,
  the room's mannequin in your colour stands about 1.5 m in front of you, facing you, driven by this frame's head and grips
  reflected in an upright mirror 0.75 m ahead (your right hand is its left), with a small red *Recording* sign; drawn
  through the takes' draw set (its fifth row), gone as the recording stops. The mirror is placed as the recording starts and
  again once you have walked more than 1 m: along your head's level heading, turned 45, 70, 95 or 120 degrees (away from
  the scene first) where the figure would stand in or behind the story's scene (its centre and size from `XR.globeBase`,
  `XR.globeOff` and `XR.R`, read once a placing with `peek`) or its panel (`XR.panelGroup`); it never moves the rig or the
  scene, and nothing in it allocates a frame; the takes' figures standing then count as obstacles too. Sized at once from
  your eye's height over the floor (`bodies.size`), its figure made in the tick as the take is armed; its scan runs on the
  page's clock (a paused story does not halt it). Dimmed and hidden as the figures.
- **Playing**: every kept take of the copy plays (on for this device unless switched off, `localStorage` `takesOff`; at
  most 4 at once, the newest first) as the room's mannequin (`bodies.js`, a draw set of its own of 5 rows hung in
  `HOST.stage()`, its programs linked with `bodies.warm` as it is made) in the recorder's colour, at their eye height, on
  the floor under the story's frame (read from `xrPose()` at most every 100 ms: it allocates; every 33 ms while a
  controller's grip is held, so the figures keep with a scene being carried), with a small amber *Recorded* sign (the four
  signs one instanced mesh, one draw; the mirror's its own). Read ahead: those playing now (the newest first), then those
  beginning within 10 s, at most 6, none of them pushed out by another: the poses fetched as a Blob and parsed by a small
  worker (`parse`; on the main thread where no worker starts, or where it has not answered in 10 s: then it is ended) into one `Float32Array` a take, the voice's MP3 fetched with
  them and kept as a `blob:` address while the copy plays; each figure (`bodies.person`) made in the tick as its take is
  read, never in a session frame. Dimmed within 0.6 m and hidden within 0.35 m of the viewer's head (the nearest of the
  figure's head and hands; each edge with 5 cm of give, the dimming eased over 0.2 s); paused with the story; planted
  again with a third of a second's warm-up (10 samples) after a seek or a gap, one figure a frame (the others that frame
  planted at their moment without it); hidden and silent in explore mode, behind
  the Stories cards (`peek('XR.stories')`), away from a station, and on phones and in camera mode, which hear the voice
  only (a page reads only the takes with a voice, and only while it can hear them: the shell's sound there, Sound and
  Narration on). At a circle everyone sees it at the circle's spot (the story's frame is the circle's).
- **The voice**: an `<audio>` element per take (its MP3 read ahead, above) through `HOST.audio.fx()`'s context
  (element, gain, an HRTF panner at the figure's head, hidden or not once drawn, or 1 m ahead on a page; no audio context
  of its own; the gain eased over about 50 ms as it starts and pauses), kept within
  80 ms of the take's clock as the studio keeps a voice on its path (checked every 500 ms once it has played 150 ms; set
  again ahead by how late its last setting came), following Sound (`HOST.audio.muted`) and Narration (`HOST.xr.voice()`).
  While a voice plays in a headset the Web Audio listener is kept at the viewer's head (every 40 ms at most, from the
  session frame's head, instant settings only, the same values the sound zone, Talk and `sfx.js` write), and set back at
  the origin once the session is over. A take recorded with the narration off quiets the narration while its voice is
  heard here, and only then (`HOST.takes.hush()`, read by the narration's sync in `HOST.audio`; a muted, missing or paused
  voice leaves the narration on). Narration is off by default in a headset, so takes recorded there mostly have
  `narr: false`.
- **The menu's list** (`shared.js` `takeRows` on the Story tab, under the mirrored panels; `takesSig` in its signature):
  the copy's takes four a page, fewer where the story's panels leave the fixed menu less room (`rows(dev, per)`; the last
  rows are never cut off) (*Newer*, *Older*), each *Take n: on/off* for this device with its length, *voice*, who
  recorded it and *An older version of the story* when its `from` is not `HOST.fp[key]`; *Delete* in developer mode (a
  second press within 4 s confirms). `menuOpen` tells `takes.js` (`menu(on)`), which stops a recording and, while a take
  waits for *Keep* or *Drop*, turns the menu to the Story tab (not when the menu opened by itself for the room: a question,
  a guide, the news keep their tab). The rows are the headset menu's only, with no HTML twin on a page: recording needs a
  headset, and a laptop or phone only hears the voices (the rule of two panes is the stories' panes').
- **For tests and the bench**: `state()` (`rec`, `list`, `act`, `show`, `hear`, `hush`, `frame`, `figs`, `vox` with
  `off`, the take's clock less the element's time read together, `set`, `relay`, `menu`, `mirror`, `inj`, `pose`,
  `listener`), `record({ voice })`, `stop(why)`, `keep()`, `drop()`, `del(n)`, `menu(on)`, `rows(dev, per)`, `reload()`,
  `poseAt(n, t)`, `visor(n)` (a figure's drawn visor), `live()`, `signs()`, and `inject(doc, at, { count, gap })`: a take
  given whole (`tools/takes/make.mjs`'s shapes) played as a copy's take on this device only from story time `at`, `count`
  copies `gap` m apart (1 to 8; 0.8 m), never written anywhere (`inject(null)` takes them away). `tools/takes/make.mjs` writes
  `bench/takes/walk.json` (`--check`), the take the bench's probe plays (`bench/probes/takes.js`, `tools/bench/SPEC.md`
  10), and with `--copy <scenes folder> [--key] [--name] [--voice]` a copy with a poses-only take and one with a beep
  each second as its voice. The smoke block `takes` (`docs/agents/testing.md`).
- Untested on a real headset: all of it (the microphone's permission inside a session and its 5 s wait, the voice's sync
  and where it sounds from (the listener), the worker's parse, the figure's and the mirror's look and placement, circles, stopping at the story's end or the session's
  end, the menu's rows). The voice is unheard.

## Links out of the app (`HOST.link`, v297)

Every opening of another page goes through the shell's gate, `HOST.link(address)` in `index.html` (beside `HOST.go`); a
story or the studio never calls `window.open` itself (`tools/packages/check.mjs` refuses `window.open(` and
`window['open'](`, with `self`, `globalThis`, `top` and `parent`, in a package: a lint, not a guarantee, since an alias of
`window`, a bare `open(` or a link clicked by script pass it). The first user is the studio's link card
(`docs/agents/studio.md`, "Link cards").

- **The address rule** (`HOST.link.why(address)`: `''` or why not; the same lines between `link-rule:start` and
  `link-rule:end` in `tools/packages/check.mjs`, which the smoke block `studio links` compares and tries on one list):
  https only; at most 2,000 characters; no space, control character, direction mark or unseen format character (U+202E
  and the like, C1 controls, zero-width ones); no name or password (`user:pass@`, `user@`); no query or fragment
  parameter (split at `&` and `;`, its name decoded and split at camel case and punctuation) named like a token, key,
  password, secret or signature (`token`, `tokens`, `access_token`, `apiKey`, `api-key`, `key`, `key2`, `sig`, `auth`,
  `authorization`, `bearer`, `pass2`, `pwd`, `jwt`, `otp`, `client_secret`, `secrets`, `credentials` ...), none starting
  `x-amz-`. It filters no host: `localhost`, an IP address and an international name pass (the card shows the host as
  the browser reads it, `xn--...` for an international one), and a secret in the path (`/s/<token>`) cannot be told
  apart from a page's name, so it passes too. `node tools/packages/check.mjs --link <address>` prints the verdict;
  check.mjs also tries every `HOST.link('...')` literal in a package with it.
- **What it does** (returns `{ ok, why, say, ended }`): a refused address opens nothing and says so (`why: 'address'`;
  the room's notice in a session, the page's message line outside); in bench mode (`HOST.benchSoon`, `HOST.bench.on()`
  or `hold()`) and the performance run nothing opens (`why: 'bench'`). Else `window.open(address, '_blank')` inside the
  press (the browser's activation), its `opener` cleared in a `try`; a browser that refuses (`why: 'refused'`) leaves
  everything as it was.
- **In a headset session:** once the page opened, the story pauses outside a shared room (in a room the room's clock
  goes on), the place is kept (`HOST.live.keep('link', { playing, room })`: `livePlace` in sessionStorage with `why:
  'link'`, 30 minutes instead of a reload's two, in case the browser reloads the tab meanwhile) and the shell ends the
  session itself (`HOST.xr.endOwn(session)`: its own end, so AR or VR is not stepped down for the next time). When the
  session has gone the page shows *Enter AR to continue* (or VR) at once (`HOST.live.restored`), back on the same story
  or studio scene, a story playing again if it played (outside a room); the next session (`HOST.xr.request`) lets the
  keep go (`HOST.live.unkeep('link')`), and so does another story opened outside a room (`HOST.start`: the keep holds
  its story's key; after a reload `HOST.live.restored` keeps it again). Another studio scene opened on the page keeps it:
  Enter AR to continue then enters on the scene now open, and a reload within the 30 minutes brings the kept scene back.
  `#linkend=keep` (a tester's address word, read into sessionStorage `linkEnd` as the page loads and removed by a load
  without it) leaves the session running and the story playing; `#linkend=end` as before. The desktop preview camera's
  pretend session (`HOST.collab.previewOn()`) is no headset session for the gate: the page opens, nothing ends.
- Nothing of a link goes into `state()`, a room key, an effect or a log line. Untested on a headset: the Quest Browser
  opening the page from a controller's press and what it shows meanwhile, the session's end and Enter AR to continue.
- The one opening that does not go through `HOST.link` (8 December 2026): developer mode's link to the architecture page
  (`#devArch` and its copy in More, "Developer mode (`HOST.dev`)" above), a plain same-origin `<a target="_blank">` to
  `architecture.html` beside the app, since the address rule's https only would refuse it on a local http test server. It
  keeps the gate's hold: `HOST.link.hold(ev)` (its click handler, and its `auxclick` handler for a middle click) stops it on
  the bench and in the performance run with the same words, and `HOST.link.held()` says whether the gate holds now; the
  browser's context menu alone can still open it there.

## A page of the headset's menu (`HOST.menuPage`, v339, V2: the network viewer used outside editing)

A story or a shared part may add a page to the headset's menu (`shared.js`, 8 December 2026, row V2 of
`docs/plan-2026-12-08.md`, the studio's network viewer used with editing off): `HOST.menuPage({ id, label, draw, sig, press })` returns the function that takes it away. On
the full menu it is a tab after the four; in a room's limited menu a row opens it (Back at its foot), so a visitor has it
too. It draws with the menu's own kit and buttons, is drawn again only when its `sig()` changes, and is this device's only
(never in the room, a `state()`, Undo or a log line's values). The first page is the network viewer's card of your own,
*Card* (`NETV`, `tools/engine/e2_scene.js`). The contract and the tests: `docs/agents/shared-rooms.md`, "The menu: pages a
story adds".

## The story's languages in the headset's menu (`langs`, plan row PL)

The owner, 16 December 2026, chose *No pass-only shell code*: the shell knows no story by name. A story that speaks
more than one language says so in the object it returns, `langs()`: `{ list, on, set }` (`list` the languages, each a
code or `[code, name]`; `on` the code on show; `set(code)` the story's own switch) or null until it can switch (before
its load is done). Not in `story.json`: the switch is the story's code anyway, the story already holds its list, and a
published package needs no new index field. A story built on the engine has it with no line of its own: the engine's
return (`storyReturn`, `tools/engine/e7_app.js`) gives the languages of its `src/text.json` (T1, the group `@lang`) when
it has more than one; the pass story's own return gives `[['en', 'English'], ['de', 'Deutsch']]`.

The limited menu (`limitedPage`, `shared.js`; `langButtons` in `tools/shell/shared/08-headset-menu.js`) then has a row
after *Subtitles*: a button a language (`lim:lang:<code>`, two a row up to four languages, three a row above that, at
most nine shown with the one on show always among them, so the rows below stay on the panel), each named in itself (the story's name, else
`Intl.DisplayNames` in that language, else the code), the one on show lit; a press calls `set`. Fewer than two
languages, no hook, or no story on show (`showing()`): no row. The language stays this device's (the story keeps its
choice, `passLang` or `<key>Lang`), never in `state()`, `collab.state()` or the room; the menu's signature holds each
button's code and whether it is lit. Smoke: the `headset settings` block's step *the headset menu's language buttons*
(pass's two named and pressed, the state unchanged; none for airports or the flock); `tools/packages/check.mjs --load`
checks the hook of every story it loads (the same languages as `LANGS`, its `set` both ways; null in one language), and
`tools/packages/test-new.mjs` runs that on its two-language story.

The page's top bar and the browser's tab follow the language too (25 December 2026): `HOST.chrome` asks the story on show
for `words()`, `{ page, brand, sub }` in that language or null for `story.json`'s own. It is asked as the story starts
(`HOST.run`, a second time once the story is made) and again as the story's own `setLang` calls `HOST.chrome(HOST.picking)`.
The cards of the Stories screen stay in `story.json`'s language.

## Hot reload and live updates (`HOST.live`, `HOST.swap`, `tools/release.mjs`, the relay's `--watch`)

The app follows its files while it runs (it is also the ground for a story design room, where a draft story reloads in the
headset as it changes). One path in the shell, `HOST.live` in `index.html`. Story packages (`packages/<key>/`) follow
the same path through their index, read again at every check: `docs/agents/packages.md`.

- **Starting the story on show again** (v246, `HOST.rerun(meta, hash)`: a link card's page, the headset bench's scene):
  when a newer file of it is known (`HOST.live.due(key)`: a swap waiting for a quiet moment, one marked to be fetched
  fresh, or `version.json`'s fingerprint not the one loaded, unless it needs a newer shell) it is fetched fresh first
  (`HOST.live.taken` ends the wait), then run with the new address. Until v246 `HOST.run` ran the factory it had: the
  bench's headset ran v244's studio on a v245 page (`tools/bench/SPEC.md`, the studio's build).
- **Swapping a story in place** (`HOST.swap(key)`): the story's file fetched
  fresh (past every cache), and only when its fingerprint differs from the one
  running, `HOST.place()` taken (mode, `APP.t` and playing, the explore state by
  the story's own `collab.state()`, its `view()`, whether its headset Stories
  screen is open, the page's Stories screen, the station followed), the old
  story torn down and the new factory run as for any story change (`HOST.run`:
  listeners removed, the renderer and a headset session kept, the headset's
  placement by `xrPose()` and `xrAdopt`), and the place put back by
  `HOST.putPlace` right after the story's start gives the renderer its frame
  loop (`HOST.built`, a microtask: before any other task, such as the shared
  room's pump, sees the new story). The slideshow is the shell's and stays; a
  paused clock right at a chapter's stop waits there again. At a station in a
  shared room nothing is put back: the room's clock, state and view apply as the
  story attaches, as for any story there, and nothing is written to the room
  (the shell publishes a person's play, pause, jumps and mode changes only). A
  file that registers no story (a syntax error mid-edit) is refused and the old
  story runs on, the error in the page's bar. A file that registers but whose factory throws (v396) cannot keep the old
  story (it is torn down before the factory runs): no story is on show and the Stories screen opens with the reason
  (`startFailed`, "Starting a story" above); `HOST.swap` resolves false.
- **No swap in a headset session unless quiet**: in a session explore mode and a paused story are not quiet moments (a
  swap is a hitch); a swap waits for the Stories screen, being away from every station, the shell's menu open, or the session's end. A loaded story whose newer
  file needs a newer shell keeps its factory (`HOST.live.pinned(key)`), and `HOST.run` drops the factories of stories no
  longer in the list or room (`this.factories` and `loaded` pruned), so old factories no longer pile up in a long session.
- **While developing**: `node relay/server.mjs --static . --watch [--build]`
  (or with `--lan`). `/api/ping` says `watch: true`; `/api/watch` is a stream of
  Server-Sent Events (`hello` with every fingerprint, then `story`, `list`,
  `shell`, `build`; protocol in `relay/README.md`). A story file changed swaps
  in place at once on every page showing it (also mid-chapter) and is fetched
  fresh next time on the others; the list is read again (cards appear or change,
  no reload); a shell file (`index.html`, `sfx.js`, `occlusion.js`, `shared.js`, `sw.js`, `three.min.js`,
  `peerjs.min.js`, `output.js`) reloads the page with its place kept. `--build` also runs a
  built story's build (`packages/<key>/src/build.mjs`, `tools/<key>/build.mjs` for the studio; a page no longer in `stories/list.js`, as the design room since v217, is not built)
  when its sources change (its own folder, the folders its build names, `tools/engine/`, another story's
  `packages/<owner>/src/` whose shared set it reads, and the story files it cuts from; not
  `shots/`, `gen/`, `data/`), one build at a time, a moment after the last
  change; a failed build shows in the page's bar. A page served by a watching
  relay does not ask for `version.json`.
- **On the live site** (GitHub Pages from `main`; the test place, branch `dev`, on the owner's Coolify at
  `stories.lab.lbi-netmed.com`, served by its relay): `version.json`,
  written by `node tools/release.mjs` (a release step), is asked for 3 s after
  the start, about once a minute, when the page comes back into view and when a
  new service worker takes over (always the server's: `?t=` and `no-store`, and
  the worker passes it through). It holds `version` (sw.js), `format` (shared.js),
  `shell: { n, id }` (the shell's fingerprint, and the release in which it last
  changed), `list` (the list's fingerprint, over `JSON.stringify(HOST.list)`) and
  per story `{ fp, needs }` (its file's fingerprint and the oldest shell it
  needs: its list entry's `needs`, else the shell of the release that last
  changed it). The page compares with its own stamp (`HOST.shell`, written into
  `index.html` by the same script) and the stories it loaded (`HOST.fp`). Taken
  without asking: a new story's card (`take`; on the page and, through
  `HOST.listRev`, in every story's headset Stories screen), a changed story not
  on show (fetched fresh next time it starts: `HOST.live.stale`), the story on
  show (swapped at a quiet moment: paused, explore mode, a Stories screen, or
  within a second after a chapter's end, `CH[i].b` on the recording's clock;
  never in the middle of a playing chapter). Asked first, with Reload now (the
  place kept) or Later: another shell, another `FORMAT`, a story that needs a
  newer shell (one never loaded here is not started until then; one loaded runs
  on in its old version), a station whose story this device does not know. On
  the page it is a bar (`#livebar`); in a headset a panel the shell draws in
  front of you over everything, pointed at through `HOST.collab.ray` and
  `press` (which every story calls before its own scene: the shell wraps them).
  A question waiting is taken by itself on the page's Stories screen outside a
  headset unless Later was pressed (Later holds until it is asked again) (`HOST.reloadIfUpdated`, which the service worker's takeover used to
  trigger directly), at most once in ten minutes (a host that serves an old
  page from a cache must not cause a loop). Without `version.json` a worker
  that took over still means a new shell, as before.
- **A reload keeps the place**: `HOST.place()` in `sessionStorage`
  (`livePlace`, for two minutes), put back as the boot starts its story, the
  station followed again. A headset session cannot survive a reload, so the page
  then shows one button, *Enter VR to continue* (or AR), which enters as Enter VR
  does and plays on as before.
  Not for the desktop preview camera's pretend session (`HOST.collab.previewOn()`): it starts again by itself
  (`pcResume`, "The desktop preview camera" in `docs/agents/shared-rooms.md`). The headset's update panel (`xrTick`) is
  never drawn on a camera's picture (camera mode's or the preview camera's: nobody there can press it); such a device
  takes a release at its next reload.
- **In a shared room** ("Updating a room" under "Shared rooms"): the bar and the headset's panel have a third
  button, *Reload every device* (Update the room's two presses: *Reload every device? Press again*), while this device is
  in a room that is not on this device alone. A new `FORMAT` asked about on a page outside a headset in a room is taken
  by itself after a 20 s countdown on the bar (*Reloading by itself in n s.*; *Not now* holds it off for 5 minutes, then
  it asks again), at most once in ten minutes (`liveReloadAt`, as `waiting()`): a page left on Later held the room on the
  old version for everyone (`cdOn`, `cdStep` in `HOST.live`; `HOST.live.times({ countdown, hold })` and `localStorage`
  `liveCountdown` = `off` for tests). A room that moved on to a newer version than this device's (`shared.js`, refused
  with 4006) asks as the question `room` (*Room XYZ has moved to a newer version of the app: reload to go back in.*, the
  highest of the kinds), or outside a headset reloads at once, at most once in ten minutes (`HOST.live.roomNewer`).
- **A shared room with an older device**: a station whose story this device's
  list does not have shows on its card and in the page's dialog as *A newer
  story*, "Update needed" (`shared.js`'s `meta` takes `HOST.unknown`), cannot be
  run here (`HOST.start` asks instead), and the question offers the update;
  Arrange all on such a device leaves that station where it is. So a new story
  no longer needs a new `FORMAT`, nor does a new page in `STORY_EXTRA` (the studio came without one). `HOST.live` knows a key by `HOST.meta` (`known`: a story, or a page in `STORY_EXTRA`, the studio; the design room until v217), never the stories alone (else a station of the design room asks every page and headset to update, and a page on its Stories screen reloads itself).
- **A station's story state from a newer copy** (plan row SF, FORMAT networks-79; `shared-rooms.md`, "A story's state
  version"): `shared.js` calls `HOST.live.older(key)` (at most once a minute per story): the packages' index is read again
  and a swap of that story now pending is made urgent (swapped at once, no quiet moment waited for); else, while the
  station is still newer, the question `story` (*The <title> story is newer in this room than on this device, and this
  site does not have the newer copy yet ...*, ranked with `missing`, never taken by itself on the Stories screen; Later
  alone, no Reload, since nothing newer is there to load: the next look a minute on swaps it in). `HOST.live.settle('story',
  key[, left])` takes it away once the versions match, or the station is left (a Later then holds).
- Untested on a headset: a swap in place in a session (the story's `xrAdopt` as
  for a story change), the question's panel and its buttons, *Enter VR to
  continue*, `EventSource` in Quest Browser.
- The Update question on the Stories screen's own home (v268): `xrTick` hangs the question's mesh in `HOST.stage()` (the
  home's scene when no story is on show) and draws it with the head taken from `HOST.home.parts().cam` (r128's
  `getCamera(t)` copies `t.matrixWorld` from the camera it is given, so the home's camera carries the eye pose); with the
  question cleared it hides. The ray wrapper in `HOST.live` calls the inner ray first and returns its own hit only when the
  question is hit, so the home's card under it loses the hover at once. Smoke block *home* checks it.

## Inside a story (all sixteen follow the same pattern)

("All sixteen" and "in all sixteen" below were true when written, 2 to 5 December 2026; today 32 packages are built stories on the shared engine, `story.json` `"engine": 1`, and every one has these hooks; `tools/engine/` writes them once.)

- Data at the top (airports and proteins: precomputed constants, each `src/sets/model.js`; spatial: the
  editable `PLACES`, `PROTEINS`, `LINKS`, `TOGETHER`, `MOVES` lists, laid out
  at load time by `LAYOUT`).
- The start runs in steps (`LOAD`, the same lines in every built engine's `e7_app.js`; every story since December 2026): `init` (from `setTimeout(init, 40)` as before) lists the steps
  `[label, fn, scene]` and runs them one by one (`loadStep`), calling `HOST.progress` after each; short steps run on
  in one task, and after 40 ms, or a step left half done (a step that returns true runs again), the next runs from a
  timer (not an animation frame: the window's frames stop in a headset). Built stories: `buildScene` (the renderer, scene, lights and stars only), then per set `buildSet(k)`
  and `warm(group)`, then `sceneJoin()` (what joins the sets: the microanatomy story's colours, network and dots, the
  tissue topology story's liver, the design room's plates and first view; empty elsewhere) and `warm(GL.scene)`, then
  the story (`resize`, `buildDefaults`, `buildStory`, labels, timeline), explore mode (`buildExplore`, `bindCanvas`)
  and the panels (`audioInit`, `xrSetup`, `LOAD.done`, then `initEnd`: the old start's rest, listeners, a link's
  place, the frame loop). (The hand-written stories, until December 2026: `buildScene`, `warm(GL.scene)`, story, explore, panels.) `warm`
  compiles each material once (`LOAD.seen`) with the scene's lights, as when drawn (`renderer.compile` on a stand-in
  scene holding the lights and one object without its children), until a slice has taken 50 ms; its floor is one
  shader program (in SwiftShader up to about 0.5 s on a quiet machine, more on a loaded one; three.js r128 cannot use
  `KHR_parallel_shader_compile`). A failure in a step marked `scene` shows that WebGL is missing, as before;
  `dispose` sets `LOAD.gone` and clears `LOAD.t` (also the timer that hides the loading screen 120 ms after the first
  frame, so a story picked meanwhile keeps it). `LOAD.ms` keeps each step's time (`HOST.cur.peek('LOAD.ms')`).
  Nothing else changed: the sets, the first frame, seeking, the clock and the shared-room hooks are as they were.
- Frame costs (v224, audit row F): the built stories' `pickMemo`, `compileLate` and `pageIdle` (docs/agents/stories.md,
  "Shared engine parts") were pasted by hand into the hand-written stories until December 2026 (now every story takes the engine's), and the `frame` returns early on a page at
  rest (after `audioSync()`, as the built ones); pass and the tutorial have no `pageIdle` (pass's fish are a live simulation, the tutorial's guide lives on the clock).
- `CH` lists chapters with story-time ranges; `buildStory()` writes the panel
  HTML (elements with `data-at` fade in at that second of the chapter) and the
  animation tracks via `ramp()`/`key()` over the names in `DEF`; `storyCam()`
  interpolates camera waypoints. Beside the keys, the story's sound cues
  (`sfxCue`, `sfxHold`; the block after the slideshow block plays them, and
  `sfxLive` in a live simulation's explore part: see "Sounds inside the stories (phase 2)").
- `NARRATION_SYNC` maps recording time to story time; the narration (if
  present) drives the clock (`audioInit`, `audioSync`, `audioFollow`, thin
  wrappers around `HOST.audio`). `APP.t`, the timeline, `#<key>&t=` and the
  shared rooms' clock run on the recording's time; chapters, `data-at`, labels,
  camera and animation on story time (`storyT`, back with `narrT`; the sweep
  tools take story times). Until a story has a recording the table sets its
  pace: `node tools/pace.mjs <url> [--write] [keys]` writes it from the panel's
  words (each stretch between two cues, a `data-at` element or a chapter's
  start or end, lasts the longer of 1.1 times its story time and the words,
  numbers not counted, that appear at its start read at a rate chosen per story
  so that the whole story reads at the airports' 2.1 words a second; where that
  slows a stretch a lot, a line's 0.6 s fade-in keeps the light pace and the
  rest of the stretch waits, so the text is there at once). Run it again after a story's text changes, then update the lengths
  (`len` in `stories/list.js`, `docs/narration-timings.txt`) and
  `docs/narration.md` (every story has a recording, so this is for a new story until it is narrated); the flock's first swoop (flight time, `roost` in its
  set) is timed to its last chapter in its recording. A recorded narration replaces
  the table with its own times (the airports' is): `pace.mjs` leaves a story
  with an MP3 in `audio/` alone. A synthetic narration (`tools/voice/`, every story's but the airports') is laid out from its audio instead:
  each stretch lasts the longer of 1.1 times its story time and its line plus a pause, and a chapter's words end
  before its slideshow stop; after such a story's text changes, run `node tools/voice/narrate.mjs <key>` again (only
  changed lines are spoken again), not `pace.mjs`. A story in two languages (`LANGS` and `setLang(l, false)`, the pass story) is read in
  each, and each stretch takes the reading time of its longer text (by words); `tools/narration.mjs` writes both into
  `docs/narration.md`. Narrated (`tools/voice/narrate.mjs`), it is spoken in each (English by Kokoro, German by Piper)
  and laid out on one timeline: each stretch lasts the longest of 1.1 times its story time and each language's line
  plus its pause (a line one language reads as one and the other as two spans both stretches), `NARRATION_ENDS` is the
  later of the two, and each language has its own recording on that timeline (`packages/<key>/audio/narration.mp3` for
  the first, `packages/<key>/audio/narration-<lang>.mp3` for the others, all of one length), so the clock, the slideshow's stops and
  a station's clock are the same in either. `slideStep` (slideshow, see above)
  runs in `frame()` after the clock moves and before the end check.
- Explore mode: the `X` state object, `exploreStep()`, tab renderers
  (`render*`), and the canvas/pointer handling in `bindCanvas()`.
- WebXR: the `XR` object, controllers (`xrController`, `xrPoint`), canvas-drawn
  panels (`makePanel`, `panelTick` with a signature function so textures only
  redraw on change, built at most every 60 ms, also when unchanged since v236,
  `vButton`, `textBlock`). The HTML panel cannot be shown in
  a headset, so every pane exists twice: HTML (`render*`) and canvas (`draw*`).
  Keep both in step when you change one. Story titles and kickers on the
  canvases (the Stories screen's cards, the story panel's header) go through
  `fitTitle`: their own size when they fit, else smaller down to about 0.8 of
  it, then (on the big cards, whose description moves down) two lines split
  where they are most even, else an ellipsis; the shell's station cards
  (`drawCard` in `shared.js`) shrink theirs the same way.
- The screen's framing (`resize()`, `applyCamera`): on a wide screen the camera
  aims past the side panel (`setViewOffset(w, h, -0.14 * w, ...)`, with each
  story's own shifts: FIT's target shift, the tour's `side`), on a narrow one
  above the bottom sheet (`0.21 * h`), and `GL.fit` stands the scene back to
  fit. In focus mode (the shell's `HOST.focus()`: the 3D alone on a phone
  or tablet) `resize()` reads `GL.bare = !!(HOST.focus && HOST.focus());`
  first (the same line in all sixteen, the design room and the studio; the shell sends a
  `resize` when it changes) and then frames the scene for the whole page: no
  sideways offset, its middle at 0.45 of the height
  (`setViewOffset(w, h, 0, 0.05 * h, w, h)`), and `GL.fit` for the page between
  a 48 px top bar and 126 px of bar and subtitles (a scene reaching about 0.95
  of the half height at fit 1, and 1 to the sides; the robots' room 1.05 and
  1.2, the cell map's cell 1.3 wide). Every shift clear of the side panel goes
  back as on a phone (`GL.wide && !GL.bare`: `u` in `applyCamera`, the tour's
  `storyCam` and `sideStep` for its explore views), NARROW still stands wide
  views back on an upright screen, and what framed the strip above the bottom
  sheet is off (LOW, the flock's and the school's lift, the robots' low
  framing). Focus off, every framing is as before.

## From CLAUDE.md

These notes were in `CLAUDE.md` (Notes for Claude Code); they are kept here word for word, beside the area they belong to.

- While developing, `node relay/server.mjs --lan --watch --build` (or
  `--static . --watch`) swaps a saved story in place on every page and headset.
- Sound belongs to the shell (`HOST.audio` in `index.html`); stories never create or close an `AudioContext`. The one
  exception: the studio's Upload pane decodes a short sound it is given in an `OfflineAudioContext` (no output, it plays
  nothing) to make it a mono WAV; keep it the only one. The studio's sounds placed in a scene (emitters) play through
  `HOST.audio.fx()` and follow only the Sound button (this device's mute), not the two switches below (they are the
  scene's own sounds, not effects). Keep both engines, the hum and the watchdog (see the sound notes above): each guards
  against a way the narration went silent on the Quest. After touching sound, run `node tools/audio.mjs` as well as the
  smoke test, and report audible output on a headset as untested (Sound check is the on-device tool). Sound effects are
  the shell's too (`HOST.sfx`, `sfx.js`): they play only through `HOST.audio`'s context (`HOST.audio.fx()`), on by
  default (the owner approved them; the Sound button silences them with the narration).
  - The Sound button itself, this device's mute (`HOST.audio.mute()`), starts muted on every page until it is pressed
    (`narrationMuted3`; the owner: "Default to sound off in all modes", then, 8 November 2026, "On mobile and desktop
    default to no sounds and no narration until manually enabled, in ar and vr default to sounds but no narration"); a
    headset session (VR or AR, `HOST.inXR()`) has its own mute, off by default (`xrMuted`), and its own narration, off
    by default and remembered once turned on (`xrNarration2`), as the page's is since v404 (`narrationOn2`); the story panel's Sound button is the narration's switch
    in a session. Its tests seed the sound on where they need it. Two switches, each for every story at once: Sound
    effects (`HOST.xr.sfx()`, through `HOST.sfx.on()` and `set()`) and Narration (`HOST.xr.voice()`, the narration that
    applies now: off, the narration is silent and the story runs on its clock; effects and subtitles go on); Sound
    effects in a room the room's (key `look`; one the room never wrote stays the device's own), else the device's own
    (`sfxOn`); the narration in a room this device's own for the room until the lobby (`xrNarrRoom`, never written to the room; a
    page's too since v404) else the room's, which Narration for everyone sets, else the device's own
    (`look`'s `vg` moves on); the effects' volume is always the device's own.
  - Only the flock and the pass story have a background, and `vacuum` is the only continuous sound (the owner, 30
    October 2026: the other backgrounds and the machines' hum went; never bring them back unasked). Stories ask for them
    through the same lines in all sixteen, the design room and the studio (the sound effects block after the slideshow
    block, `sfxCue`/`sfxHold` beside the keys, `sfxAct` for explore actions, `sfxLive` in the live simulations; the
    flock and the airports are the references): keep them identical, and never put a sound in `collab.state()`. After
    changing a sound, render it (`node tools/sfx-render.mjs`) and check its levels; after changing a story's cues, run
    `node tools/sfx-cues.mjs <url> <key>` and render its track (`node tools/sfx-render.mjs <url> <out> --story <key>`);
    nobody here can hear them, so report how they sound as unheard.
- Synthetic narrations come from `tools/voice/` (Kokoro-82M; every story's but
  the airports', voice `af_heart`, the owner's choice; the pass story's German
  with Piper's Thorsten voice; models and Python outside the repository, see
  its README). After a narrated story's text changes, run
  `node tools/voice/narrate.mjs <key>` (it re-times the story from the audio;
  not `tools/pace.mjs`), then `node tools/voice/check.mjs <key>`; check new
  words with `--phonemes` and `say.json`, and report how it sounds as untested.
- Headset placement can be anchored in the room (`HOST.anchor`, see
  "Placement in the headset" above): story code must never move
  `GL.rig` past it, so check `HOST.anchor.held()` before re-placing and
  `HOST.anchor.locked(kind)` before letting the grip move anything. Real anchors
  only exist on a headset: report their behaviour as untested.
- The headset's four settings (the scenes' small labels on top, in 3D or
  hidden, on top by default; the cards, meaning the story panels, the station
  cards and people's name tags, in 3D, on top or hidden, in 3D by default; the
  two independent of each other; free moving; subtitles, off by default) are the
  shell's (`HOST.xr.labels()`, `HOST.xr.cards()`, `HOST.xr.free()`,
  `HOST.xr.subs()`, in a room the room's key `look`, which also holds the two
  sound switches, `sfx` and `voice`), the same
  for every story: never put them in a story's `state()`. Stories read labels,
  cards and free moving every frame through the shared lines (`xrSettings`:
  `XR.lm`, `XR.cm`; `placeLabelXR` follows the labels only, `panelDepth` and the
  story panels' visibility the cards only; `xrFace`), the same in all sixteen and
  the design room; the shell draws the subtitles from each
  story's caption hook (`caption: xrCaption`, the same lines in all sixteen).
  Moving with the sticks in VR (`HOST.xr.walk()`, v125; in a shared room only for a headset elsewhere, v128) is the shell's too and
  each headset's own: the shell moves three.js's reference space, so stories
  never move `GL.rig` for it; their own stick use waits on `xrWalking()` (the same
  line in all sixteen, the design room and the studio); the studio switches its
  own sticks with it and moves you itself while it is on (`sticks` in its
  returned object; "The studio's two stick modes" above). No story reads A or X
  (`buttons[4]`): play and pause are on the panels and the menu's Story tab.
  How the signs read, how the free grip feels, how moving with the sticks feels
  and how the subtitles read and follow the head can only be checked on a
  headset: report them as untested.
