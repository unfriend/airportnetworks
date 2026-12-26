# The living muscle

An arm lifts an apple. The story follows the signal that makes it do so: from a nerve cell in the neck down a wrapped cable, across a narrow gap, into a muscle fibre and to its motors; then to the heart, which is built of the same parts. Then it asks what happens
when one part breaks, and lays the genes behind rare muscle and heart diseases out in 71 layers: the walk, the module, its strands, and what muscle
and heart share. A remake of `packages/nmd` (*Muscle and heart*), with its own script and every picture new; the first story stays as it is.

Made by the app's authors. British English only; no patient data, no variants.

- `src/SPEC.md`: the design: the sets, their params, the hand-overs, the colours, the sources and their terms.
- `src/README.md`: the files, how to build and look, and what each scene has to keep to.
- `src/script.mjs`: the chapters, what is said and what moves on each line; `src/timeline.json` and `src/text.json`'s story part are written from it (`node tools/story/score.mjs muscle`). The numbers in them come from `src/sets/data.js` (`MUSCLE_DATA.facts`);
  `src/test-data.mjs` counts them again.
- Data: the first story's (`packages/nmd/src/sets/data.js`), one copy for both: 13 groups of diseases, 1,182 genes, 71 layers, 38 of them with links
  here. Its record and the authors' permission: `docs/data-and-permissions.md`. The names of the endotypes and the counts of the walk are this
  map's own. The numbers from papers stand in `src/sets/data.js`, each with its source.

Build: `node packages/muscle/src/build.mjs && node tools/packages/scan.mjs`, then `node packages/muscle/src/test-data.mjs` and
`node tools/packages/check.mjs packages/muscle --load`.

Not there yet: the recording (`audio/narration.mp3`; `node tools/voice/narrate.mjs muscle`), and the scenes: those in `src/sets/` are stand-ins.
