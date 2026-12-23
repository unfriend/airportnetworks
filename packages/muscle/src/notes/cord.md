# The signal: a slice of the neck's cord, one nerve cell, its fibre, its motor unit

The set `cord` (`src/sets/cord.js`), its data `data/cord.bin`, made by `src/models/cord.py` and packed by `src/models/cord.mjs`. Parameters:
`cord_in` (0 the slice at the size of the neck, 1 sunk in to one cell), `cord_fire` (the cell fires), `cord_run` (the light leaps along the fibre
and we go with it), `cord_unit` (the light goes into every twig and its fibres light); `cord_all` is the set's own (explore mode: all of it at once).

## What was used and looked at

| What for | Source |
| --- | --- |
| **Used**: the outline of the cord and its grey matter | Human Reference Atlas, spinal cord, male, v1.1 (Browne, Schlehlein; HuBMAP), CC BY 4.0, https://purl.humanatlas.io/ref-organ/spinal-cord-male |
| **Used**: fibres in a unit of the biceps, 209 to 750; about 60 metres a second | the panel's sources: Piasecki 2016; Trojaborg 1976 |
| Looked at: a stained human section at C5 (the wide front horns, the groups of cells) | PMC13554389, fig. 3a, CC BY 4.0. A diseased cord: its horns are thinner than ours, drawn fuller |
| Looked at: motor neurons with their branches | PMC9948128, fig. 4, CC BY; PMC4710938 and PMC6992659 (licence not settled: looked at only) |
| Looked at: bundles of a nerve cut across | PMC7200696, figs. 1 and 3, CC BY 4.0 |
| Looked at: teased fibres, sheaths and bare gaps | PMC11036723 |
| Looked at: nerve ends and the twigs of a nerve in muscle | PMC11728458 and PMC9643545, CC BY; PMC12272245 |
| Looked at: muscle cut across | PMC13589113 |

None of the pictures is copied, traced or shipped.

## Measured

The slice's outline and the outline of its grey matter: a cut through the atlas's model at C5 to C6, 13.6 mm wide. Changed: turned straight by 6 degrees,
smoothed, half of its lopsidedness taken out, and pressed from 9.3 to 8.3 mm front to back, since the atlas has the neck's cord rounder than it is.
The nerve's end over its fibre has the places and sizes of the scene `gap` (`src/models/gap.mjs`), so that the two meet.

## Drawn, after the references

Everything else: the groove and its vessels, the skins (the outer one drawn back), the rootlets and ganglia, the grain of the white matter and the rings of
its fibres, the felt between the cells, the cell and its neighbours (grown by a rule: thick branches that fork and taper), the 1,150 knobs, the wrapped
fibres, the nerve's sheath, the tree of twigs, the muscle fibres and their capillaries.

## What is larger, shorter, fewer or slower than it is

- The nerve cells are about 3.4 times too large against the slice. There are seven in the horn; a real slice this thick has some hundreds.
- The wrapped stretches are seven to eight times too short for their thickness (really about a millimetre long); the bare gaps several times too wide.
- The nerve has 28 fibres; the real one has thousands. The way from the neck to the arm is some 30 cm, here 15 gaps.
- Five of the 27 muscle fibres belong to our neuron, with ten twigs to be seen. Really the unit has hundreds, spread among those of many
  others: neighbours of the same unit are rare, and ours are never neighbours.
- The muscle's stripes are about three times too wide; the nerve's end is too large against its fibre (as in `gap`).
- The light is slowed down very much (60 metres a second would pass in a few thousandths of a second), and only one gap is bright at a time;
  really some tens of gaps are active together.
- The knobs' light running in from the branches stands for the other cells' messages, which make the cell fire.

## The set's own ways

- One fibre is followed: `ride()` in cord.py works out for 161 steps of the way what is looked at, how it is turned and how large; the set only reads it. The
  timeline eases a ramp; the set takes the easing out of `cord_run`, so that the light keeps its pace.
- What lies outside a pool of light round the place looked at fades into the backdrop. The parts of the nerve beyond it are not drawn at all.
- Muscle and nerve are packed with the nearest first: what they hide is then not worked out (3.3 layers became 0.9).
- At the end `S.gap_a` is read: our fibre and nerve's end lie a hair over those of `gap` until theirs have light, then under them; the rest of the bed
  sinks away and the other twigs draw back.

## Making it again

Python 3 with numpy, scipy, numba, trimesh, embreex, fast_simplification, scikit-image and Pillow; `CORD_SRC` the folder with the atlas's model, `CORD_OUT` an empty
folder for the steps:

    python cord.py                 (all steps, about 15 minutes; or by name: face tiles striped plan body cutmesh wall nerve muscle tree link finish)
    CORD_OUT=... node packages/muscle/src/models/cord.mjs

## Weak

- The white matter looks a little like plaster in the first view, and the rootlets a little stiff.
- The twigs stand in the air over the muscle; in a body they run between the fibres.
- The light's glow is laid over everything, so from behind the muscle it shows through.
- Not seen in a headset yet: comfort of the ride (we stand still, the world goes by), how large it stands, the frame rate.
