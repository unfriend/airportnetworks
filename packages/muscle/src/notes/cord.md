# The signal: a slice of the neck's cord, one nerve cell, its fibre, its motor unit in the biceps cut across

The set `cord` (`src/sets/cord.js`), its data `data/cord.bin`, made by `src/models/cord.py` (the muscle: `cord_belly.py`) and packed by `src/models/cord.mjs`. Parameters:
`cord_slice` (the slice lifts off the cord it was cut from), `cord_tip` (the end of a little finger beside it, on the same scale), `cord_in` (0 the slice at the size of the neck, 1 sunk in to one cell), `cord_fire` (the cell fires), `cord_run` (the light leaps along the fibre
and we go with it), `cord_unit` (the light goes into every twig and its fibres light, one after another), `cord_wide` (0 the bundles near by, 1 the whole
biceps cut across in the outline of the arm), `cord_beat` (0 to 3: the cell fires again, three times, and all of its fibres flare together), `cord_end`
(down on one of them: closer until .5, there in one frame, on a flash, the nerve's ending from the side); `cord_all` is the set's own (explore mode: all
of it at once). Views: `finger` the slice with the finger beside it, `muscle` near by, `section` the whole cut, `end` the ending. The label *Its fibres* sits on our own fibre near by, on a lit one far out in the whole cut.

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
| **Used**: the outline of the upper arm cut across: skin, both heads of the biceps, brachialis, the three heads of the triceps, humerus, brachial artery, cephalic vein | BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0, at a height of 1148 mm (the skin and the vein from 1112 mm, set over it) |
| **Used**: the end of the little finger: the hand of the set `arm`, 13.5 mm wide at its last joint, with its own piece of that hand's two pictures of its skin (the arm's hand is drawn without skin since) | MakeHuman, CC0 (`notes/arm.md`) |
| Read: how many fibres a man's biceps has, about 253,000 | Klein and others 2003 |
| Read: how a unit's fibres lie: scattered, very rarely more than three side by side, all of one kind, in a patch thin at its edge | MRI of single human units in the leg, PMC7208543 (CC BY; patches about 10 mm across); older counts in the cat (8 to 76 per cent of the muscle's cut) and the rat; for the biceps ter Haar Romeny and others 1984 (units of its long head less confined than in broad muscles) |
| Looked at: muscle cut across | PMC13589113; PMC11503405; PMC7208543, the figures of single units |

None of the pictures is copied, traced or shipped.

## Measured

The slice's outline and the outline of its grey matter: a cut through the atlas's model at C5 to C6, 13.6 mm wide. Changed: turned straight by 6 degrees,
smoothed, half of its lopsidedness taken out, and pressed from 9.3 to 8.3 mm front to back, since the atlas has the neck's cord rounder than it is.
The arm's cut: the outlines of the parts named above, smoothed; the cut of the biceps is 55 by 31 mm, 1,370 square millimetres. Changed: the arm drawn
leaner than the atlas has it (its fat is thinned towards the muscles), and the skin taken lower down, since at that height the atlas's runs into the trunk.
The slice is 1.15 mm thick; it and the finger beside it are on one scale, and stand about equally far from the eye. That the white matter stands over the grey by a quarter of a millimetre is drawn, as in a fresh cut.
The nerve's end over its fibre has the places and sizes of the scene `gap` (`src/models/gap.mjs`), so that the two meet.

## Drawn, after the references

Everything else: the groove and its vessels, the skins (the outer one drawn back), the rootlets and ganglia, the grain of the white matter and the rings of
its fibres, the felt between the cells, the cell and its neighbours (grown by a rule: thick branches that fork and taper), the 1,400 knobs (small, strung on fine branches that creep over the skin, or in crowds, much of
the skin left bare), the wrapped fibres, the nerve's sheath, and in the muscle everything inside its outline: the
bundles, the mosaic of fibres, the tissue, vessels and fat between them, the nerve's twigs, and which fibres are ours. The other muscles' bundles, the bone's
marrow and the fat are painted by a rule. The cut is a picture of our own (`belly.webp`; its fourth channel says which fibres are ours); within about
three units of the place we look at, every fibre is a real, domed, many-sided end.

## What is larger, shorter, fewer or slower than it is

