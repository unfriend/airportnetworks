# The future, remade

A second telling of the tour of network medicine (`packages/lbi`, *The future*): the same words, the same recording, every
picture new. Its contract is `src/SPEC.md`; what each set answers to is `src/notes/skeleton.md`.

- `src/timeline.json`: chapters and every timed change, at the tour's own story times; the narration's timing with it.
- `src/text.json`: every word, English only. Numbers come from `src/sets/data.js` (`FUTURE_DATA.facts`).
- `src/sets/`: `data.js` (the interactome's layout, the facts, the places where chapters meet), `look.js` (light and materials),
  `lens.js` (the page's camera effects), `models.js` (the model files' reader), `stand.js` (shared lines of the stand-ins), one file a set.
- `src/engine/`: this story's own lines over the engine's defaults.
- `audio/narration.mp3`: the tour's recording, copied (a synthetic voice, Kokoro).

Build: `node packages/future/src/build.mjs && node tools/packages/scan.mjs`, then `node tools/packages/check.mjs packages/future --load`.

Look: `node packages/future/src/shot.mjs "10,22.5,60" --out <dir>` (the built story at story seconds), `node
packages/future/src/film.mjs 21 28 --out <dir> --mp4 <file>` (frame by frame, with a report of pops and flicker),
`node packages/future/src/look.mjs <set>` (one set by itself).
