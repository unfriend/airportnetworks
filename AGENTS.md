# AGENTS.md

Guidance for AI coding agents (and humans) working on this repository. This file holds the rules and the map;
the details are in `docs/agents/`, read on demand.

## What this is

An installable web app that teaches network science in narrated stories, each followed by an explore mode. It
works on desktop, phones and in VR/AR headsets (built for Meta Quest Browser, WebXR). The headsets it is made and
optimised for are the Quest 3 (and later perhaps the Quest 3S); the Quest 2 is not officially supported: it runs the
app and the bench uses two, but nobody expects it to be perfect all the time, and a story is never cut back for its
sake (the owner, 8 December 2026). No build step, no
framework, no package.json: plain HTML/JS plus `three.min.js` (three.js r128, vendored, MIT) and `peerjs.min.js`
(PeerJS 1.5.5, vendored, MIT, loaded only for a peer-to-peer room); the studio pastes three.js r128's own loaders
and exporter and meshoptimizer's simplifier (`tools/studio/vendor/`, MIT) into its built file. The app is
deployed by copying the folder to any HTTPS host; VR and installing need HTTPS.

Every story is a package, `packages/<key>/` (`story.json`, `main.js`, its files). What each story shows, its data
and its authors: `docs/agents/stories.md` and `docs/data-and-permissions.md`.

| Key | Title | `main.js` | Notes |
| --- | --- | --- | --- |
| `airports` | Network theory | built | on the template since v320: the shared globe parts (its look, camera, labels and legend; pass and the exposome take the same globe), `PANES`, `XDEF` and the shared keys; its timeline `src/timeline.json`; its routes stay `src/sets/model.js`, its graph maths on the shared `MATHS` and `NETG` since v323 (`src/sets/netk.js`; `graph.js` the copy proteins and pass paste); its narration's timing as data since v321 |
| `lbi` | LBI Network Medicine tour | built | its `sets/body.js`, `tissue.js`, `web.js` are read by other stories |
| `nmd` | Rare muscle diseases | built | the authors' data stays out of the repository; endo reads `motor.js`, `data.js` |
| `endo` | Disease endotypes | built | reads nmd |
| `pet` | Whole-body PET | built | reads lbi's body, micro's organs |
| `micro` | Tissue microanatomy | built | reads lbi's body and tissue; its `organs.js` is read by pet and topo |
| `ovary` | Ovarian aging | built | American spelling; reads lbi's body |
| `qubits` | Quantum network compression | built | American spelling; example networks only (`QMATH`) |
| `mutation` | Quantum phylogenetics | built | |
| `topo` | Tissue topology | built | looks numbers up in `TOPO_DATA` (`TDATA`); its `look.js` is read by soil and cdk5 |
| `pass` | Networks for everyone | built | English and German; takes airports' globe and spatial's cell (each its `src/sets/model.js`) unchanged |
| `soil` | Soil microbes | built | looks numbers up in `SOIL_DATA` (`SDATA`); reads topo's look, lbi's web |
| `cdk5` | Brain kinase | built | Experiments; `CDK5_DATA` (`CDATA`), the authors' layouts; written on a fork |
| `exposome` | Invisible threads | built | Experiments; reads airports and ppicell's `cell.js` |
| `proteins` | Network medicine | built | Experiments; its network and cell are `src/sets/model.js` |
| `spatial` | Spatial interactome | built | its cell `src/sets/model.js` is pasted by pass too (December 2026: rebuilt on the shared engine) |
| `ppicell` | Back into the cell | built | main cards |
| `flock` | Flock | built | Experiments; a live simulation |
| `robots` | Robot gang | built | Experiments; a live simulation |
| `tutorial` | Tutorial | built | an introduction (`intro: true`), last in the list |
| `crowds` | Protein crowds | built | Experiments; reads ppicell's `structs.js`, `balls.js`, `crowd.js` |
| `zoom` | One thread | built | Experiments; one zoom from the Earth to a gene; pastes lbi's `web.js`, `body.js`, `atp.js`, micro's `organs.js`, ppicell's cell and data |
| `dive` | All the way in | built | Experiments; one unbroken zoom from the Earth to the double helix, a scale always on screen; pastes lbi's `web.js`, micro's `organs.js`, zoom's `nucleus.js` |
| `drawlab` | Draw lab: hidden balls | built | Experiments since 10 December 2026 (was hidden; its card opens on the scene Hidden balls after an 8 s title, plan row HB; `#drawlab` and the bench as before): one scene per kind of drawing with count ladders; reads ppicell's `structs.js`, `balls.js`, `crowd.js` and its models; plans `bench/plans/drawlab.json`, `hidden.json` (`src/plan.mjs`) |
| `starter-net` | Starter: a network | built | Experiments; an example from the network starter (`tools/packages/template-net/`) |
| `starter-cell` | Starter: a cell | built | Experiments; an example from the cell starter (`tools/packages/template-cell/`) |
| `starter-protein` | Starter: proteins | built | Experiments; an example from the protein starter (`tools/packages/template-protein/`) |
| `starter-body` | Starter: the body | built | Experiments; an example from the body starter (`tools/packages/template-body/`) |
| `starter-zoom` | Starter: across scales | built | Experiments; an example from the zoom starter (`tools/packages/template-zoom/`) |
| `starter-data` | Starter: data and sources | built | Experiments; an example from the data starter (`tools/packages/template-data/`) |
| `cellstress`, `hello` | Cell stress test, the example package | built | Experiments |

