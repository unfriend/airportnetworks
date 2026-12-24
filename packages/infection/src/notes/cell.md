# The ride (`cell`): notes

What the set shows: `sets/cell.js`, its head. This page: where the forms come from, what is drawn and not measured, how to rebuild, what is weak.

## Sources

Everything with a PDB number was built from the coordinates of the Protein Data Bank (wwPDB), which are CC0; a credit is a courtesy, not a condition. No picture, map or tomogram of anybody else is in the files; published ones were only looked at.

| Part | From | Done to it |
| --- | --- | --- |
| walker (`walker`) | 7Z8F, dynein, dynactin and the adaptor BICDR1 on a rail | one of its two dyneins; five parts that move (a body, two rings, two feet) |
| rail | 6DPU, a microtubule | its outer face unrolled into a picture that repeats every 8.4 nm; 25 nm thick, 13 strands |
| hook as it springs (`hook`) | 6Y5G (closed, pH 8), 6Y5K (heads apart, spring out, pH 5), 1QU1 (folded back) | one surface that moves between the measured states; the half-folded one between them is ours |
| hook and scissors at rest | the door's: 3LZG, 4B7R (`notes/virus.md`) | |
| pump (`pump`) | 6WM2, the human V-ATPase | without SidK, a germ's protein that held it still for the measuring |
| threads (`thread0`, `6`, `7`) | 4BBL (nucleoprotein in its double helix), 4WSB (the knob), as `virus-atoms.py` lays them | the helix run on to each length, 78 nm at most so that they fit |
| proteins in the crowd | the door's pictures (`tiles` in virus.bin) | |
| mitochondria, cut open | made by `packages/dive3/src/models/cell-open.mjs`, our own | slimmer, in this cell's hues |
| sheets, Golgi stack, hair feet, bubbles | made here, sizes after what section pictures in textbooks show | |
| places of the hairs, outline of the cell | the lawn's (`carpet`) | |

That dynein carries the flu's bubbles was seen in cells in a dish: Lakadamyali et al., PNAS 100:9280 (2003). The steps of the spring: Benton et al., Nature 583:150 (2020).

Credit line: "Structures: Protein Data Bank (CC0), 7Z8F, 6DPU, 6Y5G, 6Y5K, 1QU1, 3LZG, 4B7R, 6WM2, 4BBL, 4WSB."

## Drawn, not measured

- The pace. The feet step 8 to 32 nm, unevenly, each on a place of the rail's own. In the fast stretch (217 to 224 s) the bubble goes faster than its feet: nobody could follow them.
- One walker and one long rail; in truth several motors pull, now this way, now that, and change rails. The seam of a real rail is left out, and so is which way the rails of an airway cell point.
- The bubble grows from 131 to 148 nm while it turns sour. The colour stands for the acid; the small lights stand for protons, far too large.
- The virus is cut open where the picture's plane is; hooks near the place where the skins meet are thinned so that seven can be seen. Those seven are the virus's own, which drift there by up to some nanometres.
- Skins that meet: a shape worked out from a few numbers (a dimple, a stalk, a hole), after the known order of steps, not a simulation. The hole then widens to 34 nm within a second or two, so that the threads pass; how wide and how fast it really opens is not taken from a measurement.
- The threads come out one after the other, in a file. From afar (about 250 to 253 s) they are drawn up to 1.7 times larger, and the new parts on the way out up to 3.2 times, or they would not be seen.
- The new parts (`cell_full`): bubbles with threads and bubbles with new hooks, 260 at once, all on their way up the rails. How many there are at a moment is not measured. Threads really travel on one kind of bubble, hooks on another; that much is so.
- The crowd is much thinner than in a real cell, and nothing of it stands before the bubble.
- Walls of mitochondria, sheets and the Golgi stack are drawn thicker than they are, to be seen in the cut.

## Rebuild

```
~/cellenv/b/bin/python -I packages/infection/src/models/cell-atoms.py <folder of .cif.gz files> <atoms folder>      # 7Z8F 6Y5G 6Y5K 1QU1 6WM2 6DPU
node packages/infection/src/models/cell.mjs <atoms folder> <the folder virus-atoms.py wrote to>      # data/cell.bin, about a minute
```

The downloads (files.rcsb.org) are not in the repository. The set also reads from virus.bin the meshes `ha` and `na`, the arrays `spikes` and `rods` and the pictures `tiles`; from carpet.bin the array `near`.

With its neighbours: the door ends at 210.7 (`VIRUS.HAND`); this set's bubble and virus stand from then on, in the door's colours at first (`uCt.w`, gone by 213.4), its pumps grow in within a second or two, and the crowd is this set's too; the nucleus from outside is this set's only at widths over about 2.5e-6 m a view unit, nearer it is `core`'s; the threads are this set's until 254.0. The way's keys of the chapter follow the bubble and then the threads: when `RAIL`, `GO` or the ride's timing change, they must be fitted again.

## Weak

- Between 250 and 253 s the threads are only a few pixels thick.
- Seen very close (232 to 239 s) the threads are smoother than the proteins round them.
- The Golgi stack and the sheets are clean, bent plates: no holes, no buds.
- The triangles of this set are 100,000 to 125,000 on the ride, a little over what was asked.
- Nothing here has been seen in a headset.