- The nerve cells are about 3.4 times too large against the slice. There are seven in the horn; a real slice this thick has some hundreds.
- The wrapped stretches are seven to eight times too short for their thickness (really about a millimetre long); the bare gaps several times too wide.
- The nerve has 28 fibres; the real one has thousands. The way from the neck to the arm is some 30 cm, here 15 gaps.
- The cut shows 9,345 fibres in 113 bundles where a real one has about 253,000: they are about six times too wide (0.4 mm).
- 92 of them are ours; a real unit of the biceps has 209 to 750 (the panel). They lie in one patch of one head, the long one, as the sentence says ("scattered through one part of your
  biceps"): 80 per cent within 4.6 mm of its middle, so about a centimetre across, as single units measured by MRI in the leg are. In the patch about one fibre in five is ours, thinning out to
  its edge. That is too many: with fibres of their real size it would be about one in 45. Ours are all of one kind; three in four have none of ours among their six neighbours.
- The twigs run over the cut so that they can be seen; in life they run between the fibres, along the muscle, and end near its middle. What was above the cut is
  taken away, and so is one bundle beside our fibre, down to a second cut, so that our fibre and its ending lie bare. As we draw back that hollow fills.
- The biceps stands out of the arm's cut by some millimetres, so that its edge reads.
- The muscle's stripes are several times too wide; the nerve's end is too large against its fibre (as in `gap`). A fibre does not glow: the light says that it is working.
- The light is slowed down very much (60 metres a second would pass in a few thousandths of a second), and only one gap is bright at a time;
  really some tens of gaps are active together.
- The knobs' light running in from the branches stands for the other cells' messages, which make the cell fire.

## The set's own ways

- The slice is part of its cord until `cord_slice` lets the stump below it (with a cut face of its own) go down: wall, roots and skins move, the slice rises a little. The cells
  come up out of the painted grey as `cord_in` runs (`RISE`), so that none stands there in one frame; our fibre ends at the slice's rim until we go along it.
- The finger's two pictures of its skin are its own (`tipTone`, `tipRelief`): cut out of the hand's, as `arm.py` made them up to commit aa4c3463 (`raw/hand-tone.webp`, `raw/hand-relief.webp` beside `CORD_HAND`).
- One fibre is followed: `ride()` in cord.py works out for 161 steps of the way what is looked at, how it is turned and how large; the set only reads it. The
  timeline eases a ramp; the set takes the easing out of `cord_run`, so that the light keeps its pace.
- What lies outside a pool of light round the place looked at fades into the backdrop. The parts of the nerve beyond it are not drawn at all.
- Muscle and nerve are packed with the nearest first: what they hide is then not worked out (3.3 layers became 0.9).
- Our fibre wears the skin of `gap` (`SETS.gap.skin`), so that at 76.45 s, where `S.gap_a` passes .5 and theirs stands in its place in one frame under the light, the fibre stays
  what it was.
- What is hidden is not drawn: the slice's side while we are at the cell, the nerve's far stretches, the hollow's walls in the view of everything.

## Making it again

Python 3 with numpy, scipy, numba, trimesh, embreex, fast_simplification, scikit-image and Pillow; `CORD_SRC` the folder with the cord's atlas model, `CORD_ARM`
the file `isa_BP3D_4.0_obj_99.zip` of BodyParts3D 4.0, `CORD_HAND` the file `parts.pkl` that `arm.py` leaves in its own folder of steps (the finger is cut from its skin), `CORD_OUT` an empty folder for the steps:

    python cord.py                 (all steps, about 20 minutes; or by name: face tiles striped plan body cutmesh wall tip nerve mosaic paint near walls branches arm bulk link finish)
    CORD_OUT=... node packages/muscle/src/models/cord.mjs

## Weak

- The white matter looks a little like plaster in the first view, and the rootlets a little stiff.
- The far twigs are three-sided threads with some straight stretches; near by in the wide view they look a little like wire.
- The hollow is a means to show our fibre bare; no dissection looks like it. Its walls are smoother than torn meat is.
- The light's glow is laid over everything, so from behind the muscle it shows through.
- Not seen in a headset yet: comfort of the ride (we stand still, the world goes by), how large it stands, the frame rate.
