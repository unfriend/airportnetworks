# AGENTS.md's map as it stood until 14 December 2026

This file is a record: "What this is", the story table, "Layout", "Detail files" and "The app in brief" as they stood in `AGENTS.md` until 14 December 2026 (`dev` at networks-v363), taken out word for word when the map was cut to a line a part (plan row RP, step 3). Each feature's detail is in the detail file or SPEC its line names; the map now is `AGENTS.md`'s. Grep it, never read it whole.

---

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
