# `br_fold` and `br_rim`: the brain's folded skin over the hand area, and the cut through one fold

**What they show.** `br_fold`: the left hemisphere's surface about the hand and arm area of the motor cortex, from lw -.92 to -3.9: folds, the thin clear skin (arachnoid) that bridges the grooves, the vessels in and over it; and a wedge lifted out across one fold. `br_rim`: the wedge's upright far side, the cortex cut across **one whole fold and the grooves on both its sides**, so the grey rim runs down one groove, up over the fold and down the next (lw -.95 to -3.98; from -3.93 on `br_block` goes on with the same picture).

**Measured.** The folds: `packages/cdk5live/data/brain_hi.bin` (fsaverage, the average folds of 40 brains; its licence: the giver's notes and `docs/data-and-permissions.md`). SITE: `models/br_site.json`, near MNI (-37, -17, 72), the crown before the central groove. The upper line of the cut and the places of the grooves are this surface's own.

**Drawn by us, after photographs of cortex in open surgery and of cut brains.** The grooves below the surface (`GROOVES` in `models/br_open.py`: 14 to 18 mm deep, a little bent, one forked), since a mean of 40 brains has only gaping dents there; the arachnoid (closing of 9 mm, sunk 2.1 mm: `models/br_skin.py`, HULL and SAG); every vessel: arteries come up from the side fissure and over the upper edge, veins run to the upper edge, both follow the grooves and join (shortest ways over the surface; radii by the share of the tips they feed, exponent 2.6); how deep and dark the grooves are (`deep`, evened over .55 mm so their sides carry no comb of steps); colours; the wet film. No vessel here is a person's. That a piece is out is ours: no operation is shown.

**The cut's picture.** `models/br_rind.py` draws the cortex once **by depth**: 4.1 mm along the skin (it meets itself), 3.3 mm from the skin into the white core, some 60,000 cells as round cones, cut at one plane, lit from their own depth. The cut wears it by a net that knows both ways (`models/br_open.py`, `ribbon`: along the skin, down with the depth), so cells stand upright to the skin wherever it bends, and the layers keep their share of the volume there (Bok's rule). The numbers by layer: notes/br_block.md. The rim is 2.9 mm on the crown and thinner towards a groove's bottom. The core is a second small tile: smooth ivory, a faint grain, a few small vessels. On the cut lie bodies: the skin's edge, vessels in the grooves, and small ones that go in from the skin.

**The opening** goes down from the skin, as if slice after slice were taken off (lw -1.30 to -1.76: `uCut.w`, how far over its last place the floor still stands, millimetres). Nothing of it is scaled, so its rim is at every moment the skin's own relief: first a shaving off the crown of one fold, then wider, and where it meets a groove the groove runs on into the cut. What the floor meets on its way is told by **a field of depths** (`models/br_deep.py`, `field`: 188 x 42 x 134 places, how far each lies from the brain's skin, over it or beside it in a groove; near the cut the cut's own section carried along the grooves, from 2 to 6.5 mm on the folds as they are). From it the shader (`br_fold.js`, `notch`) draws the grey rim in its layers, the pale thin skin on both banks of a groove, the narrow gap in dark red-brown, the white.

**The white core's grain.** Its cables come out of the deep and fan out into every fold. Their way is the slope of a potential (1 at the grey rim, 0 in the deep: `ways` in `br_deep.py`), noise drawn out along it gives the streaks, one picture for the upright cut (`fib`), one for the floor (`floor`), with a few vessels cut across. The way is reckoned, not measured in a person; the streaks are a hint, not a count.

**The grooves in the cut** are narrow slits that end narrow (two banks pressed together, .3 mm apart), never a round hole; the vessels in them lie flat on one bank.

**The hinge.** Floor and cut are one round (radius 6 mm). They meet 23.4 mm below the skin, deeper than any groove's grey rim goes, so only the white core crosses the line.

**Where a wedge ends and the skin begins** the depth of the picture decides, not a cut-out: no `discard` over whole folds, only at the edge.

**Nets.** `br_rim.bin` holds the wall twice, fine and at 8,000 triangles (lw above -1.7), and what lies on it with the coarse things first (above -1.8 only those are drawn). From -2.95 on only what stands within 7.6 mm. `br_fold` draws its nets only as far as the skin is on show. A headset takes `br_fold_s.bin`.

**The whole brain and these folds.** Both are the same measured surface, coloured by the same rule, and start from the same spot (`src/fit.mjs`, `onFolds`), so one ring at 66 mm can part them; it runs out from lw -1.06 to -1.18. The whole brain is only cut out once these folds are really on show (`VIEW.foldsAt`), and the wedge opens only once the cut at its back stands (`SETS.br_rim.at`).

**The head goes away whole.** From lw -1.10 to -1.36 the opened head with its skull is drawn down along the skull's own upright, solid, and has left the picture before the brain is cut open (`sink` in `sets/organs_brain.js`; it moves the figure of the set `shell`, which puts it back in its place each time before). The set's own fade (lw -1.35 to -1.6) then has nothing left in the picture.

**A groove's steep bank** is told by its broad tone (`st_` in `br_fold.js`): a chart of heights draws a picture out into stripes there.

**The measure** on the cut (`rule` in `br_rim.js`, lw -2.8 to -3.6) is half a millimetre long. It stands there because the scale panel tells the width of a window much smaller than all one sees.

**The hall behind.** The hall and the open skull end at lw -1.35 to -1.6 (their own files). From there a soft picture of the hall (`models/br_hall.webp`, taken from the running story by `models/br_hall.mjs` and `br_hall.py`) stands all round and darkens until lw -3.2. After the hall has changed it must be taken again.

**To make them again.** `br_skin.py grow`, `br_skin.py paint` -> `br_fold.bin`, `br_fold_s.bin`; `br_rind.py` -> `rind.npz`; `br_open.py` -> `open.npz`; `br_deep.py` -> `deep.npz`; `br_open.py pack` -> `br_rim.bin`; then `br_felt.py pack` (it puts the tangle back in: notes/br_block.md). All need `BR_WORK`.
