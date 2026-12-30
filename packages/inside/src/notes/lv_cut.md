# The liver: one cut from its skin to the DNA (sets `lv_cut`, `mol_nuc`), and the nose's nucleus (`ns_nuc`)

A clean window in the figure's own liver, 4 cm wide; at its foot one even cut, from there without a break down to the threads of DNA in one cell's nucleus. Thirteen plates, one inside the other, each a picture of 1024 points
(the two widest 512) with its heights: 42 mm, 18.5, 7.1, 2.7, 1.05, .4 mm, 155 um, 60, 23, 8.8, 3.4, 1.3, .5 um. They all draw **the same things in the same places**: a block's edge, a cord, a cell, its power stations, a gate, a
spool stand where they stood on the wider plate, so nothing is swapped for another drawing of itself on the way.

It took the place (30 December 2026) of three things: stairs of hexagons cut out of the liver, from above an even orange grain; All the way in 3's own liver cell, whose parts lay evenly sprinkled in it; and a hollow nucleus with
purple masses standing round its wall.

- `src/models/cut_light.py`, `lv_light.py`: the light on such a cut (heights, colours and wetness in, a lit picture out) and how plates are written; `lv_cut.py`: window, blocks, vessels, and `pack`; `lv_cell.py`: the cells and what fills
  them; `lv_nuc.py`: the nucleus and its thread; `ns_nuc.py`: the nose's. Work in `$LV_WORK`. From nothing: `lv_nuc.py grow`, `lv_cell.py world`, `lv_cut.py paint 0 1 .. 12`, `lv_cut.py pack` (some 25 minutes).
- `src/sets/plates.js` draws the plates (the nose's cut too); `lv_cut.js` the first nine and the red cells; `mol_nuc.js` the last four; `ns_nuc.js` the nose's five; `src/wings/liver.js` hangs them.

## How it is made
- **The window** opens late (view width 58 to 24 mm, -1.24 to -1.62), when it is large in the view, so that one sees an opening and not a badge on the organ. It opens in the vertices alone (`WINDOW` in lv_cut.js): what lies beyond its edge is
  drawn in to the edge. Its outline sways as a cut by hand does (`WAVY`, the same numbers in lv_cut.py and lv_cut.js); a pale rim is the liver's capsule; the sides go down into shade and show the same blocks, cut down their length (`unrolled`); two
  great veins open in it. A lid that writes only depth keeps the organs' liver out of it (in a headset it stands a third nearer, or red skin poked through at the lower edge). `lies` reads each figure's own liver from
  `data/organs_fine.bin` and writes how far its skin stands from ours. **Whoever changes the liver's shape there runs `lv_cut.py pack` again.** The figure's liver goes when nothing of it is in the picture any more.
- **The blocks** are the cells of an uneven six-sided net. A vein in each one's middle, named, and so are the three vessels of the corner nearest the way (`names` in the data, `spot` in lv_cut.js); at most corners a wide thin portal vein, a small thick artery and a duct lined with cubes; pale borders. Dark round the middle vein, paler outwards.
- **The cords**: cells first, laid along the way to the middle vein, then the blood's channels between the cords; one or two cells thick; they fork, break off and join.
- **A cell**: rough reticulum in stacks round the power stations, glycogen in fields of its own and in the gaps the stacks leave (bare ground there read as holes in the drawing), bile channels where two cells meet, fingers and a gap behind the channel's thin wall with its holes, fat drops, lysosomes. A thing knows its
  neighbours: no two lie in one another. From afar the same things are drawn plainer: no plate has a pattern of its own.
- **The nucleus**: the thread is grown, spool after spool, 2.6 million of them in the upper third of a micrometre, each at its true size and where a field says how dense it should be: dense under the wall, but for a clear way behind each gate, and round
  the nucleoli; loose in the middle; a soft tone for each chromosome's neighbourhood. The wall: two membranes, 40 nm in all, which turn into one another at each gate; a thin mesh inside.
- Two plates hand over by the picture: at its border the finer one has the coarser one's colours (`packed`), and it comes in over it. Where the finer lies the coarser has no triangles, and dips under its border.
- **In the wearer's room** (AR) the cut's far horizon thins out into the room (`melt` in plates.js): it ended there in a ragged black line.
- A pattern too fine for a headset's points sinks into its mean (`uCalm` in plates.js: worked out from size and distance).
- **The gene's place** is a clear pocket in the nucleus, 380 by 260 nm; the thread that is copied hangs in it as bodies (`mol_fibre.py`), over the plate's own spools.

## The nose's nucleus (`ns_nuc`)
- An egg of 6.3 by 8.3 um where the drawn cell has its own (`ns_cell.py`), with a thread of its own grown for it by the same rules, rose and plum as that cell is. Its widest plate is the drawn cell's picture with this nucleus in it, so that it
  comes in over the other unseen. All round the nucleus, as far as its own cell goes (`cell_`), what a cell holds there is drawn finer: rough reticulum along the wall, power stations, free ribosomes, threads of keratin. Before (30 December 2026) half a ball rose out of the cut there and opened: the flu story's nucleus with its yarn.
- **The gate** is the measured one: every amino acid of 7R5J (Mosalaganti and others 2022; 0.2 million places behind the cut), cut through its middle, so that one looks into its way through. Drawn: the loose threads in it, the arms outside, the basket within.

## True to size
- A block 1 to 1.3 mm across, its middle vein .1 mm (Ross and Pawlina; Junqueira). Liver cells 20 to 30 um, channels 7 to 15 um.
- Power stations a fifth of a cell's room, a thousand and more in each (Weibel and others 1969; Blouin and others 1977). In one thin cut one sees a few hundred.
- The holes in the channels' wall .1 to .2 um (Braet and Wisse 2002). Red cells 7.8 um (Evans and Fung 1972). Bile channels about 1 um.
- Spools 11 by 5.5 nm; chains 5 to 24 nm thick, disordered, packed to different densities (Ou and others 2017); dense masses with channels between (Cremer and others 2015). Gates 120 nm across, one every .28 um.

## Illustrative
- In people the borders between blocks are hardly marked; in a pig's liver they are plain. We draw them: the card says so.
- Where everything lies is ours; so are the colours, the lamps and the pace of the red cells (4 um a second: in life 50 to 200). No stellate or Kupffer cells.
- How deep the cut's relief is: a cut face is flat; the things in it stand out a little, so that two eyes have something to hold on to.

## Looked at, not copied
Wellcome Collection's liver sections and electron micrographs of liver, kidney and pancreas cells, CC BY. Nothing of them is in the files; nobody's tissue is shown.
