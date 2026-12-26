# One ordinary morning: how it is made

| File | What |
| --- | --- |
| `script.mjs`, `script/<chapter>.mjs` | a chapter's words and, by the line it belongs to, everything that moves (`tools/story/README.md`, "The script"); `node tools/story/score.mjs exposome3d` writes `timeline.json` and `text.json`'s story part from them |
| `text.json` | its story part (chapters, lines, `.say`) is the script's; every other word, a scene's labels and controls, is written here |
| `voice.json`, `timeline.json`, `sets/facts.js`, `shape.json`, `program.json`, `state-shape.json` | written by tools: never by hand |
| `engine/*.js` | the shared program's parts this story takes and extends (`tools/engine/SPEC.md`) |
| `sets/<name>.js` | a scene each; `look`, `stand`, `mol`, `orb`, `data`: helpers. The light and the materials, the reader of the model files, the page's lens and the opening are shared parts (`tools/engine/SPEC.md`, "The film layer") |
| `data/gen.mjs`, `data/mols.py` | make `../data/*.bin` and `sets/facts.js` from the authors' deposit |
| `models/*` | make the sculpted and baked models (`../data/*.bin`), offline, with the shared kit; its Python (here with rdkit, and bpy for three steps) is one command: `tools/forms/README.md`, "Setup" |
| `notes/<set>.md` | what is data and what is drawing in a scene, its sources and their licences, what it costs |
| `panel.mjs` | what hides the text panel in a headset |
| `tools.json` | what the shared story tools must know of this story: pictures, films, cost, how near anything comes to a face and the opening's test are `node tools/story/<tool>.mjs exposome3d` (`tools/story/README.md`) |

Change a word: `script/<chapter>.mjs`, `node tools/story/score.mjs exposome3d --speak` (Kokoro: `tools/voice/README.md`), build, then `node tools/voice/narrate.mjs exposome3d`.

## When this comes to `dev`

A story's branch touches only its folder and `packages/index.json`; these belong to the release that takes it in:

- `AGENTS.md`'s story table: `exposome3d`, *One ordinary morning*, Experiments, a remake of `exposome`; `README.txt`, `docs/agents/stories.md` and `docs/narration-timings.txt`.
- `docs/data-and-permissions.md`: the authors' deposit (Zenodo 18793297, CC BY 4.0) and what it is built on, as for `exposome`; the cell's skin (Suman Samantray, Zenodo 8331752,
  **CC BY 4.0: the name must stay in the credits**); the Protein Data Bank's shapes (CC0); Poly Haven and ambientCG pictures (CC0); NASA and NOAA pictures of the Earth. Each scene's
  list with its use is in `notes/<set>.md`.
