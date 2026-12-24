# The network of 71 layers (`src/sets/stack.js`, `src/models/stack.mjs`, `data/stack.bin`)

The chapters "Seventy-one questions", "A walk that keeps coming home" and "Take the layers away", and explore mode's main map: 1,182 genes, each a light on a leaf of dark glass, 71 leaves, a thread for each gene through all of them. Each leaf is a place one can stand in: hills, lights, a bright edge, the lines rising over it in arcs.

## What is measured, what is drawn

| Thing | From where |
| --- | --- |
| The genes, their places on the leaf, their groups and group colours | the authors' (`NMD_DATA`, read through `src/sets/data.js`); a light has the colour its point had in the arm: one of the groups its gene is known to cause |
| How large a light is | how many partners the gene has in that layer (root of the logarithm of the count) |
| The lines of the first two leaves | the authors', all of them while a leaf stands alone: muscle 4,436, heart 5,240; 3,797 in both, 639 in muscle only, 1,443 in the heart only (counted by `src/models/stack.mjs`). Once more leaves come fewer of the shared ones are drawn, the crowded and short ones first |
| "Some of the lines have changed" | first all lines are grey and the genes dim; then, on the heart's layer, the 639 that only muscle has flare white and go, and the 1,443 that only the heart has grow in pink; muscle's own 639 stand in cyan on its layer. The labels' numbers are counted (`MUSCLE_DATA.two`), and `src/test-data.mjs` compares them with the lines drawn |
| The way a line takes | **ours**: lines that run much the same way are drawn together into streams (density-based bundling after Hurter, Ersoy and Telea, 2012, written anew, no code taken); the ends stay where the authors have them. How high it rises says only how long it is and whether both layers have it (the ones only one layer has stand higher) |
| The hills | **ours**: higher where genes with many partners stand close |
| The lines of the next four leaves and the last | the authors', at most 620 a leaf, evenly picked |
| The faint veins on every leaf | the authors' links, painted: three pictures for all (proteins that bind: those both first leaves have; switched on together: the heart's atrium; the same symptoms). A leaf without links in this copy has none |
| The order of the leaves | **ours**: muscle, heart, brain, kidney, one of switched on together, the symptoms; then tissue by tissue, the five about no tissue spread between; the small intestine last. The gaps are slightly uneven |
| A leaf's tint | **ours**: cool where proteins bind, warm where genes are switched on together, red for symptoms; the shades within a kind mean nothing |
| How bright a thread is at rest | nothing |
| The muscle | **drawn**: 560 of the 1,182 threads (the outermost) swollen to fibres, pushed off by their neighbours until all have the same room, in 34 bundles, with sinew at both ends. It shortens once and a light runs along its stripes (`flex`, `rings`). The story says it is only our way of drawing |
| The golden thread | TTN, at its place; lifted out of the bundle so that one sees it |
| The walk one follows (`stack_walk`) | the walk of `MUSCLE_DATA.steps` (same genes, same start, same chances), run on two layers only, muscle and heart, by `src/models/stack.mjs`, with a seed looked for so that its first steps are a line, across, two lines, home, then a line and home by turns, no gene twice. Every line it takes is a link of that layer; the lines it might take are at most a couple of dozen of the gene's own |
| The many | 300 streaks, half on that walk, half on the authors' own through all layers |
| What is worn | the authors' visits for the group. For a walk run in explore mode the thirtieth most visited gene and all above it are drawn as full |
| The way home | orange, over in about a quarter of a step's time: **drawn** so, to be told from a step. The forty known genes stand as warm lights on both layers |
| The module's body (`body`) | **drawn**: 240 fibres, one a gene, in the strands and places of the next scene's rope, wider apart. It is in the module's own cyan, not gold: gold is titin's alone |
| The module's edge | a height line round the places where its genes stand close; some others stand inside it, a few of its own outside |
| Which leaf goes when | **drawn**: one fixed lot: 7, then 36, then 62 of the 71; at the end all but two. That the module holds and comes apart near the end is the authors' result, here acted, not computed |
| The other rows | **drawn**: 23 rows deep, in columns with aisles between them, each with other leaves missing by lot; four near ones of real leaves and threads, the rest one strip each, painted as a round row with the module's body in it, whole unless more than about 86 in 100 of its leaves are gone (that rule is **drawn** too). The light that goes out over them twice (`wave`) stands for the hours of computing; how fast it runs says nothing |

