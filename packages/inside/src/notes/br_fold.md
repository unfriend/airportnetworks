# `br_fold`: the brain's folded skin over the hand area

**What it shows.** The left hemisphere's surface about the hand and arm area of the motor cortex, from 40 cm to 2 mm of picture width: folds, the thin clear skin (arachnoid) that bridges the grooves, the vessels in and over it; and how the crown we go to is cut across from groove to groove, so that the cortex's edge (`br_block`) lies open.

**Measured.** The folds: `packages/cdk5live/data/brain_hi.bin` (fsaverage, the average folds of 40 brains; its licence: the giver's notes and `docs/data-and-permissions.md`). SITE: `models/br_site.json`, near MNI (-37, -17, 72), the crown before the central groove.

**Drawn by us, after photographs of cortex in open surgery.** The arachnoid (closing of 9 mm, sunk 2.1 mm: `models/br_skin.py`, HULL and SAG); every vessel: arteries come up from the side fissure and over the upper edge, veins run to the upper edge, both follow the grooves and join (shortest ways over the surface, each round along the last; radii by the share of the tips they feed, exponent 2.6); colours; the wet film. No vessel here is a person's.

**The notch.** A piece 12.4 mm wide and 15 mm long is let into the crown, its rim level with the skin; it opens between lw -1.25 and -1.95 and is 5.4 mm deep then. Its far side is the cortex's edge (`br_block`); its other sides and its floor are a mesh of their own (`sets/br_fold.js`, "the notch") and wear the wall's two widest pictures, run on round the corners and back, so grey rim (2.9 mm) and white core lie at the same depth all round. The thin skin curls back round the rim (.1 to .4 mm high, smaller as one nears: drawn, not measured). That a piece is out is ours: no operation is shown.

**Files.** `models/br_skin.py` (`grow`: surface and vessels of both halves, `paint`: the pictures), `data/br_fold.bin`; four pictures one inside the other (176, 72, 28 and 8.4 mm), each colour + the skin's way and height; beyond 84 mm the whole brain goes on (`organs_brain`), which sinks under these folds as one nears.
