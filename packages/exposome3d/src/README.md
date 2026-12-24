# One ordinary morning: how it is made

| File | What |
| --- | --- |
| `words.mjs`, `words/<set>.txt` | every word, readable, a line a key (a scene's own labels and controls in its own file); writes `text.json` |
| `story/<chapter>.json`, `story/voice.json`, `weave.mjs` | each chapter's events, by the spoken line they belong to; how long the voice takes for each line; what weaves them into `timeline.json` |
| `timeline.json`, `text.json`, `sets/facts.js`, `shape.json`, `program.json`, `state-shape.json` | written by tools: never by hand |
| `engine/*.js` | the shared program's parts this story takes and extends (`tools/engine/SPEC.md`) |
| `sets/<name>.js` | a scene each; `look`, `models`, `lens`, `stand`, `mol`, `orb`, `data`: helpers |
| `data/gen.mjs`, `data/mols.py` | make `../data/*.bin` and `sets/facts.js` from the authors' deposit |
| `models/*` | make the sculpted and baked models (`../data/*.bin`), offline |
| `notes/<set>.md` | what is data and what is drawing in a scene, its sources and their licences, what it costs |
| `shot.mjs`, `film.mjs`, `slices.mjs`, `look.mjs`, `cost.mjs`, `seat.mjs`, `test-opening.mjs` | pictures, films, flicker, cost and the opening's test |

Change a word: `words.mjs`, `node src/words.mjs`, `node src/weave.mjs --speak` (Kokoro: `tools/voice/README.md`), build, then `node tools/voice/narrate.mjs exposome3d`.
