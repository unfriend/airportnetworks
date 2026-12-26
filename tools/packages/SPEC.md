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
`stories`, `all`, `lobby`, `experiments`, `earlier`). `node tools/packages/scan.mjs` reads this list from here.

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
- `earlier` (optional, `true` only, networks-v404; only with `"list": "experiments"`): its card is on the third set, *Earlier
  experiments* (`#earlier`), which a card on the Experiments set opens, not on the Experiments set itself. Nothing else
  differs: it is an experiment to `HOST.packages.experiments()`, `HOST.stories()`, a shared room, the performance run and the
  tools, and to a shell from before v404, which shows it among the Experiments. A new story does not set it (`new.mjs` never
  writes it); `check.mjs` fails one without `list: "experiments"`.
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
- `aside` (optional, `true` only, 23 December 2026; only with `engine`): the program put together runs from an address the service
  worker answers instead of a Blob, so that the browser compiles it off the main thread (`HOST.loadAside`, "The shell"
  below). For a big program whose first opening must keep a headset's frames; an older shell ignores it. `check.mjs` refuses it without `engine`.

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
Experiments set, `"earlier": true` too on the one behind it. `version.json` lists no package.

## The shell

- `HOST.storyApi = 1`.
- At start, before the first story is chosen, the shell reads `packages/index.json` (`cache: 'no-store'`; a missing or
  bad file means no packages, quietly). Each package becomes an entry of `HOST.list` (after the app's own, `list:
  "stories"` only), of the Experiments set (`HOST.packages.experiments()`; `earlier: true` on those whose card is on the set behind it) or of the hidden packages (`HOST.meta(key)` finds both), with `pkg: true`, `base: 'packages/<key>/'`,
  `fp`, and `iconUrl` when it has `icon.png`. `HOST.listRev` changes when the list does. A hidden package shows on the
  page's Stories screen in developer mode (the headset's Stories screen is each story's own code and lists `HOST.list`
  only).
- `HOST.load(key)`: a package's file is `packages/<key>/main.js?v=<fp>`; everything else as for a story (fingerprint, the
  factory kept on failure). A package whose `api` is above `HOST.storyApi` or whose `needs` is above the shell's release is
  never loaded: its card says *Needs a newer version of the app*.
- A package whose index entry has `engine` is put together when it opens (`HOST.loadLate`): its `main.js` fetched as text,
  `engine.js` loaded, the program put together by `HOST.engine.assemble` and run from a Blob URL ("Put together when it
  opens" below). With `aside` too, and a service worker in charge: from `packages/<key>/aside.js?v=<fp>&n=<time>-<random>`, an address no
  server has (`check.mjs` refuses a file of that name there), put into the packages' cache for the moment (`HOST.loadAside`); from the Blob where that cannot be.
- `HOST.pkgUrl(key, path)` gives `packages/<key>/<path>?v=<the file's fp>` (plain `packages/<key>/<path>` for a file not in
  `files`): a package loads its data, models and narration through it (`HOST.audio.narration` takes that address).
- The Stories screen (page and headset) shows a package's card like a story's: on the page with `icon.png` or the plain
  tile; in the headset as every story's card there, which has no picture (`tools/engine/e6_panels.js`, `drawLandCard`).
  A refused package's length line says *Needs a newer version of the app* (so the headset's card says it too).
- A story in more than one language returns `langs()` (`{ list, on, set }`, null until it can switch; the engine's return
  gives it from `src/text.json`): the headset's limited menu shows a button a language, named in itself, and the language
  stays the device's (`docs/agents/shell.md`, "The story's languages in the headset's menu"). Not a `story.json` field.
  It returns `words()` too, its name in the language on show for the page's top bar and the browser's tab (the engine's
  return gives it from `src/text.json`'s `name` and `name.sub`), and calls `HOST.chrome(HOST.picking)` as the language changes.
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
the next release; `docs/agents/shared-rooms.md`, "A story's state version"); a sound cue in `src/timeline.json` whose name is
no sound of `sfx.js`'s, an extra's or the story's own `SFX_LIB.define` (24 December 2026: it would play nothing; not
checked where there is no `sfx.js`); a source file that uses a `HOST` name outside the story
group ("What a story may use of HOST" below); a file over 16 MB, or the folder over 64 MB. It warns on a `main.js` over 4 MB and on a folder without `README.md`, and (7 December 2026,
`tools/packages/lint.mjs`, tested by `node tools/packages/test-check.mjs`) on what the story's own code shows of the rules
nothing else checks, each a `warn` line with its line in `main.js` and in the source file it came from, never a failure:
`random` (`Math.random` in a set's update or a frame function, or a clock that times a motion there; the flock, the robots
and the fish of the pass story and its remake excepted), `alloc` (a `new`, an array or an object literal that every call of per-frame code
makes: a set's update, a draw hook, the story's own `frame`, `updateSets`, `exploreStep` ...), `traverse` (a walk there),
`timer` (a `setTimeout` or `setInterval` whose handle `dispose()` does not clear and that does not stop on `LOAD.gone`;
a short one-off, at most 1000 ms, that only sets a class, an attribute or a style of its own function's elements, a search
box's blur, is left out) and `sig` (the clock or the frame rate in a panel signature's first part); `// check: allow <kind>` on the line, the line
before or the line that starts the function lets a meant case through (`AUTHORING.md`, section 8). A `main.js` built
whole (no `engine` in `story.json`) gets a note instead: its own code cannot be told from the engine's. The engine's shared
parts themselves are read by `node tools/packages/check.mjs --engine` (each part of `tools/engine/e*.js` by itself, and
`kit.js`; each warning names its file, line and part; exits 0).

