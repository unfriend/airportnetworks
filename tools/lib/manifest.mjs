// The one table of the repository's generators and checks, and of the own tests known by name (plan row MR, row 3; the
// review's tools-3, tools-7 and engine-5). Read by tools/checks.mjs (every cheap check in this order, one command), by
// tools/test-own.mjs (TESTS: the tests that need more than a plain run, those outside its folders, those left out) and
// printed into docs/agents/releases.md's "Built files" table (node tools/checks.mjs --write-doc; the check "built-files"
// fails while the table there and this one differ). A new generator is one row here, then --write-doc.
// Node built-ins only.
import fs from 'node:fs';
import path from 'node:path';
import { shellStamp } from './shell.mjs';
//
// CHECKS, in the order they run (and the order a full rebuild takes: the parts pasted, the engine packed, the stories
// built, home.js, the studio, the miniatures, the index last; then the release's files; then the docs), each row:
//   name     what `node tools/checks.mjs <name>` runs
//   what     a few words
//   writes   the files it builds (a row that writes is in the docs' table: doc, or part of a row that has one)
//   reads    its sources
//   build    the command that writes them (null: the check alone, nothing built)
//   check    the command that checks them: [file, ...args] run with node from the repository's root, or fn(root) inside
//            tools/checks.mjs (null: no check; said in the table)
//   after    rows that must run first when building (the order above keeps it)
//   by       a row whose check already runs this one (node tools/engine/all.mjs --check runs home, pack, the studio, the
//            miniatures, the hooks, the uses, takenby and the scan): a full run does not run it twice, and runs it alone
//            only to name the fault when that row fails
//   browser  needs Playwright with headless Chromium (only with --all, or by name)
//   slow     over about 20 s (only with --all, or by name)
//   warn     a red result is a warning, never a failure (docs/now.md's old step lines: the main conversation's to move)
//   s        about how many seconds on the cloud machine (17 December 2026)
//   test     tools/test-own.mjs runs it too (its own tests' run)
//   readsDocs it reads a doc (a file under docs/ or a .md file at the top): one of the docs checks, which alone run for a
//            push that changes only docs (node tools/checks.mjs --docs; tools/prepush.mjs, the push tier and its hook)
//   doc      its row of the "Built files" table: [built file, source, build]; part: the row whose doc names it too
export const CHECKS = [
  { name: 'paste', what: 'shared.js and index.html pasted from their parts', writes: ['shared.js', 'index.html'], reads: ['tools/shell/shared/', 'tools/shell/index/'],
    build: 'node tools/paste.mjs', check: ['tools/paste.mjs', '--check'], s: 0.2,
    doc: ['`shared.js`, `index.html` (16 December 2026)', 'their parts: `tools/shell/shared/`, `tools/shell/index/` (`NN-words.ext`, joined in name order byte for byte; no header marks the built file)', '`node tools/paste.mjs` (`--check`; `release.mjs --check` runs it; `--adopt` takes an edit of the built file into the parts, `--where <file>:<line>` finds a built line\'s part)'] },
  { name: 'pack', what: 'engine.js, globe-land.js and film-layer.js, the engine in the shell', writes: ['engine.js', 'globe-land.js', 'film-layer.js'], reads: ['tools/engine/e*.js', 'tools/engine/kit.js', 'tools/engine/late.mjs'],
    build: 'node tools/engine/pack.mjs', check: ['tools/engine/pack.mjs', '--check'], by: 'stories', s: 0.2,
    doc: ['`engine.js`', '`tools/engine/e*.js`, `kit.js`, `late.mjs`', '`node tools/engine/pack.mjs` (`--check`; `release.mjs --check` and `tools/engine/all.mjs` run it)'] },
  { name: 'spatial-layout', what: 'the spatial cell\'s stored layout', writes: ['packages/spatial/src/sets/model.js (LAYOUT_DATA)'], reads: ['packages/spatial/src/sets/model.js'],
    build: 'node packages/spatial/src/layout.mjs', check: ['packages/spatial/src/layout.mjs', '--check'], browser: true, s: 30, test: true, timeout: 300,
    doc: ['`packages/spatial/src/sets/model.js`\'s `LAYOUT_DATA`', 'its lists, its cell and `solveLayout()`', '`node packages/spatial/src/layout.mjs` (`--check`; a browser), then spatial\'s build and the pass build'] },
  // (All the way in 3, plan row A3) its shared places' tables, and the data files that stand in until the scenes' models are made
  { name: 'dive3-layout', what: 'All the way in 3\'s tables of shared places', writes: ['packages/dive3/src/sets/places-data.js'], reads: ['packages/dive3/src/models/', 'packages/dive/src/sets/'],
    build: 'node packages/dive3/src/models/layout.mjs', check: ['packages/dive3/src/models/layout.mjs', '--check'], s: 1.5,
    doc: ['`packages/dive3/src/sets/places-data.js`', '`packages/dive3/src/models/layout.mjs` and its helpers beside it', '`node packages/dive3/src/models/layout.mjs` (`--check`), then the story\'s build'] },
  { name: 'dive3-standins', what: 'All the way in 3\'s stand-in data files, each read back (a real model\'s file is left alone)', writes: ['packages/dive3/data/*.bin (the stand-ins)'], reads: ['packages/dive3/src/models/standins.mjs'],
    build: 'node packages/dive3/src/models/standins.mjs --scale .12', check: ['packages/dive3/src/models/standins.mjs', '--check'], s: 1,
    doc: ['`packages/dive3/data/*.bin` (the stand-ins)', '`packages/dive3/src/models/standins.mjs`', '`node packages/dive3/src/models/standins.mjs --scale .12` (a browser for the pictures; `--check` in Node); it never writes over a real model\'s file'] },
  // (26 December 2026) before the builds: what a story's script says, in time
  { name: 'scripts', what: 'what a story\'s script says: its timeline, its lines, the way of its view (and no story second typed in its sets)', writes: ['packages/<key>/src/timeline.json', 'packages/<key>/src/text.json (chapters, lines, .say)', 'packages/<key>/src/sets/way.js'], reads: ['packages/<key>/src/script.mjs', 'packages/<key>/src/script/', 'packages/<key>/src/voice.json'],
    build: 'node tools/story/score.mjs <key>', check: ['tools/story/score.mjs', '--check'], s: 0.6,
    doc: ['`packages/<key>/src/timeline.json`, the story part of `src/text.json`, `src/sets/way.js`, of a story with a `src/script.mjs`', '`packages/<key>/src/script.mjs` (and `src/script/`), `src/voice.json`', '`node tools/story/score.mjs <key>` (`--check`; `--speak` first measures new lines; `tools/story/README.md`, "The script"), then the story\'s build'] },
  { name: 'stories', what: 'every built story\'s main.js and src/program.json, then the rows by it', writes: ['packages/<key>/main.js', 'packages/<key>/src/program.json'], reads: ['packages/<key>/src/', 'tools/engine/'],
    build: 'node tools/engine/all.mjs', check: ['tools/engine/all.mjs', '--check'], after: ['pack', 'spatial-layout', 'scripts'], s: 17,
    doc: ['`packages/<key>/main.js` of a built story', '`packages/<key>/src/`', '`node packages/<key>/src/build.mjs`, then `node tools/packages/scan.mjs` (all of them, the shared parts\' dependants: `node tools/engine/all.mjs`)'] },
  { name: 'home', what: 'home.js, the shell\'s headset Stories screen', writes: ['home.js'], reads: ['tools/home/', 'tools/engine/e5_xr.js', 'tools/engine/e6_panels.js'],
    build: 'node tools/home/build.mjs', check: ['tools/home/build.mjs', '--check'], after: ['pack'], by: 'stories', s: 0.1,
    doc: ['`home.js`', '`tools/home/` (pastes `tools/engine/` parts)', '`node tools/home/build.mjs` (`--check`; `release.mjs --check` and `tools/engine/all.mjs` run it)'] },
  { name: 'studio', what: 'the studio\'s three built files', writes: ['stories/studio.js', 'stories/studio-convert.js', 'stories/studio-edit.js'], reads: ['tools/studio/', 'tools/engine/'],
    build: 'node tools/studio/build.mjs', check: ['tools/studio/build.mjs', '--check'], by: 'stories', s: 1.4,
    doc: ['`stories/studio.js`, `stories/studio-convert.js`, `stories/studio-edit.js`', '`tools/studio/` (and the `tools/engine/` parts its engine files name on `//#use` lines)', '`node tools/studio/build.mjs` (commit all three)'] },
  { name: 'lowpoly', what: 'the miniatures', writes: ['lowpoly.js', 'packages/<key>/minis.js'], reads: ['tools/lowpoly/', 'packages/<key>/src/minis.js', 'packages/<key>/src/props.json'],
    build: 'node tools/lowpoly/build.mjs', check: ['tools/lowpoly/build.mjs', '--check'], by: 'stories', s: 0.7,
    doc: ['`lowpoly.js`, `packages/<key>/minis.js`', '`tools/lowpoly/`, `packages/<key>/src/minis.js`, `src/props.json`', '`node tools/lowpoly/build.mjs` (each miniature under 1,200 triangles, `tris` exact)'] },
  { name: 'cat', what: 'the cat\'s mesh, coat and voice (an extra\'s: nothing outside its folder reads them)', writes: ['extras/cat/cat.bin', 'extras/cat/coat.webp', 'extras/cat/fur.webp', 'extras/cat/sounds.js (VOICE)'], reads: ['extras/cat/src/'],
    build: 'extras/cat/src/make.sh <work folder>', check: null,
    doc: ['`extras/cat/cat.bin`, `coat.webp`, `fur.webp`; `extras/cat/sounds.js`\'s recordings (between its two marks)', '`extras/cat/src/` (`body.py`, `model.py`, `thin.py`, `coat.py`, `pack.py`; `voice.py` and two CC0 recordings, `NOTICE.md`)', '`extras/cat/src/make.sh <work folder>` (Python and Blender\'s `bpy`, `extras/cat/README.md`), `python3 extras/cat/src/voice.py <folder>`; then `node tools/packages/scan.mjs` (no `--check`)'] },
  { name: 'hooks', what: 'what a story fills, states and hears (TODO, OWN, the typeof rule)', build: null, check: ['tools/engine/hooks.mjs', '--check'], by: 'stories', s: 0.5 },
  { name: 'uses', what: 'who takes whose sets: every build\'s --uses runs, no file named by hand', build: null, check: ['tools/engine/uses.mjs', '--check'], by: 'stories', s: 0.8 },
  { name: 'takenby', what: 'the who-takes-what tables of tools/engine/SPEC.md', writes: ['tools/engine/SPEC.md'], reads: ['the builds\' engine files'],
    build: 'node tools/engine/takenby.mjs', check: ['tools/engine/takenby.mjs', '--check'], after: ['stories'], by: 'stories', s: 1.2,
    doc: ['the who-takes-what tables in `tools/engine/SPEC.md`', 'the stories\' engine files', '`node tools/engine/takenby.mjs` (`--check`; `tools/engine/all.mjs` runs it)'] },
  { name: 'scan', what: 'the packages\' and the extras\' indexes', writes: ['packages/index.json', 'extras/index.json'], reads: ['packages/*/', 'extras/*/extra.json'],
    build: 'node tools/packages/scan.mjs', check: ['tools/packages/scan.mjs', '--check'], after: ['stories', 'lowpoly'], by: 'stories', s: 0.3,
    doc: ['`packages/index.json`; `extras/index.json` (v373)', '`packages/*/` (the order: each `story.json`\'s `order`); `extras/*/extra.json` and each extra\'s files', '`node tools/packages/scan.mjs` (`tools/engine/all.mjs` ends with it; `--check` names an extra whose folder is gone)'] },
  { name: 'release', what: 'the release\'s files (also runs scan, home, pack and paste)', writes: ['version.json', 'whatsnew/', 'index.html (its stamps: the release, HOST.mods FILES, HOW and MODS_FP)', 'sw.js (SHELL)', 'relay/api/files.mjs (APP_FILES, APP_DIRS, APP_DEEP, SHELL_FILES)', 'tools/engine/kept-names.json'], reads: ['sw.js VERSION', 'whatsnew.json', 'tools/app-files.mjs', 'stories/list.js', 'the shell\'s files'],
    build: 'node tools/release.mjs', check: ['tools/release.mjs', '--check'], after: ['paste', 'pack', 'home', 'scan'], s: 0.8, readsDocs: true,
    doc: ['`version.json`, `whatsnew/`, `index.html`\'s stamps, `tools/engine/kept-names.json`; the lists stamped from the app\'s files (text in files edited by hand): `sw.js` `SHELL`, `index.html`\'s `HOST.mods` `FILES`, `HOW` and `MODS_FP`, `relay/api/files.mjs`\'s `APP_FILES`, `APP_DIRS`, `APP_DEEP` and `SHELL_FILES`', '`sw.js` `VERSION`, `whatsnew.json`, the shell\'s files; `tools/app-files.mjs` (and `stories/list.js` for `SHELL`\'s story files)', '`node tools/release.mjs` (`--check`)'] },
  { name: 'arch', what: 'the public architecture page and its figures', writes: ['architecture.html', 'docs/architecture/*.svg'], reads: ['src/program.json', 'engine.js', 'tools/app-files.mjs', 'packages/index.json', 'docs/maps/'],
    build: 'node tools/docs/arch.mjs', check: ['tools/docs/arch.mjs', '--check'], after: ['release'], s: 0.7, readsDocs: true,
    doc: ['`architecture.html`, `docs/architecture/*.svg`', 'the builds (`src/program.json`, `engine.js`, `tools/app-files.mjs`, `packages/index.json`); the maps (`docs/maps/`: each svg, `kit.css`, the captions in `README.md`, `seams.json`)', '`node tools/docs/arch.mjs` (`--check`), after each release'] },
  { name: 'vendor', what: 'every vendored file against its record', writes: ['three.min.js', 'three-r187.min.js', 'tools/studio/vendor-r187/*.js'], reads: ['tools/vendor/manifest.json'],
    build: 'node tools/vendor/three.mjs core 0.187.0', check: ['tools/vendor/vendor.mjs', '--check'], s: 0.2, test: true, timeout: 120,
    doc: ['`three.min.js`, `three-r187.min.js`, `tools/studio/vendor-r187/*.js` (vendored, built)', 'npm\'s `three@0.187.0` (`tools/vendor/manifest.json`)', '`node tools/vendor/three.mjs core 0.187.0`, `addons 0.187.0` (never for an update without the owner\'s word; `tools/vendor/vendor.mjs --check`)'] },
  { name: 'narration', what: 'the narration print-out', writes: ['docs/narration.md'], reads: ['the running stories'],
    build: 'node tools/narration.mjs <served app>', check: null, browser: true,
    doc: ['`docs/narration.md`', 'the running stories', '`node tools/narration.mjs` (a browser on a served copy; no `--check`)'] },
  { name: 'test-scenes', what: 'the studio\'s test scenes', writes: ['tools/studio/test/scenes/'], reads: ['tools/studio/test/make.mjs'],
    build: 'node tools/studio/test/make.mjs', check: ['tools/studio/test/make.mjs', '--check'], s: 11,
    doc: ['`tools/studio/test/scenes/`', '`tools/studio/test/make.mjs`', 'the same, then `node tools/studio/scan.mjs tools/studio/test/scenes --check`'] },
  { name: 'test-scenes-index', what: 'the test scenes\' files.json and index.json', writes: ['tools/studio/test/scenes/*/files.json'], reads: ['tools/studio/test/scenes/'],
    build: 'node tools/studio/scan.mjs tools/studio/test/scenes', check: ['tools/studio/scan.mjs', 'tools/studio/test/scenes', '--check'], after: ['test-scenes'], s: 0.1, part: 'test-scenes' },
  { name: 'xp', what: 'examples/bliss-xp', writes: ['examples/bliss-xp/'], reads: ['tools/studio/xp/'],
    build: 'node tools/studio/xp/make.mjs', check: ['tools/studio/xp/make.mjs', '--check'], browser: true, s: 15,
    doc: ['`examples/<name>`', '`tools/studio/xp/`, `tour/`, `tracker-guide/`, `dub/`, `smallworld/`', 'that folder\'s `make.mjs` (`--check`; the guide\'s voice: `voice.mjs` first)'] },
  { name: 'tour', what: 'examples/studio-tour', writes: ['examples/studio-tour/'], reads: ['tools/studio/tour/'], build: 'node tools/studio/tour/make.mjs', check: ['tools/studio/tour/make.mjs', '--check'], browser: true, s: 15, part: 'xp' },
  { name: 'dub', what: 'examples/dub-techno', writes: ['examples/dub-techno/'], reads: ['tools/studio/dub/'], build: 'node tools/studio/dub/make.mjs', check: ['tools/studio/dub/make.mjs', '--check'], s: 0.1, part: 'xp' },
  { name: 'smallworld-voice', what: 'the Small World guide\'s voice lines rendered', writes: ['tools/studio/smallworld/voice/'], reads: ['tools/studio/smallworld/'], build: 'node tools/studio/smallworld/voice.mjs', check: ['tools/studio/smallworld/voice.mjs', '--check'], s: 0.1, part: 'xp' },
  { name: 'smallworld', what: 'examples/small-world', writes: ['examples/small-world/'], reads: ['tools/studio/smallworld/'], build: 'node tools/studio/smallworld/make.mjs', check: ['tools/studio/smallworld/make.mjs', '--check'], after: ['smallworld-voice'], browser: true, s: 15, part: 'xp' },
  { name: 'tracker-guide-voice', what: 'the tracker guide\'s voice lines rendered', writes: ['tools/studio/tracker-guide/voice/'], reads: ['tools/studio/tracker-guide/'], build: 'node tools/studio/tracker-guide/voice.mjs', check: ['tools/studio/tracker-guide/voice.mjs', '--check'], s: 0.1, part: 'xp' },
  { name: 'tracker-guide', what: 'examples/tracker-guide', writes: ['examples/tracker-guide/'], reads: ['tools/studio/tracker-guide/'], build: 'node tools/studio/tracker-guide/make.mjs', check: ['tools/studio/tracker-guide/make.mjs', '--check'], after: ['tracker-guide-voice'], browser: true, s: 15, part: 'xp' },
  { name: 'examples-index', what: 'the examples\' files.json and index.json', writes: ['examples/*/files.json'], reads: ['examples/'], build: 'node tools/studio/scan.mjs examples', check: ['tools/studio/scan.mjs', 'examples', '--check'], after: ['xp', 'tour', 'dub', 'smallworld', 'tracker-guide'], s: 0.1, part: 'xp' },
  { name: 'cardinal', what: 'the Cardinal patch for the output page', writes: ['tools/output/cardinal/dub-techno.vcv'], reads: ['tools/output/cardinal/make.mjs'],
    build: 'node tools/output/cardinal/make.mjs', check: ['tools/output/cardinal/make.mjs', '--check'], s: 0.1,
    doc: ['`tools/output/cardinal/dub-techno.vcv`', '`tools/output/cardinal/make.mjs`', 'the same (`--check`)'] },
  { name: 'takes', what: 'the bench\'s synthetic take', writes: ['bench/takes/walk.json'], reads: ['tools/takes/make.mjs'],
    build: 'node tools/takes/make.mjs', check: ['tools/takes/make.mjs', '--check'], s: 0.1,
    doc: ['`bench/takes/walk.json`', '`tools/takes/make.mjs`', 'the same (`--check`)'] },
  { name: 'drawlab-plans', what: 'the draw lab\'s bench plans', writes: ['bench/plans/drawlab.json', 'bench/plans/drawlab-ab.json', 'bench/plans/molc-ab.json', 'bench/plans/hidden.json'], reads: ['packages/drawlab/src/sets/lab.js'],
    build: 'node packages/drawlab/src/plan.mjs', check: ['packages/drawlab/src/plan.mjs', '--check'], s: 0.1,
    doc: ['`bench/plans/drawlab.json`, `drawlab-ab.json`, `molc-ab.json`, `hidden.json`', '`packages/drawlab/src/sets/lab.js` (its ladders and ways)', '`node packages/drawlab/src/plan.mjs` (`--check`)'] },
  { name: 'drawlab-page', what: 'the draw lab\'s picture page (a KTX2 encoded here)', writes: ['packages/drawlab/data/page.ktx2'], reads: ['packages/drawlab/src/page.mjs'],
    build: 'node packages/drawlab/src/page.mjs', check: ['packages/drawlab/src/page.mjs', '--check'], slow: true, s: 40,
    doc: ['`packages/drawlab/data/page.ktx2`', '`packages/drawlab/src/page.mjs` (a seed, the encoder the app ships)', 'the same (`--check`, about 40 s)'] },
  { name: 'contract', what: 'the names the stories and tools rely on, on the page as served', writes: ['tools/spec/host.json', 'tools/spec/page.json'], reads: ['the app as served'],
    build: 'node tools/spec/contract.mjs --write', check: ['tools/spec/contract.mjs'], browser: true, s: 10,
    doc: ['`tools/spec/host.json`, `page.json`', 'the app as served (three.js move\'s contract)', '`node tools/spec/contract.mjs --write`, after a deliberate change (the check: without flags)'] },
  // (the modularity and code review, plan row MR, row 9) the shell's settings: the table's stored words, defaults and reset rows held to the old
  // getters and setters, in Node, under a second; one of test-own's tests too
  { name: 'settings', what: 'the shell\'s headset settings (HOST.settings): every def\'s stored words and default as the old getters and setters had them, each def in one reset row or skipped', build: null, check: ['tools/shell/test-settings.mjs'], s: 0.5, test: true, timeout: 120 },
  // (the modularity and code review, plan row MR, row 13) the contract for pages that are not stories: the studio's room
  // declared in stories/list.js, read only through HOST.page; no page named by key in the shell's parts
  { name: 'pages', what: 'pages that are not stories: each STORY_EXTRA room\'s fields, HOST.page in a sandbox, no page named by key in the shell\'s parts (a shrink-only list of what stays), the studio\'s seed and its state version', build: null, check: ['tools/shell/test-pages.mjs'], s: 0.5, test: true, timeout: 120 },
  // (the modularity and code review, plan row MR, row 8) HOST's groups: no page, so one of the cheap checks
  { name: 'groups', what: 'HOST\'s groups (tools/spec/surface.json): each file uses only what its audience may, each name in a group', build: null, check: ['tools/spec/contract.mjs', '--only', 'groups'], s: 0.5 },
  { name: 'surface', what: 'HOST\'s groups as tables: the story group in tools/packages/SPEC.md, HOST.collab\'s in docs/agents/shared-rooms.md', writes: ['tools/packages/SPEC.md (its story group table)', 'docs/agents/shared-rooms.md (its HOST.collab table)'],
    reads: ['tools/spec/surface.json'], build: 'node tools/spec/surface.mjs', check: ['tools/spec/surface.mjs', '--check'], s: 0.1, readsDocs: true,
    doc: ['the tables of HOST\'s groups in `tools/packages/SPEC.md` ("What a story may use of HOST") and `docs/agents/shared-rooms.md` ("Which `HOST.collab` members a story may use")', '`tools/spec/surface.json` (edited by hand)', '`node tools/spec/surface.mjs` (`--check`), then `node tools/docs/toc.mjs`'] },
  // (the modularity and code review, plan row MR, row 11, step 0) the units of shared.js: their surfaces held, in Node, a
  // quarter of a second
  { name: 'units', what: 'the units of shared.js: no crossing of their written surfaces (tools/shell/units.json), and their table', writes: ['docs/agents/shared-rooms.md (its units table)'],
    reads: ['tools/shell/shared/', 'tools/shell/units.json'], build: 'node tools/shell/units.mjs --write-doc', check: ['tools/shell/units.mjs', '--check'], after: ['paste'], s: 0.3, readsDocs: true,
    doc: ['the table "The units of shared.js" in `docs/agents/shared-rooms.md`', '`tools/shell/units.json` (each unit\'s anchors and why by hand; its lines and names by `--fit`) and `tools/shell/shared/`', '`node tools/shell/units.mjs --write-doc` (`--check` refuses a crossing; `--fit` after a merge moved a unit\'s lines)'] },
  { name: 'records-doc', what: 'the studio\'s records table in docs/agents/studio.md, from tools/studio/engine/records.js', writes: ['docs/agents/studio.md (its records table)'],
    reads: ['tools/studio/engine/records.js'], build: 'node tools/studio/test-records.mjs --doc', check: ['tools/studio/test-records.mjs', '--doc', '--check'], after: ['studio'], s: 0.5, readsDocs: true,
    doc: ['the records table in `docs/agents/studio.md` ("`layout.json`")', '`tools/studio/engine/records.js` (and the built studio\'s `NETK` for the data networks\' limit)', '`node tools/studio/test-records.mjs --doc` (`--doc --check`)'] },
  // (the modularity and code review, plan row MR, row 12, step 3a) the studio's registry of kinds: every kind's entry and
  // hooks, kindOn only at a kind's file's top level, it.K set in makeItem alone, the letter tests left; in Node, about a second
  // (the built file's own --check is the check studio's, before it)
  { name: 'studio-kinds', what: 'the studio\'s registry of kinds (tools/studio/engine/kinds.js): each kind\'s hooks, filled only at a file\'s top level, it.K from makeItem alone, the item card and makeItem against the builds before, the letter tests left for all thirteen kinds (a shrink-only list)', build: null, check: ['tools/studio/test-kinds.mjs', '--no-build'], after: ['studio'], s: 3 },
  { name: 'toc', what: 'the docs/agents files\' tables of contents', writes: ['docs/agents/*.md (their tables)'], reads: ['docs/agents/*.md'],
    build: 'node tools/docs/toc.mjs', check: ['tools/docs/toc.mjs', '--check'], s: 0.1, readsDocs: true,
    doc: ['the tables of contents of `docs/agents/*.md`', 'their headings', '`node tools/docs/toc.mjs` (`--check`), after editing one'] },
  { name: 'rules', what: 'the docs\' rules a script can check (warnings)', build: null, check: ['tools/docs/rules.mjs'], s: 0.2, readsDocs: true },
  // (19 December 2026) the hand-drawn maps in docs/maps/: in Node the lint and the facts (every number and name on a map
  // against the tree, docs/maps/facts.json); in a browser the measure, and the pictures written only from a clean measure
  { name: 'maps', what: 'the hand-drawn maps in docs/maps/: only the kit\'s style, and every number and name on them against the tree (docs/maps/facts.json)', build: null, check: ['tools/docs/maps.mjs', '--check'], s: 0.2, readsDocs: true },
  { name: 'maps-measure', what: 'the maps measured in a browser: every text inside its box, no arrow through a panel', writes: ['docs/maps/*.png'], reads: ['docs/maps/*.svg', 'docs/maps/kit.css', 'fonts/'],
    build: 'node tools/docs/maps.mjs --render', check: ['tools/docs/maps.mjs', '--measure'], browser: true, s: 4,
    doc: ['`docs/maps/*.png`', '`docs/maps/<name>.svg` (by hand), `kit.css`, `fonts/`', '`node tools/docs/maps.mjs --render` (a browser; measures first and refuses a map that breaks a rule; `--measure`; `--check` for the facts)'] },
  { name: 'maps-page', what: 'the maps inline on architecture.html measured in a browser, light and dark: every text inside its box, each element as on its own page, no sideways scroll of the page at 420 px', build: null,
    check: ['tools/docs/maps.mjs', '--measure', '--page', 'architecture.html'], browser: true, s: 5 },
  { name: 'collab-flags', what: 'the room test\'s rounds: every flag a round registers has its row in docs/agents/testing.md, every flag of the runner\'s own its mention', build: null, check: ['tools/collab.mjs', '--check-docs'], s: 0.3, readsDocs: true },
  { name: 'now', what: 'docs/now.md\'s step lines under 24 hours', build: 'node tools/docs/now.mjs', check: ['tools/docs/now.mjs', '--check'], warn: true, s: 0.1, readsDocs: true },
  { name: 'syntax', what: 'node --check on the scripts changed since dev on GitHub (origin/dev) and not committed', build: null, check: 'syntax', s: 1 },
  { name: 'built-files', what: 'docs/agents/releases.md\'s "Built files" table as this table prints it', build: 'node tools/checks.mjs --write-doc', check: 'built-files', s: 0.1, readsDocs: true },
];

