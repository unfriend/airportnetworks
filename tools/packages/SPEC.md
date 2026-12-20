# Story packages (step 2 of the packages plan): a story in one folder

The owner, 18 November 2026: colleagues and people the owner trusts may write their own stories; each is "all contained
within a folder and independent from the rest of the app"; they come in through git (pull requests, or a fork they host
themselves). Since v185 the app's own stories move into packages too (`docs/packages-migration.md`; the robot gang
first, all sixteen by v187): the same contract, plus `order`, `icon` and `intro` below. Since v190 a
package carries its own miniatures (`minis`, "Miniatures" below).

A package is code from a trusted person running with the app's full rights (it is not a sandbox). Only the folder in git
(or on the host serving the app) is ever run: never anything from the relay's scenes, an upload or a link.

## The folder

```
packages/<key>/
  story.json      what the shell needs to list and load it (below)
  main.js         the story: HOST.register('<key>', function (HOST) { ... }), the same contract as stories/<key>.js
  icon.png        optional: its card's picture (square, at most 512 px, at most 200 KB)
  minis.js        optional (v190): its miniatures, built from src/minis.js ("Miniatures" below)
  audio/ data/ models/ ...   anything else it loads, by HOST.pkgUrl('<key>', 'data/x.bin')
  src/            optional: its sources and build (tools/packages/template is a start), served but never run
  README.md       who made it, what it shows, where its data comes from and the permission to show it
```

`<key>` is the folder's name: `^[a-z][a-z0-9-]{1,30}$`, never a key of `stories/list.js` (stories and `STORY_EXTRA`) and
never a word the address already uses (`s`, `t`, `explore`, `tab`, `scene`, `view`, `panels`, `slides`, `repeat`,
`anchor`, `labels`, `cards`, `free`, `subs`, `fps`, `body`, `hz`, `fov`, `scale`, `aq`, `walk`, `occl`, `sfx`, `voice`,
`sound`, `focus`, `dev`, `soundcheck`, `output`, `visit`, `scenes`, `net`, `now`, `camera`, `debug`, `peer`, `relay`,
`stories`, `all`, `lobby`, `experiments`). `node tools/packages/scan.mjs` reads this list from here.

### story.json

```json
{
  "key": "hello", "api": 1, "version": "1.0.0",
  "title": "Six handshakes", "kick": "Small worlds", "col": "#8fd3ff",
  "desc": "One sentence for its card.", "len": "Story 1:30",
  "page": "...", "brand": "...", "sub": "...", "aria": "...", "thing": "...", "loading": "...",
  "authors": "Name, Name", "life": false, "list": "stories", "minis": "minis.js", "icon": "hello.ring", "needs": 169
}
```

- `key` equals the folder's name. `api` is the Story API version it was written for (1 now; the shell refuses a package
  whose `api` is above its own `HOST.storyApi`). `version` is the package's own, free text.
- `title` ... `loading`, `len`, `life`: the same meaning as an entry of `stories/list.js` (its comment says each).
  `page` ... `loading` default from `title` and `kick` when left out.
