# Spatial interactome: Cell map (`#spatial`)

249 proteins in the compartments of a model cell. Proteins that move, signals that cross the cell, proteins in the wrong place.

One of the app's own stories, a story package since it moved here (docs/packages-migration.md). Made by the app's authors;
built on the shared engine since December 2026 (it was hand-written before): `main.js` is built from `src/`
(`node packages/spatial/src/build.mjs`, then `node tools/packages/scan.mjs`; `src/README.md` says what is where). Its
model cell, `src/sets/model.js`, is pasted by the pass story too. Its data and the permission to show it:
`docs/data-and-permissions.md`.

What it shows and where its numbers come from: where proteins meet in a cell, a curated, illustrative set of well-studied
human proteins in the compartments of a model cell, where the Human Protein Atlas and UniProt place them, and their
documented interactions (`src/sets/model.js`); every number shown is computed from them as the page runs. Narrated by a
synthetic voice (Kokoro, `audio/narration.mp3`). (Until 7 December 2026 these lines were the comment at the top of its own
`src/engine/e1_head.js`, which then read as the shared default head and went; the shared head's comment points here.)