// the generators with a --check that have no row above, and why (the built-files check cannot see them: keep this list
// with the table)
export const LEFT_OUT = [
  ['tools/nets/pack.mjs', 'needs a folder as its argument and writes nothing committed'],
  ['tools/engine/bake.mjs', 'one story at a time, from its build; its rules are tools/engine/test-bake.mjs\'s, its outputs the row stories\''],
  ['tools/packages/template-*/build.mjs', 'the starters\' build, run as packages/<key>/src/build.mjs: the row stories'],
  ['packages/*/src/data/gen_*', 'a story\'s data from the authors\' files, which are not in the repository'],
];

// ---- the own tests (tools/test-own.mjs): those known by name, those outside its folders, those left out
// the shell's release of a copy (HOST.shell.n, index.html's stamp; tools/lib/shell.mjs): a copy never stamped holds no needs
export const releaseOf = dir => { const s = shellStamp(dir); return !s ? 0 : s.id ? s.n : Infinity; };
// the tests known by name: args, a longer timeout, a browser part (flag: the test's own switch that skips it; only: the
// whole test is a browser run), a need() that says why it cannot run, a build to run first; app: the copy test-bake serves
export function knownTests(app) {
  const K = {
    'tools/engine/test-bake.mjs': { args: ['--app', app], timeout: 590, browser: 'only', need: () => (releaseOf(app) >= 312 ? '' : `--app ${app} runs shell ${releaseOf(app)}; hello's timeline needs 312 (give --app <a copy whose shell is 312 or later>)`) },
    'tools/engine/test-draw.mjs': { timeout: 590, browser: '--no-browser' },
    'tools/nets/test.mjs': { timeout: 590, browser: '--no-browser' },
    'tools/nets/test-convert.mjs': { timeout: 590, browser: '--no-browser' },
    'tools/engine/test-groups.mjs': { timeout: 590 },   // (every real story's build with its sets: a minute or two)
    'packages/dive/src/test-dive.mjs': { timeout: 590 },
    // (the Cloud Forest test scene, plan row CF: dive's test copied with dive2's key, the same bundle build and checks)
    'packages/dive2/src/test-dive2.mjs': { timeout: 590 },
    // (All the way in 3, plan row A3: its own test, the same bundle build; its last part draws the bench's still tests in
    // headless Chromium, half a minute)
    'packages/dive3/src/test-dive3.mjs': { timeout: 590, browser: '--no-browser' },
    // (its light and its laptop lens, each a page of its own in headless Chromium; test-places.mjs runs in Node, unnamed)
    'packages/dive3/src/test-look.mjs': { timeout: 590, browser: 'only' },
    'packages/dive3/src/test-lens.mjs': { timeout: 590, browser: 'only' },
    'packages/inside/src/test-again.mjs': { timeout: 1500, browser: 'only' },
    'packages/inside/src/test-cards.mjs': { timeout: 590, browser: 'only' },
    'packages/inside/src/test-page.mjs': { timeout: 590, browser: 'only' },
    'packages/inside/src/test-links.mjs': { timeout: 590, browser: 'only' },
    'packages/inside/src/test-long.mjs': { timeout: 1500, browser: 'only' },
    'packages/inside/src/test-outside.mjs': { timeout: 590 },   // (one page in a browser, a minute and a half here: it stays in the tier)
    'packages/inside/src/test-ride.mjs': { timeout: 590, browser: 'only' },
    'packages/inside/src/test-room.mjs': { timeout: 590, browser: 'only' },
    'packages/inside/src/test-wings.mjs': { timeout: 590, browser: 'only' },
    // (the model kit: Node alone, about 40 s)
    'tools/forms/test-forms.mjs': { timeout: 590 },
    // (reads the cut-out originals in packages/pass/src/gen/, not committed, which a plain build of pass writes: built first
    // when they are missing, and only when the build's --check says main.js is current, so no committed file changes)
    'packages/pass/src/test-sets.mjs': { before: { missing: 'packages/pass/src/gen/airports.js', build: 'packages/pass/src/build.mjs' } },
    'packages/crowds/src/test-cull.mjs': { timeout: 590 },
    // (the picnic test scene, plan row CF: scene.bin's checks in Node; its page part, a few seconds, in headless Chromium)
    'packages/picnic/src/test-picnic.mjs': { timeout: 300, browser: '--no-browser' },
    // (F1, 8 December 2026: check.mjs --load on a made-up package, a minute or two)
    'tools/packages/test-check.mjs': { timeout: 590, browser: '--no-browser' },
    'tools/packages/test-new.mjs': { timeout: 590, browser: '--no-browser' },
    // (25 December 2026: check.mjs --load on three copies of hello, about a minute and a half)
    'tools/packages/test-look.mjs': { timeout: 590, browser: '--no-browser' },
    // (three.js stage 1: the compat file on both copies, a minute; its page part in headless Chromium)
    'tools/three/test-compat.mjs': { timeout: 590, browser: '--no-browser' },
  };
  // (the checks test-own runs too, from CHECKS: plan row VL's vendor check, spatial's layout)
  for (const c of CHECKS) if (c.test) K[c.check[0]] = { args: c.check.slice(1), timeout: c.timeout || 300, ...(c.browser ? { browser: 'only' } : {}) };
  return K;
}
// a story's opening test, named with its story ('tools/story/opening.mjs <key>'): how it opens in a pretend headset on a
// slowed processor, half a minute to over one. A story asks for it itself (opening.push in packages/<key>/src/tools.json:
// tools/story/README.md). A browser run, so --no-browser leaves it out and --opening <keys> runs it alone (the push tier's
// part opening: the stories the push reaches)
export const OPENING = {
  tool: 'tools/story/opening.mjs', is: f => f.startsWith('tools/story/opening.mjs '), story: f => f.split(' ')[1], known: { timeout: 590, browser: 'only' },
  list: root => fs.readdirSync(path.join(root, 'packages')).sort().filter(k => { try { return !!JSON.parse(fs.readFileSync(path.join(root, 'packages', k, 'src', 'tools.json'), 'utf8')).opening.push; } catch (e) { return false; } }).map(k => 'tools/story/opening.mjs ' + k),
};
// the tests outside the folders test-own reads (packages/<key>/src, tools/engine, tools/studio, tools/packages, tools/spec)
export const EXTRA_TESTS = ['tools/forms/test-forms.mjs', 'tools/forms/test-models.mjs', 'relay/test-r2.mjs', 'tools/nets/test.mjs', 'tools/nets/test-convert.mjs', 'tools/nets/memes/test.mjs', 'tools/logbook/test-chart.mjs', 'tools/docs/test-now.mjs', 'tools/docs/test-rules.mjs', 'tools/docs/test-maps.mjs', 'tools/three/test-compat.mjs',
  'tools/test-paste.mjs', 'tools/test-checks.mjs', 'tools/test-args.mjs', 'tools/test-touched.mjs', 'tools/test-prepush.mjs', 'tools/shell/test-units.mjs', 'tools/story/test-story-tools.mjs', 'tools/story/test-score.mjs', ...CHECKS.filter(c => c.test).map(c => c.check[0])];
