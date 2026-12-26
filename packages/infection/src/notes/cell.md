# The ride (`cell`): notes

What the set shows: `sets/cell.js`, its head. This page: where the forms come from, what is drawn and not measured, how to rebuild, what is weak.

## Sources

Everything with a PDB number was built from the coordinates of the Protein Data Bank (wwPDB), which are CC0; a credit is a courtesy, not a condition. No picture, map or tomogram of anybody else is in the files; published ones were only looked at.

| Part | From | Done to it |
| --- | --- | --- |
| walker (`walker`) | 7Z8F, dynein, dynactin and the adaptor BICDR1 on a rail | one of its two dyneins; five parts that move (a body, two rings, two feet) |
| rail | 6DPU, a microtubule | its outer face unrolled into a picture that repeats every 8.4 nm; 25 nm thick, 13 strands |
| hook as it springs (`hook`) | 6Y5G (closed, pH 8), 6Y5K (heads apart, spring out, pH 5), 1QU1 (folded back) | the three heads are surfaces; the spring's three strands are tubes along their own backbones (`strand`), as thick as their own atoms make them, that bend from state to state; the half-folded state is ours, and so are the greasy tips (1 to 37), which no crystal of these shows: in the bubble's wall until the hole opens, then in the one skin beside it |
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

- The pace. The feet step 8 to 32 nm, unevenly, each on a place of the rail's own. While the view is close (up to 6 s after `MARK.gulp`) it walks at .017 um a second, slower than life, so that one can follow a step; then the bubble goes faster than its feet: nobody could follow them.
- The walker's two legs stand 10 nm further apart than measured and have a tint each, so that one sees which foot is lifted.
- One walker and one long rail; in truth several motors pull, now this way, now that, and change rails. The seam of a real rail is left out, and so is which way the rails of an airway cell point.
- The bubble grows from 131 to 148 nm while it turns sour. The colour stands for the acid; the small lights stand for protons, far too large.
- The virus is cut open where the picture's plane is; hooks near the place where the skins meet are thinned so that seven can be seen (`HERO`: where each stands, when its heads part, when it folds). They lean a little, and their heads swing further aside than measured, so that the rod is seen as it shoots out. That a few hooks side by side do it together is known; seven, and their order, are ours.
- Skins that meet: every fat in the cut is drawn (1,840 heads, 736 tails), its place worked out from a few numbers (a dimple, a bridge of the two outer leaves, a hole with a round lip), after the known order of steps, not a simulation. Rose is the virus's skin, gold the bubble's; in truth the fats mix once the leaves have met. The hole then widens to 34 nm within a second or two, so that the threads pass; how wide and how fast it really opens is not taken from a measurement.
- The threads come out one after the other, in a file. From afar they are drawn up to 1.7 times larger, and the new parts on the way out up to 3.2 times, or they would not be seen.
- The new parts (`cell_full`): bubbles with threads and bubbles with new hooks, 260 at once, all on their way up the rails. How many there are at a moment is not measured. Threads really travel on one kind of bubble, hooks on another; that much is so.
- The crowd is much thinner than in a real cell, and nothing of it stands before the bubble.
- Walls of mitochondria, sheets and the Golgi stack are drawn thicker than they are, to be seen in the cut.

## Rebuild

```
node tools/forms/python.mjs packages/infection/src/models/cell-atoms.py <folder of .cif.gz files> <atoms folder>      # 7Z8F 6Y5G 6Y5K 1QU1 6WM2 6DPU
node packages/infection/src/models/cell.mjs <atoms folder> <the folder virus-atoms.py wrote to>      # data/cell.bin, about a minute
```

The downloads (files.rcsb.org) are not in the repository. The set also reads from virus.bin the meshes `ha` and `na`, the arrays `spikes` and `rods` and the pictures `tiles`; from carpet.bin the array `near`.

With its neighbours: the door ends at `MARK.gulp` (`VIRUS.HAND`); this set's bubble and virus stand from then on, in the door's colours at first (`uCt.w`, gone 2.7 s later), its pumps grow in within a second or two, and the crowd is this set's too; the nucleus from outside is this set's only at widths over about 2.5e-6 m a view unit, nearer it is `core`'s; the threads are this set's until the gate. The way's keys of the chapter follow the bubble and then the threads: when `RAIL`, `GO` or the ride's timing change, they must be fitted again.

## Weak

- Seen very close, while the skins become one, the threads and the hooks' heads are smoother than the proteins round them. In about a second, as the hole opens, the tips swing from the bubble's wall to the virus's side: in life they get there within the skin, round the hole's rim.
- The walker's tail leaves the picture at the top while the view is closest.
- The Golgi stack and the sheets are clean, bent plates: no holes, no buds.
- The triangles of this set are 105,000 to 141,000 on the ride in a headset; a page draws more (finer hooks, and the threads at 9,000 triangles each while a view unit is under 0.07 um).
- The headset has measured this ride (90 pictures a second), nobody has looked at it there.

## Levels, chosen while it runs

A page may later go into a headset, so both versions are built and one is shown (`FX.u.uAR.value > .5`: a headset).

- Hooks that spring (`hook0` to `hook4`): 4 for the nearest three on a page, 0 the same in a headset, 1 the other four; the rest 2 on a page, 2 or 3 in a headset.
- Threads (`rods[0]` 3,600 triangles on a page, `rods[1]` 1,600 in a headset, `rods[2]` 9,000 on a page from right in front).
- The virus's edge in the cut runs in 48 rows from where the ring closes on the one side to where it closes on the other, whatever the depth of the cut. Its lining comes loose with the acid and is gone before the view is close.
- The hairs' feet melt into the haze under a width of 0.16 um a view unit, on the way out under 0.6 (`uFeet`).
