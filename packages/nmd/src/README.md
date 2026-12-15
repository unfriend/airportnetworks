# packages/nmd/src: the sources of the muscle story (`packages/nmd/main.js`)

"Hidden connections in rare diseases of nerves and muscles", after the ISMB 2026 talk by Iker Núñez-Carpintero
and Philipp Friedrich (with Julia Guthrie and Jörg Menche, LBI Network Medicine), on their data (kept out of the repository since 3 November 2026; `ikerdata/` in its history).
Built like the tour (`packages/lbi/src/`), with the shared kit (`tools/engine/kit.js`) and set contract. Never edit `packages/nmd/main.js` by hand.

```sh
node packages/nmd/src/data/gen_data.mjs <folder>   # the authors' files -> sets/data.js (about a minute; only after the data changes)
node packages/nmd/src/build.mjs           # writes packages/nmd/main.js
node packages/nmd/src/build.mjs --check   # exits 1 if packages/nmd/main.js is out of date
node packages/nmd/src/build.mjs --full <file> # the whole program the shell puts together (main.js is the story's own code)
```

| Path | What it is |
| --- | --- |
| `data/gen_data.mjs` | reads the authors' folder (13 group files, the nodes and edges of the protein layers, the overlap network) and writes `sets/data.js`; computes layer z-scores, walk visits, endotype names and the layout |
| `sets/data.js` | the constant `NMD_DATA` (generated; its header documents the fields) |
| `sets/tower.js`, `sets/motor.js`, `sets/hpc.js` | the three 3D sets; each has a manifest `sets/<name>.md` |
| `engine/e1_head.js` ... `e7_app.js` | the story engine, adapted from the tour: chapters and text (`e3_story.js`), explore mode (`e4_explore.js`), headset code (`e5_xr.js`, shared with the other stories), headset panels (`e6_panels.js`), narration and frame loop (`e7_app.js`) |
| `SPEC.md` | what each set must do; read with `packages/lbi/src/SPEC.md` |
| `build.mjs` | the assembler |
| (none) | one set alone: `node tools/engine/shot.mjs nmd <set>` (shots go to `shots/`, ignored by git; the story's own `harness.html` and `shot.mjs` were deleted on 7 December 2026) |
| `sweep.mjs` | screenshots of the whole story at chosen story seconds, from one page load (`node sweep.mjs <prefix> "6,46,300"`) |

When the authors send more data (the other layers' links, their own z-scores, endotype names), add it to
the authors' folder, extend `gen_data.mjs` to read it, and rebuild: layers fill in without changes to the sets.
No patient data, no variants and nothing about zebrafish belong in this story.

## three.js r187's names (three.js stage 1, step 4, 15 December 2026)

The tower's highlighted links names its stretch with `clearUpdateRanges()` and `addUpdateRange()` (r187's names for
r128's `updateRange`); the layer texture `LT` asks for its upload (`needsUpdate`: r128's `DataTexture` asked by itself,
r187's does not). r128 keeps today's behaviour through `three-compat.js`, which teaches it these names; `story.json`'s
`needs` is 365.
