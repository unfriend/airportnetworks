# `br_fold`: the brain's folded skin over the hand area

**What it shows.** The left hemisphere's surface about the hand and arm area of the motor cortex, from 40 cm to 2 mm of picture width: folds, the thin clear skin (arachnoid) that bridges the grooves, the vessels in and over it; and how the crown we go to is cut across from groove to groove, so that the cortex's edge (`br_block`) lies open.

**Measured.** The folds: `packages/cdk5live/data/brain_hi.bin` (fsaverage, the average folds of 40 brains; its licence: the giver's notes and `docs/data-and-permissions.md`). SITE: `models/br_site.json`, near MNI (-37, -17, 72), the crown before the central groove.

**Drawn by us, after photographs of cortex in open surgery.** The arachnoid (closing of 9 mm, sunk 2.1 mm: `models/br_skin.py`, HULL and SAG); every vessel: arteries come up from the side fissure and over the upper edge, veins run to the upper edge, both follow the grooves and join (shortest ways over the surface, each round along the last; radii by the share of the tips they feed, exponent 2.6); colours; the wet film. No vessel here is a person's.

**The cut.** Opens between lw -1.12 and -2.05 from the cut's line outwards, at most 7.5 mm deep. The floor shows grey rim and white core by the distance to the skin.

**Files.** `models/br_skin.py` (`grow`: surface and vessels, `paint`: the pictures), `data/br_fold.bin`; three pictures one inside the other (96, 28 and 8.4 mm), each colour + the skin's way and height.
