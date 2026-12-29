# The net of the heart's cells (`models/ht_net.py`, `models/ht_far.py`, `sets/ht_net.js`)

Widths lw -3.09 to -5.9. A net and a shader of our own; until 29 December 2026 the giver's set (packages/muscle, its `cel`, `deep` and strands) drew it, with words of its shader changed.

What it shows, after scanning electron micrographs of the heart's working muscle:

- cells 11 to 28 thousandths of a millimetre wide (middle 17.5) and 66 to 128 long. Textbooks give 10 to 25 wide and 50 to 150 long; the spread here is drawn, not counted;
- nearly straight, each now and then joined to a neighbour: the two run into one trunk that ends at one disc, and to both sides of it the trunk forks. About one join to a cell and side near our own cell, more further out; in life a cell touches some ten others end to end and side to side;
- the discs as dark seams in steps, the stripes, a nucleus inside each cell (`sets/ht_skin.js`);
- gaps of 1 to 3 thousandths; the cells lie in bundles of ten to twenty with round backs (`bulk`), up to 80 thousandths higher than the clefts between them, through which one sees two further layers, at small angles (4 and 9 degrees);
- a fine vessel in three of four grooves, 5.4 thick, going over a trunk where two cells are one: about one to a cell, as counted in life; 41 larger ones, arteries with rings of muscle round them and veins, in the clefts;
- strands of collagen that tie cell to cell and bundle to bundle (drawn).

Each cell has a tone of its own, between brick and wine; what lies deep is darker and cooler. Our own cell (tone 66) lies as `models/ht_cell.py` has its inside: 21.8 wide, 20 high, its disc at x = -40, its nucleus at x = 2. It is a little paler than its neighbours, so that the eye has one to hold on to.

The body is 1.63 by 1.15 mm (182,000 triangles, those near our own cell first, so that close by only they are drawn). It is also a picture, lit beforehand (`deep`, 2432 points across), which goes on mirrored.

**How it takes the wall's place, unseen.** The floor of the wall wears the picture from lw -2.25 on. At -3.09 the net itself comes in, flat and in the same picture, and rises out of it until -3.22 (`uGo.z`): from there on every cleft is a real one. The body stands in the middle of eight of its own kind, turned over at its rims, so that every row of cells goes on into its own likeness: 4.9 by 3.4 mm.
Their outermost rim lies down on the wall's floor, as bent as that is (`uBow`), so no seam is seen. From -3.36 to -3.72 the light worked out for each pixel (stripes, steps, wet skin) takes the picture's place, from the middle outwards (`uLive`); the eight wear the picture always. Where four corners of the picture meet, another part of it is laid over them, so that no rosette shows; bundles differ in tone by `HT.skin.TONE`, worked out corner by corner. In life no two pieces are alike: drawn.

**What is drawn when**: three nets of the middle piece, coarse to -3.42, middling to -3.861, then the whole one; the eight pieces (coarse) until -3.98, those only that the view reaches (`SIGHT`). At most 249,000 triangles an eye. What brought it under the limit was not fewer triangles but fewer heavy pixels: small triangles under a long shader cost most (Quest 3: .97 of the chip at -3.45 with every pixel lit, .85 so). As it stands: -3.10 .85, -3.20 .87, -3.30 .82, -3.35 .82, -3.45 .84, -3.55 .85, -3.62 .86, -3.75 .85, -3.86 .85, -4.00 .84, -4.20 .85, -4.40 .83, no missed frame. The net comes in no sooner than its relief can be seen: at -3.02, still flat, it cost .91; the floor alone costs .71.
