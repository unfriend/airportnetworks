# `cell`: one liver cell (sets/cell.js)

Chapter 6, the start of chapter 9, and the stage behind chapter 12's way back (the trip draws it at 0.35). The model
cell and protein network of ppicell's `cell.js`, pasted unchanged (`ZUSE_PPICELL`). That cell is built once as a source
only and never drawn. From it come `CELL` (the places), the places' colours, and the network it draws for show
(`api().net(0)`: every located protein once per place and the copies its links need, plus the ~2,000 most important
links, strict reading, sides carried). The skins are drawn again here, coarser, in the same places and colours: ppicell's
own skins are 108,000 triangles and size their points from `GL.camera` at the world's origin.

## Params

| param | default | meaning |
| --- | --- | --- |
| `cell_a`, `cell_in`, `cell_out` | 1, 1, 0 | the zoom's |
| `cell_net` | 1 | the network's dots and links (revealed in a random order). The story should start it at 0 and ramp it to 1 at "Here each dot is one kind of protein" (chapter 6, about 10.5 s), then leave it at 1. |
| `cell_thread` | 1 | ATP5F1A lit with its partners. Ramp it in at "Our thread goes to the cell's power stations" if wanted. |
| `cell_web` | 0 | the mitochondria joined into a branching web (tubes along the shortest tree through their ends, plus a few loose branches; drawn). It could be ramped during chapter 7's hand-over ("They join and split, like a branching web"). |
| `cell_shell` | 1 | the organelles (explore's switch) |

Driven by the zoom (`S.zoom - L` = x, and `ZOOM.now.by`), the same whichever way you come:

- **From outside** (x > 0, from the tissue): the membrane first; the places by x = 0.3 to 0.75; the network by 0.12 to 0.45.
- **Going in** (x < 0, towards the mito or nucleus): the membrane goes first (x = -0.06 to -0.3) and the dots thin out,
  up to 85 % of them by -0.45. With the nucleus stop drawn, the nucleus's skin and its dots fade (-0.05 to -0.3). With
  the mito stop drawn, the thread's mitochondrion and its partner dots fade (-0.2 to -0.6).
- **The trip on show**: the network drops to 0.35. Partners are hidden, but ATP5F1A stays lit.

## Anchors (cell units: radius 1 = 12.5 µm)

| anchor | where |
| --- | --- |
| `protein` (node) | ATP5F1A's copy, in the matrix of the thread's mitochondrion: [0.516, -0.209, 0.450] |
| `mito` | that mitochondrion's centre (ppicell's `CELL.mitos[6]`, the nearest to the stub's place): [0.508, -0.219, 0.431]. Semi-axes are 0.139 and 0.036; the mito stop's radius here is 0.040. |
| `tom` | the import site, on its outer skin facing the ribosome: [0.481, -0.205, 0.411] |
| `nucleus` | `CELL.nuc.c`: [-0.12, 0, -0.05], r 0.34 (the nucleus stop's radius here is 0.339) |
| `pore` | on the nucleus facing that mitochondrion: [0.140, -0.091, 0.149] |
| `ribosome` | free in the cytosol, past the ER, on the way to the mitochondrion: [0.324, -0.125, 0.290] |
| `nucTop`, `mitoTop`, `edge` | label places |

These differ from the stub's numbers. The trip set draws in the cell's frame, so it should read `GL.sets.cell.anchors`
(or take these numbers).

## Counts for the panel (`GL.sets.cell.counts`, from the data at load)

- proteins drawn: 9,905 of 13,460
- dots: 19,151
- links drawn: 1,994 of 141,296
- mitochondria drawn: 7
- `thread`: ATP5F1A has 100 contact partners in the data:
  - 17 share its space, the mitochondria. These are drawn bright, solid and warm, in its mitochondrion.
  - 54 would need a gate and 14 are impossible on the strict reading. 68 of these are drawn faint, to their nearest
    dot. Their places are listed elsewhere: a contact there needs a gate (import) or a place the Atlas misses.
  - 15 have no place and are not drawn.

## Honest notes (for the panel)

- The data is the interactome of Menche et al. (2015), with protein places from the Human Protein Atlas. Credit both as
  ppicell does.
- The links are measured contacts: solid and warm. The dots are placed by compartment, not at measured positions. The
  model cell (membrane, ER, Golgi, small organelles, microtubules) is drawn, not data.
- Seven mitochondria are drawn apart for clarity; a liver cell has `FACTS.n_mito` of them. `cell_web` shows them as a
  joined web, which is also drawn.
- ATP5F1A is in every mitochondrion. Its lit copy is drawn in the one the story follows; ppicell's own dot for it sits in
  another.

## Budget (harness, headless)

13 draws:

- membrane
- nucleus with nucleolus
- ER
- Golgi
- six mitochondria
- the thread's mitochondrion
- small organelles
- microtubules
- web
- dots
- links
- thread dots
- thread links

At full view: 24,524 triangles (26,684 with the web), 19,169 points, 2,311 line segments.

Load: three `prep` steps of about 90 to 120 ms each (ppicell's data, its cell, its network), then the set's own step
(under about 80 ms headless).
