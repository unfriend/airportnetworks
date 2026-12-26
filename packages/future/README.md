# The future, remade

The tour of network medicine (`packages/lbi`, *The future*) told again, with its own script, its own recording and every
picture new. Its contract is `src/SPEC.md`; what each set answers to is `src/notes/skeleton.md`, how each was made,
from what and under which licence `src/notes/<set>.md`.

- `src/timeline.json`: chapters and every timed change on story time; the narration's timing with it.
- `src/text.json`: every word, English only. Numbers come from `src/sets/data.js` (`FUTURE_DATA.facts`); `src/test-data.mjs`
  counts them again from the data.
- `src/sets/`: `data.js` (the interactome's layout, the facts, the places where chapters meet), `look.js` (what this
  story states over the shared light), `planet.js` (the Earth), one file a set. The light, the materials, the page's camera, the
  model files' reader and the opening are shared parts (`tools/engine/SPEC.md`, "The film layer").
- `src/models/`: what makes the model files in `data/` out of the public sources; those sources stay out of the repository.
- `src/engine/`: this story's own lines over the engine's defaults.
- `audio/narration.mp3`: a synthetic voice (Kokoro), from the `say` lines of `src/text.json`:
  `node tools/voice/narrate.mjs future`, then `node tools/voice/check.mjs future`.

Build: `node packages/future/src/build.mjs && node tools/packages/scan.mjs`, then `node tools/packages/check.mjs packages/future --load`
and `node packages/future/src/test-data.mjs`.

Look: `node tools/story/shot.mjs future --at 10,22.5,60` (the built story at story seconds; `--bare` the picture alone),
`node tools/story/film.mjs future --from 21 --to 28 --mp4 <file>` (frame by frame, with a report of pops and flicker),
`node tools/engine/shot.mjs future <set>` (one set by itself; `--ar` as over a room), `node tools/story/cost.mjs future` (what
each second costs a headset, from prices measured on a Quest 3). All of them at once: `node tools/story/all.mjs future`
(`tools/story/README.md`).
