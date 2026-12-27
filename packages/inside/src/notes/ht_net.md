# The net of the heart's cells (`models/ht_net.py`, `models/ht_far.py`, `sets/ht_net.js`)

Widths lw -2.6 to -5.2. It stands in the place of packages/muscle's own net (its `cel`, `deep` and strands): that one had cells of one width and one zigzag, and from afar it read as noodles. The giver's set still draws it, with its own shader; six words of that shader are changed (`sets/ht_wall.js`: how far the net reaches, how much its cells differ in tone), and its skins are ours (`sets/ht_skin.js`: the discs as filled dark seams in steps, the stripes, a nucleus inside each cell, a thin-walled vessel with red cells in single file).

What it shows, after scanning electron micrographs of the heart's working muscle:

- cells 13 to 29 thousandths of a millimetre wide (middle 19) and 66 to 128 long. Textbooks give 10 to 25 wide and 50 to 150 long; the spread here is drawn, not counted;
- nearly straight, each now and then joined to a neighbour: the two run into one trunk that ends at one disc, and to both sides of it the trunk forks. About one join to a cell and side; in life a cell touches some ten others end to end and side to side;
- gaps of 1 to 3 thousandths, and clefts between bundles up to 25 wide, some 0.4 to 0.7 mm long: through them one sees the next layer, which runs at a small angle (4 and 9 degrees);
- a fine vessel in three of four grooves, 5.4 thick, going over a trunk where two cells are one: about one to a cell, as counted in life;
- strands of collagen: short struts from cell to cell, long wavy ones along them (drawn).

Our own cell (tone 66) lies as `models/ht_cell.py` has its inside: 21.8 wide, 20 high, its disc at x = -40, its nucleus at x = 2.

The body is 1.6 by 1.2 mm (151,000 triangles, those near our own cell first, so that close by only they are drawn: `HT.net.within`); beyond it, to 4 mm across, the net is a picture (`deep`): in the middle the body itself seen from above, further out the same chains as numbers, lit with the giver's light. From afar, and far from our own cell at any height, the body wears the picture's light too: so the picture and the body have the same cells in the same places, and one takes the other's place unseen.

**Round it, the same again** (27 December 2026). While the whole net is in view (lw -3.1 to -3.9) the body stands in the middle of eight of its own kind, turned over at its rims, so that every row of cells goes on into its own likeness (`about` in `sets/ht_wall.js`): real cells to 2.4 by 1.7 mm from the middle, where there was a blurred picture round a card. The eight have 15,300 triangles each and the one in the middle 45,700 (`data/ht_far.bin`: what no eye above sees left out; the corners are the net's own); nearer than lw -3.62 the whole net is drawn. In life no two pieces are alike: drawn.