- `list`: `"stories"` (default: on the Stories screen's main set of cards, after the app's own, and in Arrange all),
  `"experiments"` (v188: on the Experiments set of cards, which the main set's last card opens, page and headset; not
  in Arrange all; Add and an All stories circle take it) or `"hidden"` (opened only by its address `#<key>` or
  `HOST.go`, and listed on the Stories screen in developer mode). No package of the app is hidden since 10 December 2026, when `drawlab` (the draw lab, `#drawlab`, the only one from v292) went to the Experiments set; the shell's own
  hidden `landing` (v267, the headset's Stories screen with no story) was unused from v270, `home.js` drawing that
  screen, and was removed (`#landing` is an unknown key: the start page); a story made by `new.mjs` starts hidden too, until its author lists it.
- `needs` (optional): the oldest shell release it works with (`HOST.shell.n`); refused on an older shell, as a story.
  The shell release is the number `tools/release.mjs` stamps into `index.html` (`version.json`'s `shell.n`): the release
  in which a shell file last changed, so it can be below `sw.js`'s `VERSION` (networks-v344 ran shell 343). `check.mjs`
  warns on a `needs` above it, and `--load` fails at once, naming it (9 December 2026).
- `minis` (optional, v190): the file of its miniatures, `minis.js` (a `.js` file of the folder; "Miniatures" below).
- `icon` (optional, v185): its stations' miniature in a shared room, a miniature's name `<key>.<set>`: one of its own
  (in its `minis` file: the usual case), or another package's or the shell's (`lowpoly.js`), which shows only where
  that one is listed (the cell stress test's `spatial.cell`; the check warns). The scan leaves out a package whose `icon`
  is in no such file. Without it its station has no miniature (the ring, the card and the plain glowing shape every key
  without one gets, in its colour). Its card on the page shows `icon.png` when the folder has one, else a plain tile in
  its colour (one of the app's own stories, one with an `order`, a story's card).
- `intro` (optional, `true` only, v185): an introduction, not one of the stories (the tutorial), as in `stories/list.js`.
- `order` (optional, a whole number, 4 December 2026): its place on the Stories screen ("The order" below).
- `engine` (optional, a whole number of 1 or more, v276; every package (`packages/*/story.json`
  all say 1), and the templates' way for a new story): `main.js` is the story's own code,
  which the shell puts together with its own shared parts when the story opens (`engine.js`, `HOST.engine`; "Put
  together when it opens" below). The number is the oldest engine `api` it works with; an older or missing engine is
  refused as a story too new for the app. Give it `needs` too: the shell release whose `engine.js` its text was built
  against (the number in `sw.js`'s `VERSION` at its build; `new.mjs` writes the build's floor, `needsFloor` in `tools/engine/story.mjs`, which has grown with every shared part since: 351 for the cell parts, 352 for the protein parts; never below 276), so an older shell, which cannot
  put it together or would put it together with older parts, shows its card as needing a newer app. The scan copies it into the index; `check.mjs` refuses another value.

## Miniatures (v190)

A package's sets in small: low-poly models, each at most 1,200 triangles, standing on the design room's table (every
listed package's, not the hidden ones) and, the one `icon` names, over its stations' rings in a shared room. Until v190
they were the shell's (`lowpoly.js`); now each story's are in its package, and adding a package with miniatures needs no
change to the shell, `tools/lowpoly/` or the design room.

- **The built file** (what the shell loads; `story.json`'s `minis`, `minis.js`): a classic script that adds entries to
  the global `LOWPOLY_MODELS` (`var LOWPOLY_MODELS = LOWPOLY_MODELS || {};`, then everything inside one function) and
  does nothing else when it runs. Each entry is `LOWPOLY_MODELS['<key>.<set>'] = { story: '<key>', set, name, shows, tris,
  build(THREE), card, icon }`: `build` returns a `THREE.Group` centred on x and z, standing on y = 0 and fitting a 1 x 1 x
  1 box (the caller scales it), with three.js r128 only, which r187 runs too (`tools/lowpoly/build.mjs` builds and
  counts it with r128); `tris` is its triangle count, exact; `card` (optional) is what
  the design room's card shows (its `tools/design/SPEC.md`, deleted with the room on 7 December 2026: `{ story, set, name, tris, id, shows, size, frame, params, views,
  reusedBy, reuses, file, manifest, note }`; without one the miniature is not on the table); `icon: true` on the one
  `story.json`'s `icon` names (a device without the package's entry in its index finds the icon by it). Every name
  starts with the package's key. It never needs the story's `main.js`: a station's icon shows for a story that is not
  loaded, and on a device whose list lacks it.
- **Its source** (the app's own packages, and the template's way): `src/minis.js`, a list of `def(...)` (kit b) or
  `add(...)` (kit a) calls with the helpers they need, and a line `// kit: a` or `// kit: b` naming the kit
  (`tools/lowpoly/kit-<x>.js`: the shapes, the materials and `def`, pasted before it). `node tools/lowpoly/build.mjs`
  builds every `packages/<key>/src/minis.js` (and the shell's `lowpoly.js` from `tools/lowpoly/shell.js`) into the file
  `minis` names, with each miniature's `card` from the catalogue (`src/props.json`: `{ "sets": [...] }` entries of
  `docs/props.md`'s shape, or `{ "handwritten": {...} }` for a hand-written story; a miniature with no entry gets a
  short card of its own name and shows) and `icon: true` from `story.json`. It builds each one with three.js in Node and
  fails on a wrong `tris`, more than 1,200, a name without the package's key or a missing field; `--check` says whether
  every file is current; `tools/engine/all.mjs` runs it too, and the relay's `--build` after a change to `src/minis.js`
  or `src/props.json`. A package may also ship a `minis.js` made another way (no source): the built file's contract is
  all the shell reads.
- **The harnesses** (`tools/lowpoly/harness-a.html`, `harness-b.html`, through `load.js`) put each source together as the
  build does, straight from `src/minis.js` (no build needed while editing; `?pkg=<key>` one package, `?built` the built
  files), and mark a miniature whose listed `tris` is wrong in red.
- **The shell**: `HOST.lowpoly(name)` loads the file that holds a miniature (`'<key>.<set>'` or a package's key: its
  `minis` file through `HOST.pkgUrl`, so a new version is fetched anew; the shell's own from `lowpoly.js`), each file
  once, by a script tag the shell owns; `HOST.lowpoly('*')` loads `lowpoly.js` and every listed package's (not hidden),
  each failure soft. A station's icon (shared.js, "station icons") asks for its file the first time it shows (again 30 s
  after a failure) and is the plain glowing shape in the story's colour until the file is here, then the miniature (built
  one a frame); every device that has the file shows the same one, from the same room keys (nothing about miniatures is
  in a room key). For a key this device does not list (*Not on this device*) it tries `packages/<key>/minis.js` and takes
  the entry marked `icon`, tinted in that card's grey; with no such file, the plain shape.
- **The design room** (deleted on 7 December 2026; the cards stay in the built files) loaded every listed package's file
  before it laid out its table (`HOST.lowpoly('*')`, at most 8 s; `takeCards`): each miniature with a `card` stood on its
  package's plate, the packages in the table's order before v190 and any other after them in the index's order.
  `tools/lowpoly/props.json` (until 7 December 2026 `tools/design/props.json`) keeps only the shell's own part of the
  catalogue (none yet).
- **Offline**: the service worker's install takes every listed package's `main.js` and its `minis` file; *Take all
  stories* takes every file of the package, the miniatures among them; the relay serves them as the rest of `packages/`.
- **The checks** (`tools/packages/check.mjs`): `minis` names a `.js` file of the package; every `add`/`def` name in it starts
  with `<key>.`; a package with `src/minis.js` names its `minis`; its own `icon` is one of its miniatures (another's is
  warned). With `--build` or `--load` (they run the package's code) it also builds each one with three.js in a Node
  sandbox: a field missing, a wrong `tris` or more than 1,200 fail, and `tools/lowpoly/build.mjs --check --only <key>`
  says whether the built file is current.
- **Names stay**: a miniature's name is `<key>.<set>` wherever it lives, so the design room's shared state (its moved
  miniatures, by name) and the stations' icons read the same before and after a story's miniatures moved.

## Discovery: packages/index.json

`node tools/packages/scan.mjs` writes `packages/index.json` from the folders (`--check` exits 1 when it is not current,
like the builds). It holds `{ "api": 1, "packages": [ { ...story.json, "fp": "<16 hex>", "files": { "<path>": "<16
hex>" } } ] }`, in the order below, then by key; `fp` is a hash of every file's own fingerprint (`files`), so a package's `fp` changes when
any of its files does. A folder whose `story.json` is missing or wrong, whose key is taken or reserved, or without
`main.js`, is left out with a line saying why (and `--check` fails while one is). `src/`, `README.md` and dot-files are
listed in `files` only if the story loads them (never: they are left out of `files`).

`bytes` (v185): the sum of its files' sizes, what taking it for offline use costs.

### The order: each story.json's `order`

Since 4 December 2026 each story names its own place (`packages/order.json` before, a hand-written list that every
new story's branch had to change): `"order"` in its `story.json`, a whole number (today's stories 10, 20, 30 ... 200,
so a new one fits between). The scan writes the index's `order`: the packages that have one, by it, ties by key, an
introduction (`intro`) always last; the entries list those first, then the others by key, and leave the field out
(the index's `order` carries it). The shell sorts `HOST.list` by it; the packages it names are the app's own (`app:
true` in their list entries), built first by `tools/engine/all.mjs`. A package without `order` is not one of the app's own:
it shows as a plain package card after them, by key. An `order` also needs `needs` (`check.mjs` fails one without, the
scan prints a line); a hidden story's `order` is left out of the index's. `"list": "experiments"` puts it on the
Experiments set. `version.json` lists no package.

## The shell

- `HOST.storyApi = 1`.
- At start, before the first story is chosen, the shell reads `packages/index.json` (`cache: 'no-store'`; a missing or
  bad file means no packages, quietly). Each package becomes an entry of `HOST.list` (after the app's own, `list:
  "stories"` only), of the Experiments set (`HOST.packages.experiments()`) or of the hidden packages (`HOST.meta(key)` finds both), with `pkg: true`, `base: 'packages/<key>/'`,
  `fp`, and `iconUrl` when it has `icon.png`. `HOST.listRev` changes when the list does. A hidden package shows on the
  page's Stories screen in developer mode (the headset's Stories screen is each story's own code and lists `HOST.list`
  only).
- `HOST.load(key)`: a package's file is `packages/<key>/main.js?v=<fp>`; everything else as for a story (fingerprint, the
  factory kept on failure). A package whose `api` is above `HOST.storyApi` or whose `needs` is above the shell's release is
  never loaded: its card says *Needs a newer version of the app*.
- A package whose index entry has `engine` is put together when it opens (`HOST.loadLate`): its `main.js` fetched as text,
  `engine.js` loaded, the program put together by `HOST.engine.assemble` and run from a Blob URL ("Put together when it
  opens" below).
- `HOST.pkgUrl(key, path)` gives `packages/<key>/<path>?v=<the file's fp>` (plain `packages/<key>/<path>` for a file not in
  `files`): a package loads its data, models and narration through it (`HOST.audio.narration` takes that address).
- The Stories screen (page and headset) shows a package's card like a story's: on the page with `icon.png` or the plain
  tile; in the headset as every story's card there, which has no picture (`tools/engine/e6_panels.js`, `drawLandCard`).
  A refused package's length line says *Needs a newer version of the app* (so the headset's card says it too).
- A story in more than one language returns `langs()` (`{ list, on, set }`, null until it can switch; the engine's return
  gives it from `src/text.json`): the headset's limited menu shows a button a language, named in itself, and the language
  stays the device's (`docs/agents/shell.md`, "The story's languages in the headset's menu"). Not a `story.json` field.
- A story returns `info` and `openStories(inStory)` (the declared hook, the modularity review's row 7; the engine's return
  gives both): `info` is `{ v: 1, chapters, end, chapterEnds, camera, building, inXR, stories, inStory }`, functions read
  when called; `openStories` opens the headset's Stories screen and says whether it is open. The shell reads a story
  only through them, never by a `peek` string; a story without them is given both by the shell's seam, `legacyInfo`,
  through its `peek` (v 0). `tools/packages/check.mjs` refuses a story the engine puts together without them, but the
  twelve in its `INFO_TODO` (`docs/agents/shell.md`, "What the shell reads of a story").
- `HOST.live` (a release taking over a running page) reads `packages/index.json` again with `stories/list.js`; a package
  whose `fp` changed is loaded fresh at its next start, exactly as a story whose file changed.

## The service worker

- `packages/` is fetched network first (`fresh`, checked with the server) and kept in a cache of its own,
  `networks-packages`, which a new `VERSION` does not clear (as `NARR`): a package changes without an app release, and a
  package opened once works offline. `packages/index.json` is never taken from the cache while the network answers.
  A file fetched fresh (`HOST.load`'s `&fresh=`) is kept at its address without `fresh` (v193), so it works offline too.
- So publishing a change to a package's files needs only the scan (`packages/index.json`); no new `VERSION` and no run
  of `node tools/release.mjs` (`version.json` has held no package since 4 December 2026).
  `node tools/packages/publish.mjs <key> "<what changed>"` does it for a package's author (`docs/agents/packages.md`,
  "Publishing a package's change").
- A package's own narration (`packages/<key>/audio/*.mp3`) goes through the same rule as the rest of its folder, never
  the app's narration cache.

## The relay

`packages` is an app folder served deep, as `examples/` (`APP_DIRS`, `APP_DEEP`), with the app's own types. Its scenes
API, uploads and saves never write to `packages/`.

## Shared rooms

A package runs at a station like a story (its key is the station's story). Its `collab.state()` is its own business:
`FORMAT` is the app's and does not change for a package; a package changes the shape of its state only together with a
field `v` in it that its `apply()` checks (an older copy on another device ignores a state of another `v`). A device
whose `packages/index.json` lacks the station's package shows the station as *Not on this device* and does not run it.

## The rules a package keeps (checked by `node tools/packages/check.mjs packages/<key>`)

The story rules of `AGENTS.md` hold for a package as for a story. The check reads `story.json` and `main.js` and fails
on: a missing or wrong field; `main.js` not calling `HOST.register('<key>', ...)` with its own key; `new AudioContext` or
`webkitAudioContext` (sound is the shell's: `HOST.audio`); `new THREE.WebGLRenderer` (`HOST.makeRenderer`);
`location.href =`, `location.assign`, `location.replace`, `history.pushState` (stories never navigate); `HOST.start(`
(`HOST.go`); `buttons[4]` (kept for extras, `extras/`); `eval(` or `new Function(` outside the engine's own `peek`; `.shell =
true` on anything (v268: only the shell's `home.js` marks its frame loop so, for `HOST.loading.wrap`); a draw
hook (`onBeforeRender`, `onAfterRender`) calling `getWorld*`, `lookAt`, `updateMatrix*`, `applyMatrix4`, `rotate*` or
`translate*` on the camera it is handed, in its own body or one call deep in a function of the same file (v228: in a
headset that camera is an eye; read `camera.matrixWorld`); a fetch or
import of anything not on the app's own origin (`http://`, `https://`, `//` addresses in code); a story that shares its
state in a room (`collabState`, its own or the shared one by `//#use`) with no `COLLAB_V` (the small faults, plan row MR,
row 6: except the 16 at version 0 by design since v371, `STATE_V0` in `check.mjs`, a list that only shrinks; a listed story
that has a `COLLAB_V` now gets a warning that its entry is stale, so its own branch still publishes and the entry goes at
the next release; `docs/agents/shared-rooms.md`, "A story's state version"); a source file that uses a `HOST` name outside the story
group ("What a story may use of HOST" below); a file over 16 MB, or the folder over 64 MB. It warns on a `main.js` over 4 MB and on a folder without `README.md`, and (7 December 2026,
`tools/packages/lint.mjs`, tested by `node tools/packages/test-check.mjs`) on what the story's own code shows of the rules
nothing else checks, each a `warn` line with its line in `main.js` and in the source file it came from, never a failure:
`random` (`Math.random` in a set's update or a frame function, or a clock that times a motion there; the flock, the robots
and the pass story's fish excepted), `alloc` (a `new`, an array or an object literal that every call of per-frame code
makes: a set's update, a draw hook, the story's own `frame`, `updateSets`, `exploreStep` ...), `traverse` (a walk there),
`timer` (a `setTimeout` or `setInterval` whose handle `dispose()` does not clear and that does not stop on `LOAD.gone`;
a short one-off, at most 1000 ms, that only sets a class, an attribute or a style of its own function's elements, a search
box's blur, is left out) and `sig` (the clock or the frame rate in a panel signature's first part); `// check: allow <kind>` on the line, the line
before or the line that starts the function lets a meant case through (`AUTHORING.md`, section 8). A `main.js` built
whole (no `engine` in `story.json`) gets a note instead: its own code cannot be told from the engine's. The engine's shared
parts themselves are read by `node tools/packages/check.mjs --engine` (each part of `tools/engine/e*.js` by itself, and
`kit.js`; each warning names its file, line and part; exits 0). With `--load` it also serves
the app, opens the package headless (as `tools/engine/same.mjs` does), waits for it to load, plays a moment, opens explore
mode and fails on any console error; since F1 (8 December 2026) it also paints the headset's main panel on the page as a
headset does (`panelTick(XR.main, now, true)`, and the foot), once during the story and once on each of explore mode's
tabs (`TABS`, each picked by `pickTab`), and fails on a throw there, naming the tab (`--shots` keeps each panel's picture);
no panel to paint (no `XR.main` or no `panelTick`) fails a story the engine puts together (`engine: 1`, which always has
one), once a page, and is a warning for any other.
A Playwright it cannot load is a failure that says how to get one (the checkout's `node_modules` link,
`PLAYWRIGHT_MODULE`). A `story.json` field that still says *FILL IN* (`tools/packages/new.mjs`'s placeholders) is warned.

## What a story may use of HOST

The modularity and code review, plan row MR, row 8 (17 December 2026). `tools/spec/surface.json` puts every `HOST` name
and every `HOST.collab` member in a group: story, shell or tools (`docs/spec/README.md`, "HOST's groups"). A story's own
code and the engine's parts use only the story group. `node tools/packages/check.mjs packages/<key>` fails on a source
file of the package (`src/**/*.js`, not the program the engine's parts go into) that uses a shell or tools name, a name in
no group, or a name whose `only` list leaves the story out; `node tools/spec/contract.mjs --only groups` checks every
file, the engine's parts and the shell's too. `only` is the older stories' seam: those stories may still use the name, a
moved story may not, and the list only shrinks. A name a story needs that is not in the story group is the shell's to
offer: ask for it (a line in `surface.json`, and the name in the shell), never reach past it. A use is written out as
`HOST.name` or `HOST.name.member` (an alias of one name, `const Co = HOST.collab`, is read): both checks fail a story's
code that reaches `HOST` in a form the groups cannot read, a whole-object alias (`const H = HOST`), destructuring
(`const { collab } = HOST`), `HOST` passed as a value (`f(HOST)`), `HOST?.a`, `HOST[name]` or `window.HOST` (`self.`,
`globalThis.`); `typeof HOST`, a test of it (`HOST && HOST.a`) and a parameter named `HOST` pass.

The story group (written by `node tools/spec/surface.mjs` from `surface.json`; a name not here is not a story's):

<!-- surface (tools/spec/surface.mjs: written from tools/spec/surface.json, never by hand) -->
| Name | Who may use it | Why |
| --- | --- | --- |
| `HOST.anchor` | every story |  |
| `HOST.arrange` | every story |  |
| `HOST.audio` | every story |  |
| `HOST.bench.ab` | every story |  |
| `HOST.bench.dry` | only studio |  |
| `HOST.bench.hold` | only drawlab |  |
| `HOST.bench.on` | only crowds, exposome, nmd, studio |  |
| `HOST.bodies` | only tutorial |  |
| `HOST.closePicker` | every story |  |
| `HOST.collab` | every story |  |
| `HOST.curKey` | only flock, pass |  |
| `HOST.dev.on` | only crowds, exposome, nmd, studio |  |
| `HOST.ended` | every story |  |
| `HOST.extras` | every story | the slot's own members stay open to stories as before; tool(), fps(), listed() and why() are the shell's (HOST.mods.load, the bench's signature, the cards and menu offering a developer tool) and the tools' |
| `HOST.flight` | only studio |  |
| `HOST.flightLoad` | only studio |  |
| `HOST.focus` | every story |  |
| `HOST.globe` | only airports | read behind a guard, never set (host.json: optional): airports' leftover |
| `HOST.go` | every story |  |
| `HOST.home` | every story |  |
| `HOST.inputs` | every story |  |
| `HOST.landingVR` | every story |  |
| `HOST.link` | every story |  |
| `HOST.list` | every story |  |
| `HOST.listRev` | every story |  |
| `HOST.makeRenderer` | every story |  |
| `HOST.menu` | every story |  |
| `HOST.menuPage` | every story |  |
| `HOST.meta` | every story |  |
| `HOST.mode` | every story |  |
| `HOST.needBodies` | every story | a story asks for people's bodies (tools/engine/SPEC.md) |
| `HOST.notes` | only drawlab |  |
| `HOST.occlusion` | only studio |  |
| `HOST.openPicker` | every story |  |
| `HOST.packages` | every story |  |
| `HOST.panels` | every story |  |
| `HOST.picking` | every story |  |
| `HOST.pkgUrl` | every story |  |
| `HOST.progress` | every story |  |
| `HOST.register` | every story |  |
| `HOST.room` | every story |  |
| `HOST.session` | every story |  |
| `HOST.setUrl` | every story |  |
| `HOST.sfx` | every story |  |
| `HOST.slides` | every story |  |
| `HOST.xr` | every story |  |
| `HOST.xrEyes` | every story |  |
| `HOST.xrPose` | every story |  |
| `HOST.collab.body` | only studio |  |
| `HOST.collab.cameraMode` | only studio |  |
| `HOST.collab.code` | only ppicell |  |
| `HOST.collab.color` | only pass, studio |  |
| `HOST.collab.effect` | every story | a story's one write to the room (tools/packages/AUTHORING.md) |
| `HOST.collab.heads` | only studio |  |
| `HOST.collab.hideOthers` | only studio |  |
| `HOST.collab.id` | only flock, pass, studio |  |
| `HOST.collab.joined` | only flock, pass, studio |  |
| `HOST.collab.keypad` | only cdk5, exposome, studio |  |
| `HOST.collab.live` | every story |  |
| `HOST.collab.liveClaim` | only studio |  |
| `HOST.collab.liveNode` | only studio |  |
| `HOST.collab.liveRelease` | only studio |  |
| `HOST.collab.liveSound` | only studio |  |
| `HOST.collab.log` | only drawlab, studio |  |
| `HOST.collab.members` | only studio |  |
| `HOST.collab.menu` | only tutorial |  |
| `HOST.collab.mine` | every story |  |
| `HOST.collab.mirroring` | every story |  |
| `HOST.collab.name` | only studio |  |
| `HOST.collab.now` | only dive, flock, pass, studio |  |
| `HOST.collab.outOn` | only studio |  |
| `HOST.collab.persons` | only studio |  |
| `HOST.collab.press` | every story |  |
| `HOST.collab.ray` | every story |  |
| `HOST.collab.relayFind` | only ppicell, studio |  |
| `HOST.collab.relaySaw` | only ppicell, studio |  |
| `HOST.collab.stationLock` | only studio |  |
| `HOST.collab.trackers` | only studio |  |
| `HOST.collab.via` | only ppicell |  |
<!-- /surface -->

## Frame time in a headset: a checklist (details: `docs/agents/stories.md`, "Frame time in a headset")

A headset draws 120 times a second (8.33 ms a frame). Before a story is called done: no whole panel card repainted and
uploaded while it runs (live numbers go after `\u0001` in the signature, a band or patch, at most once a second); the
pointer's label only through the engine's `xrTip`; no pick or walk of every object each frame, picks sampled at load or
given a time budget; see-through layers and triangles within a measured budget; neighbouring meshes joined into one draw;
nothing allocated in `update` (`check.mjs` warns where it can see one); heavy work in load steps, not in a seek's or explore's first frame. Measure it with
`node tools/bench/bench.mjs run <plan>` on a Quest 3 (healthy: mean 8.33 ms, p95 about 9.1, 0 to 5 missed of 1,200);
until then it is untested on a device.

## Writing one

The author's guide, `AUTHORING.md` beside this file, walks the whole way with hello's examples, and `DRAWING.md` says
how much a story can draw in a headset. `tools/packages/template/` is a package's `src/` (its `minis.js` an example
miniature: rename `yourkey`): copy it to `packages/<key>/src/`, rename, and `node
packages/<key>/src/build.mjs` writes `packages/<key>/main.js` from the app's kit (`tools/engine/kit.js`), the shared engine
parts (`tools/engine/`), the default engine files (`tools/engine/defaults/`: the template holds only its chapters and
explore mode) and its own sets and story, as the built stories are made (`docs/agents/stories.md`). The built
`main.js` is in the form its `story.json` asks for: with `"engine": 1` (the template's README says to give it) the
story's own code, put together by the shell when it opens, so the app's later changes to the shared parts reach it with
no build ("Put together when it opens" below); without, the whole program, which the app's later changes reach only when
its author builds it again. `packages/hello/` is the example (on the Experiments set, or `#hello`), in the new form.
`node tools/packages/new.mjs <key> [--globe | --net | --cell | --protein | --body] [--set <name>] [--title "..."] [--build] [--root <dir>]` (8 December 2026; `--net` 9 December, V3, the network story starter; `--cell` and `--protein` 9 December, S1 and S2, the cell and protein starters, networks-v351 and v352; `--body` 9 December, S3, the body starter, `needs` 353)
does the copying and renaming: it refuses a key that is not one or that `stories/list.js`, the address or a folder
already has (with `--root` too: the app's own keys stay taken), and a set's name that is no plain name or one the
timeline, the data or JavaScript keeps (`constructor` among them), copies the template (or `template-globe`, `template-net`: a network on the shared viewer, made from a seed, `template-cell`: the shared cell with proteins placed where each is documented, `template-protein`: proteins from their structure files, copied with their built files from `packages/ppicell/models/`, or `template-body`: the LBI tour's figure with the organs placed by anatomy inside it) to `packages/<key>/src/` with its set and data renamed for the key
(`<KEY>_DATA` in `sets/data.js`, a test of it in `src/test-data.mjs`), writes `story.json` (hidden, `engine` 1, the
lowest `needs` the template's parts allow, the fields it cannot know as `FILL IN`, which `check.mjs` warns about) and a
`README.md`, and with `--build` builds and scans (`AUTHORING.md`, "Start here"; its test `test-new.mjs`).

### Put together when it opens (`engine`, v276)

A package whose `story.json` says `"engine": 1` keeps in its `main.js` only its own code: its build leaves each line
`//#use name name ...` in, puts a line `//#from <area>` before each engine file's text (the parts file,
`tools/engine/<area>.js`, its `//#use` lines name) and pastes neither the parts nor the kit. The shell puts the program
together each time the story opens, with `assemble()` of `tools/engine/late.mjs` (the same function in `engine.js`): each
`//#from` line is taken out, each `//#use` line replaced by its parts as the build did, and the first line `//@@KIT@@`
(which part `K` brings) by the kit. So a change to a shared part reaches the story at its next opening, with no change to
its files (a shell release: `engine.js` is a shell file). The program put together is byte for byte what the build
wrote before (each build's `--check` proves it, with `late.mjs` and with `engine.js`; `--full <file>` writes it);
`check.mjs` reads the program put together. The writing, the check and the proof are one module every build ends with,
`tools/engine/story.mjs` (`build({ src: here, sets })`): the form follows `story.json`'s `engine`. An engine file that
ends in a `//#use` line with no newline after it cannot take this form byte for byte (its last part runs into the next
file in the whole program); the build says so. In the form since v276: airports; since the first batch after it (4
December 2026): hello, cellstress, crowds, proteins, spatial, micro, mutation, ovary, qubits, soil, topo, zoom; since
the second: cdk5, dive, endo, exposome, flock, landing (removed in v292), nmd, pass, pet, ppicell, robots, tutorial. Since slice S1: lbi,
whose kit's head comment of its own became the shared kit's (its program differs from its old `main.js` by that comment
line and two blank lines). No built story is built whole any more.

### What a story fills, states and hears (slices S1 to S6)

A story put together when it opens changes what the shared headset code (`tools/engine/e5_xr.js`) and panel code
(`e6_panels.js`) do for it in three ways, never by replacing a part it does not mean to (the owner, 4 December 2026:
every story gets a better part with no change on its side):
- It fills a hook: it declares one of these names itself, and does not take that part (`//#use`), whose text is the
  default. e5_xr: `xrPlaceLife(v)` (places the scene life size round you and says true; the shared `xrPlace` then
  returns), `xrCap(R0, ...)` (the scene's scale from the one the view asks; `xrCap~2` keeps it clear of your head),
  `xrLifeHome()` (a life-size scene back home: a new wearer, Recenter), `xrLabelH` (a label's height over its point),
  `pickRay(o, d)` (what the ray picks), `xrSceneHit(c)` (what the ray hits in the scene: a hover object), `xrGrabScene(c,
  h)` (the grip on the scene, true when the story took it), `xrCarryScene` (the scene while carried), `xrSticks()`
  (whether the thumbsticks spin and zoom now), `xrTip` (the tip at what the ray points at), `xrPosed(frame, ref, pose)`
  (after the head's pose each frame), `xrPointed(frame, ref)` (after the rays have pointed), `xrMinD()` (how close the
  headset may zoom), `xrStars(on)` (the stars in the headset; `xrStars~2`: none, a sky or room of the story's own;
  `xrStars~3`: faint in VR, none in AR or on the page, the tutorial; `xrStars~4`: no stars at all, robots). e6_panels: `drawScenesPane`,
  `drawExplorePane`, `drawFootX` (the footer's buttons in explore mode), `numRow`, `xrHint`; since step 13 (v309)
  `sigMainX()` (explore mode's part of the main panel's signature; the part: the tab, the scene, the controls and each
  field of `XDEF`) and `drawTabPane(ctx, P, x, y, W, bottom)` (explore mode's pane for `X.tab`; the part: `drawPane`,
  from `PANES`; soil's own draws its Scenes tab with `drawScenesPane` and the rest with `drawPane`).
- It states a value the parts read: `XR_NEAREST` (a number, the view's distance: `xrMinD` gives it, the sticks and Zoom
  stop there, `xrPlace` places explore mode no nearer), `XR_FARTHEST` (a number: the sticks and Zoom stop there; else
  40), `XR_DRAG_LAT` (a flag: a globe, turned east-west over max(0.3, cos(latitude))); since S2 (v283) `XR_PICK_SET` (a
  set key: where `xrTip` hangs the tip, `xrBallHit` places a pick and `xrTip~3` and `xrSceneHit~2` look one up; else
  `X.scene`), `XR_MIN_SET` (a set key: whose views `xrMinD` takes the closest of; else `X.scene`'s), `XR_MIN_SKIP` (a view
  name `xrMinD` leaves out) and the function `xrMinNear()` (the story's own nearest distance now, 0 for none: `xrMinD`
  gives it first, then `XR_NEAREST`, then the closest view). Since step 13 (v309) `COLLAB_V` (a number, the shared
  state's `v`: `collabState` sends it and `collabApply` takes only a state of the same; unstated, no `v`, as soil) and the
  function `sigMainXS()` (an array of terms `sigMainX` adds after XDEF's fields: what the panes show beyond them, soil's
  `XR.on`). Later slices add names.
- It takes a variant that needs names of its own (hooks.mjs `VARIANT_NEEDS`; `--check` fails a story that takes one and
  does not declare them): `xrTip~3` and `xrSceneHit~2`, for a story that picks by index (lbi, nmd), need `pickRay(o, d)`
  returning an index (-1 for none), `xrPickAt(i)` (where pick i is in its set's frame) and `xrTipText(i)` (the tip's
  lines, or null).
- It hears a moment: `xrOn('enter', fn)` (a headset session begins, after `xrEnterScene`'s own lines), `xrOn('end', fn)`
  (it is over, after `xrEnded`'s) and, since S2, `xrOn('reset', fn)` (the reference space was reset: the shared
  `xrOnReset(ev)` sets `XR.needRecenter` and then calls `fn(ev)`; robots), with the part `xrOn` taken; the listeners live
  on the story's `XR`.
- It answers a moment by kind (since S3, v284): functions the shared parts call by name, each testing the story's own
  kind. `xrPressOwn(c, h)`, asked first by `xrPressScene`, true when it took the press (then no globe drag starts; dive's
  ladder and pass's sea say true for their kind, flock, robots and the tutorial to every press); `xrDragOwn(c)`, from
  `xrDrag`, every frame while a press that is not a globe's is held, a panel's too (dive, pass); `xrReleaseOwn(c, p)`,
  asked first by `xrReleaseScene`, true when the press was its own (dive, pass); `xrClick(c, p)`, a globe press let go
  unmoved, in place of the pick's click (lbi, nmd; a dragged press clicks nothing). Named functions, not `xrOn`
  listeners: each moment needs one answer, and the drag runs every frame.
- It shapes how it is pointed at (since S4, v285): what its `xrSceneHit(c)` returns may carry `dist` (the ray's length,
  where it is not the distance to `point`: flock's sky, the tutorial's floor in its set's frame) and `hk` (a tick key the
  shared `xrPoint` ticks on as the ray comes onto it, where no panel button gives one: the tutorial's node); without them
  the ray ends at the point and ticks only on panel buttons. A stated `xrDot(c, hit)` draws the dot its own way once its
  place is set and returns true (robots' dot lies flat on the floor); false, or unstated, the dot faces you as before.
- It states its part of the panels (since S5, v286), each drawn on a redraw unless said: `XR_CARRY` (what the grip
  carries in `xrHint`'s line; else 'the scene'); `sigFootS()` and `sigFootX()` (its terms in the footer's signature,
  after its `'s'` and in place of `X.turn` after its `'x'`; `sigFoot` runs every 60 ms at most, so keep them as cheap as
  the story's own line was); `xrWhole()` (the footer's Whole scene button; else the scene's default view); `xrTitle()`
  (the main panel's name; else `XR_TITLE`); `drawMainFoot(ctx, P, story)` (under the story's or explore mode's pane, not
  the Stories cards; else a line and the hint under the story); `XR_TABS` (optional `px`, `inset`, `gap`, `foot`,
  `name(n)` for the tab strip: 24, 10, 88, 34 and the name in `TABS`); `storyElDrawn(P, el, b)` after each element of
  the story pane and `drawStoryEnd(ctx, P, x, y, W)` under its last. The tab is still picked by the story's own `pickTab`
  and its pane drawn by its own `drawTabPane` (since step 13 also a hook, above).
- It states how its scene is placed (since S6, v287; read by the shared `xrPlace` every frame in a headset):
  `xrSize(d)` (the scene's scale for the view's distance, before `XR.size`; else `XR.baseR` x clamp((3.6 / d)^0.85,
  0.12, 10); cdk5 its map's law), `xrHitR(d)` (the ray's ball in scene units; else 1.15 d / 3.6; cdk5 the map's reach)
  and `xrStand(dt)` (run last: brings the weight of standing inside, `XR.inW` 0 to 1, up to date and returns the inside
  view to stand in, or false; take the part `xrStandIn` with it, which blends the pose to that view: the view's camera
  point at your eyes, `XR_IN` m a unit, a number, else 1.25, the ray's ball to 3 units; it never writes the view; cdk5's
  map, the exposome's cloud). `xrPlace` sets `XR.target` and `XR.globeBase` before `xrCap` and the pose before `xrStand`.
  Never put the weight or the view in `collab.state()`.
Since S6 no story replaces a shared part of `e5_xr` or `e6_panels` other than to fill a hook (hooks.mjs: `TODO` and `OWN`
empty).
The typeof rule: a part reads a stated name only with `typeof <name>` on the same line and its default inline
(`typeof XR_NEAREST === 'number' ? XR_NEAREST : ...`; a function: `typeof f === 'function' ? f(...) : ...`), because
`assemble()` pastes only the parts a story names (an older text on a newer `engine.js` would miss a default kept as a part
of its own) and a `const` read without `typeof` before it is set throws. A stated function is a `function` declaration; a
stated value a top-level `const` no part reads at top level.
`tools/engine/hooks.mjs` lists all of it (`HOOKS`, `STATED`, `TODO`: the replacements still to share, a baseline that only
shrinks; `OWN`: those that stay a story's own, each with its reason; `VARIANT_NEEDS`: a variant part's contract) and
checks it: `node tools/engine/hooks.mjs [key ...] [--check]` prints each story's replaced names as hook, todo, own or NEW;
`--check` (in `tools/engine/all.mjs --check`) fails on a TODO or OWN pair no longer replaced and on a part's line that reads
a stated name without `typeof`, and on a story that takes a variant of `VARIANT_NEEDS` without declaring a name it needs;
a NEW replacement only warns, and `check.mjs` prints a package's list as a note.

A hand-written package is allowed too: `main.js` written by hand, no `src/` build (`src/` is optional; the checks are
the same, on `main.js` itself). Edit `main.js`, then `node tools/packages/scan.mjs`. A `src/` may still hold miniatures'
sources (`src/minis.js`, `src/props.json`: `node tools/lowpoly/build.mjs`).