Besides the stories there is one page that is not a story (`STORY_EXTRA` in `stories/list.js`, on no Stories
screen): the studio (`stories/studio.js`, `#studio`: the owner's own models, trigger cubes and sounds placed
life size in the room, served and saved by the relay). The design room (`tools/design/`, parked since v217) was
deleted on 7 December 2026 (the owner's word); git history keeps it.

## Layout

The files an agent needs before it knows where to look; every file and folder is in `docs/agents/layout.md`.

- `index.html` - the app shell: shared CSS and DOM and the `HOST` object; owns the single WebGL renderer and any
  XR session, loads and swaps stories.
- `packages/<key>/` - one story each. `main.js` is `HOST.register('<key>', function (HOST) { ... })` returning
  `{ inputs, caption, recenter, panels, xrPose, collab, peek, dispose }`. A built story's sources are
  `packages/<key>/src/` (engine layer, `sets/`, `build.mjs`, a `README.md`, most with a `SPEC.md`, the builder's brief);
  each `story.json`'s `order` (a whole number) is its place on the Stories screen; `packages/index.json` is written by
  `node tools/packages/scan.mjs`. Narrations are `packages/<key>/audio/narration.mp3`.
- `stories/list.js` - `STORY_EXTRA` (the studio); `stories/studio.js` and its two parts loaded on demand
  (`studio-convert.js`, `studio-edit.js`) are built from `tools/studio/`.
- `home.js` - the shell's own headset Stories screen (`HOST.home`, v268), built from `tools/home/` (`docs/agents/shell.md`).
- `engine.js` - the engine in the shell (`HOST.engine`, v276): every shared part and the kit, with which `HOST.load` puts a story whose `story.json` says `engine` together when it opens (every built story; lbi last, in slice S1), packed by `tools/engine/pack.mjs` (`docs/agents/shell.md`, "Stories put together when they open"); the globe's land is
  `globe-land.js` (v321, `HOST.globeLand`), fetched beside it only for a story whose build names it (the three globe stories).
- `shared.js` - the shared-room client (`HOST.collab`, `HOST.room`) and the headset menu.
- `sw.js` - the service worker (`VERSION`, `SHELL`); `version.json` and `whatsnew/` are written by
  `tools/release.mjs`, `whatsnew.json` by hand at every release.
- `sfx.js` - the shell's sound effects; `occlusion.js`, `ships.js`, `notes.js`, `perfrun.js`, `bench.js`, `takes.js` - the shell's modules, loaded on
  demand by `HOST.mods` (`index.html`) and run only when they match `MODS_FP`, which `tools/release.mjs` stamps:
  after editing one, run `node tools/release.mjs`; `bodies.js`, `ik.js`, `flight.js`, `output.js` - loaded on
  demand.
- `lowpoly.js` and `packages/<key>/minis.js` - miniatures, generated by `tools/lowpoly/build.mjs`.
- `relay/` - the shared rooms' server (`server.mjs`, Node, no packages), its tests and `README.md`.
- `tools/engine/` - the shared engine parts every built story pastes (`//#use`), `kit.js`, the groups (`groups.mjs`,
  `defaults/`) and the set harness (`shot.mjs`, `harness.html`: any story's set drawn by itself).
- `tools/studio/` - the studio's sources (engine parts, sets, `vendor/` never edited, the build, the converter,
  test scenes, the example scenes' generators); `examples/` - generated example scenes.
- `tools/packages/` - the package contract (`SPEC.md`), the author's guide (`AUTHORING.md`: from nothing to a published
  story) and the drawing rules (`DRAWING.md`: what a Quest 3 draws in 8.33 ms, every number with its source), `scan.mjs`,
  `check.mjs`, `publish.mjs`, `template/`.
- `tools/docs/` - `toc.mjs` (the detail files' tables of contents) and `kept.mjs` (proves a restructured doc lost
  no sentence).
- `tools/` - the tests (`smoke.mjs`, `smoke-all.mjs` block by block, `collab.mjs`, `audio.mjs`, `live.mjs`,
  `update.mjs`, `perf.mjs`; `lib/serve.mjs` is their free-port server), `release.mjs`, the voice, notes, trackers
  and output tools.
- `docs/` - `now.md` (where things stand, one line a step), `plan.md` (the open rows), `headset-runs.md` (the
  measurements), the dated pages frozen since 14 December 2026, `history.md` (why rules are as they are) and `docs/agents/`.
  `docs/narration.md` is a generated print-out for people: for one story's words Grep `#<key>` in it.
- `architecture.html` - the architecture page for people (how the shell, the stories and the studio fit together, every
  number counted from the builds), a public page beside the app (the relay's `APP_FILES`, not in `sw.js`), with its
  figures in `docs/architecture/`; written by `node tools/docs/arch.mjs` after each release (`--check`). The logbook stays
  internal: the page never names it (the owner, 8 December 2026).
- `fonts/` - the app's font, B612; no page loads anything from Google.

## Detail files (read the one you need, when you need it)

Never read these whole. Each file opens with a generated table of contents (line numbers and sizes): read it,
then one section's line range, or Grep for the topic. After editing one, run `node tools/docs/toc.mjs`
(`--check` says whether the tables are current). The older, longer text is `docs/history/` (Grep it).

| File | Covers | Read it before |
| --- | --- | --- |
| `docs/agents/layout.md` | every file and folder in full | adding, moving or looking for a file |
| `docs/agents/shell.md` | how the shell and stories fit together: loading, the Stories screen, placement and anchors, the headset settings, focus mode, phones, developer mode, sound and sound effects, occlusion, the notebook, the performance run, spaceships, live updates, inside a story (`LOAD`, `CH`, `NARRATION_SYNC`) | touching `index.html`, `sfx.js`, `occlusion.js`, `notes.js`, `perfrun.js`, `ships.js`, `sw.js`, sound, headset settings or a story's frame, load or panel code |
| `docs/agents/shared-rooms.md` | shared rooms: the room's keys and `FORMAT`, circles, relay, peer to peer and on-device rooms, alignment, camera mode, the output page, the headset menu and its tabs, people's bodies, talk, the relay, the hooks every story keeps, the PC's trackers | touching `shared.js`, `relay/`, a story's `collab` hooks or `state()`, `tools/trackers/` |
| `docs/agents/studio.md` | the studio: scenes, models and the converter, items and their features, editing, saving, examples, trackers | touching `tools/studio/`, `examples/` or the relay's scenes |
| `docs/agents/packages.md` | story packages: the folder, `story.json`, the index, the shell's loading, the service worker's cache, publishing | touching `packages/`, `tools/packages/`, or the shell's loading of a package |
| `docs/agents/stories.md` | how the built stories are made (kit, sets, build budget, `keepClear`, life size) and each one's sets, data, permissions, spelling | touching any story or its `src/` |
| `docs/agents/testing.md` | when each suite runs, what every smoke block and collab round protects (`--list` names the checks), the known red results, the test-writer's traps, the tools, useful URL hashes | running or changing a test, or judging what a change needs |
| `docs/history.md` | version history and the owner's words behind the rules; the `FORMAT` history | wondering why a rule is as it is |

New features document themselves in the matching detail file (and the tool's `SPEC.md` where there is one; the studio's is only an index, its features go into `studio.md`). This
file gets at most a line per feature, and only when an agent needs it before it knows where to look.

## The app in brief

- Enter VR or AR from the start page (`HOST.bare`) opens the shell's own Stories screen, `HOST.home` in `home.js` (v268), with no story loaded, in a shared room too since v294 (R2: its cards hidden away from every circle, shown at an All stories circle); the first story, playing, if `home.js` is missing or refused (`docs/agents/shell.md`, "The start screen and the address").
- `HOST.start(key)` loads `packages/<key>/main.js` (the studio: `stories/studio.js`), disposes the old story,
  removes every listener it added and runs the new factory; `HOST.swap(key)` does the same in place. A VR/AR
  session survives a change of story: the new story calls `xrAdopt()`.
- A story builds in steps (`LOAD`, `HOST.progress`), tells its chapters in `CH` on story time, follows its
  narration (`NARRATION_SYNC`, `HOST.audio.narration`), and then opens explore mode (`X`, `render*` and `draw*`
  twins).
- Two sets of cards (`HOST.menu`): the main Stories screen and the Experiments set (`story.json`
  `list: "experiments"`). `HOST.stories()` is both; `HOST.list` and Arrange all only the main set. No count of
  stories anywhere a user reads it.
- In a headset each story hangs its Stories screen, panel and scene on one frame, `GL.rig`, set from your head
  or from an anchor (`HOST.anchor`). The shell owns the menu, the subtitles, the settings, sound, occlusion and
  the spaceships.
- In a shared room (`#s=XYZ`) the relay, a peer-to-peer host or this device holds the room's keys: stations
  (`st.<id>`) and room-wide keys (`look`, `lock`, `menus`, `trk`, `name` ...). The shell publishes play, pause,
  jumps, mode changes and `collab.state()`; stories send only effects. In a room a headset's menu is the
  limited one unless the room says full or staff hold both sticks 2 s. Everyone into one story (v321, developer mode: the
  headset menu's Debug tab or a page's Shared dialog): every headset into one story at the room's All stories circle, held
  until released, the other circles hidden (room key `same`, FORMAT networks-69; `shared-rooms.md`; collab `--same`).
  Everyone's settings back to the defaults (v328, the same two places): every other headset's settings to the defaults and
  developer mode off, once (`reset`) or on joining (`fresh`, the link's `&fresh`; FORMAT networks-70; collab `--reset`).
  v329: join and leave sounds off (`hush`), a pick held until the presser has loaded (`hold`), FORMAT networks-71 (`--hush`, `--hold`).
  v330: Record every device (`rec`: every device in the room records a run log, 30 minutes at most), hand lines in every run log (`hands sent`, `people drawn`; `notes.mjs hands <id>`), FORMAT networks-72 (`--recall`). v331: a still ray tested by unit directions (`stillIn`, `hlDeg`: presences arrive rounded). v333: ask a headset from the laptop (developer mode, *Setting up a room*: *Ask to check*, *Re-align*, *Ask the unchecked*; one-off `q.ask`, answers on presence `lu`; collab `--staff`). v335: the studio's data network's look (`net.look()`, FORMAT networks-73). v337: the studio's linked prefab copies (a group's `pf`, FORMAT networks-74). v339: the studio's data network used with editing off (its record's `grab`, `view` and `card`, FORMAT networks-75; a headset menu page from `HOST.menuPage`). v363 (plan rows PR and AC, FORMAT networks-78, developer mode): presenter mode, while everyone is in one story only the presenter points and presses in the scene, the others keep their own menu (room key `pres`, handed on from the Shared dialog or the headset Debug tab; collab `--presenter`), and stories switched off at the circles, a tick list of the stories a room's All stories circles offer (room key `storiesoff`; collab `--arcoff`); `shared-rooms.md`.
- Shell changes of 8 and 9 December 2026 that no feature line above names: AR's ladder takes two strikes, leaving AR through the
  headset's own menu counts nothing, and a Quest's AR is never stepped down (v327, `shell.md`, "AR has its own ladder");
  gender-neutral names for people, three digits after a name once all forty are taken (v332, v334; `shared-rooms.md`, Grep
  `freeName`, in `shared.js`); automatic quality steps down only for a heavy scene, not for one hitch (v340,
  plan row AQ, `shell.md`, "Automatic quality"); *Move the scene to this circle* takes every kind of item (v343, row SM,
  `studio.md`); the bench's fixed view fixes the studio's floor too (v346, row V1c, `tools/bench/SPEC.md`); Sharp text no
  longer waits for the GPU process (v348, row M2b, bench switch `sharp.read`, `shell.md`).
- A change to one package's files alone needs no new `VERSION`: its fingerprint in `packages/index.json`
  reaches devices. A story's author publishes with `node tools/packages/publish.mjs <key> "<what changed>"`
  (`docs/working-on-a-story.md`).
- The performance run (`perfrun.js`, `HOST.perfRun`, v228): every story and the studio's examples played and
  measured by themselves in a headset or on a page, and a short hands-on test (developer mode, `#perfrun`,
  `#handson`); read with `node tools/notes/notes.mjs perfrun` (`docs/agents/shell.md`).
- The headset bench (`bench.js`, `HOST.bench`, v232): a headset left in bench mode runs jobs the cloud sends through the
  test relay's `--bench` (`node tools/bench/bench.mjs status|send|run|show|pic|whole`; `tools/bench/SPEC.md`, shell.md;
  v293: `run rooms` takes it into a bench room, only when asked, SPEC 32; v296: `run crowd`, 0 to 60 people played by the relay, SPEC 33;
  v298: after a release a short run by itself (`bench/plans/after.json`, about 8 minutes), the long plan only when the
  headset is idle, jobs a reload or relay restart dropped marked lost, SPEC 34; v335: several headsets by name over Wi-Fi, `node tools/bench/adb/adb.mjs fleet`, `--hs <name>`, SPEC 36; v342: `run together --hs a,b`, two to four bench headsets in one bench room, one acting, SPEC 37).
  The shorter loop (v250, SPEC 21 to 31): an overlay of a package's uncommitted files (`--bench-overlay`), A/B, budgets,
  replay of a note's snapshot, a phone and traces on the adb helper, the test list (`HOST.notes.checks`), screen recording.
- Links out of the app (v297): only `HOST.link(address)`, never `window.open` (`shell.md`, "Links out of the app").
- The headset overview (networks-v361, plan row HO): `headsets.html` (`.js`, `.css`), a page the test relay serves for a laptop or tablet: each bench headset as a card (bench mode and its end, battery, volume, depth, heat, release) and buttons that post fixed one-step jobs `from: 'overview'` (screenshot, open, a read-only preflight; renew, bench mode off, reload), held by the relay to one headset, one at a time, one every 10 s, never while a job runs; `fleet mark <name> owner` marks the owner's headset (`tools/bench/SPEC.md` 41).
- The event's laptop tools for the headset fleet (plan row EV, tools only, untested on a real headset): `node tools/bench/adb/adb.mjs fleet open <url> all --ar` (any page's AR button pressed, `--press '<text>'`; `--room XYZ [--defaults]`: every headset into one shared room of this app, which must exist first; this app comes up with bench mode off; held against the bench helpers, which must be restarted after an update; the bench page is `--bench-site`'s, the test site), `fleet setup` (new headsets on the cable, the venue Wi-Fi), `fleet password` (the relay's password typed hidden once on the laptop and given to each headset's page over adb, never an argument or address; `setup --relay-password` on the cable; the console's Relay password; SPEC 42.11), the passwords file (the venue Wi-Fi and the relay's password written once in `~/fleet-passwords.txt` outside any repository, only read by setup, password, the console, ready and preflight; SPEC 42.13), `fleet ready` (the morning check), `fleet console` (a live table on 127.0.0.1 with actions per headset, `tools/bench/adb/console.mjs`), `fleet mirror` (scrcpy) (`tools/bench/SPEC.md` 42; `docs/event-runbook.md`, "The headsets from the laptop"; `docs/event-fleet-check.md`).
- The developer logbook (7 December 2026): `logbook.html`, `logbook.js` and `logbook.css`, a page the relay serves that reads the relay's
  folder `logbook` (R2 on the test relay; its content never in the repository) behind the password; how to add a day and
  check the folder: `tools/logbook/README.md`, `tools/logbook/check.mjs`.
- Networks of up to 100,000 nodes (v300 to v302): the shared parts `NETK` (built on the graph part `NETG` since v323) and `NETD` and the `DRAW` budget (`tools/engine/e1_head.js`,
  `e2_scene.js`; `tools/nets/` makes packs and picture pages, `tools/nets/SPEC.md`), first used by the studio's Data network
  (kind `w`, `tools/studio/engine/e6zp_dnet.js`; `studio.md`; its test scene `datanet`, its bench plan `datanet`). A dataset (a
  wwiznet folder or ZIP with its pictures) gets in through the studio's Upload pane on a laptop or `node tools/nets/convert.mjs`
  (v306, `tools/studio/engine/netconv.js`, one conversion in both; `tools/nets/SPEC.md`, "The conversion (slice N3)").
  v314 (step 17): links with kinds and a dataset's hints in the pack (version 2), switches for kinds, hub kinds and layers,
  named layouts, a map's labels, sharp pictures and names where the eye looks (per device), ribbons (`tools/nets/SPEC.md`,
  `studio.md`; the meme set's tools `tools/nets/memes/`, its plan `bench/plans/memes.json`). v337 (plan row V1): the viewer
  itself is shared, `NETVS` (view state, clamps, hints, card fields, one list of controls as data, `e1_head.js`) and `NETV`
  (the live viewer with hooks: loading, map labels, pictures, the card, pick and press, `e2_scene.js`), groups `@netview-data`
  and `@netview`, floor 337; the studio is its first user (`e6zp_dnet.js` keeps the record, Undo and files), stories next
  (`docs/plan-2026-12-08.md`, V3; what is left: `docs/plan.md`, "Left for later"). v339 (row V2): the studio's data network used with editing off: anyone moves it and changes its view,
  a shared node card anyone moves, a card of your own per device (`HOST.menuPage`), NETV's card and gate API for stories, floor 339.
- Drawing parts (v307, step 10): `BALLD` (many balls in one draw), `MOLC` (molecule crowds at three distances), `LABELD`
  (label batches), `molCoarse` (`tools/engine/e2_scene.js`), `MATHS` and `SLICE` (build slices, `e1_head.js`), opt-in by
  `//#use`, their defaults the Quest's numbers in `DRAW` (`tools/packages/DRAWING.md`, "Shared drawing parts";
  `tools/engine/SPEC.md`, "The drawing parts"; `node tools/engine/test-draw.mjs`); drawlab used them first; since then `LABELD` is in the network viewer's group `@netview`
  (v337), `MATHS` in airports (v323), `BALLD` in the cell parts (`@cell`, v351) and `BALLD` with `MOLC` in the protein parts (`@prot`, v352).
