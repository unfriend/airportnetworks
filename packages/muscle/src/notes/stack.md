# The network of 71 layers (`src/sets/stack.js`, `data/stack.bin`)

The chapters "Seventy-one questions", "A walk that keeps coming home" and "Take the layers away", and explore mode's main map: 1,182 genes on a leaf of glass, 71 leaves in a row, a thread for each gene through all of them, so that the network lies there as a striped muscle fibre.

## What is measured, what is drawn

| Thing | From where |
| --- | --- |
| The genes, their places in the disc, their groups and group colours | the authors' (`NMD_DATA`, read through `src/sets/data.js`); a bead has the colour its point of light had in the arm: one of the groups its gene is known to cause (a gene can be known in several) |
| The links of the 38 layers that have any here | the authors'. Leaf one and two show all of theirs: muscle 4,436, heart 5,240, of these 3,797 in both, 639 in muscle only, 1,443 in the heart only (counted by `src/models/stack.mjs`) |
| The way a link takes across the first two leaves | **ours**. Lines that run much the same way are drawn together into streams, as the veins of a leaf; the two ends stay where the authors have them. Density-based bundling, after Hurter, Ersoy and Telea, "Graph bundling by kernel density estimation" (2012), written anew, no code taken |
| The links in the row | the authors', straight, but only a share of them: at most 6,400 for all layers, evenly picked, half of the room kept for those inside what is picked |
| The order of the row and the places of the layers | **ours**: tissue by tissue (what binds there, then what is switched on together there), the five layers about no tissue spread between. The gaps are slightly uneven |
| The stripes | a bright band where a layer of binding proteins is, dark between. The likeness to a sarcomere's bands is an image, not a finding; the unevenness is the layers' own order. A thread is brighter where its gene has partners in that layer |
| Which threads show | all 1,182 are there; about a third, chosen by lot, have no light of their own until they are lit (known, visited, module, picked). A thread's brightness at rest means nothing |
| The gold thread | TTN |
| The walk | the authors' method, `MUSCLE_DATA.steps`: every step the lamp makes, and its layer, is a step of that walk. The lines it may choose from are at most 26 of the gene's own |
| "Many walkers" | 260 streaks, each on another stretch of the same thousand steps |
| The worn threads | the authors' visits for the group. For a walk run in explore mode the thirtieth most visited gene and all above it are drawn as full, or only the start would show |
| Which layer goes when | **drawn**: one fixed lot. That the module holds and frays near the end is the authors' result, here acted, not computed |
| The field of other fibres | **drawn**: copies with other layers missing by lot; their threads are a few of the module's own places |

No patient, variant or donor data. Nothing was downloaded: no outside pictures or models are in the files. References looked at only: electron micrographs of striated muscle, Gabriel Dawe's Plexus, Chiharu Shiota, Dustin Yellin.

## How it is made

`node packages/muscle/src/models/stack.mjs` (a second or two, the same bytes each time) writes `data/stack.bin`: `ends` (two genes a link), `of` (0 both, 1 muscle only, 2 heart only), `bends` and `way` (the points between, thousandths of the leaf), `thick` (how many lines run where a piece runs: the set thins each line's light by it, so that a stream of a hundred glows and does not burn out). The links that carry the shape come first; the row keeps only the first 14 %.

Everything moves in the vertex shaders, from the params and the time. `update` sets about ten vectors. What is lit is one small picture, a point a gene (`qGene`), written by `show` alone.

- `placeOf`: while the row is drawn all leaves go back in one pack and each stays behind at its place.
- `inside`: how much light reaches a place in the bundle and how much comes out: what makes it a volume and not a cage. At rest its cube is used, so the outer threads carry the stripes.
- `HZ`, the haze: one strip along the axis, shaded as the cylinder it stands for. It dims what is behind it (`covers`).
- `flatly`: light leaves no depth, so the page's lens would blur the threads as the wall behind them. For the lens alone the leaves and the fibre are drawn once more as plain shapes, depth and no colour. They are never drawn in a headset.
- In a `move` hook both ends of a piece must be off or both on: a light of 0 at one end alone puts that corner off the screen and draws a stray line.
- `stack_rope`: the end state is `join.rope`: half width 0.0029, the front lit and the back dark, TTN 0.0042. It goes out by itself, thread by thread, as the next set comes in (`uOther`).

## Weak

- In the row the links are thin and few: that a leaf is a network is seen on the first two leaves and end-on, hardly from the side.
- The first leaf's own 639 links are not told apart from the shared ones.
- Six tints for six kinds of evidence are quiet to the point that nobody will read them without being told.
- From straight behind, or end-on from the far side, there are no beads: only threads and rings.
- The field's fibres are strips turned to the eye: from right above their ends would look cut.
- Not tried on a headset.