No patient, variant or donor data. Nothing was downloaded; no outside pictures or models are in the files. Looked at only: electron micrographs of striated muscle, Gabriel Dawe's Plexus, Chiharu Shiota, Dustin Yellin.

## How it is made

`node packages/muscle/src/models/stack.mjs` (some seconds, the same bytes each time) writes `data/stack.bin`: `ends`, `of`, `bends`, `way`, `where`, `thick` (the lines: how many corners, their places, how far along each stands in 255ths, how crowded it is there), `ground` and `veins` (two pictures all leaves share; the ground's alpha is the height), `pack`, `bund`, `core` (the fibres), `wgene`, `wslot`, `wkind` (the walk).

`update` works out where each leaf stands and hands it over as one float picture, 71 points wide and 5 high (`tLeaf`, sent only when it has changed); the rest is in the vertex shaders. It allocates nothing. What is lit is one point a gene (`tGene`) and one small picture (`tLit`), written by `show` alone.

Parts: `SH` the six leaves with hills, `SR` the other 65, `BD` the lights, `LA` the arcs of the first two (`L1` the first leaf's alone, until the second lands), `LR` of the next four, `LE` of the last leaf, `TH` the threads, `TM` the module's, `FB` the fibres, `GN` the lines that go, `WT` the walker's tail, `WF` the lines it may take, `lamp` its glow and the ring at home, `WM` the many, `FM` the module's body, `FD`, `FS` the other rows.

Params (all 0 at rest; explore mode leaves the ones marked * at 0): `lay` lights to leaf, `one` the first lines, `two` the heart (to 0.5 it comes down, the lines go grey from 0.30; then some go, others come, done at about 0.78), `more` 0 to 4 the next floors, `all` all 71, `turn` the tower lies down, `air` room between the leaves (over 1 a longer tower), `line` the threads drawn through, `flesh` the muscle, `flex`* it shortens, `rings`* a light runs once along its stripes, `gold` titin, `lift` drawn out of the bundle, `open`* the first two floors apart, side by side in height, `face` the leaves dim, `seeds`, `walk`, `many`*, `worn`, `mod`, `doubt`* the one lucky leaf lights, `few`*, `half`*, `most`*, `last`* or `out` (explore's, 0 to 1) the leaves go, `field`* the other rows, `wave`* the walker's light over them, once a unit, `body`* the module's threads gather to a body and the leaves round it are only hoops, `fray`* it comes apart, `rope`* the join, `mood` the backdrop and light (0 green, 1 warm brown, 2 plum, 3 slate, 4 the rope's).

- The lens (page only) reads depth: arcs and threads write theirs in a second draw with a count of its own, only as many as matter. Without it they blur with the wall behind them.
- An arc's corners stand close where it bends and far apart where it runs straight (the model: no piece further from the curve than `LOW`, `TALL`, `TOP` of the leaf's radius, the finer the higher the arc rises), and a corner's height comes from the same byte as its place, or the long ones tremble. The straight ways of the other floors are cut in one to four parts of five pieces, by their length.
- The threads of the module (`TM`) thin out and dim as the body (`FM`) thickens, and are not drawn while it stands; into the rope the body thins and the threads take over, in three times as many pieces. Each fibre of the body is two pieces that meet where it will break, so no triangle spans the gap when it frays.
- A line's piece is off with light 0 at both ends or at neither (`BOTH`): one end alone draws a stray line.
- `cost.mjs` reads the smallest mip of a picture whose sides are no powers of two: that weights the middle, so many fine lines through the middle count several times. Read as a true mean the same seconds come to 4 to 5.6 ms.

## Weak

- Only the first six leaves and the last have lines of their own in space; the others are painted.
- The painted rows are strips turned to the eye: from right above they would look cut.
- Not tried on a headset.
