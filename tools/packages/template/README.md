# A story package's sources (the template)

This folder is the `src/` of a story package (`tools/packages/SPEC.md`): a story in one folder, `packages/<key>/`, that
the app lists and loads beside its own. Its build makes the package's `main.js` from the app's kit
(`tools/engine/kit.js`), the shared engine parts (`tools/engine/`), the default engine files (`tools/engine/defaults/`)
and the sets, the two engine files and the timeline (`timeline.json`) here, as the app's built stories are made (`docs/agents/stories.md`). `packages/hello/` is a whole example made from it. The author's guide,
`tools/packages/AUTHORING.md`, walks from this template to a published story step by step; `tools/packages/DRAWING.md`
says how much a story can draw in a headset.

## Starting

The quick way (`tools/packages/AUTHORING.md`, "Start here"): one command does steps 1 to 4 below, with
the key and the set's name put in everywhere:

```
node tools/packages/new.mjs <key> --title "Your title" --build    # --globe: from the globe template; --set <name>
node tools/packages/check.mjs packages/<key> --load
```

It refuses a key that is not one, or that the app or the address uses, writes `packages/<key>/` (`story.json` with the
lowest `needs` the template's parts allow, `README.md`, `src/` from this folder with `orb` renamed, the data as
`<KEY>_DATA` in `sets/data.js` and its own `src/test-data.mjs`), builds `main.js` and lists it (`--build`). The fields it
cannot know say `FILL IN`, and `check.mjs` warns until you write them. By hand, as follows.

1. Pick a key: the folder's name, a lower-case letter then 1 to 30 lower-case letters, digits or `-`; not a key of
   `stories/list.js` and not one of the words the address uses (the list in `tools/packages/SPEC.md`).
2. Copy this folder to `packages/<key>/src/`. Leave `minis.js` out until you make a miniature (or rename its `yourkey`
   and name it in `story.json`'s `minis` and `icon`): a `src/minis.js` that `story.json` does not name fails the check.
3. Write `packages/<key>/story.json` (`tools/packages/SPEC.md`, "story.json": at least `key`, `api` 1, `title`, `kick`,
   `col`, `desc`; `"list": "hidden"` while you work on it, so it opens only by `#<key>` or from developer mode's Stories
   screen), and a `packages/<key>/README.md`: who made it, what it shows, where its data comes from and the permission
   to show it.
   Give it `"engine": 1` and `"needs"`: the app's release whose `engine.js` it is built against, the number in `sw.js`'s
   `VERSION` when you build (`networks-v321`: 321; never below 321, the release whose `engine.js` has the parts the
   template takes: `@chapters`, `cam`, `@init`, `initGo`, `storyReturn` (308), the panes and the state described once,
   `renderPanes`, `drawPane`, `collabState` and the rest (309), the timeline as data, `tlChapters`, `tlRun` and the rest
   (312), and the clean-ups' one-line parts, `FIT`, `MORPH` ... (321); the build's `--check` says so): with `engine`
   its `main.js` is only its own code, and the app puts the shared parts in each time it opens, so later changes to
   them reach your story with no build of yours (`tools/packages/SPEC.md`, "Put together when it opens"); an older app
   must not load it. Without `engine` the build writes the whole program, and `needs` is the app's release at its build.
4. Build and list it:

   ```
   node packages/<key>/src/build.mjs          # writes packages/<key>/main.js (--check: is it current?)
   node tools/packages/scan.mjs               # writes packages/index.json
   node tools/packages/check.mjs packages/<key> --load
   ```

5. Serve the app's folder (`npx http-server -p 8123 -c-1 .`) and open `http://127.0.0.1:8123/#<key>`. It now shows the
   template's set (points in a ball) in a two-chapter story.
6. One set by itself, in a picture, without the story (the set harness; Playwright with Chromium, as `check.mjs --load`):

   ```
   node tools/engine/shot.mjs <key> --list                    # the story's sets
   node tools/engine/shot.mjs <key> orb --t 3                 # packages/<key>/src/shots/orb.png (git ignores shots/)
   ```

   `tools/packages/AUTHORING.md`, section 10, "A set on its own", has every switch (time, params, views, size).

## Making it yours

- `sets/`: one file per set (`SETS.<name> = function (K) { ... }`, the contract in `tools/packages/AUTHORING.md`, section 3,
  "What a set gives"), listed once, in `build.mjs`'s `SETS`, in the order the story shows them: the build writes the story's
  `SET_ORDER` from that list, and `SCENES` may name only those sets (`tools/engine/SPEC.md`, "One list of sets"); the
  data first, and any file of helpers the sets share before the sets that read it (hello: `['data', 'ring', 'path']`).
  `sets/data.js` is such a file: the story's data and the numbers its words quote (`YOURKEY_DATA`, `<KEY>_DATA` once
  `new.mjs` has named it; one constant, its last line `if (typeof module !== 'undefined') module.exports = ...;`, which the
  build drops, so a test in Node can read it), read by the set (`YOURKEY_DATA.N`) and by `e3_story.js` as `FACTS`
  (`tools/packages/AUTHORING.md`, sections 3 and 4).
  Another story's set is `'<key>/<set>'` in the same list (`'lbi/body'`: `tools/packages/AUTHORING.md`, section 3,
  "Another story's set"). Replace `orb.js` with your own.
