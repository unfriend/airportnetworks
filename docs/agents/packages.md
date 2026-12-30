# Story packages

<!-- toc (tools/docs/toc.mjs) -->
- 32: The folder (2.1 KB)
- 54: The index: `tools/packages/scan.mjs` (1.8 KB)
- 75: The shell (`index.html`, `HOST.packages`) (8.0 KB)
- 142: The service worker (`sw.js`) (8.0 KB)
- 218: The relay (`relay/watch.mjs`, `relay/api/files.mjs`) (0.8 KB)
- 229: Shared rooms (1.2 KB)
- 243: Miniatures (v190) (1.3 KB)
- 257: The rules a package keeps (0.5 KB)
- 265: The app's own stories as packages (v185) (3.9 KB)
- 303: Publishing a package's change (v193: `tools/packages/publish.mjs`) (8.2 KB)
- 390: Writing one (34.5 KB)
  - 402: The template (`tools/packages/template/`) (8.2 KB)
  - 462: The example (`packages/hello/`) (3.5 KB)
  - 500: The cell stress test (`packages/cellstress/`) (2.7 KB)
  - 523: Back into the cell (`packages/ppicell/`) (2.9 KB)
  - 553: Checking one (`tools/packages/check.mjs`) (12.8 KB)
  - 677: What a new story gets by itself (the second modularity review, row 5) (3.5 KB)
<!-- /toc -->

