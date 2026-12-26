# AGENTS.md

Guidance for AI coding agents (and humans) working on this repository. This file holds the rules and the map;
the details are in `docs/agents/`, read on demand.

## What this is

An installable web app that teaches network science in narrated stories, each followed by an explore mode. It
works on desktop, phones and in VR/AR headsets (built for Meta Quest Browser, WebXR). The headsets it is made and
optimised for are the Quest 3 (and later perhaps the Quest 3S); the Quest 2 runs it but is not officially supported,
and a story is never cut back for its sake. No build step for the app, no framework, no package.json: plain HTML/JS
plus vendored libraries (`tools/vendor/`): three.js r187 (`three.min.js`) and PeerJS 1.5.5 (only for a peer-to-peer
room). The app is deployed by copying the folder to any HTTPS host; VR and installing need HTTPS.

Every story is a package, `packages/<key>/` (`story.json`, `main.js`, its files). What each story shows, its data
and its authors: `docs/agents/stories.md` and `docs/data-and-permissions.md`; who takes whose sets (givers, the two
copies by hand): `node tools/engine/uses.mjs`, `docs/agents/releases.md` ("Rebuilding dependants"). Every story's
`main.js` is built from its `src/`.

| Key | Title | Notes |
| --- | --- | --- |
| `airports`, `airports3d` | Network theory, The living network | the globe stories' template; Experiments |
| `lbi` | LBI Network Medicine tour | |
| `nmd` | Rare muscle diseases | the authors' data stays out of the repository |
| `endo` | Disease endotypes | |
| `pet` | Whole-body PET | |
| `micro` | Tissue microanatomy | |
| `ovary` | Ovarian aging | American spelling |
| `qubits` | Quantum network compression | American spelling; example networks only (`QMATH`) |
| `mutation` | Quantum phylogenetics | |
| `topo` | Tissue topology | looks numbers up (`TDATA`) |
| `pass` | Networks for everyone | English and German |
| `soil` | Soil microbes | looks numbers up (`SDATA`) |
| `cdk5` | Brain kinase | Earlier; `CDATA`, the authors' layouts |
| `exposome` | Invisible threads | Earlier |
| `proteins` | Network medicine | Earlier |
| `spatial` | Spatial interactome | |
| `ppicell` | Back into the cell | |
| `flock`, `robots` | Flock, Robot gang | Earlier; live simulations |
| `tutorial` | Tutorial | an introduction (`intro: true`), last in the list |
| `crowds` | Protein crowds | Earlier |
| `zoom`, `dive`, `dive3` | One thread, All the way in, All the way in 3 | Earlier (`dive3`: Experiments); from the Earth inwards |
| `future` | The future, remade | Experiments; a remake of `lbi` |
| `muscle` | The living muscle | Experiments; a remake of `nmd` |
| `ppicell3d` | The living cell | Experiments; a remake of `ppicell` |
| `topo3d` | The living tissue | Experiments; a remake of `topo` |
| `qubits3d` | The coldest map | Experiments; a remake of `qubits`; American spelling |
| `endo3d` | Down to the roots | Experiments; a remake of `endo` |
| `cdk5live` | The living neuron | Experiments; a remake of `cdk5` |
| `pet3d` | The living body | Experiments; a remake of `pet` |
| `micro3d` | The living city | Experiments; a remake of `micro` |
| `mutation3d` | One wrong letter | Experiments; a remake of `mutation` |
| `pass3d` | Faster than the shark | Experiments; a remake of `pass`; English and German |
| `ovary3d` | The living ovary | Experiments; a remake of `ovary`; American spelling |
| `exposome3d` | One ordinary morning | Experiments; a remake of `exposome` |
| `infection` | The stowaway | Experiments; how flu travels, one shot |
| `soil3d` | The one that got away | Experiments; a remake of `soil`; looks numbers up (`SDATA`) |
| `drawlab` | Draw lab: hidden balls | Earlier |
| `starter-net`, `-cell`, `-protein`, `-body`, `-zoom`, `-data`, `-film` | Starter: ... | Earlier; one from each starter (`tools/packages/template-*/`) |
| `greenleaf` | Why a leaf is green | Earlier; the guide's trial |
| `cellstress`, `hello` | Cell stress test, the example package | Earlier |
| `picnic` | On the blanket | Earlier; a test of the look |

