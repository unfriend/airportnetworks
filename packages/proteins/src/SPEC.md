# Network medicine (`proteins`) on the shared engine: the spec (R2 of the packages migration)

> The builder's brief of the rewrite (December 2026), kept as the record of what it had to hold. How the story is now is
> in `README.md` beside it and `docs/agents/stories.md`; where they differ from this file they are right.

The hand-written story (`packages/proteins/main.js`, its own source until then, on the airports' skeleton) is rebuilt as a
built package on the shared engine, as `docs/packages-migration.md` (b) and the plan's R2 ask, the way the cell map was
(R1).

## What changes

- In a headset and on a page it looks and acts like the built stories: the shared panels, menus, landing cards, framing
  and explore panes (`render*` and `draw*` twins), the shared hooks identical to every other built story (`tools/engine/`
  parts by `//#use`). Its own WebXR code goes.
- Its model becomes a source file (`src/sets/model.js`), byte for byte the old file's top; one set does what the old frame
  did, from params in `update`, and a draw hook that reads only `camera.matrixWorld`.

## What stays

- The network (254 proteins, 375 interactions), the chapters and their times (`CH`, `NARRATION_SYNC`, `NARRATION_ENDS`)
  to the millisecond, every spoken and panel word (the recording is not made again), the explore features, every number
  computed from the data.
- `collab.state()`'s shape and the shared view's shape ([lat, lon, distance above the surface, tilt, heading]): no
  `FORMAT` change.
- `story.json` (its `needs` 185), the miniature and the icon.

## Proof against the old story

Pictures at each chapter's start and in explore mode on desktop and phone (every pair above 1 % looked at, each real
difference named for the owner); the old explore states applied (`apply()` then `state()` equal); the story's words,
labels, cues, chapters and panes compared with the old page's; `panelsame.mjs` old against new; `check.mjs
packages/proteins --load`; the story's smoke block; a test without a browser (`test-proteins.mjs`); the headset bench's
whole story, budget and pictures, the old deployed story measured first.
