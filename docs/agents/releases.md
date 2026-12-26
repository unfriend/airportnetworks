# Releases, pushes and the md files

<!-- toc (tools/docs/toc.mjs) -->
- 19: Releasing (5.3 KB)
- 71: Built files (8.9 KB)
- 127: Rebuilding dependants (4.0 KB)
- 167: The logbook and the md files (2.4 KB)
- 191: Vendoring: the three tiers (2.9 KB)
- 222: Files a build rewrites (1.6 KB)
- 240: Git steps (3.6 KB)
<!-- /toc -->

Read on demand; the rules are in `AGENTS.md` ("Releases and files", "Built files and data") and `CLAUDE.md` ("The machine
and the checkout"). This file says how: releasing, the built files and their builds, rebuilding what a shared source
reaches, the logbook and the md files at each release, and the git steps that have tripped sessions up. The
owner's words behind each rule are in `docs/history.md`, "Releases and the md files (moved out of CLAUDE.md, 14
December 2026)" and "House rules and the owner's working words".

## Releasing

- Bump `VERSION` in `sw.js` whenever an app file outside a package changes, or installed copies (and headsets)
  keep serving the old cache. Then run `node tools/release.mjs` (it writes `version.json`, stamps the shell's
  release into `index.html` and writes the lists stamped from `tools/app-files.mjs`, below; commit them; `--check` says
  whether they are current; a write also adds the part names the stories take to the engine's kept list, `tools/engine/kept-names.json`:
  commit it) and rewrite `whatsnew.json` by hand for the release (`version`, `date`, a handful of short sentences
  each under `new`, `test`, `untested`); `--check` fails while it names another release.
- A release that changes only the studio (`stories/studio.js` and its parts) still takes a new `VERSION` and
  `release.mjs`, but keeps the shell's id: a headset's page does not reload and posts no short run
  (`docs/agents/bench.md`, "Reading a measurement"). Do not commit it locally while a studio bench plan is being measured.
- **The app's files** (17 December 2026, the modularity and code review, plan row MR, row 1): `tools/app-files.mjs` is
  the one list a person edits: each file outside the packages with whether the service worker caches it or only the relay
  serves it (and why), its place in the shell's fingerprint, its role on the architecture page; the modules `HOST.mods`
  loads (key, file, the link it is handed, developer-only, what it needs beside it and first, the global it makes); the
  folders the relay serves. The Node
  tools import it through `tools/lib/app-files.mjs` (`release.mjs`, `live.mjs`, `tools/spec/scan.mjs`,
  `tools/docs/arch.mjs`, the bench's overlay, smoke's release step). What cannot import it is stamped from it by
  `node tools/release.mjs`: `sw.js` `SHELL` (the story files in their place, from `stories/list.js`), the page's
  `HOST.mods` `FILES`, `HOW` and `MODS_FP`, and the relay's `APP_FILES`, `APP_DIRS` with `APP_DEEP` and `SHELL_FILES` (the
  relay's image holds no `tools/`: `.dockerignore`). `--check` is red when a stamp is out of step, when an app file the
  list names is not there, or when the page's `linked()` no longer hands a module the link its `HOW` names (since the one
  loader, plan row MR, row 10, `linked()` reads the stamped table: a module handed a link needs no line of its own).
  A new file the app needs: its entry, `node tools/release.mjs`, a new `VERSION`. A new module: its file's entry and its
  line in `MODULES`, the release, and the call site (`HOST.mods.load('<key>')`). A module that becomes a developer tool
  in `extras/` (the notebook first, plan row MR, row 10, step 3) leaves both lists; its place in the shell's fingerprint
  stays a gap (the places are never renumbered), and its folder's files are the extras index's from then on. `node relay/test.mjs` still checks
  every file `SHELL` names is served. Never edit `SHELL`, the page's `FILES` and `HOW` or the relay's lists by hand: the
  next release writes over them, as the comment the stamp writes above `SHELL` and the page's table says. Lists
  left by hand on purpose: `tools/spec/scan.mjs`'s `peekFiles` (the files that read `peek`, not the app's files; the
  developer tools in `extras/` join it by their `extra.json`'s `dev: true`) and
  `tools/collab.mjs`'s reload round `FILES` (what old releases held).