Besides the stories there is one page that is not a story (`STORY_EXTRA` in `stories/list.js`, on no Stories
screen): the studio (`stories/studio.js`, `#studio`: the owner's own models, trigger cubes and sounds placed
life size in the room, served and saved by the relay).

## Layout

A line a part; every file and folder is in `docs/agents/layout.md`.

- `index.html` - the app shell: shared CSS and DOM and the `HOST` object; owns the single WebGL renderer and any
  XR session, loads and swaps stories (`docs/agents/shell.md`). Built from `tools/shell/index/`.
- `packages/<key>/` - one story each: `story.json` (its `order` is its place on the Stories screen), `main.js`
  (`HOST.register('<key>', function (HOST) { ... })` returning `{ inputs, caption, recenter, panels, xrPose, collab,
  arrange, info, openStories, peek, dispose }`), its sources in `src/`, its narration in `audio/narration.mp3`; `packages/index.json` from
  `node tools/packages/scan.mjs` (`docs/agents/packages.md`).
- `stories/` - `list.js` (`STORY_EXTRA`: a page's `room` too) and the studio's three built files, from `tools/studio/`.
- `home.js` - the shell's own headset Stories screen (`HOST.home`), built from `tools/home/` (`shell.md`).
- `engine.js`, `globe-land.js`, `film-layer.js` - the engine in the shell (`HOST.engine`): the shared parts a story is put together
  with when it opens, packed by `node tools/engine/pack.mjs` (`shell.md`, "Stories put together when they open").
- `shared.js` - the shared-room client (`HOST.collab`, `HOST.room`) and the headset menu (`shared-rooms.md`); built
  from `tools/shell/shared/`; its units: `tools/shell/units.json`.
- `sw.js` - the service worker (`VERSION`, `SHELL`); `version.json` and `whatsnew/` are written by
  `tools/release.mjs`, `whatsnew.json` by hand at every release.
- `sfx.js` and the shell's modules (`occlusion.js`, `flight.js`, `chooser.js`, `ik.js`, `bodies.js`, `output.js`),
  loaded on demand by `HOST.mods` and run only when they match `MODS_FP`: after editing one, run
  `node tools/release.mjs`.
- `extras/<key>/` - the extras (`HOST.extras`): games and pets (`extras/ships/`, `extras/cat/`) and developer tools (`notebook/`, `takes/`,
  `perfrun/`, `bench/`), each removed or swapped by its folder alone; `extras/index.json` from `node tools/packages/scan.mjs`;
  the contract `extras/README.md`, a starter `tools/extras/template/` (`shell.md`, "Extras").
- `lowpoly.js` and `packages/<key>/minis.js` - miniatures, generated by `tools/lowpoly/build.mjs`.
- `relay/` - the shared rooms' server (`server.mjs`: options, rooms, wiring; a family of endpoints a file in `relay/api/`;
  Node, no packages), its tests and `README.md`.
- `tools/engine/` - the shared engine parts (`//#use`), `kit.js`, the groups, the set harness and the engine contract
  (`tools/engine/SPEC.md`).
- `tools/studio/` - the studio's sources (`vendor/` never edited); `examples/` - generated example scenes.
- `tools/packages/` - the package contract (`SPEC.md`), the author's guide (`AUTHORING.md`), the drawing rules
  (`DRAWING.md`), `scan.mjs`, `check.mjs`, `publish.mjs`, `new.mjs`, the starters.
- `tools/bench/` - the headset bench (`bench.mjs`, `SPEC.md`, the adb helper and the fleet tools in `adb/`).
- `tools/docs/` - `toc.mjs`, `kept.mjs`, `now.mjs`, `arch.mjs`, `rules.mjs`, `maps.mjs`.
- `tools/spec/`, `docs/spec/` - the three.js move's spec (contract test, keep list, worn-headset list) and `HOST`'s groups.
- `tools/` - tests (`smoke.mjs` and `collab.mjs`, runners of `tools/smoke/`'s blocks and `tools/collab/`'s rounds;
  `smoke-all.mjs`, `audio.mjs`, `live.mjs`, `update.mjs`; their free-port server `lib/serve.mjs`), `release.mjs`,
  `paste.mjs`, the voice, notes, logbook, trackers and output tools.
- `docs/` - `now.md` (where things stand, one line a step), `plan.md` (the open rows), `headset-runs.md` (the
  measurements), `history.md` (why rules are as they are), the maps in `docs/maps/` and `docs/agents/`.
  `docs/narration.md` is a generated print-out for people: for one story's words Grep `#<key>` in it.