- Shared blocks (v308, step 11): the chapter list (`chapterSections`, `chapterItems`, `cam` in `tools/engine/e3_story.js`) and the
  start and end of a story (`initStart`, `initKeys`, `initPlay`, `initGo`, `storyReturn` in `e7_app.js`), groups `@chapters` and
  `@init`; 23 stories take them (counted again at v352 from each `src/program.json`: all 26 built packages but proteins, spatial and drawlab; airports since step 18, its chapters now through `@story-std`'s `tlChapters`); a story that
  uses a part newer than its `needs` is refused by the build (`PART_FLOOR`, `tools/engine/story.mjs`; `tools/engine/SPEC.md`,
  "Blocks and helpers as parts").
- Panes and state described once (v309, step 13): `PANES` (a tab's rows, drawn on the page by `renderPane` and in the
  headset by `drawPane`) and `XDEF` (the shared fields, from which `collabState`, `collabApply` and `sigMainX` come); the
  build records the state's shape in `src/shape.json` and refuses a change without a new `COLLAB_V`; hello, soil, airports (since v320, FORMAT networks-68) and
  the template use them (`tools/engine/SPEC.md`, "Panes and state described once"; `tools/packages/AUTHORING.md` 5 and 6).
- The timeline as data (v312, step 16): a story's chapters and timed changes in `src/timeline.json` (pasted as `TIMELINE`, the parts `TL_KINDS` ... `tlApply` in `tools/engine/e3_story.js`), a copy's Timing edited in the studio's lane view on a page, and `node tools/engine/bake.mjs <key>` writing a copy's timing back; hello and, since v320, airports (`tools/engine/SPEC.md`; `tools/packages/AUTHORING.md` 4); both templates start on it (v321);
  airports keeps its narration's timing beside it too (v321, `tlNarration`, the studio's Voice lane; SPEC "The narration as data").