Since 25 December 2026 it also refuses, as the build does (`tools/engine/names.mjs`), a name written in words that nothing
declares: a set's view (in `cam(...)`, `view(...)`, `showView(...)` or a camera event of `src/timeline.json`), a control or
a value of one (`setCtl(...)`, `sceneCtl(...)`, `ctlOf(...)`, a pane row's `ctl: [...]`) and a param an `XDEF` control's
`param` or `exploreMore` drives. Since 26 December 2026 also a param the timeline moves or gives a start, where no set declares
it and its name stands nowhere in the story's code, and the place of a label or a sound (`set`, `at`) that is none of its set's
`anchors`. The app would take the default view, the set's middle, or do nothing, without a word. What the text does not
say for sure is unknown, and nothing unknown is refused. So a set's views, controls, params and anchors are read only from the object
it is given (`Object.assign(set, { ..., update })`, or the one its function returns), and count as unknown when something is
put into them, taken out or assigned later, in the set or by another file; when the object goes through a function that names
them; and when they are worked out in code. The story's own tables are read with them: `VIEW_KEY` (the control `showView`
sets), `OWN_CTL` (controls beside the sets'), `DEF_MORE` (params beside the sets'). A `setCtl`, `view`, `ctlsOf` ... of the
story's own that does something else than the engine's is left alone. What stays unknown is asked of the running story
(`--load`). A fault known and not yet mended can stand in `NAME_TODO` there, and is then a warning; the list only shrinks.

It warns of a set nothing shows: no fade of the timeline, no scene of `SCENES`, no other mention. A film that shows its sets
by the way itself (`TRIP`, `wayStep`) cannot be read so: there only `--load` warns, of a set that was on show at no moment of
the story played through and in no explore scene.

With `--load` it also serves the app, opens the package headless (as `tools/engine/same.mjs` does), waits for it to load,
plays every chapter and the end into explore mode, opens every explore scene, and fails on any page error, console error or
failed file. It paints the headset's main panel on the page as a headset does (`panelTick(XR.main, now, true)`, and the
foot): once during the story, on each of explore mode's tabs (`TABS`, each picked by `pickTab`), and on every tab in every
other scene, and fails on a throw there, naming the scene and the tab (`--shots` keeps the pictures of the first ones). No
panel to paint (no `XR.main` or no `panelTick`) fails a story the engine puts together (`engine: 1`, which always has one),
once a page, and is a warning for any other. An error is told with the author's own file and line (`tools/packages/where.mjs`:
the program's line found again in the sources, an engine's line with its part and the author's line that called it).

It also looks at the running story (`tools/packages/look.mjs`, on the first page size only):

| What | Told as | How it is found |
| --- | --- | --- |
| a picture of one colour, black or any other, for 4 s or more while a set stands in the view, or in an explore scene | refused | the drawn picture, made small (48 by 30 cells), every 2.4 s of the story |
| a control's param no set has (a set's `explore()`, `XDEF`'s `param`, `exploreMore`), a view, control or value by a name no set has | refused | the scene's controls asked, against the params and views the sets really have |
| a view that holds nothing for 4 s or more, or in an explore scene: a set is on show and no part of it is in the picture | a warning | the bounds of what is on show against the camera; where that says no, the picture with the sets and without them |
| a view that leaps: everything on show starts to move at once, is at least an eighth of its distance further within 0.7 s, and stops | a warning | the story played without drawing, 15 frames a second; a move that takes its time never starts so fast, and a cut in the dark, or as another set comes on, does not count |
| a set that looks different when the story is jumped to a moment and when it is played up to it | a warning | eight moments or more, one for each set: every number of the sets (places, colours, uniforms, arrays) as the walk reached them and again jumped to, the last first; where they differ, the two pictures, and a warning when a fiftieth of the picture does |
| a param a set's `update` reads that no set declares; a set never shown | a warning | the update asked with a watched list of params; of the sets the sources show nowhere, and of every set of a film, those that were on show neither in the walk nor in any scene |
| words that are not the ones the recording was made from, or lines at other times | a warning, with the sentence | `src/recording.json` (`tools/voice/README.md`, "The words a recording was made from"); `tools/voice/check.mjs` refuses it |