- `architecture.html` - the public architecture page, with its figures in `docs/architecture/`, written by
  `node tools/docs/arch.mjs` after each release (`--check`); it never names the logbook.
- `fonts/` - the app's font, B612; no page loads anything from Google.

## Detail files (read the one you need, when you need it)

Never read these whole. Each file opens with a generated table of contents (line numbers and sizes): read it,
then one section's line range, or Grep for the topic. After editing one, run `node tools/docs/toc.mjs`
(`--check` says whether the tables are current). The older, longer text is `docs/history/` (Grep it).

| File | Covers | Read it before |
| --- | --- | --- |
| `docs/agents/layout.md` | every file and folder in full | adding, moving or looking for a file |
| `docs/agents/shell.md` | the shell: loading, the Stories screen, placement and anchors, headset settings, sound, occlusion, the notebook, the performance run, takes, extras, live updates, inside a story (`LOAD`, `CH`, `NARRATION_SYNC`) | touching `index.html`, a shell module, `sw.js`, sound, headset settings or a story's frame, load or panel code |
| `docs/agents/shared-rooms.md` | shared rooms: the room's keys and `FORMAT`, circles, the relay, peer to peer, alignment, the headset menu, bodies, talk, the developer room tools, the hooks every story keeps, trackers | touching `shared.js`, `relay/`, a story's `collab` hooks or `state()`, `tools/trackers/` |
| `docs/agents/studio.md` | the studio: scenes, models, the converter, items, editing, saving, prefabs, the data network, examples | touching `tools/studio/`, `examples/` or the relay's scenes |
| `docs/agents/packages.md` | story packages: the folder, `story.json`, the index, the shell's loading, the cache, publishing | touching `packages/`, `tools/packages/`, or the shell's loading of a package |
| `docs/agents/stories.md` | how the built stories are made (kit, sets, build budget, `keepClear`, life size, frame time) and each one's sets, data, permissions, spelling | touching any story or its `src/` |
| `docs/agents/testing.md` | when each suite runs, what every smoke block and collab round protects, the known red results, the test-writer's traps, useful URL hashes | running or changing a test, or judging what a change needs |
| `docs/agents/bench.md` | the headset bench: which headset, the headset first, waiting for a release, the shorter loop, the plans run by hand, what the bench cannot show | measuring on a headset or sending a bench job |
| `docs/agents/releases.md` | releasing (`VERSION`, `release.mjs`, `whatsnew.json`, the two sites), every built file with its source and build, rebuilding what a shared source reaches, the logbook and the md files at a release, vendoring (the three tiers), files a build rewrites, the git steps that have tripped sessions up | releasing, rebuilding, merging or pushing |
| `docs/history.md` | version history and the owner's words behind the rules; the `FORMAT` history | wondering why a rule is as it is |
| `tools/engine/SPEC.md`, `tools/packages/AUTHORING.md` | the framework a story is built on, part by part, each with its floor | building or changing a story or a shared part |

