# The cell map (`spatial`) on the shared engine: the spec (R1 of the packages migration)

> The builder's brief of the rewrite (December 2026), kept as the record of what it had to hold. How the story is now is
> in `README.md` beside it and `docs/agents/stories.md`; where they differ from this file they are right.

The hand-written story (`packages/spatial/main.js`, its own source until then) is rebuilt as a built package on the
shared engine, as `docs/packages-migration.md` (b) and the plan's R1 ask.

## What changes

- In a headset and on a page it looks and acts like the built stories: the shared panels, menus, landing cards, framing
  and explore panes (`render*` and `draw*` twins), the shared hooks identical to every other built story (`tools/engine/`
  parts by `//#use`). Its own WebXR code goes.
- Its cell becomes a source file (`src/sets/model.js`) that the pass story pastes by path instead of cutting it out of
  `main.js` by line markers (`packages/pass/src/build.mjs`, `ORIGINALS`); pass must come out the same
  (`same.mjs --keys pass` at 0).

## What stays

- The model cell (13 compartments, 249 proteins, 252 links, 7 moves), its layout (`LAYOUT_DATA`, `layout.mjs --check`,
  now writing into the source), the chapters and their times (`CH`, `NARRATION_SYNC`, `NARRATION_ENDS`) to the
  millisecond, every spoken and panel word (the recording is not made again), the explore features, every number
  computed from the data.
- `collab.state()`'s shape and the shared view's shape ([lat, lon, distance above the surface, tilt, heading]): no
  `FORMAT` change.
- `story.json` (its `needs` 185), the miniature and the icon.

## Proof against the old story

Pictures at each chapter's start on desktop and phone (every pair above 1 % looked at, each real difference named for
the owner); the old explore states applied (`apply()` then `state()` equal); the story's words, labels, cues and panes
compared with the old page's; `check.mjs packages/spatial --load`; the story's smoke block; the headset bench's whole
story and budget.