- A new story: `node tools/packages/new.mjs <key> [--globe]` (v333) writes a package from the template; the build checks each
  pane row's drawing parts and `needs` (printing the lowest), `check.mjs --load` paints the headset panel (`AUTHORING.md`, "Quick start"). v335: a story adds to the engine's defaults with
  `//#extend` instead of copying them, and the build adds the drawing parts a pane row needs (`tools/engine/SPEC.md`).
- The standard story (v338, plan row F3): a story's `e3_story.js` and `e4_explore.js` take `@story-std`, `@story-end` and
  `@explore-std` (how a story starts, plays and opens explore mode, with guarded hooks) and keep only its content; a story
  lists its sets once in `build.mjs` (the build writes `SET_ORDER`); the templates and airports use them (`tools/engine/SPEC.md`,
  "The standard story and explore mode (F3)"; `tools/packages/AUTHORING.md`).
- Each control described once (v341, plan row F4): a field of `XDEF` says its slider (`num`), switch (`toggle`, a `PANES` row kind) and the set `param` it drives; parts `CTL_PARTS` in `@explore-std`, floor 341; airports' two sliders and both templates use it (`tools/engine/SPEC.md`, "Each control described once (F4)"; `tools/packages/AUTHORING.md` 5).
- Narration as data in the templates (v344, plan row F6): `@story-std` takes `tlNarration`; a new story's `timeline.json` holds its narration on its own clock until `node tools/voice/narrate.mjs <key>` writes the voice's (`tools/engine/SPEC.md`, "The templates' narration (F6)"; `tools/packages/AUTHORING.md` 4).
- Network stories (v347, plan row V3): `node tools/packages/new.mjs <key> --net` writes a story from `tools/packages/template-net/` (a seeded network, `netGen`; a network set whose layouts blend and seek, `netSet`, group `@netset`; the Network tab, `@netview-pane`); networks up to `DRAW.netBalls` nodes are drawn as real spheres (NETD's balls way, the studio too), floor 347 (`tools/engine/SPEC.md`, "Network stories (V3)"; `tools/packages/AUTHORING.md` 14); v349 (plan row F8, the second trial): the made network's numbers (`madeFacts`, `tools/nets/netgen.mjs`), a draft shape record until a story is listed, a warning for a switch whose set explore keeps hidden, `netViewX` floor 349.
- Translations as data (v350, plan row T1): a story's words in `src/text.json` by key and language (`T()`, `num()`, group `@lang` in `@story-std`), the language per device and never in `state()`, a recording per language, the build refusing a missing word; Network theory and the three starters on it, floor 350 (`tools/engine/SPEC.md`, "Translations as data (T1)"; `tools/packages/AUTHORING.md` 15).
- The cell as a standard (v351, plan row S1): `node tools/packages/new.mjs <key> --cell` writes a story from `tools/packages/template-cell/`; the shared cell (`CELLK`, `CELLD`, `cellSet`, groups `@cell-data`, `@cell`, `@cell-pane`) draws ppicell's and spatial's cell and places a story's proteins by documented location, with seekable moves; no existing story takes it yet, floor 351 (`tools/engine/SPEC.md`, "The cell (S1)"; `tools/packages/AUTHORING.md` 16).
- Proteins as a standard (v352, plan row S2): `node tools/packages/new.mjs <key> --protein` writes a story from `tools/packages/template-protein/`; the shared protein parts (`PROTK`, `protPrep`, `protSet`, groups `@prot-data`, `@prot`, `@prot-pane`) show one protein at three distances with a fade and a crowd of them packed in a cube (ppicell's packing to the last bit), the pick and selection in `XDEF`; no existing story takes them yet, floor 352 (`tools/engine/SPEC.md`, "Proteins (S2)"; `tools/packages/AUTHORING.md` 17).
- The body as a standard (v353, plan row S3): `node tools/packages/new.mjs <key> --body` writes a story from `tools/packages/template-body/`; the shared body parts (`BODYK`, `ORGANK`, `bodyCloud`, `bodyPrep`, `bodySet`, groups `@body-data`, `@body`, `@body-pane`) draw lbi's figure as a PET scan with micro's thirty organ models placed by anatomy inside it, one body system alone, one organ picked, named and brought out to a spot and back, all seekable; no existing story takes them yet, floor 353 (`tools/engine/SPEC.md`, "The body (S3)"; `tools/packages/AUTHORING.md` 18).
- The zoom across scales as a standard (v357, plan row S4): `node tools/packages/new.mjs <key> --zoom` writes a story from `tools/packages/template-zoom/`; the shared zoom parts (`ZOOMK`, `zoomSet`, `zoomDraw`, groups `@zoom-data`, `@zoom`, `@zoom-pane`) make one seekable zoom of levels that are sets of their own (the globe, `bodySet`, `cellSet`, `protSet`: the Earth to a person, a cell, a crowd of proteins and one protein at its true size), one value moving it (log10 of the view's size), at most two levels drawn at once, a scale bar always on screen (km to nm), camera speed tied to scale, the view and the selection in `XDEF`; no existing story takes them yet (dive and zoom keep their own), floor 357 (`tools/engine/SPEC.md`, "The zoom across scales (S4)"; `tools/packages/AUTHORING.md` 19).
- Data and sources as a standard (v360, plan row S5): `node tools/packages/new.mjs <key> --data` writes a story from `tools/packages/template-data/` (its generator in `src/data/gen_data.mjs`); the shared lookup `DATAK` (a story's data pack opened, numbers by field, item and column, each with its source and how it was got: the authors', worked out, read off a figure, made up; proven to the bit against `TDATA`, `SDATA` and `CDATA`), `dataSpots` (the numbers a set draws made pickable) and the Sources tab (`dataRows`), groups `@data-data`, `@data`, `@data-pane`, the generator's side `tools/engine/datak.mjs`; no existing story takes them yet (topo, soil and cdk5 keep theirs), floor 360 (`tools/engine/SPEC.md`, "Data and sources (S5)"; `tools/packages/AUTHORING.md` 20).
- The framework's checks (v321): each build writes `src/program.json` (the part-reach record: `all.mjs` names the stories a
  shared part's change reached and the proofs to run), `node tools/test-own.mjs` runs every story's and tool's own test in
  one go, and `tools/packages/check.mjs` warns (never fails) on the story rules nothing else checks (`AUTHORING.md` 8).
- Globe stories (v320): the shared globe parts in `tools/engine` (`globeOptions`, `globeSet`, the groups `@globe-look`, `@globe`,
  `@globecam`, `@globe-orbit`; a globe camera whose views are timeline `globe` events; labels on a set's point; `legendHTML`),
  new shared pane rows (`list`, `seg`, `big`, `plot`, `ends`), all from shell 320 (`tools/engine/SPEC.md`, "The globe parts";
  `tools/packages/AUTHORING.md` 13; the starter `tools/packages/template-globe/`; the test `tools/engine/test-globe.mjs`).
- Studio prefabs (v322): a group or an item saved as a file of its scene, the Add pane's shelf listing every scene's prefabs,
  placing one (another scene's files brought in), removing into the scene's hidden trash; Duplicate keeps cut-outs locked and
  gives a copied cube the copied key (`docs/agents/studio.md`; `tools/studio/engine/prefab.js`, `test-prefab.mjs`). v336: a
  picture of each prefab as it is saved, and Download and Upload of a prefab with its files as one ZIP between relays. v337:
  a placed copy is linked to its prefab (`pf` on its group) and follows each new version in one Undo step, until a change
  by hand or Unlink; Save as prefab... from a copy saves its prefab again, asked first when the copy is behind.
- Takes (`takes.js`, `HOST.takes`, v304): developer mode records your head, hands and voice in a headset into a story's copy on
  the relay, with a live mirror while recording; every device playing the copy plays them as the room's mannequin
  (`shell.md`, "Takes: record and play"; smoke block `takes`, which needs ffmpeg and ffprobe).
- The Draw lab's hidden balls (v358, v359, plan row HB): the scene the owner decides in, cuts a, b1, a+b1, b2 and c with a verdict each, its state in `collab.state()` (`COLLAB_V` 3, FORMAT networks-77); `packages/drawlab/src/README.md`, `bench/plans/hidden.json`.
- Releases: bump `VERSION` in `sw.js`, run `node tools/release.mjs`, rewrite `whatsnew.json`. The main site is
  GitHub Pages from `main` (`https://stories.lbi-netmed.com/`); `dev` is the test place on the owner's Coolify
  (`https://stories.lab.lbi-netmed.com/`), and `main` also runs there as the main site's relay. Work goes to
  `dev` first, then `main` once the owner has tried it.
- Left for later: (the owner, 23 November 2026) the shared library, moving the shared sets into `tools/lib/`;
  (26 November 2026) a headset's Stories screen drawn by the shell was done in v268; what is left is the clean-up after
  it: done in v292 (the owner, 6 December 2026: "yes delete packages/landing/": the landing package, the `HOST.home.keep`
  switch and two engine parts only the landing took are gone); a shared room uses it too since v294, R2 (the owner, 6
  December 2026: "Should a shared room use the Stories screen why not?" and "do the stories screen thing and add testing
  for shared rooms on the bench headset"); R1, rooms on the bench headset, came first (v293)
  (`docs/handover-2026-12-06.md`; `docs/packages-migration.md`, "(c) The Stories screen without a story").

## Rules every change must keep

The detail files hold the reasons and the exact lines; these are the rules that must never be broken.

### The shell and stories

- Stories create the renderer only with `HOST.makeRenderer(...)`, never `new THREE.WebGLRenderer`.
- Stories never navigate the page. From inside a story switch with `HOST.go(key)` (deferred), not `HOST.start`:
  several handlers run inside the old story's call stack when switching.
- Listeners the shell, `shared.js` or three.js add for themselves (XR sessions, `RTCPeerConnection` and
  `RTCDataChannel`, new audio contexts, `webglcontext*`) are added with `HOST.quiet` set, or a story change
  removes them.
- Every pane exists twice, HTML (`render*`) and canvas (`draw*`): keep both in step.
- A load step never runs long: a headset draws the loading card only between steps. Stories whose sets build
  between frames share one build budget a frame (`BUILD`, `buildTurn`).
- A set's `update` depends only on its params and the time, so seeking works (the live simulations, the flock,
  the robots and the pass story's fish, excepted); step params are never eased.
- Frame time in a headset (120 Hz, 8.33 ms a frame): `docs/agents/stories.md`, "Frame time in a headset" lists the
  measured faults and rules (no whole-card panel uploads, the tip's 100 ms, no per-frame picks or walks, budgets, garbage).
- Never let the page and its story files come from different versions (a new `index.html` with an old story
  file looks fine but misbehaves); a swap in a headset session waits for a quiet moment; a story needing a
  newer shell is never swapped in.
- `dispose()` clears the story's timers.
- A draw hook (`onBeforeRender`) never calls `getWorldDirection`, `getWorldQuaternion`, `getWorldPosition` or
  `updateWorldMatrix` on the camera it is given: in a headset that is three.js's eye camera, whose pose lives only
  in its matrix, and the call resets the eye to the room's origin (the exposome, v212 to v226). Read
  `camera.matrixWorld` instead. Since v228 the shell also locks the headset's eye cameras (`makeRenderer`: those calls
  only read them) and puts the renderer back on the headset after each session frame; `tools/packages/check.mjs` refuses
  a hook that calls one (`docs/agents/shell.md`, "The headset's eyes are the shell's").
- Story code never moves `GL.rig` past `HOST.anchor`: check `HOST.anchor.held()` before re-placing and
  `HOST.anchor.locked(kind)` before letting the grip move anything. Moving with the sticks is the shell's:
  stories wait on `xrWalking()`. No story reads A or X (`buttons[4]`): it is the spaceship's boost.
- In a headset a close view is fitted to where the wearer's head was when the scene was placed (the rig's origin), in
  step with the view and never with the live head, so that no `keepClear` set and no part a story's own cap guards
  comes nearer than 0.35 m to that point, as before v280; nothing in any story moves, shrinks or pushes its scene away
  because a head comes close, and what the hands do (moving, sizing) is never taken back by the fit. How a story looks close up, its dims and size
  limits near the eye, is part of its look and stays (the owner, 4 December 2026: "i do not want visual changes, just in
  some cases the story model moved away when ones head got close"), but nothing vanishes because a head comes close: since
  14 December 2026 every hide and fade to nothing near the eye is out of every story (the owner's note of 11 December on
  cdk5, "the small networks vanish when I move in with my head ... That shouldn't happen", then *Take out the hides*: "the
  gentle dims and size caps that hide nothing stay"); a fade a story's own zoom needs is measured from the seat (the rig's
  origin), never from the live head (the dive's nucleus); birds and fish steering round a head are behaviour and stay
  (`docs/agents/stories.md`, "A free head"). The
  life-size stories never move `GL.rig` and the grip moves only their panel (the pass story: the school's holder,
  `XR.lifeOff`).
- The headset settings (labels, cards, free moving, subtitles, the two sound switches, panels, frame rate,
  refresh rate, automatic quality, occlusion and its smooth edges, moving with the sticks, menu sharing, my
  body, bodies, talk, the menu's level) are the shell's or the device's: never in a story's `state()` or
  `collab.state()`.
- Real-world occlusion never pauses depth sensing in an AR session.
- When a change touches the headset code, apply it to every story: their XR, panel and landing-screen code is
  meant to stay identical apart from story-specific panes (every story through `tools/engine/`).

### Sound

- Sound belongs to the shell (`HOST.audio`): stories never create or close an `AudioContext`. The one exception
  is the studio's `OfflineAudioContext` in `monoWav` (no output, it plays nothing); keep it the only one.
- Keep both audio engines, the hum and the watchdog. Sound effects play only through `HOST.audio.fx()`.
- Only the flock and the pass story have a background, and `vacuum` is the only continuous sound: never bring
  back hums or other backgrounds unasked (the owner's rule).
- Never put a sound in `collab.state()`. Keep the sound-effect lines (`sfxCue`, `sfxHold`, `sfxAct`,
  `sfxLive`) the same in every story and the studio.
- The studio's emitters follow only the Sound button (this device's mute), never the Sound effects or
  Narration switches.
- After a synthetically narrated story's text changes, run `node tools/voice/narrate.mjs <key>` (not
  `tools/pace.mjs`) and `node tools/voice/check.mjs <key>`.

### Shared rooms

- Bump `FORMAT` in `shared.js` whenever the room's keys or any story's `collab.state()` change shape; a room
  refuses another format.
- `state()` is plain JSON of outcomes only: never the camera, hover, open menus, typed text, timers, page
  layout, anything random or per device (the pass story's language, slideshow, panels mode among them).
- `apply(state())` gives the same `state()` back (echoes are suppressed by value); `apply()` checks every
  field, ignores unknown ones and never publishes.
- A story never publishes anything itself except effects; effects are ephemeral (`e.<station>`) and their data
  means the same on every device.
- Keep the shared hooks identical in every story and the studio (the `collab` object, the ray and press lines,
  the grip line, `xrRoomOnly`, `xrAway`, `xrCards`, `xrAllHere`, `xrWalking`, `xrIdle`, Recenter, `caption`,
  `panels`); a story's hooks must stay in step with its pointer code.
- Every write of a move by hand carries `ts` (and `h: 1` while held); every comparison of such a value leaves
  `ts` and `h` out; `setView(v, now)` keeps the same lines in every story.
- The relay's password never goes into a log line, link, address, room key or file; it is kept per relay
  origin in `localStorage` `relayTokens`. The one file allowed: the event tools on the owner's laptop read it (never
  write, copy or print it) from a passwords file the owner keeps outside any git tree (`~/fleet-passwords.txt`,
  `tools/bench/SPEC.md` 42.13; the owner, 11 December 2026).
- Tests never use PeerJS's public server: peer to peer is tested only through the relay's own `/peerjs`.

### Releases and files

- Bump `VERSION` in `sw.js` whenever an app file outside a package changes, or installed copies (and headsets)
  keep serving the old cache. Then run `node tools/release.mjs` (it writes `version.json`, stamps the shell's
  release into `index.html` and writes `sw.js`'s story entries; commit them; `--check` says whether they are
  current) and rewrite `whatsnew.json` by hand for the release (`version`, `date`, a handful of short sentences
  each under `new`, `test`, `untested`); `--check` fails while it names another release.
- A new file the app needs goes into `sw.js` `SHELL` and into `relay/server.mjs` `APP_FILES` or `APP_DIRS`
  (a package's files are its own); `node relay/test.mjs` checks every file `SHELL` names.
- A story's branch touches only `packages/<key>/` and `packages/index.json` (written by the scan; a conflict in it is
  settled by running `node tools/packages/scan.mjs` again, never by hand). The story table here, `README.txt`,
  `docs/agents/*` and `docs/narration-timings.txt` are brought up to date at a release, never in a story's branch; a
  story documents itself in its folder (`src/README.md`, `story.json`).
- Keep `README.txt` (user-facing notes) in sync with structural changes; chapter timings are also in
  `docs/narration-timings.txt`.
- After each release, and each headset run written up, that day's posts go into the developer logbook
  (`tools/logbook/README.md`, "Adding a day"; its content lives on the relay, never in the repository), and the md files
  (`whatsnew.json`, `docs/headset-runs.md`, `docs/plan.md`, `docs/now.md`, `docs/agents/`, this file) are brought up to date in the
  same step: the logbook never replaces them (the owner, 7 December 2026).
- A new page in `STORY_EXTRA` needs its icon in `tools/lowpoly/shell.js`.
- Windows: `.gitattributes` checks every text file out with LF, since the builds' `--check` compare bytes. A
  tool finds its own folder with `fileURLToPath(import.meta.url)`, never `new URL(import.meta.url).pathname`.

### Built files and data

Never edit a built file by hand: edit its sources and rebuild, and commit both (`--check` says when they are out
of step).

| Built file | Source | Build |
| --- | --- | --- |
| `stories/studio.js`, `stories/studio-convert.js`, `stories/studio-edit.js` | `tools/studio/` (and the `tools/engine/` parts its engine files name on `//#use` lines) | `node tools/studio/build.mjs` (commit all three) |
| `packages/<key>/main.js` of a built story | `packages/<key>/src/` | `node packages/<key>/src/build.mjs`, then `node tools/packages/scan.mjs` |
| `packages/index.json` | `packages/*/` (the order: each `story.json`'s `order`) | `node tools/packages/scan.mjs` (`tools/engine/all.mjs` ends with it) |
| `home.js` | `tools/home/` (pastes `tools/engine/` parts) | `node tools/home/build.mjs` (`--check`; `release.mjs --check` and `tools/engine/all.mjs` run it) |
| `engine.js` | `tools/engine/e*.js`, `kit.js`, `late.mjs` | `node tools/engine/pack.mjs` (`--check`; `release.mjs --check` and `tools/engine/all.mjs` run it) |
| `lowpoly.js`, `packages/<key>/minis.js` | `tools/lowpoly/`, `packages/<key>/src/minis.js`, `src/props.json` | `node tools/lowpoly/build.mjs` (each miniature under 1,200 triangles, `tris` exact) |
| `examples/<name>` | `tools/studio/xp/`, `tour/`, `tracker-guide/`, `dub/`, `smallworld/` | that folder's `make.mjs` (`--check`; the guide's voice: `voice.mjs` first) |
| `tools/studio/test/scenes/` | `tools/studio/test/make.mjs` | the same, then `node tools/studio/scan.mjs tools/studio/test/scenes --check` |
| `tools/output/cardinal/dub-techno.vcv` | `tools/output/cardinal/make.mjs` | the same (`--check`) |
| `version.json`, `whatsnew/` | `sw.js` `VERSION`, `whatsnew.json` | `node tools/release.mjs` |
| `docs/narration.md` | the running stories | `node tools/narration.mjs` |
| `architecture.html`, `docs/architecture/*.svg` | the builds (`src/program.json`, `engine.js`, `sw.js`, `packages/index.json`) | `node tools/docs/arch.mjs` (`--check`), after each release |

- No story is hand-written any more (December 2026). airports' globe is
  `packages/airports/src/sets/model.js`: after editing it, run airports', the pass story's and the exposome's builds. spatial's cell is `packages/spatial/src/sets/model.js`, its
  layout stored there (`LAYOUT_DATA`): after editing its lists, its cell or `solveLayout()`, run
  `node packages/spatial/src/layout.mjs` (`--check`), then spatial's build and the pass build.
- Rebuild the dependants after a shared source changes (`node tools/engine/all.mjs` builds them all):
  `tools/engine/e5_xr.js` and `e6_panels.js` parts named in `tools/home/e5.js` and `e6.js` also go into `home.js`, a shell
  file: rebuild it and bump `VERSION`;
  `tools/engine/*.js` and `kit.js` also go into `engine.js`, a shell file (v276: what the stories are put together with
  when they open): pack it (`node tools/engine/pack.mjs`) and bump `VERSION`;
  `tools/engine/*.js` and `kit.js` (every built story; `kit.js` and the parts in `tools/studio/taken.txt` also the studio:
  `docs/agents/studio.md`, "Shared engine parts"); a story's set that other stories take (step 15, `uses`): `node
  tools/engine/uses.mjs` prints who takes what, from the builds themselves, and `node tools/engine/all.mjs <file>`
  rebuilds just the builds a change to that file reaches (after a change to drawlab's ladders or ways in `sets/lab.js`,
  `node packages/drawlab/src/plan.mjs`). `all.mjs` builds every package with a `src/build.mjs` (those with an `order`
  first, then the rest: crowds, cellstress, hello, zoom, dive), then home.js, the studio, the miniatures and, last, the
  scan.
- A story's data first where it has a generator (`src/data/gen_data.*`, only from the authors' files), and its
  own test after its maths, data or sets (`packages/<key>/src/test-*.mjs`).
- Never edit `tools/studio/vendor/`. Generated data files (`packages/*/src/sets/data.js`) are never edited by
  hand; the authors' source files never go into the repository, only derived numbers.
- The owner's own scene files (models, textures, sounds, layouts) never go into the repository, not even as
  tests: they stay in the relay's `--scenes` folder or the git-ignored `tools/studio/test/local/`. The only
  scene committed is the generated test scene.
- Keep `examples/bliss-xp` our own: no frames, people, logos, the real system's sounds or lyrics.

### Science and wording

- Never show patient or variant data (the muscle story: nothing about zebrafish either); no GTEx ids, donor
  details or images, no poster pictures (figures are redrawn in 3D).
- The tissue topology, soil and CDK5 stories compute nothing scientific in the app: they look numbers up
  (`TDATA`, `SDATA`, `CDATA`; CDK5's layouts, colours and links are the authors', never laid out again).
- Soil: never call a link an interaction or a hub a keystone, never say the wheat changes the microbiome or
  that the line changes nothing; keep the hedges and the illustrative labels.
- Mutation: the coupling is our stand-in and says so; never call the circuit better or more accurate; the
  poster's numbers only as "in the authors' test". Qubits: example networks only, computed live by `QMATH`; the
  real run's numbers only as "in the real network".
- The qubits and aging ovary stories use American spelling; every other story British. The pass story is in
  English and German, every string in both; its language is per device; never change
  `packages/airports/src/sets/model.js` or `packages/spatial/src/sets/model.js` for its sake.
- No 2D charts as chapters (the owner's rule); the ovary story draws no trend, comparison or score charts. In
  the ovary story one model fades out before the next comes in, and a set writes no depth while it fades
  (`fadeDepth`).

### The studio

- At a station the scene's frame is the room's: moving or turning a studio circle never moves the scene.
- Motions, paths, behaviours and trackers draw through the pose pipeline; an item's record never changes while
  it moves.
- Nothing see-through while editing: every editing look is opaque lines, small opaque meshes and opaque tags.
- Trigger cubes are each person's own unless `all: true`; what they reveal is never in `state()` or sent. The
  one exception (the owner, 16 November 2026): only for a cube opted in to send (its record has `send`
  entries), the fact that a person walked into it or out of it goes to the room as the ephemeral effect `send`
  from that person's device; what the cube shows, hides, changes or starts for them stays their own. Pointing
  at an item whose press has `hover`/`unhover` sends is sent likewise; nothing else of pointing is.
- A sequence's play state (`qr.<id>`), a press stamp (`pr.<id>`) and a screen's `play` are never in
  `layout.json` or Undo.
- Locked items refuse every move, size and delete; a copy (Duplicate, a group's, a placed prefab) is never locked in
  place, though an object's cut-outs stay locked on its copy (`cutsLocked`: the owner, 7 December 2026); the room's
  records and Undo are never refused.
- A network's who-met-whom (`nr.<id>`) is in the room only for a scene that holds a network item, until the next game
  or Forget; never in `layout.json`, Undo, the draft or a log line (`docs/agents/studio.md`, "Networks").
- Editing, Upload and conversion are never offered with `&visit`. Convert to GLB and adding textures are page
  only (a headset says *Convert on a laptop*), except the saves of Fewer triangles and Change texture.

### Reporting

- Report anything only a device can show (controllers, placement, comfort, shared spaces, calibration, anchors,
  trackers, sound zones, occlusion, ships, the studio's grips, sticks and emitters, frame rate) as untested
  until tried there, and how sounds and voices sound as unheard.

## Conventions

- Questions to the owner are multiple choice wherever possible, the recommended answer first (the owner, 8 December
  2026); free text only where no options fit.
- Match the surrounding style: 2-space indent, single quotes, semicolons, compact one-line helpers, short
  comments that say why. No frameworks or bundlers; do not add dependencies. External scripts: none beyond the
  vendored ones.
- Writing in the UI is plain British English, short sentences, no jargon without a gloss (the two American
  stories and the pass story's German excepted). Numbers shown in a story are computed from the data at load
  time, not hard-coded, wherever possible.
- A story's speech sounds like a human scientist speaking to a general audience (the owner, 23 November 2026):
  one speaker, "we" and "you", short spoken sentences, one running image, round numbers, no headings or small
  print read out. The voice has its own words (`data-say` on a line; the headset's subtitles show them); the
  panel keeps the key points and the exact numbers (`tools/voice/README.md`, "The script").
- Scientific content is illustrative but must be correct: only add interactions and locations that are well
  documented (complexes, textbook pathways, Human Protein Atlas / UniProt locations). Say "in this map" for
  statistics computed on the curated sets.
- Avoid 2D graphs (bar charts, line charts, scatter plots, matrices, survival curves): in AR and VR they are
  dull, and a poster shows them better. A quick graph in passing is fine; a whole chapter needs something that
  uses the space (the owner's rule, October 2026).

## Testing

There is no unit-test suite. What each block protects is `docs/agents/testing.md`; `--list` on `smoke.mjs`,
`collab.mjs` and `audio.mjs` names the checks without running them.

**When the suites run** (the owner, 7 November 2026: "only running when pushing to main makes sense for now"):
every suite a change touches runs before `main` moves, the smoke test always. A push to `dev` gets only the
cheap checks: `node --check` on the changed files, the builds' `--check`, `node tools/packages/scan.mjs --check`
and `node tools/release.mjs --check`; a red result there is not chased. Running is free (CPU); chasing red
results costs tokens, and most were the tests' own or the machine's. A builder may run its own block or round
once (`--only`).

- Serve the folder (for example `python3 -m http.server 8123`), then `node tools/smoke.mjs http://127.0.0.1:8123/`;
  `smoke-all.mjs`, `audio.mjs`, `live.mjs` and `update.mjs` serve it themselves on a free port.
  Playwright with Chromium is needed; WebGL runs in software headlessly, so frame rates are low. A 404 for a
  missing narration MP3 is expected; any other console error fails it.
- Every test page sets `collabAutoAll`, `collabAutoWelcome`, `tutorialHold` and `runAuto` to `off`,
  `collabAskDefault` to `walk` and `collabMenus` to `full` unless its round asks otherwise: keep that when adding a round.
- Every pretend headset (smoke `XR_SEATS`, collab `SPOTS`) stands about 1.8 m off its session's origin in x and
  z, 1.6 m up, turned by a yaw that is no multiple of 90 degrees, its controllers moving with it (the owner, 27
  November 2026, after the exposome's fault that a head at the origin hid). Checks compute what they expect from
  that pose (`window.__xrSeat`, `ownPose`), never from the origin; `{ origin: true }` only where a check truly
  needs it, saying why.
- Tests and tools take free ports (`tools/lib/serve.mjs`); `--port` fixes one.
- `tools/perf.mjs` is a measuring tool, not a test; it reads `FPS_FAKE` and `OCCL_FAKE` out of
  `tools/smoke.mjs`, so do not rename them.

| Touched | Run before `main` moves |
| --- | --- |
| anything | `node tools/smoke.mjs <url>`, or block by block `node tools/smoke-all.mjs [url]` (two at a time, one table; `node tools/smoke.mjs --block <id>` runs one block, `node tools/smoke.mjs --blocks` and `node tools/smoke-all.mjs --list` print the ids and run nothing; `smoke-all.mjs --blocks <id,id>` takes ids, and a bare `--blocks` starts the whole suite) |
| sound | `node tools/audio.mjs <url>` |
| a story's cues or a sound | `node tools/sfx-cues.mjs <url> <key\|all>`, then `tools/sfx-render.mjs` (report how it sounds as unheard) |
| `HOST.live`, `HOST.swap`, `HOST.load`, `tools/release.mjs`, the relay's `--watch` | `node tools/live.mjs` |
| `sw.js` or how files load | `git worktree add /tmp/old <commit> && node tools/update.mjs /tmp/old .` |
| `shared.js`, the relay, a story's hooks or `state()` | `node relay/test.mjs` and `node tools/collab.mjs` (about 50 min, 40 rounds at v363: `--list` marks 39 flags as in the main run, `docs/agents/testing.md`; a throw ends only its round; one round with its flag) |
| `output.js` | `node tools/output/test-page.mjs` |
| a story's maths, data or sets | its `packages/<key>/src/test-*.mjs`; a changed set: `node tools/engine/shot.mjs <key> <set>` (or its own `src/shot.mjs`), then `sweep.mjs` |
| spatial's lists, cell or `solveLayout()` | `node packages/spatial/src/layout.mjs --check` |
| a package or the template | `node tools/packages/check.mjs packages/<key> --load` |
| `tools/engine/groups.mjs`, a group, `tools/engine/defaults/` | `node tools/engine/test-groups.mjs`, then `node tools/engine/all.mjs --check` |
| a build's list of sets or `use()`, `tools/engine/uses.mjs` | `node tools/engine/test-uses.mjs`, then `node tools/engine/all.mjs --check` |
| the panes, state or search parts (`PANES`, `XDEF`, `searchBox` ... `drawKeyboard`) | `node tools/engine/test-panes.mjs`, then `node tools/engine/all.mjs --check` and `node tools/engine/pack.mjs` |
| the globe parts (`@globe-look`, `@globe`, `@globecam`, `@globe-orbit`, `legendHTML`) | `node tools/engine/test-globe.mjs` |
| the timeline as data (`timeline.mjs`, `bake.mjs`, `TL_KINDS`) | `node tools/engine/test-timeline.mjs`; a copy's timing baked back from the studio: `node tools/engine/test-bake.mjs` |
| `//#extend`, the row parts the build adds (`groups.mjs` `extended()`, `story.mjs` `rowAdds`) | `node tools/engine/test-extend.mjs` |
| a story's words as data (`text.json`, `T()`, `tools/engine/text.mjs`) | `node tools/engine/test-text.mjs` |
| the cell parts (`CELLK`, `CELLD`, `cellSet`, `BALLD`; plan row S1) | `node tools/engine/test-cell.mjs` |
| the protein parts (`PROTK`, `protPrep`, `protSet`; plan row S2) | `node tools/engine/test-protein.mjs` |
| the body parts (`BODYK`, `ORGANK`, `bodyCloud`, `bodyPrep`, `bodySet`; plan row S3) | `node tools/engine/test-body.mjs` |
| the zoom parts (`ZOOMK`, `zoomSet`, `zoomDraw`; plan row S4) | `node tools/engine/test-zoom.mjs` |
| the data and sources parts (`DATAK`, `dataSpots`, `dataRows`, `tools/engine/datak.mjs`; plan row S5) | `node tools/engine/test-datak.mjs` |
| the drawing parts (`BALLD`, `MOLC`, `LABELD`, `molCoarse`) | `node tools/engine/test-draw.mjs` |
| `tools/packages/new.mjs`, the starters (`template*/`) | `node tools/packages/test-new.mjs` |
| the headset overview (`headsets.html`, `.js`, `.css`; the relay's overview jobs) | `node tools/bench/test-overview.mjs`, `node relay/test.mjs --bench` |
| the event's fleet tools (`tools/bench/adb/fleet.mjs`, `console.mjs`, `console/`; plan row EV) | `node tools/bench/adb/test.mjs --only fleetopen,hold,setup,ready,mirror,console,console2,rooms` and `--only cfglock,arfind,tty,password,relaypw,pwfile` (and `fleet,care,open,watch`) |
| the story rules' warnings (`tools/packages/check.mjs`, `lint.mjs`) | `node tools/packages/test-check.mjs` |
| any story's or tool's own test, in one go | `node tools/test-own.mjs` (`--list`, `--only a,b`, `--no-browser`) |
| `ik.js`, `bodies.js`'s mannequin | `node tools/studio/test-ik.mjs` |
| the studio's images or converter | `node tools/studio/test-images.mjs`, `tools/studio/convert.mjs <model>` |
| an example's generator | that folder's `make.mjs --check` |

Real-headset behaviour (controllers, session hand-over between stories, placement, comfort, sound) can only be
confirmed on a device: say so when you report results.

## Working economically (token budget)

- **Match the model to the job.** The strongest model only to build hard things and to integrate. Critiques,
  verification, screenshot sweeps, audits, data extraction and mechanical edits go to a cheaper model at lower
  effort.
- **One review round.** One critique and one fix per piece of work; a second round only for major findings.
  Verify findings in one batched pass per area, and only the high-severity ones.
- **Cap the visual checks.** Small screenshots (640x400), contact sheets, about 20 images per agent, and
  numbers instead of pictures where possible.
- **Give each agent only what it needs.** Its own section of a spec; text descriptions of images; line ranges
  of the big files, never whole files.
- **Set a budget and plan the run.** Say roughly what a multi-agent run will cost before starting one. A
  workflow runs at most (CPUs - 2) agents at once; keep headless-browser work to a few agents at a time.
  Hitting the usage limit mid-run kills in-flight agents, so have agents write their notes as they go.
  Estimates have run two to three times too low (5 and 6 December 2026): the specials check cost 0.78M tokens against the 0.25
  to 0.35M said, the studio inventory 2.11M against 0.8 to 1.1M, the Stories-screen clean-up look 0.75M against 0.4M, the
  rooms design 1.17M against about 0.5M, the audit of the md files 1.70M against 0.6M. An agent that reads, searches and
  reports costs about 0.2M tokens whatever its model (five agents 1.17M, nine agents 1.70M), a builder more: count the
  agents and multiply. Say the real cost after the run, and an overrun plainly.
- **Prefer cheap tests.** The smoke block and the set harness catch most problems; a builder runs them once at
  the end, not after every step.
- **Show every screenshot.** Agents keep screenshots in one folder outside the repository; the conversation
  that runs them posts each new picture to the chat.
- **Keep sources small and in the repository.** Edit `src/` sources, not built files; keep generators and
  manifests so nothing has to be rediscovered.

Why (numbers in `docs/history.md`): building the tour spent three quarters of its tokens on critiques, fix
rounds and verification; from v91 to v122 the full suites caught about 5 real bugs against about 70 failures
that were the tests' own or the machine's.
