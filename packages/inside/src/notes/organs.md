# The insides of both figures (`organs`, `organs_brain`)

What one sees when a figure or its skull is opened, and in glass. The sets are `src/sets/organs.js` and `src/sets/organs_brain.js`; the models
`src/models/organs.py` with its parts (`organs_base.py` the frame and the sources, `organs_shape.py` the solids, `organs_way.py` the bowel's way,
`organs_heart.py`, `organs_chest.py` ribs, diaphragm and the heart's bag, `organs_tiles.py` the skins), `organs_glass.py` what only glass shows,
`organs_brain.py` the whole brain.

## Where it is from

| What | From | Terms |
| --- | --- | --- |
| lungs, liver, gallbladder, spleen, pancreas, kidneys, bladder, duodenum, large bowel, womb, tubes, ovaries, prostate, windpipe, great vessels, pelvis; the vessel trees of the glass figures; the brain's place and size in each head | Human Reference Atlas, united female and male, v1.10 (HuBMAP) | CC BY 4.0 |
| stomach, gullet; ribs, cartilage, spine, breastbone, collar and shoulder bones | BodyParts3D 4.0, (c) The Database Center for Life Science | CC BY 4.0 |
| the heart, its form and its beat | `packages/muscle/data/heart.bin`, after Rodero and others 2021 | CC BY 4.0 |
| the brain's folds | fsaverage, FreeSurfer's average of 40 brains (Fischl and others 1999), as `packages/cdk5live/data/brain_hi.bin` has it, changed by us | FreeSurfer's own licence: copies and changed versions may be passed on if its part B goes with them (`../../licences/freesurfer.txt`) |
| the cerebellum and the stem | the MNI ICBM152 average (Fonov and others 2009), from the same file, its fine leaves ours | may be passed on with its notice (`../../licences/mni.txt`) |

The two brain averages are not CC BY: their texts have to travel with the app: they lie in `packages/inside/licences/` (a package's `src/` is not part of an installed copy). The owner has not confirmed them yet
(`docs/data-and-permissions.md`, "TO FILL", has the same question open for `cdk5live`).

The placenta of the female atlas body is left out. No photograph is in the files: colours and relief were drawn here after looking at surgical photographs.

## Measured there, and ours

- Place, size and form of the organs named above are the atlas's, in each body's own numbers. They were made one solid each, evened, and then pressed together: where two
  meet, the border lies half way.
- Drawn by us, measured nowhere: the small bowel's loops (a line that fills the room left, 7.6 m in her, 9.6 m in him), the fat, the apron of fat (the great omentum) with its
  vessels, the lining, the vessels on the stomach, the diaphragm (three millimetres over liver, stomach and spleen), the heart's bag, the fold and the cord on the liver, every colour.
- Moved for the picture: the lungs are a little smaller than in life, as in an opened chest; the level fissure of the right lung stands a finger higher, so that the middle lobe
  shows; the liver's front is a little rounder and its lower rim sharper; the stomach hangs lower than in the body it was taken from; her liver's left lobe is shorter.
- The heart beats 70 times a minute, the upper chambers first. Nothing else moves.
- The brain is the same average brain in both heads, set to each one's size and place: it is nobody's own. All its vessels, the falx and the pale tufts along the midline are ours.

## How it is built

- All in the trunk is made in one fixed frame, `organs_frame.json` (the figures' first fit), so that the numbers in the scripts keep their meaning. The last step takes it into
  the figures by `fit.json`; the opening is read from the skin's own data (`data/shell.bin`, the ring of the trunk) and taken back into that frame. After a new skin or fit:
  `organs.py wm --fresh all`, then `organs_glass.py`; `organs_brain.py` reads only `fit.json`'s `brain`.
- Raw files lie outside the repository, under `~/insideraw` or where the environment says: `INSIDE_HRA` (the atlas's two `.glb`), `INSIDE_BP3D` (BodyParts3D's parts), `INSIDE_FOLDS` (the skin over
  the brain's folds and its larger vessels, written by the way down the brain), `INSIDE_WORK` (what is kept between runs), `INSIDE_LOOK` (pictures to look at).
- The shapes of a body and its skins are made in two runs (`organs.py m --shapes --fresh all`, then `organs.py m --only`): together they take some 5 GB, apart under 4.
- `organs.py` says, organ by organ, how many corners lie beyond the wall of the opening or outside the closed skin: both counts have to be nought.
- `organs.bin`: a skin a body (`w`, `m`), the heart (`heart_w`, `heart_m`), a coarser set of triangles for each, those one can see from the opening first (`front`);
  `meta`: `keys` (the organs' numbers), and for each body `where` (middle and size, mm of the figure's own frame) and `balls` (to point at an organ by).
- `organs_brain.bin`: one brain for both, with a coarser set of triangles for the figure one does not look at, a round map of its upper side (colour, fine relief), and in `meta` its
  scale, turn and shift in each figure. It is fetched after the first picture stands.
