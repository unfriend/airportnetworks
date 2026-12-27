# The wall of the heart and the net of its cells (`sets/ht_wall.js`)

Widths lw -1.2 to -5.2. packages/muscle's `heart` (its wall in sheets and the net of its cells: src/notes/heart.md there), hung at its true size on the front wall of the left chamber.

What we change of it, by text put in its shaders' place when the set is made (each is looked for and has to be there):

- the window torn into the skin of the cell we go into (`HT.TEAR`, the same edge as models/ht_cell.py's `tear`);
- its green dusk is ours, warm (`HT.mood`), in the cells' own haze too;
- nothing near the face: what stands up from the place we look at is pressed back towards it, softly and in its order (`FLESH.LOWED`), so that nothing is nearer than some .9 m in a headset, and what lies far to the side goes
  into the dusk. The wall stood nearer than the panel there, a flat blurred flap;
- the collagen hairs are left out: they were thin pink lines across the picture near by, dotted lines before the panel further off;
- the cells' printed picture (their stripes, their skin's grain) fills the whole view from lw -3.8 to -3.3, not only a patch in the middle; near by the clear coat of their skin is held down, where a pixel is wider than its grain;
- our own cell's window opens from lw -3.86 on (`ht_cell` comes in there): earlier it was a speckled spot.
- what of the giver's heart never shows on this way (its chambers, valves, ghost, the bands round it, its sheets and round windows) is taken out of the set: no graphics program is made for it.

- **What a pixel costs here** (Quest 3, 27 December 2026, 90 Hz, the graphics chip's share; at most .88 so that 72 frames hold on a hot headset): .96 at lw -2.2 and -2.5, .93 at -3.5. Taken apart in the headset, a part hidden or drawn with a plain material at a time: the way through the wall's shader about 29 points at -2.5, the net's cells' about 50 at -3.5, their triangles next to nothing. The reason: each of the three shaders held a `discard`, and with one the chip works out every layer in full, whatever hides it.
- Since then only the triangles at an edge that is cut out have it (500 of the net's 151,000, 300 of the skin's 59,000, the middle of the last floor), the others have the same material without it (`FLESH.whole`); the net's nearest cells are drawn first; the skin's triangles inside the open window are not drawn, nor its back; the way through the wall has no second mirror look (`coat`) and looks up one grain in place of two. NOT YET MEASURED: the headset was away.
- The net's picture holds cells to 1.44 mm off the fall, up and down; past that it was its last row drawn out into long stripes. `deep` turns back there.
- From lw -2.95 to -3.9 our own cell is a third paler than its neighbours, so that the eye has one to hold on to (drawn).
- The skin close up: no threads of muscle woven over the fat, a grain of lobules instead (`FLESH.tile`), no clear coat where it turns away from the eye. The giver's picture is .1 mm a point: that is all there is of it at lw -2.