- **One fingerprint**: `tools/lib/fingerprint.mjs`, imported by every Node tool and test. The three copies that run where
  no tool is (the page's `HOST.fingerprint`, `sw.js`'s and the relay's) stay text; `release.mjs --check` evaluates each on
  a few sample texts (empty, ASCII, non-ASCII, 1 MB) and is red when one answers otherwise or cannot be found.
- The main site is GitHub Pages from `main` (`https://stories.lbi-netmed.com/`); `dev` is the test place on the
  owner's Coolify (`https://stories.lab.lbi-netmed.com/`), and `main` also runs there as the main site's relay. Work
  goes to `dev` first, then `main` once the owner has tried it.
- A change to one package's files alone needs no new `VERSION` (`AGENTS.md`, "The app in brief"); an author publishes
  with `node tools/packages/publish.mjs <key> "<what changed>"` (`docs/working-on-a-story.md`).
- Nor does a change inside an extra's folder (`extras/<key>/`, v373: the spaceships), or adding or removing one: run
  `node tools/packages/scan.mjs` and commit `extras/index.json` with it. Its files are not shell files (not in `SHELL`,
  `APP_FILES`, `MODS_FP` or the shell's id): the page reads the index each time it starts, fetches each file at its
  fingerprint's address, and the service worker keeps them in the packages' cache, taking each listed one's code and
  sounds at install and dropping an unlisted one's files as it activates (`extras/README.md`, "The index"). The
  three.js move's contract keeps what each extra's folder alone brings apart (`extrasOwn`), so removing one needs no
  `contract.mjs --write`; adding one that uses a new `HOST` name does, as any new code.
  The developer tools are extras too (the notebook, the takes, the performance run and the bench, plan row MR, row 10):
  a change inside `extras/bench/` alone is no release, yet the bench headsets reload at idle and post their short run
  on it (the extras' fingerprints are in their signature), and it has reached a headset when `bench.mjs status` shows
  its fingerprint (`docs/agents/bench.md`, "After a push").

## Built files

Never edit a built file by hand: edit its sources and rebuild, and commit both (`--check` says when they are out
of step). Every generator and its check is one row of `tools/lib/manifest.mjs` (17 December 2026, plan row MR): what it
reads and writes, its build and check commands, what must run first, whether it needs a browser, about how long. `node
tools/checks.mjs` runs every cheap check in that order (`--all` the browser and slow ones too, `--list` the table, a
name one row); the table below is printed from it (`node tools/checks.mjs --write-doc`, then `node tools/docs/toc.mjs`),
and its check `built-files` fails while the two differ. A new generator is a row there, then `--write-doc`. The
generators with a `--check` that have no row (`tools/nets/pack.mjs`, `tools/engine/bake.mjs`, the starters' `build.mjs`,
the stories' `src/data/gen_*`) are named with the reason in the module's `LEFT_OUT`.

<!-- built (node tools/checks.mjs --write-doc) -->
| Built file | Source | Build | Check (`node tools/checks.mjs <name>`) |
| --- | --- | --- | --- |
| `shared.js`, `index.html` (16 December 2026) | their parts: `tools/shell/shared/`, `tools/shell/index/` (`NN-words.ext`, joined in name order byte for byte; no header marks the built file) | `node tools/paste.mjs` (`--check`; `release.mjs --check` runs it; `--adopt` takes an edit of the built file into the parts, `--where <file>:<line>` finds a built line's part) | `paste` |
| `engine.js` | `tools/engine/e*.js`, `kit.js`, `late.mjs` | `node tools/engine/pack.mjs` (`--check`; `release.mjs --check` and `tools/engine/all.mjs` run it) | `pack` |
| `packages/spatial/src/sets/model.js`'s `LAYOUT_DATA` | its lists, its cell and `solveLayout()` | `node packages/spatial/src/layout.mjs` (`--check`; a browser), then spatial's build and the pass build | `spatial-layout` |
| `packages/dive3/src/sets/places-data.js` | `packages/dive3/src/models/layout.mjs` and its helpers beside it | `node packages/dive3/src/models/layout.mjs` (`--check`), then the story's build | `dive3-layout` |
| `packages/dive3/data/*.bin` (the stand-ins) | `packages/dive3/src/models/standins.mjs` | `node packages/dive3/src/models/standins.mjs --scale .12` (a browser for the pictures; `--check` in Node); it never writes over a real model's file | `dive3-standins` |
| `packages/<key>/src/timeline.json`, the story part of `src/text.json`, `src/sets/way.js`, of a story with a `src/script.mjs` | `packages/<key>/src/script.mjs` (and `src/script/`), `src/voice.json` | `node tools/story/score.mjs <key>` (`--check`; `--speak` first measures new lines; `tools/story/README.md`, "The script"), then the story's build | `scripts` |
| `packages/<key>/main.js` of a built story | `packages/<key>/src/` | `node packages/<key>/src/build.mjs`, then `node tools/packages/scan.mjs` (all of them, the shared parts' dependants: `node tools/engine/all.mjs`) | `stories` |
| `home.js` | `tools/home/` (pastes `tools/engine/` parts) | `node tools/home/build.mjs` (`--check`; `release.mjs --check` and `tools/engine/all.mjs` run it) | `home` |
| `stories/studio.js`, `stories/studio-convert.js`, `stories/studio-edit.js` | `tools/studio/` (and the `tools/engine/` parts its engine files name on `//#use` lines) | `node tools/studio/build.mjs` (commit all three) | `studio` |
| `lowpoly.js`, `packages/<key>/minis.js` | `tools/lowpoly/`, `packages/<key>/src/minis.js`, `src/props.json` | `node tools/lowpoly/build.mjs` (each miniature under 1,200 triangles, `tris` exact) | `lowpoly` |
| `extras/cat/cat.bin`, `coat.webp`, `fur.webp`; `extras/cat/sounds.js`'s recordings (between its two marks) | `extras/cat/src/` (`body.py`, `model.py`, `thin.py`, `coat.py`, `pack.py`; `voice.py` and two CC0 recordings, `NOTICE.md`) | `extras/cat/src/make.sh <work folder>` (Python and Blender's `bpy`, `extras/cat/README.md`), `python3 extras/cat/src/voice.py <folder>`; then `node tools/packages/scan.mjs` (no `--check`) | none |
| the who-takes-what tables in `tools/engine/SPEC.md` | the stories' engine files | `node tools/engine/takenby.mjs` (`--check`; `tools/engine/all.mjs` runs it) | `takenby` |
| `packages/index.json`; `extras/index.json` (v373) | `packages/*/` (the order: each `story.json`'s `order`); `extras/*/extra.json` and each extra's files | `node tools/packages/scan.mjs` (`tools/engine/all.mjs` ends with it; `--check` names an extra whose folder is gone) | `scan` |
| `version.json`, `whatsnew/`, `index.html`'s stamps, `tools/engine/kept-names.json`; the lists stamped from the app's files (text in files edited by hand): `sw.js` `SHELL`, `index.html`'s `HOST.mods` `FILES`, `HOW` and `MODS_FP`, `relay/api/files.mjs`'s `APP_FILES`, `APP_DIRS`, `APP_DEEP` and `SHELL_FILES` | `sw.js` `VERSION`, `whatsnew.json`, the shell's files; `tools/app-files.mjs` (and `stories/list.js` for `SHELL`'s story files) | `node tools/release.mjs` (`--check`) | `release` |
| `architecture.html`, `docs/architecture/*.svg` | the builds (`src/program.json`, `engine.js`, `tools/app-files.mjs`, `packages/index.json`); the maps (`docs/maps/`: each svg, `kit.css`, the captions in `README.md`, `seams.json`) | `node tools/docs/arch.mjs` (`--check`), after each release | `arch` |
| `three.min.js`, `three-r187.min.js`, `tools/studio/vendor-r187/*.js` (vendored, built) | npm's `three@0.187.0` (`tools/vendor/manifest.json`) | `node tools/vendor/three.mjs core 0.187.0`, `addons 0.187.0` (never for an update without the owner's word; `tools/vendor/vendor.mjs --check`) | `vendor` |
| `docs/narration.md` | the running stories | `node tools/narration.mjs` (a browser on a served copy; no `--check`) | none |
| `tools/studio/test/scenes/` | `tools/studio/test/make.mjs` | the same, then `node tools/studio/scan.mjs tools/studio/test/scenes --check` | `test-scenes`, `test-scenes-index` |
| `examples/<name>` | `tools/studio/xp/`, `tour/`, `tracker-guide/`, `dub/`, `smallworld/` | that folder's `make.mjs` (`--check`; the guide's voice: `voice.mjs` first) | `xp`, `tour`, `dub`, `smallworld-voice`, `smallworld`, `tracker-guide-voice`, `tracker-guide`, `examples-index` |
| `tools/output/cardinal/dub-techno.vcv` | `tools/output/cardinal/make.mjs` | the same (`--check`) | `cardinal` |
| `bench/takes/walk.json` | `tools/takes/make.mjs` | the same (`--check`) | `takes` |
| `bench/plans/drawlab.json`, `drawlab-ab.json`, `molc-ab.json`, `hidden.json` | `packages/drawlab/src/sets/lab.js` (its ladders and ways) | `node packages/drawlab/src/plan.mjs` (`--check`) | `drawlab-plans` |
| `packages/drawlab/data/page.ktx2` | `packages/drawlab/src/page.mjs` (a seed, the encoder the app ships) | the same (`--check`, about 40 s) | `drawlab-page` |
| `tools/spec/host.json`, `page.json` | the app as served (three.js move's contract) | `node tools/spec/contract.mjs --write`, after a deliberate change (the check: without flags) | `contract` |
| the tables of HOST's groups in `tools/packages/SPEC.md` ("What a story may use of HOST") and `docs/agents/shared-rooms.md` ("Which `HOST.collab` members a story may use") | `tools/spec/surface.json` (edited by hand) | `node tools/spec/surface.mjs` (`--check`), then `node tools/docs/toc.mjs` | `surface` |
| the table "The units of shared.js" in `docs/agents/shared-rooms.md` | `tools/shell/units.json` (each unit's anchors and why by hand; its lines and names by `--fit`) and `tools/shell/shared/` | `node tools/shell/units.mjs --write-doc` (`--check` refuses a crossing; `--fit` after a merge moved a unit's lines) | `units` |
| the records table in `docs/agents/studio.md` ("`layout.json`") | `tools/studio/engine/records.js` (and the built studio's `NETK` for the data networks' limit) | `node tools/studio/test-records.mjs --doc` (`--doc --check`) | `records-doc` |
| the tables of contents of `docs/agents/*.md` | their headings | `node tools/docs/toc.mjs` (`--check`), after editing one | `toc` |
| `docs/maps/*.png` | `docs/maps/<name>.svg` (by hand), `kit.css`, `fonts/` | `node tools/docs/maps.mjs --render` (a browser; measures first and refuses a map that breaks a rule; `--measure`; `--check` for the facts) | `maps-measure` |
<!-- /built -->

`dive3` has two more kinds of built file (`packages/dive3/src/SPEC.md`). `data/places.bin` is written by its build
(`src/tables.mjs`; the build's `--check` covers it): after `models/layout.mjs`, run the build, then the scan. Its other
`data/*.bin` are made from `src/models/*.mjs` by `node tools/forms/run.mjs <model file>` (`--check`; several need `--src` with
files kept outside the repository, `src/notes/`).

The other built stories' model files (`packages/<key>/data/*.bin`) are made offline too, by hand, by the scripts in
`packages/<key>/src/models/` on the shared kit: `tools/forms/README.md` has the setup (`node tools/forms/python.mjs --setup`), where
the raw files come from and who writes which kind. No `--check` covers them, since most need raw files; after a change to
`tools/forms/kit.py`, `models.mjs` or `python.lock`, make one small model again and compare its bytes with the committed file
(`docs/agents/testing.md`, "The model kit by hand").

## Rebuilding dependants

- No story is hand-written any more (December 2026). Stories take other stories' set files (`uses`; `node
  tools/engine/uses.mjs` prints who takes what, from the builds: read it rather than a list here). Among the givers are
  lbi (body, tissue, web, atp), micro (organs), ppicell (its cell, proteins, crowd and data sets), airports (model and
  graph), spatial (model), topo (look), nmd (data and motor), crowds (cull and crowds) and zoom (nucleus), and since
  December 2026 the flat stories whose 3D twins read their data (`airports3d`, `soil3d`, `topo3d` and the others). The
  exposome takes the shared globe parts, not airports' model. After editing a giver's file, `node
  tools/engine/all.mjs <file>` rebuilds the readers and proves them (their own tests, each opened headless; the
  readers with no test, endo, micro, ovary, pet and zoom, named; `tools/engine/SPEC.md`, "A giver's readers
  tested"); with many readers (lbi's body, ppicell's sets) that passes 590 s, so run `all.mjs <file> --no-readers`,
  then `node tools/engine/readers.mjs <keys>` in two or three calls. Two stories hold a copy by hand that no build
  reads, cellstress's cell (from spatial's model) and cdk5's net (from soil's): a change to the original only warns
  (`tools/engine/copies.mjs`; record the look with `--seen <key>`). Offline model scripts that read another story's
  files are in the same print (`src/ties.json`; nothing rebuilds them). spatial's cell is
  `packages/spatial/src/sets/model.js`, its layout stored there (`LAYOUT_DATA`): after editing its lists, its cell
  or `solveLayout()`, run `node packages/spatial/src/layout.mjs` (`--check`), then spatial's build and the pass
  build.
- The engine contract (plan row EC, 17 December 2026): `node tools/engine/pack.mjs` refuses an engine that drops or
  renames a part any story's `main.js` names, or a released story named (`tools/engine/kept-names.json`, added to at each
  `node tools/release.mjs`), unless `ALIAS` in `pack.mjs` maps the old name to a part (`tools/engine/SPEC.md`, "The engine
  contract"). A change to a part's text alone rewrites no story's `src/program.json`: `all.mjs` and `node
  tools/engine/reach.mjs [--since <commit>]` name the stories it reaches (through an alias too) and the proofs to run, and
  those it does not (*not reached*: they keep their own copy of the part; `tools/engine/SPEC.md`, "The openings in frame
  and init"). Both also name a file no build makes that the change left behind, with its command (today `packages/ovary3d/data/shaders.bin`).
  A default (`tools/engine/defaults/`) is the stories' own text: an edit to one still rewrites `main.js` and
  `program.json` of every story that takes it, so it is an integrator's step on `dev`, never in a story's branch.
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
  first, then the rest by name), then home.js, the studio, the miniatures and, last, the
  scan. After it, `node tools/checks.mjs` checks the lot (the order of every generator: `tools/lib/manifest.mjs`).

## The logbook and the md files

Each step that finishes, not only a release, goes into the plan (`docs/plan.md`), the running record (`docs/now.md`,
one line a step) and the logbook as it is done. After each release pushed to `dev`, and
after each headset run written up in `docs/headset-runs.md`, the main conversation adds that day's posts to the
developer logbook (`tools/logbook/README.md`, "Adding a day": `node tools/logbook/pull.mjs` brings the folder down from the
relay into the scratchpad, the posts go at the top with the release in `tags`, the pictures as one sheet about 1,200 px
wide, `check.mjs`, then `tools/studio/push.mjs <folder> https://stories.lab.lbi-netmed.com --as logbook --replace`; the password only as
`COLLAB_TOKEN="$NOTES_TOKEN"` with `NODE_USE_ENV_PROXY=1`). A measurement post that compares frame times gets a chart
(`docs/agents/bench.md`, "Charts for the logbook"). In the same step the md files are brought up to date:
`whatsnew.json`, `docs/headset-runs.md`, `docs/plan.md`, `docs/now.md`, the `docs/agents/` detail files, `AGENTS.md`'s line for a
feature and the public architecture page (`node tools/docs/arch.mjs`; it never names the logbook, which is internal
only; it also takes in the hand-drawn maps of `docs/maps/` inline, with their captions and the seams' table). The logbook is the diary; the md files stay the reference and are never replaced by a post. A release whose
posts are not in yet is said in the reply to the owner. A step line in `docs/now.md` stays 24 hours:
then `node tools/docs/now.mjs` moves it to `docs/history/steps-<YYYY-MM>.md` (`--check` warns while one is older).

The hand-drawn maps (`docs/maps/`, 19 December 2026) are not redrawn at every release: a map is redrawn when
`node tools/docs/maps.mjs --check` (one of the cheap checks) says a fact on it is stale, or when a seam it shows changes.
How: edit its `<name>.svg` and the fact's words and value in `docs/maps/facts.json`, run `--check`, then
`node tools/docs/maps.mjs --render <name>` (it measures first and writes no picture of a map that breaks a rule), and
then `node tools/docs/arch.mjs` (the architecture page holds the maps inline; its `--check` is red until then), and
commit the svg, the png, `facts.json` and `architecture.html` together (`--check` is red while a png's stamp names another svg); the
tag at the map's top right says the release and day it was drawn. The rules: `docs/maps/README.md`.

## Vendoring: the three tiers

The owner's choice of 16 December 2026 (plan row VL; why: `docs/history.md`, "Vendoring: the three tiers"):

- **Run time**: no framework, bundler, package.json or CDN. A third-party library reaches the app only as a vendored
  file recorded in `tools/vendor/manifest.json` (its package and version, npm integrity or git commit, where its bytes
  came from, its licence and licence file, every file's sha256, who loads it) and loaded only where used (PeerJS only for
  a peer-to-peer room, the studio's add-ons inside its parts, Basis Universal in workers). A new one: copy it unchanged
  (or build it with a tool that records it, as `tools/vendor/three.mjs`), add its record, `node tools/vendor/vendor.mjs
  record <file>`, a `NOTICE.md` line, and into `tools/app-files.mjs` (so `sw.js` `SHELL` or the relay's `APP_FILES`) only if the app needs it there.
- **Build tools**: pinned npm packages installed outside the tree against a committed lock, never a dependency of the
  repository: `three.mjs`'s esbuild (`ESBUILD`, `tools/vendor/esbuild-lock.json`, esbuild and its platform packages
  with their sha512 integrity; `npm ci --ignore-scripts` into the run's temporary folder checks each; after changing
  `ESBUILD`, `node tools/vendor/three.mjs --esbuild-lock`); a pack's integrity recorded in the manifest's `packs` at its
  first run. The fonts (`fonts/` B612, `tools/studio/xp/fonts/`) are recorded too, by `origin` (no registry: `--sources`
  and `--outdated` say *n/a*).
- **Tests**: pinned libraries fetched into the system's temporary folder against a committed lock
  (`tools/vendor/cross-lock.json`, `npm ci` checks every integrity): the cross-checks of our hand-written science maths,
  `node tools/vendor/cross.mjs` (`testing.md`, "Cross-checks with pinned libraries"). Offline is *skipped* (exit 3),
  never a pass. The push tier on GitHub takes Playwright the same way (20 December 2026): `node tools/vendor/playwright.mjs
  --install <dir>` from `tools/vendor/playwright-lock.json` (`PLAYWRIGHT`, the cloud machine's own copy's version; after
  changing it, `node tools/vendor/playwright.mjs --lock`).

`node tools/vendor/vendor.mjs --check` (offline, in `tools/test-own.mjs`): every recorded file against its sha256, the
README tables that list hashes the same, every file under the manifest's `roots` (the vendored folders, subfolders too)
recorded and each root holding a recorded file, the licence files there, both npm locks with every integrity (esbuild's
the version `three.mjs` names), the plain scripts run in a Node `vm` (each record's `load`), and `three.mjs --check`. `--sources` (network) compares each copied
file with its npm package or git file; `--outdated` (network) says how far behind each library is (it updates nothing:
an update is a decision for the owner, then a copy, its record and the suites its users need). `tools/vendor/README.md`
has the commands; `tools/three/vendor.mjs` still runs `three.mjs`.

## Files a build rewrites

- `tools/studio/test/make.mjs` and an example's `make.mjs` rewrite the other scenes' `files.json` and `index.json`
  with new file times only: commit them with the change (the scan's `--check` calls them current), do not leave them.
- Merging a branch that regenerated a `docs/agents/*.md` file conflicts in its generated contents table (3 December
  2026, `stories.md`): take either side of the table by script, then run `node tools/docs/toc.mjs`; never merge the
  table by hand. A conflict in `packages/index.json` is `git show <branch>:packages/index.json > packages/index.json`
  and `node tools/packages/scan.mjs`.
- `node tools/release.mjs` writes `index.html`'s stamps into the parts that hold them (`tools/shell/index/`), then
  pastes: commit the parts with `index.html`. A merge that brings an edit of `shared.js` or `index.html`
  without its parts (a branch from before the split, 16 December 2026): `node tools/paste.mjs` takes it into the parts
  while the merge is uncommitted; after a merge commit it says so, and `--adopt <file>` does it. A change across two
  parts is refused: make it in the parts by hand. A conflict in a part is settled in the part, then paste.
- The smoke test is built by nothing since 17 December 2026: `tools/smoke.mjs` is a runner and its blocks are the plain
  files of `tools/smoke/`. A branch from before then that edits the old joined `tools/smoke.mjs` (or a part of 16
  December) conflicts with the runner: keep the runner and make the edit by hand in the block's file (`grep -lE
  "(block|group)\('<id>'" tools/smoke/*.mjs`), then `node tools/smoke.mjs --list` to see it registered.

## Git steps

- Before a push to `dev`: `node tools/prepush.mjs` (the push tier, six to sixteen minutes; `docs/agents/testing.md`, "When the
  suites run"), after the last commit with code in it. A session runs it as a background command (`node
  tools/prepush.mjs > <scratch>/tier.txt 2>&1`) and waits with an until-loop for its last line (a foreground command is
  cut at 590 s; the tier stops itself at 1500 s, `--deadline`), then pushes. The pre-push hook
  (`tools/githooks/pre-push`) refuses a push whose tree it has not passed, unless every commit is on the remote's `dev`
  or `main` already, or only docs (`docs/`, a `.md` file at the top the app does not serve, `architecture.html`) changed
  since a passed commit, the remote's branch or its `dev` or `main`, and the docs checks pass: the md files after a
  release go through on those. The stamps are shared by every worktree of the clone: a branch that passed in its
  worktree goes through once fast-forwarded into `dev`, or merged where `dev` has only docs of its own since; a merge
  where `dev` has code of its own since is a tree no run has seen: run the tier on `dev`. A backup push of a building
  branch (`wip/<branch>`) is refused like any other until the tier passed on it (testing.md says what then). Never `git
  push --no-verify` from a session: that is the owner's call.
- `main` moves only to a commit whose GitHub check *push tier* passed, once the owner's branch rule on `main` is on (20
  December 2026, the owner: *Add it, required*; set by the owner in GitHub's settings, since a session's proxy refuses
  every write to branch settings; `gh api repos/unfriend/airportnetworks/branches/main/protection` reads it): `.github/workflows/push-tier.yml` runs the tier on every push to `dev`
  and `main` and every pull request to them (testing.md, "When the suites run", says how). So `main` moves to a `dev`
  commit whose run is green. A push never cancels a run, so every pushed commit has its own check, but a push of several
  commits checks only its newest: move `main` to a pushed commit. A red run that was the runner's, not the code's (a
  download that failed), the owner re-runs from its page (*Re-run jobs*). See a run:
  `gh api repos/unfriend/airportnetworks/commits/<sha>/check-runs` (its `conclusion`; the log's line is in testing.md),
  or the Actions tab on GitHub. The rule is the owner's alone, on or off under the repository's Settings, Branches (or
  Settings, Rules, when it was made as a ruleset); a session never changes it, nor starts a run.
- `git rev-parse --short A B` fails here ("Needed a single revision") and breaks an `&&` chain in front of a push: one
  `rev-parse` a revision.
- While a workflow builds on a worktree branch (`rest`), a commit on `dev` in the main checkout makes the two diverge.
  Bring `dev` forward with `git -C /home/user/airportnetworks merge --ff-only <a commit on rest>` (a named commit works
  while the workflow goes on), then push. If `dev` did get a commit of its own (docs written beside a running build, 6
  December 2026), merge it into the branch once the workflow is done (`git -C .claude/worktrees/rest merge dev`; no
  rebase), then fast-forward `dev` to the branch.
- A release that touches several units or a repair beside them (v393: camera mode, phone AR and the menu's people list)
  is prepared and tested on a scratch worktree (built in step, `units.mjs --check` and `test-units.mjs`, the page checks,
  the contract, the room rounds the units touch, the smoke blocks that name them), then merged into `dev` and pushed
  once; the units' lines are fitted again by `units.mjs --fit` after a merge. A conflict in a generated contents table
  is settled by the rule above.
