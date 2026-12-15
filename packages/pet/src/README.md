# packages/pet/src: the sources of the PET story (`packages/pet/main.js`)

"One scan, one system: the body as a metabolic network", after the paper "The metabolic organ connectome: A novel
approach to measure allostatic load during health-to-disease transition" (Barbara Katharina Geist, Julia Guthrie,
Hunor Kertesz, Florian W. Kiefer, Oana C. Kulterer, Thomas Nakuz, Lukas Nics, Eva-Maria Patronas, Andre Rendeiro,
Chrysoula Vraka, Josef Yu, Stefan Grünert, Marcus Hacker; Med 6, 100881, 2025; CC BY 4.0), the poster "Shaping a New
Era in Nuclear Medicine" (Barbara K Geist, Alexander Grentner, Joel Fischer, Josef Yu, Dato Tsomaia, Adna Smajlovic,
Stefan Grünert, Marcus Hacker; Medical University of Vienna and LBI for Network Medicine) and their vision slide "One
Scan, One System". Built like the endotype story (`packages/endo/src/`), with the shared kit (`tools/engine/kit.js`), set contract and PET body set.
Never edit `packages/pet/main.js` by hand.

```sh
node packages/pet/src/data/gen_data.mjs     # the paper's tables + data/figures.json -> sets/data.js
node packages/pet/src/build.mjs             # writes packages/pet/main.js
node packages/pet/src/build.mjs --check     # exits 1 if packages/pet/main.js is out of date
node packages/pet/src/build.mjs --full <file> # the whole program the shell puts together (main.js is the story's own code)
```

| Path | What it is |
| --- | --- |
| `data/gen_data.mjs` | the paper's tables (typed in), the two weight matrices printed in its Figure 2A, the figures' readings, and the stand-ins (typical organ uptakes, a synthetic cohort with Figure 2A's partial correlations) -> `sets/data.js` |
| `data/figures.json` | values read off the paper's Figures 3 and 4, each read twice independently and reconciled; it also holds readings of the poster's plots (its patients only as group summaries), which the story no longer uses |
| `sets/data.js` | the constant `PET_DATA` (generated; its header documents the fields) |
| `sets/icons.js` | `PET_ICONS`: line icons of the 13 organs and the aorta, for the panes' pictures (the scenes show the organs' 3D models, `ORGAN3D`; its texture atlas is unused since v107) |
| `sets/scan.js`, `sets/organs.js`, `sets/liver.js` | the 3D sets (the scanner, how PET sees and the vision row; organs, uptake and the paper's networks over the tour's body; an organ as a network of patches, in explore mode only), each with a manifest `sets/<name>.md`; the story also uses `packages/lbi/src/sets/body.js` and the microanatomy story's 3D organs, `packages/micro/src/sets/organs.js` (the vision row's network and, since v107, every organ the organs set marks: its nodes, the bars' feet, the slab's column heads and the panel's axes; rebuild after changing it) |
| `engine/e1_head.js` ... `e7_app.js` | the story engine, adapted from the endotype story |
| `SPEC.md` | what each set and the engine must do; read with `packages/lbi/src/SPEC.md` |
| `build.mjs` | the assembler |
| `sweep.mjs` | screenshots of the whole story; one set alone: `node tools/engine/shot.mjs pet <set>` (the story's own `harness.html` and `shot.mjs` were deleted on 7 December 2026) |

No patient data belongs in this story. The authors' VR viewer (`Network_VR`) holds a patient's CT surface and PET/CT
volume: none of it is used here; its ideas (the organ network in the body, an organ as a network of patches) are
redrawn from scratch.

The poster's one-scan network (its index, survival and the immunotherapy test) was in the story until October 2026, as
the set `people` and explore's One scan and People tabs. It was taken out because it did not match the poster; git
history has it.

## three.js r187's names (three.js stage 1, step 4, 15 December 2026)

The web's lines name their stretch with `clearUpdateRanges()` and `addUpdateRange()` (r187's names for r128's
`updateRange`): no range, all of them. r128 keeps today's behaviour through `three-compat.js`, which teaches it these
names; `story.json`'s `needs` is 365.