- `timeline.json` (7 December 2026): the story's chapters and every timed change as data (`tools/packages/AUTHORING.md`,
  section 4; `tools/engine/SPEC.md`, "The timeline as data"), which the build checks and pastes into `main.js` as
  `TIMELINE`: each chapter's key, name, start and end (`chapters`), the params' values at 0 (`start`), and the events in
  story seconds: a set shown or hidden (`show`, `hide`), a param eased or keyed (`ramp`, `key`, `jump`), a camera
  waypoint on a set's named view (`cam`), a story label (`label`), a panel line coming in (`line`) and a sound effect
  (`cue`), and the narration's timing (`narration`, F6: the story's own clock, `[[0, 0], [40, 40]]`, until
  `node tools/voice/narrate.mjs <key>` writes a synthetic voice's; its last pair moves with the last chapter's end). Retime it in the studio's lane view on a copy of the story and bake it back (`node tools/engine/bake.mjs
  <key>`), or edit it here; `bake.mjs` writes it in its one form (a chapter and an event a line).
- `text.json` (T1, 9 December 2026): the story's words, each by its key in each of its languages, English only here
  (`"langs": ["en"]`): the chapters' names (`ch.title`, `ch.grow`, as `timeline.json` names them), every panel line
  (`title.lede` ...), the label's words (`lbl.set`, which `timeline.json`'s label names as `{lbl.set}`), the tab and the
  scene (`tab.scenes`, `scene.orb`, `scene.orb.about`) and the two controls' labels (`x.size`, `x.core`). The build checks
  it and pastes it into `main.js` as `TEXT`; the story reads it by `T('<key>', ...values)`. A second language is a column
  more, every key in it (the build refuses a key without it), and then a switch shows on the page and the headset's
  panel (`tools/packages/AUTHORING.md`, section 15; `tools/engine/SPEC.md`, "Translations as data (T1)").
- `engine/e3_story.js` (content only since 8 December 2026, F3): `//#use @story-std` first (the chapters from the data,
  the params, views, camera, labels and the timeline: `tools/engine/SPEC.md`, "The standard story and explore mode"),
  then `NARROW`, the numbers the story quotes (`FACTS`) and each chapter's text in `buildStory`, its lines named for the
  data (`data-line="title.lede"`), which ends with `//#use @story-end`: the panel's sections from `html` (`@chapters`) and
  everything timed built (`storyRun`: the data's events, then your own timed code where you write a function
  `storyTimed()`, what is worked out from the data rather than placed, timed from the data's events by `tlAt`, and the
  values the data names as `"$name"` in `storyVals()`; the template has none) (`tools/packages/AUTHORING.md`, section 4,
  "What the parts write for you"). A part the group brings that your story writes itself is dropped on the group's line
  (`//#use @story-std -FIT`, then `const FIT = { ... }`).
- A globe (the Earth as a set, labels pinned to places and faded behind it, a legend): start from the globe template,
  `tools/packages/template-globe/`, instead of this folder; the airports story's globe camera on top of it:
  `tools/packages/AUTHORING.md`, section 13, "A globe story".
- `engine/e4_explore.js` (content only since F3): explore mode: its scenes (`SCENES`), tabs (`TABS`), the shared state
  described once (`XDEF`: each field of `X` a room shares, its first value, kind and setter, and since F4 its control and
  param: the template's `size`, a slider, `num`, driving `orb_size`, and `core`, a switch, `toggle`, driving `orb_core`),
  its `v` (`COLLAB_V`) and each tab's pane described once (`PANES`: rows the page and the headset both draw; the Scene tab
  the shared `sceneRows`, then `{ field: 'size' }` and `{ field: 'core' }`), then `//#use @explore-std`, last: the state
  `X`, the controls, the targets the sets ease to, the page's panel, the panes and the canvas. Your own goes in through
  functions of your story's: `exploreMore(tg, c)` (what a field's `param` cannot say) and `tabPicked(k)` (a tab picked by
  hand); picking in the scene: drop the four stubs on the group's line (`-pickWith -pickPos -pickText -choosePick`) and
  write your own (`packages/hello`). The build keeps the state's shape in `src/shape.json` (commit it) and fails when the
  shape changes while `COLLAB_V` stays: raise it then (`tools/packages/AUTHORING.md`, sections 5 and 6;
  `tools/engine/SPEC.md`, "Panes and state described once").
