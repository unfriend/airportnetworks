# sarco: from a whole muscle fibre down to its sliding threads

The set `sets/sarco.js`, its data `data/sarco.bin` (814 kB), written by `models/sarco.mjs`; the cut end comes from `models/sarco-face.py`.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| the cut end: the outline of 223 myofibrils, 88 mitochondria and one nucleus, and the picture on it (tinted by us) | OpenOrganelle, `jrc_mus-skel-muscle-1` (mouse skeletal muscle, FIB-SEM at 8 nm), HHMI Janelia; slices 635 to 637 at 16 nm, a corner of 18 x 18 micrometres | CC BY 4.0 |

Credit line: *Cut end of the fibre: OpenOrganelle, jrc_mus-skel-muscle-1, HHMI Janelia, CC BY 4.0, tinted and cut out.*

Measured on that picture: how the myofibrils are shaped and how large they are (0.76 square micrometres on average), how tightly they lie, where the mitochondria and the nucleus are.
Every rope that stands out of the cut starts from its own outline there; the engine's threads fill the outline of one of them, not a circle.

Taken from textbooks and papers, as numbers in `N` at the top of the generator and in the set:

| | here |
| --- | --- |
| the engine (one sarcomere) at rest, pulled together | 2.7, 2.05 micrometres (human muscle is at its best near 2.7); in the bundle 2.6 |
| thick thread, its bare middle | 1.6, 0.16 micrometres |
| thin thread | 1.03 micrometres from the middle of its Z disc; two twisted strands |
| lattice | a thin thread in the middle of every three thick ones |
| T tubules | two a sarcomere, 0.80 micrometres from the M line: at the border of the dark and light bands (human; not at the Z line, as in the frog) |

What follows from them and is worked out, not drawn: the light bands close and the pale middle narrows as the discs come together, and no thread changes its length; the lattice widens so that the
volume stays; titin's spring keeps its own length (0.80 micrometres), so its turns grow wider as its ends come closer.

## What is drawn, or simplified

- **Threads three times too thick and nine times too few** (`FT`): 66 thick and 128 thin to a side, on the same lattice, with their true lengths. At their true number they are a woven mat, and nobody sees one slide.
  Beads and turns are as much larger. The strand itself is drawn 1.2 times as thick as the one it was measured on (`FAT`); real ones go up to twice that.
- **The parted ropes**: their outlines are the micrograph's (rounder further out), their course, their length and which of them fray are ours, as are the mitochondria that lie along them.
- **The fibre's length** behind the cut is ours: the outer strands go on as one sheet with the outlines of the cut; no mitochondrion or nucleus there is measured. Its skin is the gap chapter's own (`SETS.gap.skin`),
  so that the hand-over is not seen. That it rolls back like a sleeve is a way of showing.
- **The lace** (sarcoplasmic reticulum) is made, not measured: a cell pattern, a relief on the strand. That it opens like a curtain is a way of showing; along both edges of the opening it stands out as a net of round
  tubes (`net`), joined to the wide sacs beside each T tubule. Its mesh is ours, and coarser than the real one.
- **The Z disc** is a woven plate, much simplified. The far strands behind the engine are painted and soft, their stripes in line with ours but for a hair, and are left out where the room is seen (AR).
- **Titin**: one golden, on the left half of the thick thread nearest to you; the others thin, brown and quiet, one to a thick thread's end (really about six). Five even turns stand for a chain that is really crumpled.
- **Heads** are smooth eggs, two to a neck, three necks to a crown, the crowns 4.5 times as far apart as in life; each reaches on its own clock while `sarco_ca` is up.
- **The balls** at the ends of threads mark where a thread stops; nothing in a muscle looks like them. Nor are the two hoops (where the discs stood at rest) or the rules
  beside the three lit threads: each as long as its thread (1.6 and 1.03 micrometres), a stroke every .2, going along with it and staying as long as it is. The lines from the names to their threads are in the threads' colours.
- **The signal** is a light. **Calcium** beads are far too large and very few. Troponin, nebulin, myosin-binding protein C and everything dissolved are left out.
- **Colour** is ours: thin threads grey blue, thick ones orange red, gold titin's alone.

## The params (all 0 to 1 unless said, all harmless at 0)

`sarco_in`: 0 the closed fibre (the join `fibre`), 1 its strands parted, 1.5 one of them near, 2 that one opened between its two discs. `sarco_ca` calcium, `sarco_pull` the slide, `sarco_gold` the light on titin.
`sarco_near`: up to one thin thread (the join `thread`): the others move apart, then our thick one goes down as `head_a` comes up. `sarco_sweep`: a light runs along the stripes. `sarco_beat` (0 to 3): three repeats light up, one after the other.
`sarco_disc`, `sarco_thick`, `sarco_thin`: that part has the light, the others step back (all 0 or all 1: even). `sarco_sig`: the signal runs in. `sarco_hero`: one thick thread and its two thin ones come out, the rest grows quiet. `sarco_rest`: its first half the rules beside the three threads, its second the hoops where the two discs stood.
Views `fibre`, `fibril`, `bundle`, `strand`, `rope`, `lattice`, `stripe`, `stripe2`, `threads`, `titin`, `titin2`, `thread`. Anchors `fibre`, `fibril`, `lattice`, `titin`, `thick`, `thin`, `disc`.

## To make it again

1. `MUSCLE_SRC=<folder> node packages/muscle/src/models/sarco.mjs --fetch` (the three slices, a few megabytes, into `<folder>/sarco/`)
2. `node tools/forms/python.mjs packages/muscle/src/models/sarco-face.py <folder>/sarco` (`tools/forms/README.md`, "Setup")
3. `MUSCLE_SRC=<folder> node packages/muscle/src/models/sarco.mjs [--cache <folder>]` (under a minute; `--fresh pictures,bundle` makes those stages again)

Then `node tools/engine/shot.mjs muscle sarco --cam threads --p sarco_in:2,sarco_hero:1,sarco_ca:1,sarco_rest:1 --sweep sarco_pull:0:1:5`.

## How it is drawn

Threads, heads and the quiet springs are flat pieces that face you, round only in the pixel; their edge is the picture's own smoothing (alpha to coverage). Ropes are tubes bent in the vertex shader (`way`). What fills the
view reads two or three small pictures a pixel and works out no noise: `bare` (one repeat's stripes), `lean` (its relief), `net` (the lace), `rope` (77 nm of thin thread), `face`. The three threads that come forward are first in every list, so the others can be left out of the drawing (`OURS`).

## What is weak

- The parted ropes are 6 or 9 sided: close by (nearer than 0.4 m) one sees corners at their cut ends.
- From behind or from the end the opened engine is a dark strand with its rings: the window looks towards the seat only.
- The micrograph is a mouse's; the lengths are human.
- Untested in a headset.
