# The shared places and the stand-in data (B1b)

`src/sets/places.js` is `PL`: every number, curve and frame that two scenes share. `src/sets/places-data.js` holds its
tables and is written by `src/models/layout.mjs`, never by hand. The names and frames are told in `places.js` itself.

| To do | Command | Time |
| --- | --- | --- |
| Write the tables again | `node packages/dive3/src/models/layout.mjs` | 1.5 s |
| Are they in step? | `node packages/dive3/src/models/layout.mjs --check` | 1.5 s |
| Every number against the plan | `node packages/dive3/src/test-places.mjs [dive world body lobules cell slab thread data]` | 3 s |
| Write the stand-in files, small, as committed | `node packages/dive3/src/models/standins.mjs --scale .12 [name ..] [--cache <dir>]` | 1 min for all ten |
| The same at their true sizes, for the load test (18 MB, never committed) | the same without `--scale` | 2 min for all ten |
| Read them back | `node packages/dive3/src/models/standins.mjs --check` | 2 s |

`models/`: `lobules.mjs` (plan of the lobules, their vessels, veins and channels; `net(planOf(PL), i)` gives any lobule's
channels), `town.mjs` (ring road, canal, avenue, Danube, old arm), `thread.mjs` (the DNA's way), `kx5.mjs` (the crystal's
147 base-pair middles), `dive.mjs` (reads the older story *All the way in* in node, so shared numbers are its own),
`nuc.py` and `place.py` (the same results by another way; they want numpy and the crystal file).

## Sources

- The older story `packages/dive`: the spot, the person's frame, the cell and nucleus, the walk of chromosome 4.
- PDB 1KX5 (Davey and others 2002, J Mol Biol 319:1097), the nucleosome at 1.9 A: only the 147 middles, the axis and the
  radius are in the repository, never the file. The PDB's data are free of copyright (CC0).
- The Danube's line is dive's own (`packages/dive/src/sets/geodata.js`, from Natural Earth, public domain), thinned.

## Illustrative

- The ring road, the canal, the avenue, the Danube's old arm, the parks and the town's radial roads were set by eye from
  memory of the map and not checked against one.
- The lobules' plan is drawn from a seed, from no tissue section: 610 of them, neighbours about 1 mm apart, about half of
  them six-sided. Ours has six sides, its corners at most 25 um off an even lattice. The channels are grown by rule.
- The window's rim (skin, fat and muscle as thick as they are at its edge) follows the plan's figures; on the low side the
  muscle is 42 mm thick by our choice, where the plan gives none.
- The thread's way from the right spool to the reader is ours. The last letters of that spool lean about 15 degrees from the
  crystal's own direction, so that no bend is tighter than 17 nm.
- `data/*.bin` are stand-ins until the scene builders' files replace them: noise, nothing to look at. The committed ones are
  at 0.12 of the target sizes (2.2 MB): fewer triangles, the pictures at their full pixel size but nearly flat.
  `standins.mjs` never writes over a file that is no stand-in.

## Missing

- Heights: the stand-in ground is flat with one ridge after the Vienna Woods; the real ones come with `earth.mjs`.
- Nothing here was seen in a headset or in the built story.
