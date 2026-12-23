# sarco: from a whole muscle fibre down to its sliding threads

The set `sets/sarco.js`, its data `data/sarco.bin` (890 kB), written by `models/sarco.mjs`; the cut end comes from `models/sarco-face.py`.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| the cut end: the outline of 223 myofibrils, 88 mitochondria and one nucleus, and the picture on it (tinted by us) | OpenOrganelle, `jrc_mus-skel-muscle-1` (mouse skeletal muscle, FIB-SEM at 8 nm), HHMI Janelia; slices 635 to 637 at 16 nm, a corner of 18 x 18 micrometres | CC BY 4.0 |

Credit line: *Cut end of the fibre: OpenOrganelle, jrc_mus-skel-muscle-1, HHMI Janelia, CC BY 4.0, tinted and cut out.*

Measured on that picture: how the myofibrils are shaped and how large they are (0.76 square micrometres on average), how tightly they lie, where the mitochondria and the nucleus are.
The strand that comes out is one of them (0.79 square micrometres, 3.27 round); its threads fill that outline, not a circle.

Taken from textbooks and papers, as numbers in `N` at the top of the generator:

| | here |
| --- | --- |
| sarcomere at rest, pulled together | 2.6, 2.1 micrometres |
| thick thread, its bare middle | 1.6, 0.16 micrometres; a crown of heads every 14.3 nm, each turned 40 degrees, mirrored in the two halves |
| thin thread | 1.03 micrometres from the middle of its Z disc; two twisted strands, crossing every 38.5 nm, a bead every 5.5 nm |
| lattice | 44 nm from thick to thick, a thin one in the middle of every three; 444 thick, 886 thin to a side (1.995 to one) |
| T tubules | two a sarcomere, 0.80 micrometres from the M line: at the border of the dark and light bands (human; not at the Z line, as in the frog) |

What follows from them and is worked out, not drawn: the light bands close and the pale middle narrows as the Z discs come together, and no thread changes its length; the lattice widens so that the
volume stays; titin's spring keeps its own length, so its turns grow wider as its ends come closer.

## What is drawn, or simplified

- **The fibre's length** behind the cut is ours: the outer strands go on as one sheet with the outlines of the cut, their stripes nearly in step and wandering; no mitochondrion or nucleus there is measured.
  The left and top of the outline are rounded by us where the real fibre goes on past the picture. Its skin is the gap chapter's own (`SETS.gap.skin`), so that the hand-over is not seen.
- **The lace** (sarcoplasmic reticulum) is made, not measured: borders of a cell pattern that is long over the dark band, close over the M line. That it opens and rolls back like a stocking is a way of showing.
- **The Z disc**: from either side the thin threads end in squares, those of one side in the middles of the other's, tied by four layers of slanting links (alpha-actinin). Which thread goes to which corner is
  the pairing with the shortest ways. The real one has more layers in slow muscle, fewer in fast.
- **Titin**: about three of six springs on the threads one sees; the spring's even waves are a drawing of a chain that is really crumpled. Gold is titin's alone.
- **Heads** are smooth eggs, two to a neck, three necks to a crown; each reaches on its own clock while `sarco_ca` is up. They are fewer than real only where the thread behind hides them.
- **Calcium** beads are some fifty times too large and very few. Troponin, nebulin, myosin-binding protein C and everything dissolved are left out.
- **The cut end of the strand** moves in when the muscle pulls, and thin threads stand out of it: right for a loose end, but a real strand is not cut there.
- **Colour** is ours: thin threads grey blue, thick ones dark red, as in the next scene.

## The params

`sarco_in`: 0 the closed fibre (the join `fibre`), 1 its inside with one strand out, 2 that strand opened into threads. `sarco_ca`, `sarco_pull`, `sarco_gold`: 0 to 1. `sarco_near`: 0 to 1, up to one thin thread (the
join `thread`); left at 0, the set goes there by itself as `head_a` comes up. Views `fibre`, `fibril`, `lattice`, `stripe`, `threads`, `titin`, `thread`.

## To make it again

1. `MUSCLE_SRC=<folder> node packages/muscle/src/models/sarco.mjs --fetch` (the three slices, a few megabytes, into `<folder>/sarco/`)
2. `python3 -I packages/muscle/src/models/sarco-face.py <folder>/sarco` (numpy, scipy, scikit-image, pillow)
3. `MUSCLE_SRC=<folder> node packages/muscle/src/models/sarco.mjs [--cache <folder>]` (under a minute; `--fresh lace,tubes` makes those stages again)

The same bytes come out. Then `node packages/muscle/src/look.mjs sarco --cam stripe --sweep sarco_pull:0:1:5`.

## How it is drawn

Threads, heads, springs and the lace are flat pieces that face you, round only in the pixel; their edge is the picture's own smoothing (alpha to coverage). What fills the view reads two or three small pictures a
pixel and works out no noise: `band` and `slope` (a strand's surface with the lace on it), `rope` (77 nm of thin thread), `face`. Nearest first: lace, heads, titin, thin, thick, the dark core last.

## What is weak

- From inside the bundle of threads you see that the deep ones are left out: there is a dark core instead.
- The neighbours of the opened sarcomere are simpler: the left one fades to a painted strand after its first third.
- At the top edge of the titin view a few places of the lace shimmer a little as the camera moves.
- Going over to the next scene (157 s) its molecules and our threads are both there for half a second, and do not lie on each other thread for thread, except the one in the middle.
- The micrograph is a mouse's; the lengths are human.
