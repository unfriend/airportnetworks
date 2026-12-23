# What surrounds you, liver to helix (`src/sets/around.js`, `src/models/around-shoot.mjs`, `src/models/around.mjs`, `data/around.bin`)

**How it is made.** 37 pictures of pieces of the story's own models: liver, cytoplasm and single bodies of the cell, chromatin
heaps, beaded thread, single spools, runs and readers. `around-shoot.mjs` draws them with the sets' own materials and a light
from the picture's top; nothing is modelled for the far world. `around.js` stands about 3,400 of them in space, in one draw, each
with a fixed place in the world, so each drifts outwards from the focus as everything does while the next ones come in small.
They face the seat, not your head. With distance they go over into the colour behind everything (`d3Far`). 0.35 MB to fetch, 5.9 MB
on the card (7.9 with its smaller copies).

**By scale (Z).** Liver from -4.32 to -4.995, cytoplasm from -4.96 to -6.0 (the low ones later, while the neighbours' cells still
stand there), heaps from -5.72 to -7.8, beads from -6.6, single threads, spools and readers from -7.45. Where one scale goes over into the next, the old one first
sinks into the air's colour, then goes.

**Illustrative.** How many stand where, how far apart, which way up, and how big. A thing's size comes from how wide it should look, and
the picture nearest to that size is taken, so most are not at their true size: the middle one is at 1.0 times, but only 42 in 100 lie
within a factor of two, 80 in 100 between 0.22 and 4.8 times, and single ones reach 0.05 and 28 times (the heaps and the wide cytoplasm most).
Nothing may be measured on them, and no label or word may point at one.

**AR.** Nothing is drawn. Two ways were tried and looked at: all of it reads as dark stains in the room, a few crisp pieces near the model as litter.

**How to change it.** How many, how wide, how far, how strong: the table `KINDS` in `around.js`. The air: `uAir` (how fast contrast goes, from
where on, how much quieter behind the middle, from where on depth is pressed together). A new picture or a changed model:

    node packages/dive3/src/build.mjs --harness --out <bundle>
    node packages/dive3/src/models/around-shoot.mjs <bundle> <folder> --sheet <picture.png>
    node tools/forms/run.mjs packages/dive3/src/models/around.mjs --src <folder> --cache <folder>

The folder stays outside the repository. The sheet is 2048 x 720 and full to 715 rows.

**Keep.** Nothing nearer than 0.35 m to the seat's eye point and nothing before the middle of the view (`free`; the test Q). The cards write no depth and are
sorted once, which holds only because all of them grow about the focus alike. The cost is the overlap: about 0.12 ms a full layer, at
most 5.3 layers in the worst view with no model before it.
