# Network theory (`airports`) on the shared engine: the spec (R3 of the packages migration)

> The builder's brief of the rewrite (December 2026), kept as the record of what it had to hold. How the story is now is
> in `README.md` beside it and `docs/agents/stories.md`; where they differ from this file they are right.

The hand-written story (`packages/airports/main.js`, its own source until then; the first card and the default start) is
rebuilt as a built package on the shared engine, as `docs/packages-migration.md` (b) and the plan's R3 ask, the way the
cell map was (R1).

## What changes

- In a headset and on a page it looks and acts like the built stories: the shared panels, menus, landing cards, framing
  and explore panes (`render*` and `draw*` twins), the shared hooks identical to every other built story (`tools/engine/`
  parts by `//#use`). Its own WebXR code goes.
- Its globe becomes a source file (`src/sets/model.js`) that the pass story and the exposome paste by path instead of
  cutting it out of `main.js` (`packages/pass/src/build.mjs` `ORIGINALS`, `packages/exposome/src/c-cut.mjs`); both must
  come out the same (their `main.js` differing only in the generated comment lines naming the source).

## What stays

- The globe (3,214 airports, 18,858 routes, pillars, arcs, communities, closures, shortest paths), its embedded data byte
  for byte; the human recording, never touched, whose clock is the story's: `CH`, `NARRATION_SYNC` and
  `NARRATION_ENDS` copied exactly, every chapter's start to the millisecond (`test-globe.mjs`); every spoken, subtitle and
  panel word; the explore features; every number computed from the data.
- `collab.state()`'s shape and the shared view's shape ([lat, lon, distance above the surface, tilt, heading]): no
  `FORMAT` change.
- `story.json` (its `needs` 185), the miniature and the icon (kit b of the miniatures takes the globe).

## Proof against the old story

Pictures at each chapter's start and in every explore tab on desktop and phone (every pair above 1 % looked at, each
real difference named for the owner); the story's words, labels, cues, `CH` and panes compared with the old page's; the
old explore states applied (`apply()` then `state()` equal); the chapter table; `check.mjs packages/airports --load`;
the smoke blocks about airports; panelsame; `tools/audio.mjs`; the headset bench's whole story, budget and pictures
against the old deployed story.
