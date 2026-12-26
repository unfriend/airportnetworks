# Default engine files (slice P1-3)

A story whose `src/engine/` has no `e1_head.js`, `e2_scene.js`, `e5_xr.js`, `e6_panels.js` or `e7_app.js` takes the file
of that name here (`tools/engine/groups.mjs`, `engineFile()`; `tools/engine/SPEC.md`, "Groups, defaults and the
duplicate-name check"). Its text goes into the story's `main.js` as if the story held it, and a change to one changes the
`main.js` of every story that takes it: run `node tools/engine/all.mjs`. So a default keeps only short comments that help
the reader of a `main.js` (why a line is there, where the story's own part is); how an author uses or replaces it belongs
in `tools/packages/AUTHORING.md` and the template's `README.md`. `e3_story.js` and `e4_explore.js` are always the story's
own.

`film/` holds the same five for a film story, one whose own `e1_head.js` begins with `//#extend film`: each is the default
here with the film layer's parts in it (`tools/engine/SPEC.md`, "The film layer"), so a change here reaches them too.
A film story's own engine file says in its first line which default it goes with: `//#extend film` (the one in `film/`),
`//#extend plain` (the one here) or `//#extend none` (it stands in place of both). Anything else is refused by the build.

- `e1_head.js`: the head: `HOST.register` with the story's key (`@@KEY@@`, put in by the build), `KEY`, `pkgUrl`,
  `pkgMeta`, `SETS` and the sets (`//@@SETS@@`). cellstress, crowds, dive, the exposome, hello, ppicell,
  proteins, spatial and zoom take it (their own heads, the same but for comments, deleted on 7 December 2026); airports
  took it that day too, and holds its own again since the pilot's part 2 (the default and `//#use MATHS NETG`).
- `e2_scene.js`: the scene's parts and `STRIP_FIT`; no `SET_ORDER`: since F3 (8 December 2026) the build writes it from
  `build.mjs`'s list of sets unless the story's engine files or its sets declare their own (`withOrder` in
  `tools/engine/story.mjs`; `tools/engine/SPEC.md`, "One list of sets"). No package takes this file whole (each has its
  own `e2_scene.js`); the templates do (the globe template by `//#extend`).
- `e5_xr.js`: `//#use @xr`, the headset's 113 parts. Nine stories take it: micro, mutation, ovary, qubits, soil and topo
  (their own byte-for-byte copies were deleted on 7 December 2026, the owner's word), and cellstress, crowds and hello
  (theirs, the same but for one blank line, went the same day); both templates too. `tools/engine/SPEC.md`, "Defaults",
  has the table of who takes each default, written by `tools/engine/takenby.mjs`.
- `e6_panels.js`: the headset's panel: `@panel`, the story's points, the panes `PANES` describes (`drawTabPane`,
  `drawPane`), `sigMainX`.
- `e7_app.js`: narration (only when the package has `audio/narration.mp3`: `narrationFile`, `hasNarration`,
  `audioInit~2`), `@audio`, `frameLife`, `APP` (entering explore mode
  carries the story's look over), `initEnd` (`@init`, a link's `#<key>&explore&...`, `initGo`), `ARR` and `storyReturn`.

A default is made from a file several stories hold the same, or (the owner's decision of 6 December 2026,
`docs/details-to-agree-2026-12-06.md`, "To agree" 6) from the template's own engine files: `e1_head.js`, `e2_scene.js`,
`e6_panels.js` and `e7_app.js` were `tools/packages/template/engine/`'s until 7 December 2026 (`SET_ORDER` moved into the
template's `e3_story.js`), so a story made from the template takes them and later improvements to them reach it. A story
that needs its own copies the default into its `src/engine/` and owns it from then on. `node tools/engine/groups.mjs`
lists the stories that take each default, those whose own file equals it (it may go) and those whose own file differs
from it only in comment and blank lines.