New features document themselves in the matching detail file (and the tool's `SPEC.md` where there is one; the
studio's is only an index, its features go into `studio.md`). This file gets at most a line per feature, and only
when an agent needs it before it knows where to look.

## The app in brief

A line a feature, with where it is told; the longer lines until 14 December 2026: `docs/history/agents-map-2026-12.md`.

- The start: Enter VR or AR from the start page (`HOST.bare`) opens the shell's own Stories screen (`HOST.home`),
  in a shared room too (`shell.md`).
- `HOST.start(key)` loads a story, disposes the old one and removes every listener it added; `HOST.swap(key)` does the
  same in place. A VR/AR session survives a change of story: the new story calls `xrAdopt()`.
- A story builds in steps (`LOAD`, `HOST.progress`), tells its chapters in `CH` on story time, follows its narration
  (`NARRATION_SYNC`) and then opens explore mode (`X`, `render*` and `draw*` twins).
- Three sets of cards (`HOST.menu`): the main Stories screen, the Experiments (`story.json` `list: "experiments"`)
  and, behind a card there, the earlier ones (`"earlier": true` too). No count of stories anywhere a user reads it.
- In a headset each story hangs its Stories screen, panel and scene on one frame, `GL.rig`, set from your head or
  from an anchor (`HOST.anchor`); the shell owns the menu, the subtitles, the settings, sound, occlusion and the
  extras' slot (`HOST.extras`, `extras/`: the spaceships are one).
- Shared rooms (`#s=XYZ`): the relay, a peer-to-peer host or this device holds the room's keys; the shell publishes
  play, pause, jumps, mode changes and `collab.state()`, stories send only effects. Developer mode's room tools
  (presenter mode among them): `shared-rooms.md`; each `FORMAT` bump: `docs/history.md`.
- A change to one package's files alone needs no new `VERSION`: its fingerprint in `packages/index.json` reaches
  devices; an author publishes with `node tools/packages/publish.mjs <key> "<what changed>"` (`docs/working-on-a-story.md`).
- The performance run (`HOST.perfRun`, `#perfrun`, `#handson`) and two copies of three.js, r128 a developer-mode
  device's choice (`HOST.dev.three`, `three-compat.js`): `shell.md`.
- The headset bench (`extras/bench/`, `HOST.bench`; `node tools/bench/bench.mjs`): `bench.md`,
  `tools/bench/SPEC.md`, `testing.md`; the headset overview `headsets.html` and the event's fleet tools (`adb.mjs
  fleet`): SPEC 41, 42, `docs/event-runbook.md`.
- The developer logbook: `logbook.html` (`.js`, `.css`), behind the relay's password, its content never in
  the repository (`tools/logbook/README.md`).
- Networks of up to 100,000 nodes and the shared network viewer (`NETK`, `NETG`, `NETD`, `DRAW`, `NETVS`, `NETV`):
  `tools/nets/SPEC.md`, `tools/engine/SPEC.md`, `studio.md`.
- The framework every built story stands on (drawing parts, blocks, `PANES`, `XDEF`, the timeline as data, `T()`,
  `//#extend`, the checks, each part's floor): `tools/engine/SPEC.md`, `AUTHORING.md`.
- A new story: `node tools/packages/new.mjs <key> [--globe | --net | --cell | --protein | --body | --zoom | --data]`
  writes one from a starter (`AUTHORING.md`, "Start here" and 13 to 21, with the parts behind them).
- The studio's prefabs (`studio.md`; `tools/studio/engine/prefab.js`) and takes (`HOST.takes`: developer
  mode records into a story's copy; `shell.md`).
- Releases, pushes and the two sites (`main` on GitHub Pages, `dev` the test place): `releases.md`. Work goes
  to `dev` first, then `main` once the owner has tried it.

## Rules every change must keep

The detail files hold the reasons and the exact lines; these are the rules that must never be broken. The owner's
words and the faults behind them: `docs/history.md` ("AGENTS.md's rules as they were").

### The shell and stories

- Stories create the renderer only with `HOST.makeRenderer(...)`, never `new THREE.WebGLRenderer`.
- A story's own code and the engine's parts use only `HOST`'s story group (`tools/spec/surface.json`); a new `HOST`
  name or `HOST.collab` member goes into a group when first used (`docs/spec/README.md`).
- Stories never navigate the page. From inside a story switch with `HOST.go(key)` (deferred), not `HOST.start`:
  several handlers run inside the old story's call stack.
- The shell reads a story only through `HOST.cur.info` and its named hooks (`openStories`), never by a peek string;
  the bench, the developer modules and the tests may peek (`shell.md`, "What the shell reads of a story").
- A unit of `shared.js` reaches another only through what that unit gives and its own takes name; takes only
  shrink (`node tools/shell/units.mjs --check`).
- Links out of the app only through `HOST.link(address)`, never `window.open` (`shell.md`, "Links out of the app").
- The shell and `shared.js` name no page by key: a page declares its `room` in `STORY_EXTRA`, read through `HOST.page`
  (`tools/shell/test-pages.mjs`).
- Listeners the shell, `shared.js` or three.js add for themselves (XR sessions, `RTCPeerConnection` and
  `RTCDataChannel`, new audio contexts, `webglcontext*`) are added with `HOST.quiet` set, or a story change
  removes them.
- Every pane exists twice, HTML (`render*`) and canvas (`draw*`): keep both in step.
- A load step never runs long: a headset draws the loading card only between steps. Stories whose sets build
  between frames share one build budget a frame (`BUILD`, `buildTurn`).
- A set's `update` depends only on its params and the time, so seeking works (the flock, the robots, the fish
  of `pass` and `pass3d` and the tutorial's guide, excepted); step params are never eased.
- Frame time in a headset (120 Hz, 8.33 ms a frame): `docs/agents/stories.md`, "Frame time in a headset" lists the
  measured faults and rules (no whole-card panel uploads, the tip's 100 ms, no per-frame picks or walks, budgets, garbage).
- Never let the page and its story files come from different versions (a new `index.html` with an old story
  file looks fine but misbehaves); a swap in a headset session waits for a quiet moment; a story needing a
  newer shell is never swapped in.
- `dispose()` clears the story's timers.
- A draw hook (`onBeforeRender`) never calls `getWorldDirection`, `getWorldQuaternion`, `getWorldPosition` or
  `updateWorldMatrix` on the camera it is given (in a headset, the eye camera, whose pose lives only in its matrix):
  read `camera.matrixWorld` instead; `tools/packages/check.mjs` refuses such a hook (`docs/agents/shell.md`, "The
  headset's eyes are the shell's").
- Story code never moves `GL.rig` past `HOST.anchor`: check `HOST.anchor.held()` before re-placing and
  `HOST.anchor.locked(kind)` before letting the grip move anything. Moving with the sticks is the shell's:
  stories wait on `xrWalking()`. No story reads A, X, B or Y (`buttons[4]`, `[5]`) or the right stick's double click: they
  are kept for extras (`extras/`) and the shell.
- In a headset a close view is fitted to where the wearer's head was when the scene was placed (the rig's origin),
  never to the live head: no `keepClear` set and no part a story's own cap guards comes nearer than 0.35 m to that
  point. Nothing in any story moves, shrinks, pushes away, hides or fades to nothing because a head comes close, and
  the fit never takes back what the hands did; gentle dims and size caps near the eye that hide nothing stay, a fade a
  story's own zoom needs is measured from the seat, and birds and fish steering round a head stay
  (`docs/agents/stories.md`, "A free head"). The life-size stories never move `GL.rig`; the grip moves only their panel.
- A headset setting (labels, cards, sound, panels, frame rate, quality, occlusion, sticks, my body, talk ...) is the
  shell's or the device's, one def in `HOST.settings` (key, default, scope; `shell.md`, "Settings"): never in a story's
  `state()` or `collab.state()` (the smoke block *headset settings* holds it).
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

- Bump `FORMAT` in `shared.js` when the room's keys or the studio's records change shape (a room refuses another
  format); a story's `state()` changes only with a new `COLLAB_V`, added first where it has none (`shared-rooms.md`).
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
  origin in `localStorage` `relayTokens`. The one exception: `~/fleet-passwords.txt` on the owner's laptop, outside
  git: the event tools read it, `fleet watch` alone writes it, typed hidden (`tools/bench/SPEC.md` 42.16).
- Tests never use PeerJS's public server: peer to peer is tested only through the relay's own `/peerjs`.

### Releases and files

How to release, push and rebuild: `docs/agents/releases.md`.

- Bump `VERSION` in `sw.js` whenever an app file outside a package or extra changes, or installed copies (and headsets)
  keep serving the old cache; then run `node tools/release.mjs`, commit what it writes and rewrite `whatsnew.json`.
- A new file the app needs goes into `tools/app-files.mjs` (a package's files are its own); `node tools/release.mjs`
  stamps `sw.js` `SHELL`, the page's `HOST.mods` table and the relay's lists from it, and its `--check` says when one is
  out of step (`docs/agents/releases.md`, "The app's files").
- A story's branch touches only `packages/<key>/` and `packages/index.json` (written by the scan; a conflict in it is
  settled by running `node tools/packages/scan.mjs` again, never by hand). The story table here, `README.txt`,
  `docs/agents/*` and `docs/narration-timings.txt` are brought up to date at a release, never in a story's branch; a
  story documents itself in its folder (`src/README.md`, `story.json`).
- Keep `README.txt` (user-facing notes) in sync with structural changes; chapter timings are also in
  `docs/narration-timings.txt`.
- After each release, and each headset run written up, that day's posts go into the developer logbook (its content
  lives on the relay, never in the repository) and the md files are brought up to date in the same step: the logbook
  never replaces them.
- A new page in `STORY_EXTRA` needs its icon in `tools/lowpoly/shell.js`, and its `room` when it can stand in a room.
- Windows: `.gitattributes` checks every text file out with LF, since the builds' `--check` compare bytes. A
  tool finds its own folder with `fileURLToPath(import.meta.url)`, never `new URL(import.meta.url).pathname`.

### Built files and data

- Never edit a built file by hand: edit its sources and rebuild, and commit both (`--check` says when they are out
  of step). Every built file with its source and build: `docs/agents/releases.md`, "Built files". `shared.js`
  and `index.html` are their parts pasted byte for byte (`node tools/paste.mjs`): edit the parts.
- No story is hand-written any more. Rebuild the dependants after a shared source changes (`node tools/engine/all.mjs`;
  which builds a file reaches, the shell files among them and their `VERSION` bump: `releases.md`, "Rebuilding
  dependants").
- A story's data first where it has a generator (`src/data/gen_data.*`, only from the authors' files), and its
  own test after its maths, data or sets (`packages/<key>/src/test-*.mjs`).
- Never edit `tools/studio/vendor/`. Generated data files (`packages/*/src/sets/data.js`) are never edited by
  hand; the authors' source files never go into the repository, only derived numbers.
- The owner's own scene files (models, textures, sounds, layouts) never go into the repository, not even as
  tests: they stay in the relay's `--scenes` folder or the git-ignored `tools/studio/test/local/`. The only
  scene committed is the generated test scene.
- Keep `examples/bliss-xp` our own: no frames, people, logos, the real system's sounds or lyrics.

### Science and wording

- Never show patient or variant data (one exception: `cdk5live`'s published H01 cells, credited; the muscle story: nothing
  about zebrafish either); no GTEx ids, donor details or images, no poster pictures (figures are redrawn in 3D).
- The tissue topology, soil and CDK5 stories compute nothing scientific in the app: they look numbers up
  (`TDATA`, `SDATA`, `CDATA`; CDK5's layouts, colours and links are the authors', never laid out again).
- Soil: never call a link an interaction or a hub a keystone, never say the wheat changes the microbiome or
  that the line changes nothing; keep the hedges and the illustrative labels.
- Mutation: the coupling is our stand-in and says so; never call the circuit better or more accurate; the
  poster's numbers only as "in the authors' test". Qubits: example networks only, computed live by `QMATH`; the
  real run's numbers only as "in the real network".
- The qubits stories (`qubits`, `qubits3d`) and the aging ovary stories (`ovary`, `ovary3d`) use American spelling; every other story British. The pass story is in
  English and German, every string in both; its language is per device; never change
  `packages/airports/src/sets/model.js` or `packages/spatial/src/sets/model.js` for its sake.
- No 2D charts as chapters (Conventions); the ovary story draws no trend, comparison or score charts. In the ovary
  story one model fades out before the next comes in, and a set writes no depth while it fades (`fadeDepth`).

### The studio

- At a station the scene's frame is the room's: moving or turning a studio circle never moves the scene.
- Motions, paths, behaviours and trackers draw through the pose pipeline; an item's record never changes while
  it moves.
- Nothing see-through while editing: every editing look is opaque lines, small opaque meshes and opaque tags.
- Trigger cubes are each person's own unless `all: true`; what they reveal is never in `state()` or sent, save the
  two sends `studio.md` allows ("Trigger cubes": a cube's `send`, a press's `hover`).
- A sequence's play state (`qr.<id>`), a press stamp (`pr.<id>`) and a screen's `play` are never in
  `layout.json` or Undo.
- Locked items refuse every move, size and delete; a copy (Duplicate, a group's, a placed prefab) is never locked in
  place, though an object's cut-outs stay locked on its copy (`cutsLocked`); the room's records and Undo are never
  refused.
- A network's who-met-whom (`nr.<id>`) is in the room only for a scene that holds a network item, until the next game
  or Forget; never in `layout.json`, Undo, the draft or a log line (`docs/agents/studio.md`, "Networks").
- Editing, Upload and conversion are never offered with `&visit`. Convert to GLB and adding textures are page
  only (a headset says *Convert on a laptop*), except the saves of Fewer triangles and Change texture.

### Reporting

- Report anything only a device can show (controllers, placement, comfort, shared spaces, calibration, anchors,
  trackers, sound zones, occlusion, ships, the studio's grips, sticks and emitters, frame rate) as untested
  until tried there, and how sounds and voices sound as unheard.

## Conventions

- Questions to the owner are multiple choice wherever possible, the recommended answer first (how: `CLAUDE.md`).
- Match the surrounding style: 2-space indent, single quotes, semicolons, compact one-line helpers, short
  comments that say why. At run time no framework, bundler, package.json or CDN: third-party files only through
  `tools/vendor/` (hashed, licence kept), loaded only where used; tools and tests: locked pins outside the tree.
- Writing in the UI is plain British English, short sentences, no jargon without a gloss (the American
  stories and the pass story's German excepted). Numbers shown in a story are computed from the data at load
  time, not hard-coded, wherever possible.
- A story's speech sounds like a human scientist speaking to a general audience: one speaker, "we" and "you", short
  spoken sentences, one running image, round numbers, no headings or small print read out; the voice has its own
  words, the panel keeps the key points and the exact numbers (`tools/voice/README.md`, "The script").
- Scientific content is illustrative but must be correct: only add interactions and locations that are well
  documented (complexes, textbook pathways, Human Protein Atlas / UniProt locations). Say "in this map" for
  statistics computed on the curated sets.
- Avoid 2D graphs (bar charts, line charts, scatter plots, matrices, survival curves): in AR and VR they are
  dull, and a poster shows them better. A quick graph in passing is fine; a whole chapter needs something that
  uses the space (the owner's rule).

## Testing

There is no unit-test suite. Every suite a change touches runs before `main` moves, the smoke test always; a push to
`dev` passes the push tier first: `node tools/prepush.mjs` (the cheap checks, every package's story rules, the contract,
the own tests, the changed stories opened; 6 to 16 min, in the background); its hook refuses an unpassed push (docs alone: the docs checks); GitHub runs it on every push (the check `push tier`). A builder may run its own block or round once (`--only`). Which suite after which change, how to
run each and what each protects: `docs/agents/testing.md`. After a change to `CLAUDE.md`, `AGENTS.md` or a `docs/agents`
file, `node tools/docs/rules.mjs` warns on the rules a script can check (its test `tools/docs/test-rules.mjs`). Before a
three.js step or a shell release, `node tools/spec/contract.mjs` (about 1.5 min); read `docs/spec/keep.md` before touching
code one of its rows names.

- Every test page sets `collabAutoAll`, `collabAutoWelcome`, `tutorialHold` and `runAuto` to `off`,
  `collabAskDefault` to `walk` and `collabMenus` to `full` unless its round asks otherwise: the test kit holds them
  (`TEST_PAGE` in `tools/lib/browser.mjs`); a new tool or round takes them from there (`testing.md`, "The test kit").
  Some older tools still leave some unset, each written as `null` at its call and listed in `testing.md`.
- Every pretend headset (smoke `XR_SEATS`, collab `SPOTS`: the rule and both tables in `tools/lib/seats.mjs`) stands
  about 1.8 m off its session's origin in x and z, 1.6 m up, turned by a yaw that is no multiple of 90 degrees, its
  controllers moving with it. Checks compute what they expect from that pose (`window.__xrSeat`, `ownPose`), never
  from the origin; `{ origin: true }` only where a check truly needs it, saying why.
- Tests and tools take free ports (`tools/lib/serve.mjs`) and launch the browser through `tools/lib/browser.mjs`. Do
  not rename `FPS_FAKE` and `OCCL_FAKE` in `tools/lib/fakexr.mjs`: `tools/perf.mjs` imports them.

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
- **Set a budget and plan the run.** Say roughly what a multi-agent run will cost before starting one, and the real
  cost after it, an overrun plainly. Estimates have run two to three times too low: an agent that reads, searches and
  reports costs about 0.2M tokens whatever its model, a builder more; count the agents and multiply. A workflow runs
  at most (CPUs - 2) agents at once; keep headless-browser work to a few agents at a time. Hitting the usage limit
  mid-run kills in-flight agents, so have agents write their notes as they go.
- **Prefer cheap tests.** The smoke block and the set harness catch most problems; a builder runs them once at
  the end, not after every step.
- **Show every screenshot.** Agents keep screenshots in one folder outside the repository; the conversation
  that runs them posts each new picture to the chat.
- **Keep sources small and in the repository.** Edit `src/` sources, not built files; keep generators and
  manifests so nothing has to be rediscovered.

Why (numbers in `docs/history.md`): building the tour spent three quarters of its tokens on critiques, fix
rounds and verification; from v91 to v122 the full suites caught about 5 real bugs against about 70 failures
that were the tests' own or the machine's.