A refusal is a thing that is never meant. A warning may be: look at the moment it names. The flock, the robots, the pass
story's fish and the tutorial's guide live rather than follow the time (`AGENTS.md`; `LIVE` and `SEEK_MOVING` in
`tools/packages/lint.mjs`), so a moment that shows one is not compared, and no leap is looked for in the flock and the
robots, whose things start and stop by themselves. What only a headset shows (a leap of its own placing, a view past the
wearer's head) is not seen here.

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

What each name does (the second modularity review's row 7, plan row MR2, 20 December 2026): every story name, story form and
story member in `surface.json` has a `does`: what it is, its arguments and return, and when a story may call it, read
from the shell's code; `node tools/spec/surface.mjs --check` (one of `node tools/checks.mjs`'s) fails one without. It is
the written behaviour a rewrite of the shell keeps. `HOST.xr`, `HOST.room` and `HOST.anchor` list a story's members
one by one (`forms`) and say `rest: "shell"`: a member not listed is the shell's, so a new member the shell adds is not a
story's until its row is written, and a story's file that uses one fails both checks. A story writes a `HOST` name
(`HOST.a = ...`, `+=` and the like, `++`, `delete`, a destructuring or `for` target) only where its entry says
`w: true`: today `session`, `mode` and `landingVR`, which the engine's headset code sets as its session starts and ends;
any other write fails both checks. `HOST.a.b = ...` needs `w: true` on the form, or on the `HOST.collab` member (none
has it). A `does` under 30 characters fails as one missing: a guard against a placeholder, not a judge of the text.

The story group (written by `node tools/spec/surface.mjs` from `surface.json`; a name not here is not a story's):

<!-- surface (tools/spec/surface.mjs: written from tools/spec/surface.json, never by hand) -->
| Name | Who may use it | What it does |
| --- | --- | --- |
| `HOST.anchor` | every story | The headset's anchors as they hold a story's scene, and a shared room's station in their place (index part 08). The members below are a story's; any other member is the shell's. |
| `HOST.anchor.again` | every story | again(): Place again: forgets the place; the story puts its scene in front of you, then it is anchored there. |
| `HOST.anchor.frame` | every story | frame(f, ref): called once a frame from the story's headset loop (it also makes or restores the anchor when one is wanted): the anchored frame's pose in the session, { p, yaw }. At this story's live station in an aligned shared room (or an All stories circle's cards), the station's spot at eye height facing its way, { p, yaw, room: true }. null while anchored mode is off, with no session, frame or ref, while paused (the headset taken off) or before the anchor is made; while the anchor is not found yet or tracking is lost, the last pose it had (null at first). |
| `HOST.anchor.held` | every story | held(): true while a story must not re-place anything (anchored and placed, or at its station in a room). |
| `HOST.anchor.locked` | every story | locked(kind): true while the grip may move nothing of kind ('panel' the panel, 'shell' the shell's own things, any other the scene). Always true for 'shell' (the shell's things never move the scene behind them). In a shared room it is HOST.room.gripLocked(kind): true away from this story's live station, under the station's or the room's lock, or in presenter mode; out of a room, true while anchored mode is on. |
| `HOST.anchor.on` | every story | on: true while anchored mode is on (a getter). |
| `HOST.anchor.saved` | every story | saved(): the arrangement saved with the place, { off, s, pp, pr, q, pq }, or null (at a station, the room's). |
| `HOST.anchor.status` | every story | status(): one line for the Stories screen (anchored, found or not). |
| `HOST.arrange` | every story | A story's copies (arrangements laid over its timeline; index part 24). current(key): the copy laid over that story now, { name, A, at } or null; url(name, p): a promise of a blob address of one of the copy's files (the engine's parts). The studio also lists, reads, saves and opens copies: list(fresh), read(name), save(name, A), open(key, name, edit). |
| `HOST.audio` | every story | The shell's sound (index part 04); a story never makes its own AudioContext. narration(url, hooks): the story's narration player, { sync(want, t), follow(t), seeked(), label(), on(), pos() }; toggle(): the Sound button's press (in a headset, the narration switch); muted: this device's mute now; fx(): the shell's AudioContext while Web Audio may play, else null (sound effects go through it). |
| `HOST.bench.ab` | every story | ab(name, dflt): a bench job's switch for an A/B round, its value while bench mode runs a job that sets it, else dflt. |
| `HOST.bench.dry` | only studio | dry(): true while a bench job asks the studio for a dry run (no scene saved). The studio only. |
| `HOST.bench.hold` | only drawlab | hold(): true while a bench job runs or ends: the story holds its own automatic steps. The draw lab only. |
| `HOST.bench.on` | only crowds, exposome, nmd, studio | on(): true while bench mode is on (the developer's headset bench). |
| `HOST.bodies` | only tutorial | The people's bodies module (bodies.js, loaded on demand; HOST.needBodies() first). grip(side, wrist, aim, out, k): a hand's grip pose [x, y, z, qx, qy, qz, qw] in out; point(B, name, I, out): a named rest point of a body, or null. The tutorial's guide only. |
| `HOST.chrome` | every story | chrome(stories): writes the page's top bar and the browser tab's title again: stories true for the Stories screen, false for the story on show, whose words hook (what a story returns) gives its name in another language than story.json's. A story calls it with HOST.picking as its language changes, once it is on show; the page only, nothing in a headset. |
| `HOST.closePicker` | every story | closePicker(): closes the page's Stories screen (index part 21). Any time; nothing when it is closed. |
| `HOST.collab` | every story | The shared room's client (shared.js). A story reads only its story members (the table below) and writes nothing but effects, through effect(type, data). |
| `HOST.curKey` | only flock, pass | The key of the story on show (a string, null before the first). Read only; the flock and the pass story compare it with their own key. |
| `HOST.dev.on` | only crowds, exposome, nmd, studio | on(): true while developer mode is on. Four older stories show developer rows by it. |
| `HOST.ended` | every story | ended(): the story tells the shell its story part reached its end (index part 21). true when Repeat takes over: after 1.5 s on the last picture the shell plays the story again (Repeat one) or starts the next story of the list, passing an introduction by (Repeat all); the story then just stops. false, and the story opens explore mode as usual, with Repeat off, the Stories screen open, while a performance run or a bench job holds the story, or at this story's station in a shared room. Called once at the end. |
| `HOST.extras` | every story | The extras' slot (extras/, index part 11). claims(src, kind): true when the extra holding the controllers claims that input source (kind 'select', 'squeeze' or any): the story then leaves it alone. The studio's goggles also read list(), meta(key) (an entry or null), load(key) (a promise of the extra's api or null) and start(key, why) ('' when it started, else why not). (the slot's own members stay open to stories as before; tool(), fps(), listed() and why() are the shell's (HOST.mods.load, the bench's signature, the cards and menu offering a developer tool) and the tools') |
| `HOST.flight` | only studio | The VR goggles' game (flight.js, loaded by HOST.flightLoad()): the studio's goggles prepare, start and stop it (prepare, on, off, shown, owner, page, pageFrame, state, status, wear, WEAR, whyNot, id). Undefined until loaded. |
| `HOST.flightLoad` | only studio | flightLoad(): loads the VR goggles' game, HOST.mods.load('flight'); a promise. The studio's goggles, before HOST.flight. |
| `HOST.focus` | every story | focus(): true while the page shows the 3D alone (focus mode: no panels on the page). Read in a story's resize, GL.bare = !!(HOST.focus && HOST.focus()). |
| `HOST.globe` | only airports | Never set: airports reads it behind a guard (host.json: optional). Nothing to call. (read behind a guard, never set (host.json: optional): airports' leftover) |
| `HOST.go` | every story | go(key): switches to another story from inside a story, deferred (setTimeout 0), as a press of its card or link would. Use it, never HOST.start, from a story's own handlers. |
| `HOST.home` | every story | The shell's headset Stories screen (home.js). api: its version (2 and up: it hosts the cards); hosted(hook): called once each session frame, the last line of the story's headset loop, with { open, inStory, rig, back, hover } while the story shows it; detach(rig): takes the cards off the story's rig before the story is disposed. |
| `HOST.inputs` | every story | The controllers' input sources the old story had, taken at a change of story in a headset session (HOST.cur.inputs()); read once by the new story's xrAdopt so it keeps the same controllers. Read only. |
| `HOST.landingVR` | every story (may write it) | True while a headset session the start page began should open the story's own Stories screen first (the start page's no-home path). The engine reads it as the session starts and sets it false once used or when the session is refused (w). |
| `HOST.link` | every story | link(address): the one way out of the app (index part 15); https only, a new tab, and in a headset the session ends with its place kept for 30 minutes. Gives { ok, why ('address', 'bench' or 'refused'), say, ended }. Any time, on a press. |
| `HOST.list` | every story | The Stories screen's stories (the app's and the packages' list: "stories" entries), an array the shell changes in place; HOST.listRev counts its changes. Read only (the headset's own Stories screen draws it). |
| `HOST.listRev` | every story | A number that changes each time HOST.list does: a story redraws its own Stories screen when it moves. Read only. |
| `HOST.makeRenderer` | every story | makeRenderer(opts): the app's one WebGLRenderer, made at the first call with opts (stencil off) and returned by every later call; the only way a story gets a renderer. Called in the story's first load step. |
| `HOST.menu` | every story | The Stories screen's sets (index part 20). cards(): the cards of the set on show (stories, Experiments or Earlier experiments); title(): its title ('Network stories', 'Experiments', 'Earlier experiments' or 'No stories here'). Read by the headset's own Stories screen. |
| `HOST.menuPage` | every story | menuPage(p, off): adds a page of the story's own to the headset menu, p = { id, label, draw(K), sig(), press(id) }; gives a function that removes it (menuPage(id, null) does too). While the story is on show. |
| `HOST.meta` | every story | meta(key): the list entry of a story, page or package (title, icon, base ...) or undefined when there is none. Read only. |
| `HOST.mode` | every story (may write it) | The headset session's mode, 'immersive-vr', 'immersive-ar' or null. The engine writes it with HOST.session as its session starts (w); otherwise read only. |
| `HOST.needBodies` | every story | needBodies(): a promise of true once the bodies module (HOST.bodies) is loaded, false where bodies cannot be drawn. A story that draws people asks first. (a story asks for people's bodies (tools/engine/SPEC.md)) |
| `HOST.notes` | only drawlab | The notebook's run log (a developer module, loaded when it is used). notes.runEvent(ev, o): adds an event to a run being recorded, nothing otherwise. The draw lab only, behind a test that it is there. |
| `HOST.occlusion` | only studio | Real-world occlusion (occlusion.js, loaded on demand). occlusion.scene(m): the story's own wish for its scene, true (depth), false (off) or null (this device's setting). The studio only. |
| `HOST.openPicker` | every story | openPicker(): opens the page's Stories screen (it pauses the story: storypause). On a press of the story's own Stories button. |
| `HOST.packages` | every story | The packages' index. packages.get(key): a package's entry in packages/index.json (fp, files, engine ...) or undefined. Read only. |
| `HOST.panels` | every story | The panels setting, per story (index part 18). panels.get(key): 'shown', 'controls' or 'hidden' (in a shared room, the station's); panels.sig(key): the same, for a story's redraw signature. Read only. |
| `HOST.picking` | every story | True while the page's Stories screen is open (a getter). Read only. |
| `HOST.pkgUrl` | every story | pkgUrl(key, file): the address of a package's file, packages/<key>/<file>?v=<its fingerprint> (plain without one). A story loads its data, models and narration through it. |
| `HOST.progress` | every story | progress(done, total, label, still): the loading card's bar and line, and whether the card stands still in a headset (HOST.loading.progress). Called between a story's load steps. |
| `HOST.register` | every story | register(key, fn): a package's main.js hands the shell its factory, fn(HOST), which returns the story's members (tools/packages/SPEC.md, "What a story returns"). Called once, as the file runs. |
| `HOST.room` | every story | The shared room's alignment and stations as a story's headset code needs them (shared.js part 15). The members below are a story's; any other member is the shell's. |
| `HOST.room.aligned` | only robots | aligned: true once this headset is lined up with the shared room. |
| `HOST.room.allBack` | every story | allBack(): takes the live All stories circle back to its cards, for everyone; true when it did. |
| `HOST.room.allHere` | every story | allHere(): true while this headset's live station is an All stories circle. |
| `HOST.room.away` | every story | away(): true while in a room but at no station of this story (and not at an All stories circle's cards). |
| `HOST.room.cards` | every story | cards(): true while an All stories circle shows its cards here. |
| `HOST.room.gripHint` | every story | gripHint: the line the grip hint shows (what the grip moves here, or why it moves nothing). |
| `HOST.room.gripLocked` | only studio | gripLocked(kind): true while the grip may not move what kind names ('panel' the panel, else the scene): not placing, the station's lock, or presenter mode. |
| `HOST.room.inRoom` | every story | inRoom(): true while this headset is in a shared room with a session that takes part in it. |
| `HOST.room.matrix` | only studio | matrix(): a copy of the room-to-headset matrix (the room's frame in this session's space). |
| `HOST.room.placing` | every story | placing(): true while this headset stands at its live station, whose story is on show, with the room aligned: what the grip moves goes out to the room. |
| `HOST.room.recenter` | every story | recenter(): Recenter at a station (the panel's button and the menu's). false when this headset is not placing at its live station, when the story is locked there (a notice says why: the station's lock, or the room's lock for all or scenes) or in presenter mode on a headset that is not the presenter's. Otherwise the station's place and panel go for everyone at it, so the scene and the panel glide back to where the story puts them (under the room's panels lock the scene alone comes back and the panel stays), in explore mode the view goes back to where the story put it here, and true. |
| `HOST.room.sticksLocked` | every story | sticksLocked(): true while presenter mode holds the sticks (a story then moves nothing with them). |
| `HOST.room.toLocal` | only robots | toLocal(v): a new vector, v from the room's frame into this session's space. |
| `HOST.room.toRoom` | only robots | toRoom(v): a new vector, v from this session's space into the room's frame. |
| `HOST.session` | every story (may write it) | The headset session (an XRSession) or null. The engine writes it as its session starts and null as it ends (w): the setter tells the shell's parts (sound, anchors, the room, focus, the modules). A story reads it otherwise. |
| `HOST.setUrl` | every story | setUrl(stories, how): writes the page's address and title for where you are: stories true for the Stories screen (no story on show; it also sets HOST.onStories), false for the story on show (its key and its copy's tail). how: 'push' or 'back' (a history entry, or a step back), 'now' (at once), none (the address replaced). Deferred to the session's end while a headset session runs, unless how is 'now' or a shared room's address comes or goes. The story's own address changes. |
| `HOST.sfx` | every story | Sound effects (sfx.js, loaded on demand; through HOST.audio's context). play(name, o): plays a named effect, its voice or null; drone(id, name, o): a continuous effect kept going, called each frame; count(): how many have played (the menu's press sound). |
| `HOST.slides` | every story | The slideshow setting (index part 18). on(key): whether the story's slideshow stops hold; set(key, on): this story's own choice; sig(): for a redraw signature. |
| `HOST.xr` | every story | The headset session's helpers (index parts 05, 05a, 06). The members below are a story's; any other member is the shell's. |
| `HOST.xr.benchViewOn` | every story | benchViewOn(): true while the bench's fixed view holds the camera (the story then places nothing by the head). |
| `HOST.xr.cards` | every story | cards(): the cards mode now (the shared room's look in a room, else this device's). |
| `HOST.xr.features` | every story | features(mode): the optional features a session of that mode asks for; the engine's fallback when request is not there. Call it only just before starting a session of that mode with them: it marks the next session the shell sees as one of that mode, which the shell's step-down ladder counts (a VR session that closes by itself within 10 s is a strike against its layers). |
| `HOST.xr.free` | every story | free(): true while free moving is on (the shared room's look in a room, else this device's). |
| `HOST.xr.labels` | every story | labels(): the labels mode now (the shared room's look in a room, else this device's). |
| `HOST.xr.request` | every story | request(mode, extra): starts a headset session of that mode with the shell's features, sharp text and depth sensing; a promise of the XRSession. The engine's Enter VR and AR. |
| `HOST.xr.sig` | every story | sig(): labels, cards, free moving and subtitles in one string, for a redraw signature. |
| `HOST.xr.turn` | only studio | turn(): this headset's own turning, 'smooth' or 'steps'. |
| `HOST.xr.voice` | only tutorial | voice(): whether narration plays here (a headset's override, the room's or its own setting). |
| `HOST.xr.walkSelf` | only studio | walkSelf(): true while walking with the sticks is on and the page on show moves you itself (HOST.cur.sticks). |
| `HOST.xr.walkWhy` | only tutorial | walkWhy(): what keeps the shell from walking you with the sticks: 'session', 'bench', 'ar', 'room', 'own', 'none', or '' when nothing does. The Walking setting itself is not read here: walking() is that setting and an empty walkWhy(), so check walking() first. |
| `HOST.xr.walking` | every story | walking(): true while the shell moves you with the sticks; a story then leaves the sticks alone (xrWalking). |
| `HOST.xrEyes` | every story | The Set of eye cameras the shell has locked for this session (index part 03): a story checks has(camera) or size; read only. |
| `HOST.xrPose` | every story | The old story's rig, scene and panel pose taken at a change of story in a headset session ({ rp, rq, off, s, held, pp, pr, rot, pq }, or null); read once by the new story's xrAdopt. Read only. |
| `HOST.collab.body` | only studio | body(id): a person's head and hands in the room's frame, { head, hands, at }, or null: in no room; for another person, not present, a camera, no head yet or not heard in the last 2 s. No id (or this device's own): this headset's own, null with no headset session, before the room is lined up and its head pose known, or in camera mode. |
| `HOST.collab.cameraMode` | only studio | cameraMode(): true while this device is a camera filming the room (camera mode). |
| `HOST.collab.code` | only ppicell | code: the room's code, '' when in no room (a getter). |
| `HOST.collab.color` | only pass, studio | color: this device's colour in the room (a getter). |
| `HOST.collab.effect` | every story | effect(type, data, quiet): a story's one write to the room: an ephemeral event (e.<station>) the others at its station get through their collab.effect(type, data, by); data is plain JSON that means the same on every device. quiet: one sent often (as where the flock is, twice a second), kept out of the room's log on both sides. Sent with the story's state version (sv): a copy whose version differs drops it. Returns false when it is not sent (in no room, at no station, the station's story not the one on show, this copy's state version not to be read, camera mode, or the link down), true once it is on its way. (a story's one write to the room (tools/packages/AUTHORING.md)) |
| `HOST.collab.heads` | only studio | heads(): the heads of the people at this headset's live station, { st: { id, x, z, yaw }, list: [{ id, me, head, ts }] }, or null. |
| `HOST.collab.hideOthers` | only studio | hideOthers(on): hides the other circles' rings, cards and icons while this headset is at a studio station (lapses when the station or its story changes); with no argument, whether they are hidden. |
| `HOST.collab.id` | only flock, pass, studio | id: this device's member id in the room (a getter). |
| `HOST.collab.joined` | only flock, pass, studio | joined: true while in a room (a getter). |
| `HOST.collab.keypad` | only cdk5, exposome, studio | keypad(o): the headset menu's keypad for typing, { title, value, max ... }; a promise of the text, or null when cancelled or no menu can show it. |
| `HOST.collab.live` | every story | live(): the station this device is at now (its live station: { id, story, ... }), or null. |
| `HOST.collab.liveClaim` | only studio | liveClaim(owner): takes the room's live sound off the speakers so an item of the story plays it from where it stands (liveNode() into its own nodes); true when taken. |
| `HOST.collab.liveNode` | only studio | liveNode(): the gain node the room's live sound plays into, on the shell's context, or null. |
| `HOST.collab.liveRelease` | only studio | liveRelease(owner): gives the live sound back to the speakers; true when owner held it. |
| `HOST.collab.liveSound` | only studio | liveSound(): the live sound's state, { mode, on, playing, level, lagMs, frames, lost, late, skipped, claimed, ... }. |
| `HOST.collab.log` | only drawlab, studio | log(ev, data): a line in the shared room's log (never a password: it is cut out). |
| `HOST.collab.members` | only studio | members: the room's members, [{ id, name, color, kind ... }] (a getter). |
| `HOST.collab.menu` | only tutorial | menu: true while the headset menu is open (a getter). |
| `HOST.collab.mine` | every story | mine(): the id of this headset's own station (the one it walked into), or ''. |
| `HOST.collab.mirroring` | every story | mirroring(): true while the headset menu's Story tab shows copies of the story's panels (the story then keeps its own panels drawn). |
| `HOST.collab.name` | only studio | name: this device's name in the room (a getter). |
| `HOST.collab.now` | only dive, dive2, dive3, flock, pass, studio | now(): the relay's clock in ms (this device's clock plus the offset the relay gave). |
| `HOST.collab.outOn` | only studio | outOn(): true while this device runs the output page (the studio's items sent out as OSC). |
| `HOST.collab.persons` | only studio | persons(): the people in a headset heard in the last 2 s, [{ id, name, color, kind, st, body }]. |
| `HOST.collab.press` | every story | press(i): controller i's press, for the shell's own things it points at (menu, circles, cards); the story calls it when ray(i, ...) answered kind 'shell'. |
| `HOST.collab.ray` | every story | ray(i, o, d, near): controller i's ray this frame (origin o, direction d, near: the distance of the story's own panel on the ray, if any). null when it points at nothing of the shell's. Over the shell's copy of this story's own panel (the headset menu's Story tab): { kind: 'shell', panel, u, v, point, dist }, which the story takes as a hit on its panel XR[panel] at u, v of its canvas (menu: true), its buttons pressed as on the panel itself. Anything else of the shell's: { kind: 'shell', point, dist } and the story leaves that ray alone; dist 0 with point at the controller in camera mode and for a controller an extra holds. Read the answer at once (the shell may reuse it next frame). Called each frame for each controller. |
| `HOST.collab.relayFind` | only ppicell, studio | relayFind(): a promise of the relay this page knows, { base, token }, or null (the studio's scenes, files and saved layouts). |
| `HOST.collab.relaySaw` | only ppicell, studio | relaySaw(base, status, sent, j): tells the shell what a call to the relay answered, so a 401 brings up the password prompts. |
| `HOST.collab.stationLock` | only studio | stationLock(id): true while station id is locked (its own lock or the room's story lock). |
| `HOST.collab.trackers` | only studio | trackers(): the room's trackers now, [{ id, name, kind, p, q, ok, age }] in the room's frame; [] in no room. |
| `HOST.collab.via` | only ppicell | via: how the room runs, 'relay', 'peer' or 'local' (a getter). |
<!-- /surface -->

## What a story returns

The factory a package registers (`HOST.register(key, fn)`) returns one object; the shell and `shared.js` read only the
members below (`surface.json`'s `returns`, written here by `node tools/spec/surface.mjs`; the second modularity review's
row 7, plan row MR2). *Every story* is returned by every package (the engine's `storyReturn` gives them all,
`tools/engine/e7_app.js`); *optional* may be missing, and is then of its type where it is there. The pages that are not
stories (the studio) return the same members and some of the optional ones (`docs/agents/shell.md`, "Pages that are not
stories: the contract").

`node tools/spec/contract.mjs` (its check `stories`; `--packages <key,key>` those alone; in the push tier the stories a
change reaches) opens every package in `packages/index.json`, a hidden one too, on the page as served and holds each one's return, `collab` and `info` to this table: a member of *every story* missing, a
member of another type, or a member in no row fails (add its row, with who reads it, or drop it). The same pass reads
`collab.state()` as the story opens and again in explore mode and compares its shape (keys and value types, not values;
`null` matches any type) with the story's record, `src/state-shape.json` (out of the package's fingerprint, as
`src/shape.json`): a shape that changed under the same state version (`v`, its `COLLAB_V`; none is 0) fails, since a
room's copies of two shapes under one version would apply each other's state. Raise `COLLAB_V` (add it at 1 where the
story has none), then `node tools/spec/contract.mjs --write-states --packages <key>` writes the new record (`publish.mjs` runs it); it
writes a missing record too, and never one whose shape changed under the same version. The stories at version 0 (`STATE_V0` in
`tools/packages/check.mjs`) are recorded the same way, at `v` 0.

What the pass does not see (the review of row 7):

- *Every story* here means the packages `packages/index.json` lists. The studio, a page, is not opened by this pass
  and has no state record: its records are the room's and change only with `FORMAT` (`docs/agents/shared-rooms.md`).
- A value read only as `null` (nothing chosen yet as the story opens or in explore mode) matches any kind, and an
  array is only `array`, with no element kind. Write such a value's kinds beside it by hand (`"null|string"`,
  `"array|null"`): the check then fails any other kind it reads there, and a record at the same version is never
  written again, so the note stays until a new version's record is written (write it again then). Since 20 December
  2026 airports' `pathEnds`, lbi's `route`, micro's `domain` and `organ`, nmd's `walk`, ovary's `kind`, pet's
  `organ`, proteins' `path` and `sel`, qubits' `brick` and spatial's `path` carry their kinds, read from each
  story's `collabState`. The pass reads them as `null` today, so the note catches a default that becomes another kind;
  a change of what is written there once something is chosen still needs a person (the next point).
- A key that appears only once something is chosen is not seen at all: the shape is read only in the default state.
- The stories the shell's seam serves (`legacyInfo`, `info.v` 0: `INFO_TODO` in `tools/packages/check.mjs`) have
  their `info` and `openStories` from the shell, so those rows are held to the seam there; a story outside
  `INFO_TODO` whose `info` is the seam's fails (its factory stopped returning them).
- A draft (its `story.json` says `list: "hidden"`, or its `src/shape.json` says `draft: true`) has its record written
  again under the same version, since it reaches no other device yet; the check's line names the drafts. One that
  `main` (else `origin/main`) already lists and does not mark draft is held as any story is.

<!-- returns (tools/spec/surface.mjs: written from tools/spec/surface.json, never by hand) -->
| Member | Type | Returned by | What it is (signature and what it gives) | Who reads it |
| --- | --- | --- | --- | --- |
| `arrange` | object | every story | the story's copies: { model(), apply(A, name), get() ... }, its timeline as data and the copy laid over it (tools/engine/SPEC.md, arrangements) | the story copy editor (index part 24); the takes (extras/takes) |
| `busy` | function | optional | busy(): true while the page has work a reload would lose (the studio's upload, conversion, save or recording); a page's, no story returns it | shared.js part 03 (a room's update waits for it, 30 s at most); index part 24 |
| `caption` | function | every story | caption(): the subtitles' cues on show now (the chapter's cues and the story time), or null | the subtitles in a headset (shared.js part 12) |
| `collab` | object | every story | the story's side of a shared room: the collab.* rows below | shared.js (part 06 takes it as the room's hook); index parts 05b, 14, 15, 19, 22, 24 |
| `dispose` | function | every story | dispose(): the story ends: its timers cleared, its listeners and GPU objects let go | HOST.start and HOST.swap (index part 14), once |
| `info` | object | every story | what the shell reads of a story: the info.* rows below (a story without it is given the shell's seam, legacyInfo, v 0) | index parts 05b, 12, 14, 19, 22; home.js |
| `inputs` | function | every story | inputs(): the controllers' input sources the story holds | index part 14, at a change of story in a headset session (HOST.inputs for the next story's xrAdopt) |
| `langs` | function | optional | langs(): the story's languages, { list, on, set }, or null with one language or before it is built. The engine's storyReturn always returns it; a story's own return may leave it out, and the shell then reads one language | the headset menu's language buttons (shared.js part 08) |
| `lobby` | function | optional | lobby(): the headset walked back to the room's lobby; a page's (the studio), no story returns it | shared.js part 04 |
| `openStories` | function | every story | openStories(inStory): opens the headset's Stories screen (inStory: its Back returns to the story); true when it is open | index part 14 and the shell's Stories screen (the declared hook) |
| `out` | object | optional | the studio's output: listen(fn), list() ... (its items' poses, events and actions sent out as OSC); a page's, no story returns it | output.js |
| `ownSticks` | boolean | optional | true: the page moves you with the sticks itself (walkWhy() says 'own'); no story or page returns it today | index part 06 |
| `panels` | function | every story | panels(): the story's two panels in a headset, { main, foot }, or null | sharp text (index part 07); the headset menu's Story tab (shared.js part 08); getting around (part 11) |
| `peek` | function | every story | peek(src): src evaluated in the story's scope; for the tests, the bench and the developer modules, never the shell's own reading | the tests, the bench and the developer modules (extras/); the shell's seam legacyInfo for a story without info (index part 14) |
| `recenter` | function | every story | recenter(): the menu's Recenter (Place again while anchored) for the story's scene and panel | the headset menu (shared.js part 08); the bench |
| `sticks` | object | optional | the page's own walking with the sticks, { say(on) ... }; a page's (the studio), no story returns it | index part 06; shared.js parts 08, 09, 12 |
| `words` | function | optional | words(): the story's name in the language on show, { page (the browser's tab), brand and sub (the page's top bar) }, or null where story.json's page, brand and sub are in that language. The engine's storyReturn always returns it (src/text.json's name and name.sub); a story in one language may leave it out | HOST.chrome (index part 16): as the story starts, and as its setLang calls it again |
| `xrPose` | function | every story | xrPose(): in a headset the rig, scene and panel pose, { rp, rq, off, s, held, pp, pr, rot, pq }, else null | index part 14 at a change of story (HOST.xrPose); the anchors' save (part 08); the room's moves (shared.js part 06); the takes |
| `collab.APP` | object | every story | the story's clock and mode: { mode, t, playing, seek(), togglePlay(), enterExplore(), enterStory() ... } | shared.js parts 04, 06 and 08 (play, pause and jumps published to the room) |
| `collab.apply` | function | every story | apply(state): takes a room's state; checks every field, ignores unknown ones, never publishes; apply(state()) gives the same state() back | shared.js part 06 |
| `collab.effect` | function | optional | effect(type, data, by): an effect another device at this station sent (by: its member id), only when both copies have the same state version | shared.js part 04 |
| `collab.hover` | function | every story | hover(i): the length of controller i's ray on the story's own things (0 none), drawn for the others | shared.js part 12 |
| `collab.panel` | function | every story | panel(p, yaw, q): the story's panel to that place (a station's, from the room) | shared.js part 06 |
| `collab.place` | function | every story | place(o, s, q): the scene's offset, size and turn (a station's, from the room) | shared.js part 06 |
| `collab.scene` | function | every story | scene(): the story's THREE.Scene once built, else null (the room's overlay hangs in it) | shared.js part 06 |
| `collab.setView` | function | every story | setView(v, now): the explore camera to view v (now: at once, else a glide) | shared.js part 06 |
| `collab.state` | function | every story | state(): the story's shared state, plain JSON of outcomes only, v its COLLAB_V where it has one (its shape recorded in src/state-shape.json) | shared.js parts 04, 06 and 11 |
| `collab.view` | function | every story | view(): the explore camera's view as an array, for the room's shared view | shared.js part 06 |
| `info.building` | function | every story | building(): true while sets still build between frames or wait to go to the card | automatic quality (index part 05b); the Stories screen (home.js) waits while it is true |
| `info.camera` | function | every story | camera(): the story's camera | the loading card (index part 12); live updates (part 22) |
| `info.chapterEnds` | function | every story | chapterEnds(): each chapter's end on the narration's clock | live updates (index part 22) |
| `info.chapters` | function | every story | chapters(): the story's chapters, CH | automatic quality (index part 05b); the back button (part 19) |
| `info.end` | function | every story | end(): the story part's end in seconds, T_END | the back button (index part 19) |
| `info.inStory` | function | every story | inStory(): true when the Stories screen's Back goes to the story | index part 14, at a change of story (whether the next story's Stories screen goes back to it) |
| `info.inXR` | function | every story | inXR(): true while the story runs in a headset session | index part 14, at a change of story |
| `info.stories` | function | every story | stories(): true while the headset's Stories screen is open | index part 14, at a change of story; live updates (part 22: no swap while it is open) |
| `info.v` | number | every story | 1: the story's own info; 0: the shell's seam (legacyInfo) read through peek | the contract test (tools/spec/contract.mjs); nothing in the shell branches on it |
<!-- /returns -->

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
`node tools/packages/new.mjs <key> [--globe | --net | --cell | --protein | --body | --zoom | --data | --film] [--set <name>] [--title "..."] [--build] [--root <dir>]` (8 December 2026; `--net` 9 December, V3, the network story starter; `--cell` and `--protein` 9 December, S1 and S2, the cell and protein starters, networks-v351 and v352; `--body` 9 December, S3, the body starter, `needs` 353)
does the copying and renaming: it refuses a key that is not one or that `stories/list.js`, the address or a folder
already has (with `--root` too: the app's own keys stay taken), and a set's name that is no plain name or one the
timeline, the data or JavaScript keeps (`constructor` among them), copies the template (or `template-globe`, `template-net`: a network on the shared viewer, made from a seed, `template-cell`: the shared cell with proteins placed where each is documented, `template-protein`: proteins from their structure files, copied with their built files from `packages/ppicell/models/`, `template-body`: the LBI tour's figure with the organs placed by anatomy inside it, `template-zoom`: one zoom across scales, `template-data`: a data pack with each number's source, or `template-film`: a story told as one film, from a script, 26 December 2026; `AUTHORING.md`, sections 19 to 21) to `packages/<key>/src/` with its set and data renamed for the key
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
a NEW replacement only warns, and `check.mjs` prints a package's list as a note. Since 25 December 2026 it covers `e2_scene`
and `e7_app` too, whose `TODO` holds the film stories' own load.

A hand-written package is allowed too: `main.js` written by hand, no `src/` build (`src/` is optional; the checks are
the same, on `main.js` itself). Edit `main.js`, then `node tools/packages/scan.mjs`. A `src/` may still hold miniatures'
sources (`src/minis.js`, `src/props.json`: `node tools/lowpoly/build.mjs`).