- The rest is the defaults' (`tools/engine/defaults/`; `tools/engine/SPEC.md`, "Groups, defaults and the duplicate-name
  check"): the head (`e1_head.js`), the scene (`e2_scene.js`), the headset (`e5_xr.js`, `//#use @xr`), the headset's
  panel (`e6_panels.js`: the panes `PANES` describes, `drawTabPane`, `drawPane`, `sigMainX`) and the app
  (`e7_app.js`: narration, entering explore mode, the start and a link's `#<key>&explore&...`, the object the story
  returns, `storyReturn`). The build takes each one as if this folder held it, so later improvements to them reach your
  story. The headset's drawing parts your pane rows need (a slider's `numRow`, a list's `drawList`, a search's keyboard
  ...) the build adds to them itself (`tools/engine/SPEC.md`, "The row parts the build adds"). Where your story needs
  more in one (a part, a constant of its own, a part of the default replaced by yours), write a file of its name in
  `engine/` that begins `//#extend` (`-name` on that line drops a part of the default) and holds only your lines: they go
  after the default's last `//#use` line, and the default's later fixes still reach you (`tools/engine/SPEC.md`,
  "Extending a default"). Only where your story must change the default's own lines (a set drawn in another's frame,
  `FRAME`, in `e2_scene.js`; its own start in `e7_app.js`), copy the default into `engine/` and change the copy: from
  then on it is yours, and improvements to the default no longer reach it (`tools/packages/AUTHORING.md`, section 2,
  "Your own engine file").
- Lines `//#use name ...` are the shared engine parts (`tools/engine/<the same file name>.js`), put in by the app when
  the story opens (with `engine`; without it, pasted in by the build). Replace a name by your own code only where your
  story needs it. End every engine file with a newline.
- A line `//#use @xr` names a group of parts (`tools/engine/groups.mjs`: `@xr`, `@xr-core`, `@xr-home`, `@xr-on` in
  `e5_xr.js`, `@panel` in `e6_panels.js`, `@audio` and `@init` in `e7_app.js`, `@story-std`, `@story-end` and `@chapters` in
  `e3_story.js`, `@explore-std` in `e4_explore.js`), which the build
  writes out as plain `//#use` lines (the defaults name `@xr`, `@panel`, `@audio` and `@init`).
  Where your story writes a part of a group itself, drop it on the same line: `//#use @xr -xrCap`. The build refuses a
  name declared twice at top level (a part and your own, or two of your own) and says where both are.

## The rules

The app's story rules hold (`AGENTS.md`, "The shell and stories", "Sound", "Shared rooms"), and `tools/packages/check.mjs`
checks those it can read off the code: the renderer only from `HOST.makeRenderer`, sound only through `HOST.audio` (the
template's narration and `sfxCue`, never an `AudioContext`), no navigating (`HOST.go(key)` to change story), never A or
X, nothing loaded from another origin: everything the package loads goes through `pkgUrl('data/x.bin')`
(`HOST.pkgUrl`). A set's `update` depends only on its params and the time; numbers shown are computed, not typed in,
wherever possible. It warns (and refuses nothing) on dice or a moving clock in an update, an allocation or a walk every
frame, a timer `dispose()` does not clear and a clock in a panel's signature (`AUTHORING.md`, section 8). Narration: none by default; `audio/narration.mp3` in the package is played once the index lists it
(the default `e7_app.js`), with its timing as the timeline's data (`tools/engine/SPEC.md`, "The narration as data": the
file's `narration`, which `@story-std` reads through `tlNarration` since F6, 8 December 2026).

Frame time in a headset (8.33 ms at 120 Hz) has its own rules and a checklist: `tools/packages/SPEC.md`, "Frame time in a headset".

With `engine`, later changes to the app's shared parts reach the package when it opens, without a build (the app
loads every story once as a test before a release). Without, the built `main.js` holds all it needs, and they reach it
only when it is built again (then check it again). `node packages/<key>/src/build.mjs --full <file>` writes the whole
program in either case.