export const LEFT_TESTS = [
  ['relay/test.mjs', 'the relay\'s own suite: relays of its own, many minutes (before main moves, after a change to the relay or shared.js)'],
  ['tools/collab.mjs', 'shared rooms: about 50 minutes, relays and pages of its own'],
  ['tools/smoke.mjs, tools/smoke-all.mjs', 'the whole app in headless Chromium: about 1.5 h (block by block: smoke-all.mjs --blocks <id>)'],
  ['tools/audio.mjs, tools/live.mjs, tools/update.mjs', 'the app served and driven in a browser, minutes each'],
  ['tools/room-test.mjs', 'a relay and a page of its own (the room and depth page)'],
  ['tools/output/test-page.mjs', 'the output page in a browser'],
  ['tools/notes/test.mjs', 'two relays of its own and a page'],
  ['tools/bench/test.mjs, tools/bench/test-tool.mjs, tools/bench/adb/test.mjs, tools/bench/test-overview.mjs', 'the bench\'s tools and the headset overview\'s page: relays (and stand-in headsets) of their own'],
  ['tools/voice/check.mjs', 'needs a story key and a browser (after a narration is rendered)'],
  ['tools/logbook/check.mjs', 'needs the logbook\'s folder, pulled from the relay'],
  ['tools/packages/check.mjs', 'needs a package and opens it in a browser (--load)'],
  ['node tools/checks.mjs', 'the builds\' and docs\' checks (tools/lib/manifest.mjs): the cheap checks, run by themselves and in the push tier'],
  ['node tools/prepush.mjs', 'the push tier: it runs this run itself, after checks.mjs, check.mjs over every package and contract.mjs (its own test, tools/test-prepush.mjs, is in)'],
  ['tools/vendor/cross.mjs, tools/vendor/vendor.mjs --outdated and --sources', 'the network: pinned libraries fetched (an offline run says skipped, exit 3, never a pass)'],
];