A story in one folder, `packages/<key>/`, written by a colleague or someone the owner trusts and brought in through git
(a pull request, or a fork they host themselves): the owner, 18 November 2026, "all contained within a folder and
independent from the rest of the app". The contract is `tools/packages/SPEC.md`; this file says how the app keeps it.
Since v187 the app's own stories (sixteen then; twenty with an `order` in their `story.json` on 9 December 2026, with the Experiments set's `cellstress`, `crowds`, `hello`, `zoom` and `dive` and the hidden `drawlab` beside them, `packages/index.json` lists 26 packages; on 10 December 2026 32 packages, `drawlab` on the Experiments set (no `order`) and the starters' six examples beside it, `starter-net` ... `starter-data`, `docs/agents/stories.md`) are packages too (`docs/packages-migration.md`);
only the studio stays in `stories/` as a page of the app (`stories/design.js`, the design room's, parked since v217, was dropped on 3 December 2026).

A package is code from a trusted person running with the app's full rights: it is not a sandbox. Only the folder in git
(or on the host that serves the app) is ever run, never anything from the relay's scenes, an upload or a link.

## The folder

```
packages/index.json   the index (tools/packages/scan.mjs writes it; committed)
packages/<key>/
  story.json          what the shell needs to list and load it
  main.js             HOST.register('<key>', function (HOST) { ... }), the same contract as stories/<key>.js
  icon.png            optional: its card's picture (square, at most 512 px, at most 200 KB)
  audio/ data/ ...    anything else it loads, by HOST.pkgUrl('<key>', 'data/x.bin')
  src/                optional: its sources and build (served, never run)
  README.md           who made it, what it shows, its data and the permission to show it
```

`<key>` is the folder's name: `^[a-z][a-z0-9-]{1,30}$`, never a key of `stories/list.js` (`STORY_LIST` or
`STORY_EXTRA`) and never one of the words the address uses (the list in `SPEC.md`, which the scan reads: the shell's hash
words such as `dev`, `panels` and `s`, the studio's `scenes`, and `stories`, `all`, `lobby`, the landing page's and the
shared rooms' two circles).

`story.json` holds `key`, `api` (the Story API it was written for: 1), `title`, `kick`, `col`, `desc` (all needed), and
optionally `version`, `len`, `page`, `brand`, `sub`, `aria`, `thing`, `loading`, `authors`, `life`, `list` (`"stories"`,
the default; `"experiments"`, v188: on the Experiments set of cards, `HOST.menu`; or `"hidden"`), `earlier` (`true` only, v404, beside `"experiments"`: its card is on the third set, *Earlier experiments*, and nothing else differs; a new story does not set it) and `needs` (the oldest shell release), `minis` (v190: the file of its miniatures), `icon` (v185: its stations' miniature, a miniature's name `<key>.<set>`; its card's picture is the file `icon.png`, not this field), `intro` (`true` only: an introduction, the tutorial), `order` (a whole number: its place on the Stories screen, "The app's own stories as packages" below) `engine` (a whole number of 1 or more, v276: the shell puts `main.js` together when it opens, "The shell") and `aside` (`true` only, 23 December 2026: that program compiled off the main thread, `HOST.loadAside`, `shell.md`). Any other field is wrong (`tools/packages/scan.mjs` and `check.mjs`, `FIELDS`).

## The index: `tools/packages/scan.mjs`

`node tools/packages/scan.mjs` writes `packages/index.json`: `{ "api": 1, "order": [...], "packages": [ { ...story.json,
"fp", "files" } ] }`, the ordered packages first (each `story.json`'s `order`, which the entries leave out), then by key; `--check` writes nothing and exits 1 while the file is not current or a folder is left out (`--root
<dir>` for another copy). `files` maps each file's path in the folder to its fingerprint (index.html's `HOST.fingerprint`,
as `tools/release.mjs` takes a story's: a text file's text without a BOM, so `main.js`'s is the one `HOST.load` computes;
a binary file's bytes one character each); `fp` is the fingerprint of that list, so it changes when any file does. `src/`,
`README.md` (at the folder's top), dot-files and links are left out of `files`, and so is a file more than four folders
deep (the relay serves no deeper). A folder is left out, with a line saying why, when its `story.json` is missing, not
JSON, lacks a field or has a wrong one, its key differs from the folder's name, is taken or reserved, or it has no
`main.js`. The scan's `--check` is no test of stale builds (it fingerprints whatever `main.js` is on disk): after a merge
`node tools/engine/all.mjs --check` says that. With no packages the index is `{ "api": 1, "packages": [] }`, committed, so the app's fetch always finds it.

Since v373 the same run writes `extras/index.json` too, the extras' index (`extras/<key>/extra.json`, the same
fingerprints, `test/` left out besides; `--check` names an entry whose folder is gone): `docs/agents/shell.md`, "Extras",
and `extras/README.md`.

Run it after adding, changing or removing anything in a package (a package's author does, and commits the index with
the folder). `node tools/packages/check.mjs packages/<key>` checks a package's rules (`SPEC.md`, "The rules a package
keeps").

## The shell (`index.html`, `HOST.packages`)

- `HOST.storyApi = 1`. `HOST.packages` reads `packages/index.json` (`cache: 'no-store'`) as soon as the shell's script
  runs. The boot waits for it only when the address names something that is not one of the app's own (`#<key>` of a
  package: at most 4 s, `HOST.packages.ready(4000)`); an ordinary start never waits, and a slow or missing file does not
  hold the start. An index that comes later is still merged (its
  cards appear). A missing or bad file, or a bad entry, means no package (or no such package), quietly; on `file:` none.
- Each entry becomes a list entry with the fields of `stories/list.js` (`page`, `brand`, `sub`, `aria`, `thing`,
  `loading` defaulting from `title` and `kick`), plus `pkg: true`, `base: 'packages/<key>/'`, `fp`, `api`, `list`,
  `files` and `iconUrl` when the folder has `icon.png`. `list: "stories"` packages go into `HOST.list` after the app's own
  (`HOST.listRev` moves, the cards are drawn again); `list: "experiments"` ones into `HOST.packages.experiments()` (the
  Experiments set of cards, in the index's order, those with `earlier` on the set behind it: `HOST.menu`, `docs/agents/shell.md`); hidden ones only into
  `HOST.packages.hidden()`. `HOST.meta(key)`
  finds every package. An entry whose key is one of the app's own is ignored.
- `HOST.load(key)` loads a package's `packages/<key>/main.js?v=<fp>` (fresh: `&fresh=`), then everything as a story's:
  the fingerprint of its text in `HOST.fp`, the factory kept when a new file does not register. Since v219 a usual start
  loads it as a script element (`HOST.loadSrc`: compiled off the main thread, the compiled code kept, the service worker's
  copy at once), `HOST.fp` then the index's `files['main.js']` (the scan hashes the text as `HOST.fingerprint` does); a
  fresh load (`HOST.swap`, a story `HOST.live` marked stale, the relay's `--watch`) still fetches the text past every
  cache, hashes it and compares it with the one running. The refusals below are the index entry's, before either path. `HOST.packages.ran(key)`
  is the `fp` it last ran with; a fresh load of a package whose `main.js` is unchanged but whose `fp` moved runs again
  (its data's addresses changed).
- v276, the pilot (airports; since the two batches after it and slice S1, which brought lbi, every built story): a
  package whose `story.json` (and so its index entry) says `engine: <n>` (a whole number of 1 or more) keeps only its
  own code in `main.js`, its `//#use` lines left in and a line `//#from <area>` before each engine file's text;
  `HOST.load` takes `HOST.loadLate` for it: the text fetched at the usual address (fresh: past every cache), `engine.js`
  loaded through `HOST.mods`, the program put together by `HOST.engine.assemble` and run as a script element from a Blob
  URL (`loadSrc`'s path, its `sourceURL` the story's address; with `aside` from the service worker's answer: `shell.md`); `HOST.fp` the own text's fingerprint.
  A few parts are not in `engine.js` but in files of their own beside it (7 December 2026, `tools/engine/pack.mjs`'s
  `AWAY`, the shell's line of the same name in `HOST.mods`): the globe's land, `GLOBE_LAND`, in `globe-land.js`
  (airports, pass and the exposome), and since 25 December 2026 the film stories' layer in `film-layer.js` (`exposome3d`, `future`,
  `infection`, `muscle`, `soil3d`, `ovary3d`: `tools/engine/SPEC.md`, "The film layer").
  A text whose `//#use` lines name such a part has that file fetched beside
  `engine.js`, at the same time, and its parts joined to the engine's before the program is put together; nothing to
  write in `story.json` for it. Such a file that did not come is *Could not load the <key> story* and asked for again at
  the next opening; one of another release is refused as a story too new, as `engine.js` is (`docs/agents/shell.md`,
  "Stories put together when they open"; `tools/engine/SPEC.md`, "The land, a file of its own").
  No engine, or one whose `api` is below `n`, is the refusal below; an `engine` that is no whole number of 1 or more is
  refused as a story too new. Give such a package `needs`: the shell release whose `engine.js` its text was built
  against, never below 276 (8 December 2026: 321 for 24 stories, the release of the framework's clean-ups; airports 323,
  for `NETG`, and 350 since the translations as data, T1; the tutorial 308; the same on 9 December 2026: 24 packages at 321, airports at 350, the tutorial at 308). `check.mjs` reads the program put together and
  refuses another `engine`; the scan copies the field. A story whose own text calls a shared name that only newer shells have needs at least that release: `NEEDS_FLOOR` in `tools/engine/story.mjs` (`textW`: 289) makes its build's `--check` refuse a lower `needs` (6 December 2026: ten stories call `textW` and carry 289). Likewise a `//#use` line naming a part only newer shells have: `PART_FLOOR` (step 11's parts, `chapterSections` ... `storyReturn`, `smin`, `smax`, `perp`: 308; step 13's panes and state 309; step 15's search 311; step 16's timeline 312; the globe parts and the new pane rows 320; the clean-ups' `CLEAN_PARTS` and `tlNarration` 321; `NETG` and `NETK` 323, since shells 321 and 322 went out without them; the list and its floors: `tools/packages/AUTHORING.md`, section 1). The whole story: `docs/agents/shell.md`, "Stories put together
  when they open (the engine in the shell, v276)"; the form: `tools/packages/SPEC.md`, "Put together when it opens".
- A package whose `api` is above `HOST.storyApi`, or whose `needs` is above the shell's release (`HOST.shell.n`, on a
  released shell), is never loaded (`refused: true`): its card's length line says *Needs a newer version of the app*
  (also on the headset's Stories screen, which draws `len`), and `HOST.start` says it on the bar and, with nothing on
  show, opens the Stories screen (a link to it lands there).
- `HOST.pkgUrl(key, path)` is `packages/<key>/<path>?v=<the file's fp>`, plain for a file the index does not list. A
  package loads its data, models and narration through it (`HOST.audio.narration` takes any address).
- The Stories screen on the page: a package's card is a story's card with a picture at its top right (since v410 on a story with an `order` too, where it has an `icon.png`), `icon.png` or a
  plain tile in its colour; its text is escaped. In developer mode (`HOST.dev`) the hidden packages follow the list,
  dashed and marked *hidden package*; switching developer mode draws the cards again.
- The headset's Stories screen is each story's own code (`tools/engine/e6_panels.js`, `drawLandCard`): it reads
  `HOST.menu.cards()` (the set on show; `HOST.list` on a shell without it) and draws kick, title, description, length and colour, so a listed package's card is there like a story's
  (no picture: no story card has one in the headset), a refused one says so in its length line, and hidden packages are
  not on it (open them by address or `HOST.go`). With no story loaded (Enter VR or AR from the start page) the shell's own
  `home.js` draws the screen (`docs/agents/shell.md`, "The start screen and the address"). Before that, in v267 to v269, the shell
  opened `packages/landing/`, a hidden package of its own that was only that screen; it was inert from v270 and removed in v292
  (the owner, 6 December 2026). An installed device may keep an unused copy of its `main.js` (about 23 KB) in its package
  cache: `sw.js` prunes only listed packages. `#landing` is no key the app knows: it is the start page.
- `HOST.live`: every check (about once a minute, on coming back into view, after a new service worker) reads the index
  again too, and so does every reading of `stories/list.js` (`reread`: the relay's `--watch` `list` and reconnects).
  `take` keeps the listed packages after the app's own. A package already run here whose `fp` changed is taken as a
  story file that changed (`HOST.live.changed`): on show, swapped in place at a quiet moment; otherwise fetched fresh at
  its next start. A package on show that left the index keeps its entry until another story starts. The page's
  `listFp` (compared with `version.json`'s `list`) leaves the packages out.

## The service worker (`sw.js`)

Packages are not in `SHELL`. A file at an address with its version (`?v=<fp>`, not `&fresh=`) that `PKG` holds is answered
from it at once, with no trip to the network (v219: a new version is a new address). Anything else under `packages/` is
fetched network first (`cache: 'no-cache'`; after 4 s without an answer a cached copy of the same address, version
included) and kept, under its whole address with its
`?v=<fp>` (storing one version drops that file's others, so a slow network never gets an older file for a newer
address), in a cache of its own, `networks-packages` (`PKG`), which a new `VERSION` does not clear (as `NARR`): a package changes
without an app release, and one opened once works offline. The rule comes before the narration's, so a package's
`audio/narration*.mp3` is never taken for (or cached as) the app's. `packages/index.json` is the server's whenever the
network answers, however slowly (`cache: 'no-store'`; the cached copy only offline). A byte range (the audio element) is
fetched from the network, or offline cut from the cached whole file. Old packages' files stay in `PKG` until the browser
clears it. A fresh fetch (`HOST.load`'s `&fresh=<time>`: a package that changed while the page ran) is kept without its
`fresh`, at the address an offline start asks for, and never answered from the cache while the network is slow (v193:
it was kept under its one-off address, dropping the real one's copy, so the package had no offline copy until the app
was opened again).

**Every story's file (v185; at install again since v220, the owner: "just fetch all stories at install")**: the worker's
install takes every listed package's `main.js` and miniatures (`takeMains`, four at a time, never failing the install;
30 s a file, body included, and at most 90 s in all before the install carries on, the review of v220: a stalled
connection held the release),
so an installed copy opens every story offline and an upgrade from any release (a v219 worker took them only when its
page asked) ends with them on the device before the new worker activates. Only what is missing or changed is fetched:
a file held at its address (checked against the index's fingerprint) is passed by, and a `main.js` whose text is the
same as before (another file of its package changed, so its address did) is the copy held at any address, its text
checked, moved to its new address (not by the old index: a page usually caches the new index before the new worker
installs). While installing, the older versions stay (`pkgAdd`): a page of the release still running keeps answering
from its own copies; activate drops them once the new one is held (`pkgPrune`). The start page itself asks for nothing
after a delay (v219's page-side ask after 30 s is gone); a page asks (`{ type: 'mains' }`, `HOST.offline.again`) when a
re-read of the index finds a package changed while it ran, and at its first read when a listed story's `fp` or
miniatures changed since this device last read the index (`localStorage` `pkgMains`: a package published with no
release, which no install takes). v219 took them only when a page asked.

**A deploy half done (v220, `pkgKeep`)**: a `main.js` fetched on a miss is hashed as `tools/packages/scan.mjs` hashes
it (`HOST.fingerprint` of the text) and compared with `files['main.js']` of the cached index entry whose `fp` is the
address's `?v=`; a body that differs (the host served the new index a moment before the new `main.js`) is answered but
not kept, so the next ask fetches again (v219 kept it for ever, and `HOST.loadSrc` takes the index's fingerprint, so
`HOST.live` never noticed). Any other text file at a `?v=` address (`HOST.pkgUrl`: its own fingerprint) is checked
against that address; a `main.js` at an address the index does not name whose text is the index's own file is not
kept there either (an older page asking while a new worker installs). `takeMains` and Take all check their text files
likewise (the text extensions `scan.mjs` hashes as text; other files byte for byte, not checked).

**At install (v219)** each `SHELL` file is asked past the HTTP cache with the ETag of the copy an older
release's cache holds (a copy with only a date is fetched whole, v220: `If-Modified-Since` let a redeploy of an older
file answer 304 and keep the newer copy); a 304 keeps that copy, so a release downloads only what changed. `fresh()` (a shell file at every
page start) writes the cache only when the answer's ETag (or date) differs from the copy held. `AUDIO`, `narrFetch` and
the `audio/narration` rule are gone (v219); `narrPrune` still empties an old device's `networks-narration` at activate.
A page of this release under a worker from before packages (main's v135, until this release's worker takes over) would get
that cache's `audio/narration.mp3`, airports' old recording, for every package's narration (the old worker's rule takes any
`.../audio/narration*.mp3` for the app's own): the narration loader (`index.html`, `HOST.audio`'s `load`, `oldNarr`) drops
that copy first, so the old worker asks the network (8 December 2026; `tools/update.mjs` from main's v135 checks it).
The old worker keeps what it fetched only in `networks-narration`, which this release's worker empties at activate, so a
narration played in that window was not there offline after the update. Since M1 (8 December 2026) the loader keeps it
itself (`narrKeep`): about 3 s after a package's narration (`packages/<key>/audio/narration*.mp3?v=...`) came whole while
a worker of an older release looks after the page (a release's cache `networks-vN` older than `HOST.shell.n` is still
there: this release's worker drops them at activate), it puts its copy in `PKG` at that address (without `fresh`, the
other versions of the file dropped, as `pkgPut`) if nothing is there; under an older worker that knows packages its own
copy is there by then and nothing is written, and under this release's worker (or a newer one) nothing is held, timed or
written at all (the review of M1). `tools/update.mjs` checks it from main's v135 (the narration played in the window in
`PKG` after the update, and offline as byte ranges) and that under the new worker the page opens nothing in `PKG`.

**Take all stories (v185, `takeAll`; the page's `HOST.offline`).** A page posts `{ type: 'take', hidden }`; the worker
reads the index and takes every file of every listed package (hidden ones too in developer mode) into `PKG` at the
address the app asks for (`main.js` with the package's fp, the rest with their own: `pkgAddr`); files already held are passed by, so a take broken off (the browser stopped the
worker) carries on where it was, and a changed package takes only its changed files. First the room: what is missing
(the index's `bytes`, also what a file counts towards the progress) and a fifth more against `navigator.storage.estimate()`; too
little says so (`state: 'full'`). Two files at a time, each tried twice; progress `{ type: 'take', state: 'run' | 'done'
| 'full' | 'off', done, total, bytes, need, failed }` to every page. The page: a *Take all stories* button in the
Stories screen's row (its label the progress), `navigator.storage.persist()` asked on a press; automatic 20 s after the
start on an installed app (standalone display) or a device that took them once (`localStorage.pkgAll`), and 3 s after
`appinstalled`; asked again when a take stops moving for 45 s and whenever the packages' index changes. Since v263 the
headset menu's Settings tab has the same button, beside *Frame rate* (`shared.js` `takeRow`, from `HOST.offline.state()` and `can()`;
its percent in steps of 5, so the menu is redrawn at most 20 times a take; a take whose `post()` found no worker clears
`want` and sets `none`, so neither button is left on *Taking all* and a press works again (v264); `HOST.swFailed` resolves when `register()` is refused or a first install becomes redundant with no worker active, never rejects, and `post()` races it against `navigator.serviceWorker.ready`; the docs:
`docs/agents/shared-rooms.md`, "The menu: Settings tab"). It is this device's own: never in `state()` or the room.

## The relay (`relay/watch.mjs`, `relay/api/files.mjs`)

`--watch` (v185) follows `packages/` too: a package's `main.js` is told as a story (`story { key, fp }`, swapped in
place), `packages/index.json` as the list; with `--build`, a change under `packages/<key>/src/` runs its
`src/build.mjs` (and a shared source of `tools/` it names, as `'../<dir>/'` or `tools/<dir>/`), then the scan.

`packages` is in `APP_DIRS` and `APP_DEEP`: served as `examples/` is, `packages/<key>/<at most 4 folders>/<file>`, with
the app's types; `packages/index.json` with `Cache-Control: no-store`, everything else `no-cache`. No endpoint writes
there: the relay refuses to start with a `--scenes` folder at, inside or above the app's `packages/` (this copy's or the
one `--static` serves), so no save or upload can reach a package.

## Shared rooms

A listed package is a story to the shared rooms: Arrange all and the station picker take it (both read `HOST.list`). A
package runs at a station like a story. Its station's icon is the miniature its `story.json` names (`icon`, from its own
`minis.js` since v190: `tools/packages/SPEC.md`, "Miniatures"), loaded when the icon first shows; until then, and with
no `icon`, the plain glowing shape every key without one gets (shared.js, `fallbackDef`), in its colour. A device whose
index lacks the package tries its `minis.js` all the same and shows the miniature marked `icon` there. Its `collab.state()` is
its own: `FORMAT` is the app's and does not change for a package; a package changes the shape of its state only together
with a field `v` that its `apply()` checks. A device whose index lacks a station's package (or that runs an older copy of
the app) gets `HOST.unknown`'s stand-in: the station's card says *Not on this device* (title *Another story*) and the
story never runs there; `HOST.live.missing` reads the index and `version.json` again, starts it if it has come, and asks
for an update only when the latest release has that key (a package no update brings is not asked about). `shared.js` is
unchanged for packages.

## Miniatures (v190)

A package's miniatures are its own (`tools/packages/SPEC.md`, "Miniatures"): `src/minis.js` (a kit's `def`/`add` calls,
`// kit: a|b`) and `src/props.json` (the design room's cards), built by `node tools/lowpoly/build.mjs` into the file
`story.json`'s `minis` names (`minis.js`, listed in the index like any file; `icon` names the station's). The shell's
`HOST.lowpoly(name)` loads the file that holds a miniature (`index.html`, after `HOST.pkgUrl`), `HOST.lowpoly('*')`
every listed package's and `lowpoly.js` (the shell's own three: the studio's and the two circles'
icons; the design room's went when it was parked, v217); `shared.js`'s station icons ask for theirs and show the plain shape until it comes; the design room (parked since
v217) loaded them all before laying out its table (`takeCards`, `TABLE_ORDER`). The scan leaves out a package whose `icon` is in no file;
the check fails on a name without the package's key and, with `--build`/`--load`, on a wrong `tris` or more than 1,200;
the harnesses (`tools/lowpoly/harness-a.html`, `harness-b.html`, `load.js`) show the sources as they are edited. The
service worker's install takes each listed package's `minis` file with its `main.js`. Every story's miniatures moved
there in v190 (names unchanged); `packages/hello/` and `tools/packages/template/minis.js` show how.

## The rules a package keeps

The story rules of `AGENTS.md` hold for a package as for a story: `HOST.makeRenderer`, `HOST.go`, sound only through
`HOST.audio`, never navigating, never reading A or X, `dispose()` clearing its timers, the shared hooks, never marking
anything `.shell = true` (v268: only the shell's `home.js` marks its frame loop so). `SPEC.md`, "The
rules a package keeps", lists what `tools/packages/check.mjs` fails on and what it only warns on (random, alloc, traverse,
timer, sig: "Checking one" below).

## The app's own stories as packages (v185)

The plan and its decided route: `docs/packages-migration.md`. What is in place:

- Each story's `story.json` `order` (a whole number; `packages/order.json`, hand-written, until 4 December 2026) places
  it (`tools/packages/SPEC.md`, "The order"); the scan writes the index's `order` from them, and the shell sorts `HOST.list` by the index's copy and waits 1.5 s at most for the index when no story is named (the first
  screen's cards). Its packages are `app: true` (a story's card, not a package's tile), take `icon` (since v190 one of
  their own miniatures, `minis`: their stations keep theirs, by the same name) and `intro`.
- `tools/stories.mjs` is how every test and tool finds a story's file, sources, build and narrations (smoke's
  `STORY_KEYS` from `HOST.list`, collab's `STORIES`, narration, pace, the voice tools, sfx-render, the relay test).
- `tools/release.mjs` wrote `packages: { <key>: { fp, needs } }` into `version.json` for the moved ones until 4 December
  2026 (no page read it: an older shell refuses a package by the index's `needs`, `HOST.packages`); it accepts an empty
  `STORY_LIST` and runs the scan's `--check` in its own. `tools/engine/all.mjs` builds them too.
- **Moving one** (a record: every story has moved; the one-off script, `tools/packages/move.mjs`, was deleted on 7
  December 2026, git history keeps it). It took a built story (`<key> [--needs <n>] [--dry]`, the tree clean): `git mv`
  of `tools/<key>/` to `packages/<key>/src/` and of `stories/<key>.js` to `packages/<key>/main.js`, its build patched
  (parts and shared sources from `tools/`, the target), its narration(s) to `packages/<key>/audio/narration[-<lang>].mp3`
  with `narrationFile()` through `HOST.pkgUrl`, `story.json` from its list entry, a `README.md`, its entry out of
  `stories/list.js`, `.gitignore`'s and `props.json`'s paths; then it built, compared the new `main.js` with the old
  built file (only the lines naming the narration or the folders could differ) and ran the scan and the design room's
  build. Then by hand: the `VERSION` bump and the release, `node tools/narration.mjs <url>`, the story's docs.
- **Its readers** (v187): when a story whose sources others read moves (lbi: body, tissue, web; micro: organs; nmd:
  motor and data; topo: look), every other source folder whose `build.mjs` or `harness.html` reads it by path follows:
  `'../<key>/'` becomes `'../../packages/<key>/src/'` (from `tools/<dir>/` and, through a moved build's `src()`, from
  `packages/<dir>/src/` alike), a moved harness's `'../../../tools/<key>/'` becomes `'../../../packages/<key>/src/'`, the
  reader's notes name the new place, and the readers are built again. The relay's `--build` maps each build to the
  packages whose sources it names (`packages/<key>/src/`), so a change there rebuilds its readers too;
  `tools/engine/all.mjs` builds every one.
- **Wrapping a hand-written story** (history, v187: airports, proteins, spatial; all three are built since December 2026 and their sources are `packages/<key>/src/`): the same command, for a story with no
  `tools/<key>/build.mjs`. Its file moves as it is to `packages/<key>/main.js` (then its own source: no `src/`, no build),
  its narration to `packages/<key>/audio/narration.mp3` (the airports' `audio/narration.mp3` too) and its
  `HOST.audio.narration(...)` literal through `HOST.pkgUrl`; every source folder that names `stories/<key>.js` (the pass
  story's `ORIGINALS`, the tour's data scripts) names the new place and is built again.
- The robot gang (`packages/robots/`) moved first (v185), eight more in v186, the last eight in v187; the design room
  and the studio stay in the shell. `stories/list.js`'s `STORY_LIST` is empty (old shells read the file); `index.html`
  loads it as `stories/list.js?v=<its fingerprint>` (stamped by `tools/release.mjs`), so a browser's ten-minute copy never
  gives a new page an old list naming stories that have moved.

## Publishing a package's change (v193: `tools/packages/publish.mjs`)

**What a change to a package's files alone needs** (found from the code and checked headless, v193). Not a new
`VERSION`: the new fingerprint in `packages/index.json` reaches everything (since 4 December 2026 `version.json` holds no
package, so `tools/release.mjs` is not run for it).

- *Running pages and headsets*: `HOST.live.check` (about once a minute, when the page comes back into view, when a new
  worker takes over) reads `packages/index.json` again (`HOST.packages.read`, `no-store`) whatever `version.json` says; a
  package already run here whose `fp` changed is `HOST.live.changed`: on show, swapped at a quiet moment (in a headset:
  the Stories screen, away from every station, or the menu open); otherwise fetched fresh at its next start. Its files'
  addresses carry their fingerprints (`main.js?v=<fp>`, `HOST.pkgUrl`), so no browser or host cache serves an old one.
  (`version.json`'s `packages`, gone on 4 December 2026, were read by no page: `HOST.live.missing` reads its `stories`.)
- *Installed copies*: `sw.js` does not change, so no new worker installs; a changed package's files have new addresses
  (their fingerprints), which miss the packages' cache (`networks-packages`) and are fetched, so online they get the new
  files, and a page that reads the index (its first read: `pkgMains`; or a re-read) asks the worker for the changed `main.js` and miniatures (`takeMains`); offline they run the version they last opened (since
  v193 also one fetched fresh: "The service worker" above). A device that took all stories takes the changed files when
  the index changes (`HOST.offline.again`).
- *`tools/release.mjs`*: not needed (until 4 December 2026, run with the same `VERSION`, it rewrote only `version.json`'s
  `packages.<key>.fp`). So `whatsnew.json` and `whatsnew/` do not move; the change is described in its commit, and the
  next app release's box can mention it.
- A package whose change needs a newer shell (its `story.json` `needs` raised, or code calling something the shell
  lacks) is not a package-only change: that is a release, the maintainer's. Since 7 December 2026 (the airports pilot's
  review) `node tools/release.mjs --check`, which `publish.mjs` and the checks before a push to `dev` run, fails while a
  package in `packages/index.json` needs a newer shell than the release it stamps (`HOST.shell.n`): such a package would
  be refused by every page, so it cannot go out ahead of its shell. A normal run of `release.mjs` only warns.
- Checked by a headless test (a copy served like GitHub Pages, a page under the service worker; `packages/flock/main.js`
  changed and only the scan run): the page read the new fingerprint, ran the new file at its next start with no new
  worker, and (after the v193 fix) opened it offline after a reload; `release.mjs` with the same `VERSION` then made
  `--check` pass. `tools/live.mjs`'s "changed story" rounds do the same without a `VERSION` bump.

**The command** (for a story's author; her guide is `docs/working-on-a-story.md`):

```sh
node tools/packages/publish.mjs <key> "<what changed, one sentence>" [--test "<what to try>"] [--dry] [--allow-other]
```

In order, stopping with a plain sentence at the first problem:

1. Refuses when not on `dev`, in an unfinished merge, for a key that is not a folder of `packages/` with a `story.json`,
   or when tracked files outside `packages/<key>/` are changed, in the working tree or in commits not yet on GitHub
   (listed; `--allow-other` lets them through and commits them too). Allowed besides the package: what the command
   writes (`packages/index.json`, the built files of the builds that read its sources). New untracked
   files outside the package are left alone, never committed.
2. `git fetch origin dev` (a dry run goes on without GitHub).
3. Builds `packages/<key>/src/build.mjs` (a package without one: `main.js` is hand-written; none is since December 2026), the miniatures (`tools/lowpoly/build.mjs
   --only <key>`) when `src/minis.js` or `src/props.json` changed, every build that names `packages/<key>/src/` (as the
   relay's `--build` finds readers); runs `src/test-*.mjs`; `node --check` on the built files; the scan (stops if it left
   the package out; since 4 December 2026 no `node tools/release.mjs`: `version.json` holds no package); then the
   build's, the scan's and the release's `--check`, and `tools/packages/check.mjs packages/<key>` (with `--load` when Playwright with Chromium is there; else
   says it skipped that), then the record of its shared state (`tools/spec/contract.mjs --write-states --packages <key>`
   writes a missing `src/state-shape.json` and checks the story as the push tier does; without a browser a missing one
   stops the run).
4. The spoken words, for a package with `audio/narration*.mp3`: when its text source (`src/engine/e3_story.js`, else
   `main.js`; `src/text.json`, `src/timeline.json`) changed, it opens the story headless twice (its `main.js` at the commit that last changed `audio/`, then
   now; a server of its own, no service worker) and compares each cue's voice line (`data-say`, else its text; small
   print left out). Changed lines are listed with how to record again (`tools/voice/narrate.mjs <key>`, then
   `check.mjs <key> --quick`; Kokoro, `tools/voice/README.md`) or to ask the maintainer. It never fails the run. Without
   Playwright it says only that the text source changed.
5. Commits what changed in the package and the generated files (`<key>: <sentence>`; body: *To try:* the `--test`
   sentence or *Open <title> and check the change.*, *Untested: not tried on a headset.*, and the release line: the
   package's fp, no app release). If GitHub's `dev` moved on, merges it (`git merge --no-edit origin/dev`): a conflict
   only in generated files (`packages/index.json`, `version.json`, `whatsnew*`, a built `main.js`/`minis.js`,
   `lowpoly.js`, `stories/studio.js`; `sw.js` and `index.html` only when nothing but `VERSION` or the
   stamps differ) takes GitHub's copy and builds again; a conflict in a source file runs `git merge --abort` and stops,
   the commit kept. Then `git push -u origin dev`, never forced; a rejected push fetches, merges, builds and pushes once
   more. Prints `https://stories.lab.lbi-netmed.com/#<key>` and that the site takes a minute or two. In a clone with the
   push tier's hook on (`git config core.hooksPath tools/githooks`; every cloud session, 20 December 2026) the push is
   refused until `node tools/prepush.mjs` has passed on the tree: it stops saying so, the commit kept, and the next
   steps are that command, then `git push origin dev` (`docs/agents/testing.md`, "When the suites run").
6. `--dry`: steps 1 to 4, then says what a real run would commit and writes back every file it changed (it never
   deletes: a file it made is named instead).

Her work is committed before the merge (not merged first, as one might expect), so a conflict never touches her
uncommitted edits. Tested (v193) with `--dry` on cdk5 after a one-word change to a spoken line (the line found, the
files put back), and in throw-away clones of a bare copy: a clean publish, a publish behind GitHub with a conflict only in
`packages/index.json` and `version.json` (taken, rebuilt, pushed; every `--check` passing after), a conflict in
`e3_story.js` (stopped, merge aborted, commit kept), nothing to publish; the refusals (a changed `sw.js`, a wrong key,
another branch, no sentence). Not tried on Windows or macOS; the push's access is the owner's to give (GitHub).

**The preview while editing** (hot reload): `node relay/server.mjs --static . --watch --build`, then
`http://localhost:8787/#<key>`. A save in `packages/<key>/src/` builds the story (well under a second for cdk5), the
scan runs, and every page showing it swaps it in place within about a second or two (story time and explore state
kept); a shell file reloads the page. Checked for cdk5 (v193): a source saved, swapped in place without a reload. On
Linux, Node's recursive `fs.watch` stops seeing a file once an editor has saved it by replacing it (write a copy, then
rename, as some editors and tools do): a second save of that file is then missed; restart the relay. macOS and Windows
watch natively. In a headset on the same network: `--lan` (HTTPS, `docs/agents/shell.md`).

## Writing one

`SPEC.md`, "Writing one": `tools/packages/template/` is a package's `src/`, built into `main.js` from the app's kit and
engine parts as the built stories are; `packages/hello/` is the example (on the Experiments set, or `#hello`), made in the shape
`new.mjs` gives (`tools/packages/AUTHORING.md`, "Start here": a glossary, a first story in five commands, then the reference).

Protein models (`tools/mol/`, `README.md` there): a package's `src/models.json`, built by
`~/molenv/bin/python tools/mol/build.py packages/<key>/src/models.json packages/<key>/models` into `models/` (`.mol`
files and `index.json`, fingerprinted by the scan like any file), loaded with `molReady(f => pkgUrl('models/' + f),
[...])` in a set's `prep` and drawn by `molMesh` / `molInstanced` (the parts `MOLS molLoad molParse molMaterial molMesh
molInstanced` on the package's `e2_scene.js` `//#use` line). Credit each entry and its paper where it is shown.

### The template (`tools/packages/template/`)

A globe story starts from `tools/packages/template-globe/` instead (its `README.md`); it uses the shared globe parts and needs shell 320 (`tools/engine/SPEC.md`, "The globe parts"; `tools/packages/AUTHORING.md` 13).
A network story starts from `tools/packages/template-net/` (V3, 9 December 2026: `new.mjs <key> --net`; a network made from a seed on the shared network viewer, the Network tab; needs V3's release, 347 until it is known: `tools/engine/SPEC.md`, "Network stories (V3)"; `tools/packages/AUTHORING.md` 14).

A cell story starts from `tools/packages/template-cell/` (S1, the cell as a standard, networks-v351, 9 December 2026: `new.mjs <key> --cell`; the shared cell, ppicell's and spatial's, with the story's proteins placed where each is documented, `README.md`; floor 351, `CELL_PARTS` in `tools/engine/story.mjs`; `tools/engine/SPEC.md`, "The cell (S1)"; `tools/packages/AUTHORING.md` 16). A protein story starts from `tools/packages/template-protein/` (S2, proteins as a standard, networks-v352: `new.mjs <key> --protein`; one protein alone at three distances and a crowd of a few kinds, from structure files copied from ppicell's `models/`, four Protein Data Bank entries, public domain; floor 352, `PROT_PARTS`; `tools/engine/SPEC.md`, "Proteins (S2)"; `tools/packages/AUTHORING.md` 17). A body story starts from `tools/packages/template-body/` (S3, the body as a standard, 9 December 2026: `new.mjs <key> --body`; the LBI tour's figure as a PET scan with micro's organ models placed by anatomy inside it, the story's organs one a line; floor 353, `BODY_PARTS`; `tools/engine/SPEC.md`, "The body (S3)"; `tools/packages/AUTHORING.md` 18). A zoom story starts from `tools/packages/template-zoom/` (S4, the zoom across scales as a standard, 9 December 2026: `new.mjs <key> --zoom`; one seekable zoom from the Earth to a person, a liver cell, a crowd of proteins and one protein at its true size, a scale bar always on screen, its levels the four standards' sets, the crowd's structure files copied from ppicell's `models/`; floor 357, `ZOOM_PARTS`; `tools/engine/SPEC.md`, "The zoom across scales (S4)"; `tools/packages/AUTHORING.md` 19). A data story starts from `tools/packages/template-data/` (S5, data and sources as a standard, 9 December 2026: `new.mjs <key> --data`; its numbers in a pack its generator, `src/data/gen_data.mjs`, writes offline, looked up by `DATAK` with each number's source, a Sources tab; floor 360, `DATA_PARTS`; `tools/engine/SPEC.md`, "Data and sources (S5)"; `tools/packages/AUTHORING.md` 20). `node tools/packages/new.mjs <key> [--globe | --net | --cell | --protein | --body | --zoom | --data]` (F5, v333) copies the matching template for you, with the key and the set's name put in, and `story.json` with `needs` at the build's floor (`tools/packages/AUTHORING.md`, "Start here").

A film story starts from `tools/packages/template-film/` (26 December 2026: `new.mjs <key> --film`; a script, one way of the view through one world, light, lens and materials of the film layer, two models; its first page is `BRIEF.md`; needs shell 407: `tools/engine/SPEC.md`, "The film layer"; `tools/packages/AUTHORING.md` 21).

Copy it to `packages/<key>/src/`, write `packages/<key>/story.json` and `README.md`, then `node
packages/<key>/src/build.mjs` (its `README.md` says each step). It holds:

- `build.mjs`: finds the app's folder by walking up from its own (`fileURLToPath`, to the first folder holding
  `tools/engine/parts.mjs`; `--root <dir>` for a copy outside it), takes the key from `../story.json` (it must be the
  folder's name; the template itself, without one, says to copy it first), reads the kit (`tools/engine/kit.js`, its Node
  export cut as `packages/flock/src/build.mjs` does), pastes the sets (its list `SETS`: `'name'` its own, `'<key>/<set>'`
  another story's, step 15's `uses`, `tools/engine/SPEC.md`, "Taking another story's sets: uses"; each one's Node export
  line `if (typeof module !== 'undefined') module.exports = ...` cut, so a helper can be tested with `node`), expands the engine files'
  `//#use` lines with `tools/engine/parts.mjs`'s `expand`, puts the key where `e1_head.js` says `@@KEY@@`, and writes
  `../main.js`; `--check` exits 1 when `main.js` is not what it makes. It is not a `tools/<dir>/build.mjs`, so the relay's `--build`
  does not run it; `tools/engine/all.mjs` runs every `packages/<key>/src/build.mjs` in this repository (since v263), so a
  package copied in here takes the app's engine changes with the others; one kept elsewhere only when its author builds
  it again.
- `engine/e3_story.js` and `engine/e4_explore.js`, the template's only engine files since 7 December 2026 (the owner's
  decision of 6 December 2026, `docs/details-to-agree-2026-12-06.md`, "To agree" 6): `SET_ORDER` (first; it was
  `e2_scene.js`'s), `CH`, `NARRATION_SYNC` (no recording: the story's own clock, `[[0, 0], [end, end]]`), `FIT` (none),
  `NARROW`, `MORPH` and `buildStory` in `e3_story.js`; one tab (`scenes`: the scenes when there are several, the scene's
  words and each of its controls as chips), described once in `PANES` (since step 13: the parts `renderPane` and
  `renderPanes` write the page's pane, `paneClick` wires its buttons), `XDEF = {}` (no shared field of its own yet;
  `X` takes `...xFirst()`), `X`, `STEP`, `CAM_ALIAS`, `exploreTargets`, `ctlSound`, `COLLAB_V` 1 with the parts
  `collabState` and `collabApply` (the shared state `{ v: 1, tab, scene, ctl }`, made from `XDEF`; `collabApply` checks
  `v`), `buildExplore` and the picking hooks (nothing to pick) in `e4_explore.js`.
- The other five are the defaults, `tools/engine/defaults/` (`tools/engine/SPEC.md`, "Groups, defaults and the
  duplicate-name check"): the build reads each engine file through `tools/engine/groups.mjs`, so a missing `e1_head.js`,
  `e2_scene.js`, `e5_xr.js`, `e6_panels.js` or `e7_app.js` is the default of that name, a `//#use @xr` line (a group of
  parts, `-name` dropping one) is written out as the plain `//#use` lines it stands for, and a name declared twice at top
  level fails the build. `e1_head.js`, `e2_scene.js`, `e6_panels.js` and `e7_app.js` were the template's own until 7
  December 2026 (the engine of the newest built stories, copied from the qubits story's choices: not life size, the
  shared `frame`, the shared headset code whole; `docs/agents/stories.md`, "Shared engine parts"): `KEY`, `pkgUrl(file)`
  (`HOST.pkgUrl(KEY, file)`) and `pkgMeta()` (the index's entry) in `e1_head.js`; `STRIP_FIT` and the shared `FRAME` in
  `e2_scene.js` (no `SET_ORDER`: the build refuses a story that takes the default and declares none, `NEEDS_DECL`);
  `XR_HERE = KEY`, `XR_TITLE` (story.json's title), `sigMainS` and the parts `sigMainX`, `drawTabPane` and `drawPane`
  (the headset's pane from the same `PANES`) in `e6_panels.js`; `APP` (entering explore mode from the story's moment, as
  qubits does), `frameLife` and the others off, `initEnd` (a link's `&explore&scene=&<control>=&tab=&now`) and the
  returned contract in `e7_app.js`; `e5_xr.js` is `//#use @xr`, all shared parts. A story that needs more in one writes
  a file of its name beginning `//#extend` (F2, 8 December 2026: its own lines after the default's last `//#use` line,
  `-name` on that line dropping a default's part; airports' `e1_head.js` and `e6_panels.js`, the globe template's
  `e2_scene.js`; `tools/engine/SPEC.md`, "Extending a default"), and the build adds the headset's drawing parts its pane
  rows need to a default or `//#extend` file ("The row parts the build adds"). Only a story that must change the
  default's own lines copies the default into `engine/` and owns it (`tools/packages/AUTHORING.md`, section 2, "Your own
  engine file").
- Narration: none by default (`AUD` stays null). `narrationFile()` is
  `pkgUrl('audio/narration.mp3')`, and `audioInit` starts it only when the index lists that file for the package
  (`pkgMeta().files`), so a package without one never asks for it (no 404).
- `sets/orb.js`: a small set to replace (points that gather into a ball, a lit core, two controls).

Built as it is (`story.json` with the key `tmpl`), the template loads, plays and explores without errors (checked with
`check.mjs --load --phone` on a copy outside the tree; again on 7 December 2026 with the defaults, its program the same
but for `SET_ORDER`'s place).

### The example (`packages/hello/`)

*Six handshakes* (kick *Small worlds*, `list: "experiments"`, `needs` 350, the plain template's floor): 60 people on a
ring, each knowing their four nearest; a few links rewired at random (seeded) make everyone close while the ring still
looks local (Watts and Strogatz, Nature 1998). About a minute and a half in four chapters (*Ring*, *Far*, *Shortcuts*,
*Small world*), captions only, then explore mode with one tab (*Network*). The author's guide's running example
(`tools/packages/AUTHORING.md`, "Start here"): since 20 December 2026 (the second modularity review's row 4, plan row
MR2; version 2.0.0) it has the shape `new.mjs` gives a story, its `src/README.md` saying file by file what each holds:

- `sets/data.js`: `HELLO_DATA`, the network and every number the story quotes (`facts`, `FACTS` in the text): the links
  in Watts and Strogatz's order, each with its own seeded draw `u` and new far end `t`, rewired when `u < p`, so raising
  `p` only adds shortcuts; the rewiring level (0 to 1, what the story keys and eases) gives `p = (1000^level - 1) / 999`
  (`pOf`, `levelOf`); `stats(p)` (average handshakes over linked pairs, the most, pairs apart, the clustering
  coefficient, shortcuts), `path(p, a, b)` (breadth first, friends in order, the same on every device), `pos(i)` and
  `arc(i, j, n)`; `P1`, `A0`, `B0` (the few shortcuts the story shows, people 1 and 31). Its test `src/test-data.mjs`
  (17 checks, in `tools/test-own.mjs`).
- `sets/ring.js`: the people (instanced balls with a glow), every link's ring chord and shortcut arch drawn at once (each
  link's alpha follows how far the level has passed its own, the chord fading as the arch grows), and the counter (a
  stack of discs as high as the average handshakes, a label over it); no allocation a frame (what the frame shows kept in
  one object, `cur`). Params `ring_people`, `ring_links`, `ring_rw`, `ring_count`; controls `rw` (None, 1 %, 5 %, 10 %,
  30 %, All) and `view`; `api()` gives `pick(rc)`, `pos(i)` and `now()`.
- `sets/path.js`: the chain from A to B on the network the ring shows (it reads `ring_rw`), hop by hop as `path_show`
  grows, A and B ringed and labelled.
- `timeline.json` (the chapters, the start values, every placed change and the narration's timing, the story's own clock
  `[[0, 0], [94, 94]]`) and `text.json` (57 keys, English): the template's data files.
- `engine/e3_story.js` and `engine/e4_explore.js`: the content alone on the standard groups (`@story-std`, `@story-end`,
  `@explore-std` less `STEP`, `ctlSound` and the four picking parts, which it writes: two people picked on the ring, the
  first A, the next B, a third starting again). Two `//#extend` files: `engine/e2_scene.js` (`-FRAME`, then `FRAME = {
  path: 'ring' }`, the frame's three hooks, and the bench's example switch `hello.many`, up to 200 more cubes) and
  `engine/e7_app.js` (`-frameLife`, the default's line that declared the hooks empty). No `e1_head.js`, `e5_xr.js` or
  `e6_panels.js`: the defaults.
- Explore mode: the rewiring chips, two people (click, or point and press in a headset; *Across the ring*, *Clear*), the
  numbers computed as you choose ("in this example"), the view. `PANES.network` (seven rows, their words `T()`), `XDEF`
  (`'a b'`, set through `setPair`): `{ v: 1, tab, scene, ctl, a, b }`, its shape in `src/shape.json`. Its address:
  `#hello&explore&scene=ring&rw=0.1&view=top`.
- `icon.png`: the ring from above with two shortcuts and the chain, rendered headless (the page's canvas only, 256 px,
  about 40 KB).

### The cell stress test (`packages/cellstress/`)

*Cell stress test* (kick *Measuring*, `list: "experiments"` since v188 (was `"hidden"`), `needs` 178; from 21 November 2026): a test bed, not a story.
The cell map's model cell (`packages/spatial/src/sets/model.js`, until R1 the top of its `main.js`: its `CELL` numbers, organelle skins and `shellMaterial`, `nodeMaterial`
and `routeMaterial` copied into `src/sets/cell.js`) with made-up proteins and a made-up database of links. Its first
headset test (the owner): 20k dots fine, links heavy from 5k (inside the cell) and too much to read above about 2k;
curved links not needed. Then cables between places were tried and removed (the owner: links between compartments
hardly exist in a real cell). Now it tries out the method for putting an interactome back into the cell (`README.md`,
"The method"): spaces (`INNER`, `OUTER`, `MEMB`, faces `FACE_OF`, `spacesOf`), true links only between copies sharing a
space (each of the many mitochondria, lysosomes, endosomes and peroxisomes its own: `MANY`; two membranes only at a
contact site: `CONTACT`), modules (`pMod`; four in five true links inside one, scored higher), dots where links happen (`dotOf`, `dotIn`: a module round its own spot in a large place; `dotBeside`, `dotToward`, `siteOf`: a long link inside a place, and a contact site, get a dot beside the partner; no possible link is drawn longer than about 0.2), a database with artefacts and missing locations (controls `art`, `miss`: 0, 0.1, 0.3; the dots are the listed
copies), and each database link judged from the lists as possible, through a gate (`GATES`) or impossible; the truth's
answer in the pane (`truthLine`). Controls `np`, `nl`, `art`, `miss`, `show` (0 possible, 1 + gates, 2 + impossible),
`budget` (links at most, 1k to 3k, `share()` by the square root of counts), `shells`, `view`; all but the last two are
`STEP` params (`cell_*`), and the set builds again when one changes (about 100 ms at 10k proteins and 40k links,
headless). Amber and red links are their own draw (`flagMat`). A *Pick* tab: a protein (click a dot, or point and press:
`api().pick`, the nearest listed copy to the ray) shows its places and faces, its truly missing places and all its
database links in their colours, with dotted ties between its copies, over a dimmed cell (the cell's `aFocus`, `uSel`);
a place shows its possible links inside, at most 2,000 (`uIso`). The pick is `X.pp`/`X.pc`, the params
`cell_pp`/`cell_pc`, shared as `{ v: 2, ..., pp, pc }`, and the address `&pp=<from 1>` or `&pc=<0 to 12>`. Not the
address words `proteins` or `links`: `proteins` is a story's key, and the shell takes the first story key in the
address. Address: `#cellstress&explore&show=2&art=0.3&miss=0.3`.

### Back into the cell (`packages/ppicell/`)

*Back into the cell* (`list: "stories"` and in the order since v188, before the tutorial, its stations'
miniature the cell map's `spatial.cell`; it was `"hidden"`; the receptor's G protein built finer and drawn at its finest
level, v188; `needs` 178; from 22 November 2026): the interactome of Menche et al. (2015)
(13,460 proteins, 141,296 links, seven kinds of evidence) put back into the cell map's model cell with the Human Protein
Atlas's locations, each link judged by the method `packages/cellstress` tried out. Its plan is `src/SPEC.md`; its data
`src/sets/data.js` (`PPI_DATA`, derived numbers only) from `src/data/gen_data.py <folder>` (the three source files stay
out of the repository: `docs/data-and-permissions.md`), decoded by `src/sets/pdata.js` (`PDATA`: the places, the links,
the rules `spaces`, `judge`, `contact`; the locations `lProt`, `lPlace`, `lOf` and their communities `com`), checked by
`node packages/ppicell/src/data/test-data.mjs`. Communities: label propagation within each place over the contact links,
modularity-seeking (Barber and Clark; `GAMMA` 2, plain propagation swallows most of the cytosol into one), a fixed LCG
order, so `--check` is stable. The set `cell` (`src/sets/cell.js`, from cellstress's) reads `PDATA`: every location a dot
(17,935, plus the copies drawn links need: about 18.6k to 19k; 21.9k with the 3,555 unplaced proteins outside the cell at
`show=3`), a link drawn between the best pair of its proteins' places (`PAIR`), MANY's instance and a large place's spot
from the community, faces for drawing from the reading (`faceOf`: plasma membrane and nuclear envelope in the membrane,
facing their inner side (strict) or both (generous); organelle proteins inside (strict) or on the membrane facing both
(generous)), importance = number of evidence kinds then the paper's order (`ORDER`), 2,000 links shared as cellstress.
Controls `show` (0 to 3: + not judged, grey), `faces` (strict, generous), `kind` (-1 all, 0 to 6), `shells`, `view`;
the *Pick* tab adds a symbol box on the page. Shared `{ v: 2, tab, scene, ctl, p, place, copies }` (`&copies=off` in the address); address
`#ppicell&explore&show=2&faces=0&kind=1&p=TP53&place=4` (`p` by symbol, any case, wins over `place`; either opens the Pick
tab). A link of a protein with itself counts once (GRB2 871 links, TP53 449). (The story's `e3_story.js` was a one-chapter
placeholder while the package was in development; since it joined the main cards in v188 it has its chapters, `story.json`
`len` "Story 15:08", and a narration, `audio/narration.mp3`.)

Its lenses' and sites' protein models are fetched after the load (v225; `docs/agents/stories.md`, "Back into the
cell"): they are files of the package like any other, so the index lists them with their fingerprints, Take all and
the install fetch them, and an offline story finds them in `PKG`. A late fetch that fails leaves the set as it is
when its models fail to load at the load.

### Checking one (`tools/packages/check.mjs`)

`node tools/packages/check.mjs packages/<key> [--build] [--load] [--phone] [--shots <dir>]` (`docs/agents/testing.md`, "Other tools", the `check.mjs` and `scan.mjs` rows; the old text:
`docs/history/testing.md`, "Story packages"): the rules of `SPEC.md`, statically and with `--load` headless. A package's author runs it after building;
`packages/hello` passes it with `--load --phone`, and a copy with the rules broken fails on each.

**The honest load check** (the second modularity review, row 1, 20 December 2026; until then `--load` played 0.5 to 3.5 s
and sat paused at half the story, so a set that threw in a later chapter passed, and an old `main.js` passed after a failed
build):

- `--build` and `--load` first run the package's `src/build.mjs --check`: a `main.js` that is not what the sources build
  fails (it was a warning under `--build` alone), naming the build's own message, and no page opens. A build that has not
  ended after 180 s is stopped and fails, saying so (`BUILD_WAIT`; the miniatures' build too); its output may run to 64 MB.
- `--load` then plays every chapter: each walked from its start to the next one's (the first from 0, the last to the end),
  the story playing, its clock put on in steps of `T_END / 150` seconds, at least 0.5 and at most 2 (about 150 steps for a
  story of 75 s to 300 s, fewer for a shorter one, more for a longer one: about 350 for 700 s), with two frames drawn at
  each and the story paused after them, no step later than 0.3 s before the end (two frames move the clock up to 0.2 s:
  past the end, explore mode opened mid-walk and the next seek took the story back); then the end played into explore
  mode; and opens every explore scene `SCENES` declares (`openScene`, as its chip does), each drawn 0.6 s, before the
  tabs, the shared state and the languages as before. A story that leaves story mode by itself during the walk is a
  warning, *the story left story mode by itself at m:ss*, and the walk takes it back and goes on. Its line ends *its N
  chapters played through in S s, its M explore scenes opened; T s in all*.
- Every page error, console error and failed file of the package fails the check, one line a message, named by the moment
  it first came in (`while it loads`, `after it loads` until the first chapter, `chapter 3 of 3, "Shortcuts" (0:44 to 1:14)`, `the story's end`, `explore scene
  circle`, `explore tab scenes`, `the story in de` ...), with its count and the other moments (five messages at most, then
  how many more). An error while the story loads stops the check at once, *the story did not load* (a story that threw as
  it started waited out the 180 s).
- A scene `openScene` does not open (its set not made) is a warning.
- What a story still makes between frames (`info.building()`) is waited for: after the load up to 30 s, at a step or a
  scene up to 3 s, its sets (`GL.jobPend`) until built, `PRIME`'s queue only while it shrinks (a page in software
  graphics sends to the card only at 50 frames a second or better, so the queue can stand still for good: pass keeps
  15). A build that outlasts its wait is a warning, and the walk then waits no more.
- Times on 20 December 2026 (seconds in all, the chapters' walk in brackets; one at a time, a cloud machine of 4 cores
  shared with another builder): airports 49 (37), cdk5 37 (21), cellstress 14, crowds 11, dive 54 to 65 (39), drawlab 25,
  endo 58 (40), exhubs 27, exposome 60 (45), exring 17, flock 17, hello 14, lbi 62 (43), micro 62 (46), mutation 24, nmd
  94 (75), ovary 31, pass 63 (41: two languages), pet 56 (39), ppicell 97 (86), proteins 23, qubits 27, robots 20, soil 58
  (45), spatial 31, starter-body 34, starter-cell 22, starter-data 13, starter-net 15, starter-protein 21, starter-zoom
  25, topo 55 (35), tutorial 14, zoom 45 to 58 (23 to 33). No package failed; the walk takes about a tenth of a story's
  length, so the longest stories pass 90 s.

**What the load check sees besides errors** (25 December 2026: twelve faults an author makes easily were planted, and ten
passed; `docs/history/review-2026-12-25/README.md`, "7. A load check that sees more"). The table of what is refused, what is
warned of and how each is found is in `tools/packages/SPEC.md`, "The rules a package keeps"; the author's own, with what to
do, in `AUTHORING.md`, section 10. The parts:

- `tools/engine/names.mjs`: views, controls, values, params (those the timeline moves too) and the places of labels and sounds, named in words, read off the sources; the build refuses one no
  set has (`namesOf`), `check.mjs` too (without `--load` from the built `main.js`), and `--load` asks the running story about
  the sets that work theirs out in code. What cannot be read for sure is unknown and never refused: the forms are in
  `test-look.mjs`'s `FORMS`, each with what is refused of it; a new form a story writes gets its row there. `NAME_TODO`:
  faults known and not yet mended (none now). `unshown`: a set nothing shows (of a film, asked of the running story).
- `tools/packages/look.mjs`: `LOOK` is put into the running story through its `peek`; the walk measures a picture every 2.4 s
  and, at eight moments or more, the sets' numbers; then the whole story is played again *dry* (its own `frame` with nothing
  drawn and no words written: a story of four minutes in well under a second) to measure how the view moves, and the same
  moments are jumped to, the last first. The verdicts (`blanks`, `leaps`, `differs`, `unlike`) are plain functions of the
  numbers. `CHECK_NUMBERS=<file>` writes everything measured there, for whoever sets a limit anew.
- `tools/packages/where.mjs`: a line of the program that runs, found again in the sources, so an error names
  `packages/<key>/src/...:<line>`.
- `tools/voice/words.mjs`: the words a recording was made from (`tools/voice/README.md`).
- The headset's panel is painted on every tab in every explore scene, not in the first scene alone.
- What it costs, on 25 December 2026, seconds in all, the check before and after in turn on one machine: hello 15 and 16 (then
  16 and 18), airports 57 and 64 (then 60 and 61), soil3d 146 and 162: a tenth or less. The pictures measured on the way take
  most of it. The push check (`node tools/prepush.mjs`) runs `check.mjs` without `--load`, so there only the names are new,
  about half a second a story.
- Its test: `node tools/packages/test-look.mjs` (the faults planted in copies of hello; `--each` one at a time, each message
  printed).

Each author's tool refuses a flag it does not know, or one without its value (*--shots needs a value: --shots <dir>*),
with the usage and exit 2 (`check.mjs --lood`, `src/build.mjs --chek`, which wrote `main.js`, `publish.mjs --dyr`, which
went on as a real run; `new.mjs` exits 2 there too): `tools/lib/args.mjs`. The build's flags are `BUILD_FLAGS` in
`tools/engine/story.mjs` (`--check`, `--full [<file>]`, `--sets [<file>] [--list]`, `--uses`, `--root <dir>`), checked by
`build()` before anything is read; a `build.mjs` with flags of its own or a write before `build()` calls `buildFlags(here,
args, { <its flags> })` first (pass, dive and zoom: `--harness`, `--out`). A `build.mjs` finds the app's folder by `--root`
before it can parse anything, reading it as the argument after it, so `--root=<dir>` (and dive's `--out=<file>`) is
refused, naming the form to write (`separate: true` in `args.mjs`): it was taken, then left unread, the build going on in
the folder it was in. `publish.mjs` takes a sentence that starts with a dash as it is written when it has a space in it or
no letter after its dash (`"-5% faster"`, `--test "-1 node: ..."`); a sentence of one word that looks like a flag goes
after `--` (`publish.mjs <key> -- "-fast"`); `--test ""` is refused with the usage, exit 2.

The build also refuses (the same row) a network's recipe that `netGen` would change without a word: `recipeFaults` and
`netFaults` in `tools/engine/story.mjs` read the `gen` of the options each `netSet(K, NET, '<k>')` is given (a constant
of the story's code, or an object written in the call, `netSet(K, { gen: ... }, '<k>')`), by running it in a vm with each
file of `src/sets/` that declares a name it needs (a global such as `Object.assign`, `Math` or `JSON` is the vm's own),
and fail an option netGen does not know (`colour`), a
`kind` it does not make, `n`, `k`, `groups` or `rounds` outside their ranges or not whole (`n: -5` made 4 nodes while the
words quoted -5), `p` or `out` outside 0 to 1, a `seed` that is not whole, `layouts` it does not make, `labels` of a layout
the network lacks; and a layout number the timeline gives `<k>_la` or `<k>_lb` (`start`, and the `from`, `to` or `v` of its
events) past the recipe's list (`net_lb: 7` of three), each naming the file, the field and the fix. A recipe it cannot read
so, a `netSet` call of another shape (a fourth argument, a name that is not quoted, options that are neither a name nor an
object) and a story that makes a network with `netGen` but calls no `netSet` are warnings, their recipes not checked. A `start` value that is no number names its param and value (`start.net_lb is "spirals"`), in
`tools/engine/timeline.mjs`. `num()` rounds to a whole number (`AUTHORING.md`, section 15).

A `needs` above the shell's release of the app it is checked in (`HOST.shell.n`: `index.html`'s stamp, `version.json`'s
`shell.n`, which `tools/release.mjs` moves only when a shell file changes, so it can be below `sw.js`'s `VERSION`) is a
warning, and under `--load` a failure at once, before Chromium starts; a package the page refuses for any reason (`api`,
`needs`, `engine`) fails `--load` as soon as the shell marks it `refused` (9 December 2026: networks-v344 ran shell 343,
test-check's package stated 344 from `VERSION`, and `--load` waited out its 180 s with no reason given).

It also fails (modularity review, rows 7 and 8, 17 December 2026) a story the engine puts together that returns no `info` and `openStories` (the shell reads a story only through them; `INFO_TODO` in `check.mjs` lists the twelve older stories the shell's seam still serves, a list that only shrinks, and they move in one batch later: `shell.md`, "What the shell reads of a story") and a source file of the package that uses a `HOST` name outside the story group (`SPEC.md`, "HOST's groups").

Since 7 December 2026 it also warns, never fails, on the story rules nothing else checks, read off the story's own code
(an engine story's `main.js`; the engine's parts are not read with it, and a `main.js` built whole gets a note instead):
`random`, `alloc`, `traverse`, `timer` and `sig` (`tools/packages/lint.mjs`, its header says what each reads and why;
`AUTHORING.md`, section 8). Each warning is `warn packages/<key>/main.js:<line> (<src file>:<line>): <kind>: ...`, the
source file where the text is found once (the package's own `src/` first, then another story's `src/sets/` it takes), and
a package that passes with warnings ends `packages/<key>: ok, N warnings`. `// check: allow <kind>` on the line, the line
before or the line that starts the function lets a meant case through. The timer rule finds `dispose()` in the object the
register function returns at its end (its `return {` at column 0, as every build writes it, else at any indentation; where
none is found a kept timer's warning says so), and leaves out a short one-off (a `setTimeout` of at most 1000 ms whose
callback only sets a class, an attribute or a style of its own function's elements: a search box's blur closing its list).
`node tools/packages/check.mjs --engine` reads the engine's shared parts by the same rules, each part of
`tools/engine/e*.js` by itself and `kit.js` (`warn tools/engine/<file>:<line> (part <name>): <kind>: ...`, then
`tools/engine: ok, N warnings`; exits 0), so a part's line is warned once rather than in every story that pastes it.
`node tools/packages/test-check.mjs` (under a second) holds a case that warns and one that does not for each, one run of
`check.mjs` on a made-up package and one of `--engine`. On the 26 packages on 7 December 2026 (`dev` at networks-v320): 52
of these warnings (51 alloc, 1 random; ppicell's older icon warning besides), none in cdk5, cellstress, crowds, drawlab,
flock, mutation, robots and tutorial, both templates none; mostly objects and arrays made every frame (airports', proteins'
and spatial's `exploreStep`, the muscle story's `motor` set that endo takes, ovary's and zoom's own `placeLabels` and
`updateSets`) and one clock that fades a shell (pet). `--engine` gave 6, all allocations a frame: `keepCamera` (an array
for each set with `keepOut`), `updateSets~3` (`const hid = []`; drawlab, endo and nmd paste it, while micro, ovary, pet, topo
and zoom hold their own copies of it), `storyState` (an object) and `placeLabels~2` (three arrays). A number typed into a
panel where the story has `FACTS` is not checked: tried, six of seven hits were no fact (a size, a code, a quote); the
seventh, soil's network threshold ("at least 0.6", which `FACTS.thresholds` holds), is a setting of the method its text
names.

### What a new story gets by itself (the second modularity review, row 5)

Since 20 December 2026 a story put on a set of cards (`list: "stories"` or `"experiments"` in its `story.json`, an
`order` or not; `new.mjs` writes one `"hidden"`) is taken into the tests and the bench plans with nothing written outside
its folder (`tools/stories.mjs`'s `listedKeys`: the page's own `HOST.stories()`, the Stories screen's then the Experiments
set's, each in the index's order, less the refused, read from `packages/index.json` as the page reads it):

- smoke: a block of its own (`--blocks <key>`: load, scrub, seeking, slideshow, cues, explore, draw hooks, its load in
  steps, its anchored placement; `docs/agents/testing.md`, "Smoke blocks"); only a story with no sound cue at all
  (`NO_CUES`), one that never waits at a chapter's end (`NO_SLIDES_FOR`), a set that moves on the page's own clock
  (`SEEK_MOVING`) or a live simulation (`LIVE`; both in `tools/packages/lint.mjs`, one place for the exceptions to the
  seeking rule, and AGENTS.md's rule names them) needs a line there;
- the room test: a station in the main run's per-story part, its round made from its shared state when
  `tools/collab/stories.mjs` has no entry for it (`autoEntry`; `testing.md`, "Shared rooms"); an entry written by hand
  says more (an effect, its sound);
- the bench: `bench/plans/after.json` and `dev.json` open every story they do not name, with their `others` steps, unless
  their `skip` names it (the page's `withOthers` in `extras/bench/bench.js`, the cloud's in `tools/bench/cmd/lib.mjs`;
  `tools/bench/SPEC.md` 49);
- the cheap checks stay green the day it is added: `tools/engine/takenby.mjs --check` and `tools/docs/arch.mjs --check`
  pass with a note while the new story alone is missing from their tables and the architecture page (both written at the
  next release; each knows a new story from the list it records of those it covers, a comment in `tools/engine/SPEC.md`'s
  `uses` table and one above the page's footer), and the maps (`docs/maps/`) count no packages;
- its own words said: pronunciations in its `src/say.json` (`tools/voice/README.md`), no longer in `tools/voice/say.json`.

What still names stories outside their folders, and what a new story needs there:

| List | A new story needs |
| --- | --- |
| `stories/list.js` `STORY_EXTRA` | nothing: pages only (the studio) |
| `sfx.js` backgrounds | nothing: only the flock and the pass story have one (the owner's rule) |
| `bench/plans/*.json` `skip`, `near.json`, `picking.json`, `quick.json` | nothing: hand plans for their own runs |
| `tools/smoke/02-start-page-and-headset.mjs` `NO_CUES`, `NO_SLIDES_FOR`, `SFX_PICK`; `tools/packages/lint.mjs` `LIVE`, `SEEK_MOVING` | only when one says so (above) |
| `tools/collab/stories.mjs` `STORIES` | nothing; an entry where the made one says too little |
| `tools/packages/check.mjs` `INFO_TODO`, `tools/engine/story.mjs` `HELPER_COPIES` | never: both only shrink |
| `tools/engine/xrsame.mjs` and `panelsame.mjs` `ALL` (25 stories, by hand) | to be compared by them: add it (`--keys <key>` runs one) |
| `tools/narration.mjs`, `tools/sfx-cues.mjs` | an `order`: both take only the index's ordered stories, so `docs/narration.md` and the cue check leave out the Experiments without one |
| the story table in `AGENTS.md`, `README.txt`, `docs/narration-timings.txt`, `docs/data-and-permissions.md`, the takenby tables, `architecture.html` | written at the next release (`docs/agents/releases.md`), never in a story's branch |
